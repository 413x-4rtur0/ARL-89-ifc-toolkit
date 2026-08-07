/* ARL-89 Portal — IFC/BIM 3D model viewer bridge.
   three.js has been ES-modules-only since r161 (early 2024), and the
   maintained IFC-viewer libraries (@thatopen/components) assume a bundler
   (Vite/webpack) and a version-locked multi-package worker setup that isn't
   a good fit for this theme's no-build-step, Babel-standalone architecture.
   So this loads three.js + its OrbitControls addon and the actively
   maintained low-level `web-ifc` WASM parser directly via <script
   type="importmap"> (see inc/render-app.php), and does the
   parse-geometry-into-a-scene work itself — the same geometry-extraction
   approach the (now-archived) web-ifc-three reference implementation used
   (StreamAllMeshes -> GetGeometry -> interleaved [pos(3),normal(3)] float
   buffer -> THREE.BufferGeometry), just inlined instead of depending on
   that abandoned wrapper package.
   Exposes window.IfcBridge = { mount, unmount, setViewMode, setAxesVisible,
   setSection, setSelection, fit }
   for the Babel-transpiled React components (assets/app/ifc-viewer.jsx) to
   call — the same "vanilla JS bridge on window" pattern already used by
   window.CPUtil / window.StaffUtil elsewhere in this app. */
import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import * as WebIFC from 'web-ifc';

const WEB_IFC_WASM_BASE = 'https://cdn.jsdelivr.net/npm/web-ifc@0.0.77/';

let ifcApiPromise = null;
function getIfcApi() {
  if (!ifcApiPromise) {
    const api = new WebIFC.IfcAPI();
    api.SetWasmPath(WEB_IFC_WASM_BASE, true);
    // forceSingleThread: true — this site doesn't set the COOP/COEP headers
    // the multi-threaded WASM build needs, so avoid it entirely rather than
    // relying on web-ifc's runtime auto-fallback.
    ifcApiPromise = api.Init(undefined, true).then(() => api);
  }
  return ifcApiPromise;
}

const sessions = new WeakMap();

function buildIfcAxes(size) {
  const axes = new THREE.Group();
  const addAxis = (end, color) => {
    const geometry = new THREE.BufferGeometry().setFromPoints([
      new THREE.Vector3(0, 0, 0),
      end,
    ]);
    const material = new THREE.LineBasicMaterial({ color, depthTest: false, transparent: true });
    const line = new THREE.Line(geometry, material);
    line.renderOrder = 999;
    axes.add(line);
  };
  // web-ifc scene transform: IFC (X, Y, Z) -> Three.js (X, Z, -Y).
  addAxis(new THREE.Vector3(size, 0, 0), 0xff0000); // IFC X
  addAxis(new THREE.Vector3(0, 0, -size), 0x00a050); // IFC Y
  addAxis(new THREE.Vector3(0, size, 0), 0x0066ff); // IFC Z / sky
  return axes;
}

function buildSceneFromModel(api, modelID) {
  const group = new THREE.Group();
  const records = new Map();
  api.StreamAllMeshes(modelID, (mesh) => {
    const expressID = Number(mesh.expressID || 0);
    let ifcType = 'IFCPRODUCT';
    let name = 'IFC element ' + expressID;
    let globalId = '';
    let objectType = '';
    let tag = '';
    let predefinedType = '';
    let description = '';
    try {
      const typeCode = api.GetLineType(modelID, expressID);
      ifcType = api.GetNameFromTypeCode ? api.GetNameFromTypeCode(typeCode) : String(typeCode);
      const line = api.GetLine(modelID, expressID, false);
      if (line && line.Name && line.Name.value) name = String(line.Name.value);
      if (line && line.GlobalId && line.GlobalId.value) globalId = String(line.GlobalId.value);
      if (line && line.ObjectType && line.ObjectType.value) objectType = String(line.ObjectType.value);
      if (line && line.Tag && line.Tag.value) tag = String(line.Tag.value);
      if (line && line.PredefinedType && line.PredefinedType.value) predefinedType = String(line.PredefinedType.value);
      if (line && line.Description && line.Description.value) description = String(line.Description.value);
    } catch (ignored) {}
    const placedGeometries = mesh.geometries;
    for (let i = 0; i < placedGeometries.size(); i++) {
      const placedGeometry = placedGeometries.get(i);
      const geom = api.GetGeometry(modelID, placedGeometry.geometryExpressID);
      const verts = api.GetVertexArray(geom.GetVertexData(), geom.GetVertexDataSize());
      const indices = api.GetIndexArray(geom.GetIndexData(), geom.GetIndexDataSize());
      geom.delete();

      // web-ifc returns 6 floats per vertex: position (xyz) + normal (xyz)
      // interleaved — deinterleave into separate attribute buffers.
      const posFloats = new Float32Array(verts.length / 2);
      const normFloats = new Float32Array(verts.length / 2);
      for (let v = 0; v < verts.length; v += 6) {
        posFloats[v / 2] = verts[v];
        posFloats[v / 2 + 1] = verts[v + 1];
        posFloats[v / 2 + 2] = verts[v + 2];
        normFloats[v / 2] = verts[v + 3];
        normFloats[v / 2 + 1] = verts[v + 4];
        normFloats[v / 2 + 2] = verts[v + 5];
      }

      const bufferGeom = new THREE.BufferGeometry();
      bufferGeom.setAttribute('position', new THREE.BufferAttribute(posFloats, 3));
      bufferGeom.setAttribute('normal', new THREE.BufferAttribute(normFloats, 3));
      bufferGeom.setIndex(new THREE.BufferAttribute(indices, 1));

      const c = placedGeometry.color;
      const material = new THREE.MeshLambertMaterial({
        color: new THREE.Color(c.x, c.y, c.z),
        side: THREE.DoubleSide,
        transparent: c.w !== 1,
        opacity: c.w,
      });

      const meshObj = new THREE.Mesh(bufferGeom, material);
      meshObj.userData.ifcOriginalMaterial = material;
      meshObj.userData.ifcExpressID = expressID;
      meshObj.userData.ifcType = ifcType;
      meshObj.userData.ifcName = name;
      meshObj.userData.ifcGlobalId = globalId;
      meshObj.userData.ifcObjectType = objectType;
      meshObj.userData.ifcTag = tag;
      meshObj.userData.ifcPredefinedType = predefinedType;
      meshObj.userData.ifcDescription = description;
      meshObj.matrix.fromArray(placedGeometry.flatTransformation);
      meshObj.matrixAutoUpdate = false;
      group.add(meshObj);
    }
  });
  group.updateMatrixWorld(true);
  group.traverse((object) => {
    if (!object.isMesh) return;
    const box = new THREE.Box3().setFromObject(object);
    if (box.isEmpty()) return;
    const id = Number(object.userData.ifcExpressID || 0);
    if (!records.has(id)) {
      records.set(id, {
        expressID: id,
        ifcType: object.userData.ifcType || 'IFCPRODUCT',
        name: object.userData.ifcName || ('IFC element ' + id),
        globalId: object.userData.ifcGlobalId || '',
        objectType: object.userData.ifcObjectType || '',
        tag: object.userData.ifcTag || '',
        predefinedType: object.userData.ifcPredefinedType || '',
        description: object.userData.ifcDescription || '',
        box: box.clone(),
      });
    } else {
      records.get(id).box.union(box);
    }
  });
  const overall = new THREE.Box3().setFromObject(group);
  const serializeBox = (box) => {
    // Return semantic IFC coordinates to React/documentation. web-ifc renders
    // IFC (X, Y, Z) as Three.js (X, Z, -Y), so undo that scene transform.
    const min = [box.min.x, -box.max.z, box.min.y];
    const max = [box.max.x, -box.min.z, box.max.y];
    return {
      min,
      max,
      size: [max[0] - min[0], max[1] - min[1], max[2] - min[2]],
    };
  };
  return {
    group,
    viewData: {
      schemaVersion: 1,
      source: 'web-ifc geometry extracted from the active file',
      coordinateSystem: 'IFC X/Y horizontal, positive Z vertical/up to the sky; converted from the Three.js scene',
      bounds: serializeBox(overall),
      objects: Array.from(records.values()).map((record) => ({
        expressID: record.expressID,
        ifcType: record.ifcType,
        name: record.name,
        globalId: record.globalId,
        objectType: record.objectType,
        tag: record.tag,
        predefinedType: record.predefinedType,
        description: record.description,
        bounds: serializeBox(record.box),
      })),
    },
  };
}

function frameModel(camera, controls, group) {
  group.updateMatrixWorld(true);
  const box = new THREE.Box3().setFromObject(group);
  if (box.isEmpty()) return;
  const center = box.getCenter(new THREE.Vector3());
  const size = box.getSize(new THREE.Vector3());
  const maxDim = Math.max(size.x, size.y, size.z) || 1;
  camera.position.set(center.x + maxDim, center.y + maxDim * 0.75, center.z + maxDim);
  camera.near = Math.max(maxDim / 1000, 0.001);
  camera.far = maxDim * 100;
  camera.updateProjectionMatrix();
  controls.target.copy(center);
  controls.update();
}

function applyViewMode(group, mode) {
  group.traverse((object) => {
    if (!object.isMesh) return;
    if (!object.userData.ifcWhiteMaterial) {
      object.userData.ifcWhiteMaterial = new THREE.MeshLambertMaterial({ color: 0xf4f2eb, side: THREE.DoubleSide });
      object.userData.ifcWireMaterial = new THREE.MeshBasicMaterial({ color: 0x202830, wireframe: true, side: THREE.DoubleSide });
    }
    object.material = mode === 'white'
      ? object.userData.ifcWhiteMaterial
      : mode === 'wireframe'
      ? object.userData.ifcWireMaterial
      : object.userData.ifcOriginalMaterial;
  });
}

function applySelection(session) {
  applyViewMode(session.group, session.mode || 'materials');
  session.selectionMaterial.clippingPlanes = session.sectionPlane ? [session.sectionPlane] : [];
  session.selectionMaterial.needsUpdate = true;
  if (!session.selectedExpressID) return;
  session.group.traverse((object) => {
    if (object.isMesh && Number(object.userData.ifcExpressID || 0) === Number(session.selectedExpressID)) {
      object.material = session.selectionMaterial;
    }
  });
}

function applySectionPlane(group, plane) {
  group.traverse((object) => {
    if (!object.isMesh) return;
    ['ifcOriginalMaterial', 'ifcWhiteMaterial', 'ifcWireMaterial'].forEach((key) => {
      const material = object.userData[key];
      if (!material) return;
      material.clippingPlanes = plane ? [plane] : null;
      material.clipShadows = !!plane;
      material.needsUpdate = true;
    });
  });
}

async function mount(container, arrayBuffer, options) {
  unmount(container);

  const width = container.clientWidth || 1;
  const height = container.clientHeight || 1;

  const scene = new THREE.Scene();
  scene.background = new THREE.Color(0xf6f5f2);
  const camera = new THREE.PerspectiveCamera(50, width / height, 0.1, 5000);
  const renderer = new THREE.WebGLRenderer({ antialias: true });
  renderer.localClippingEnabled = true;
  renderer.setPixelRatio(window.devicePixelRatio || 1);
  renderer.setSize(width, height);
  container.innerHTML = '';
  container.appendChild(renderer.domElement);

  scene.add(new THREE.AmbientLight(0xffffff, 0.9));
  const dirLight = new THREE.DirectionalLight(0xffffff, 0.6);
  dirLight.position.set(5, 10, 7);
  scene.add(dirLight);
  const grid = new THREE.GridHelper(10, 20, 0xa7a7a2, 0xd8d6d0);
  // Three.js X/Z is the IFC X/Y plan plane. Keep the grid on NSN (IFC Z=0).
  grid.position.y = -0.002;
  scene.add(grid);
  const axes = buildIfcAxes(1.25);
  axes.visible = !!(options && options.axes);
  scene.add(axes);

  const controls = new OrbitControls(camera, renderer.domElement);
  controls.enableDamping = true;

  let group = null;
  let viewData = null;
  try {
    const api = await getIfcApi();
    let modelID = null;
    try {
      modelID = api.OpenModel(new Uint8Array(arrayBuffer), {});
      const built = buildSceneFromModel(api, modelID);
      group = built.group;
      viewData = built.viewData;
    } finally {
      if (modelID !== null) api.CloseModel(modelID);
    }
  } catch (err) {
    controls.dispose();
    renderer.dispose();
    container.innerHTML = '';
    throw new Error('Could not parse this IFC file: ' + (err && err.message ? err.message : err));
  }

  // web-ifc already converts IFC Z-up geometry to Three.js Y-up coordinates.
  // Applying another X-axis rotation here would put the model on its side.
  scene.add(group);
  // Each mesh's matrixAutoUpdate is false (its .matrix is set directly from
  // the IFC transform, never recomputed from position/quaternion/scale) —
  // but matrixWorld itself is only ever propagated from .matrix during a
  // render pass. Box3.setFromObject needs matrixWorld to already be
  // correct, so force the propagation now rather than framing the camera
  // against each mesh's raw (pre-transform, millimeter-scale) local bounds.
  applyViewMode(group, (options && options.mode) || 'materials');
  frameModel(camera, controls, group);

  let raf = null;
  const animate = () => {
    raf = requestAnimationFrame(animate);
    controls.update();
    renderer.render(scene, camera);
  };
  animate();

  const resize = () => {
    const w = container.clientWidth, h = container.clientHeight;
    if (!w || !h) return;
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
    renderer.setSize(w, h);
  };
  const ro = new ResizeObserver(resize);
  ro.observe(container);

  const raycaster = new THREE.Raycaster();
  const pointer = new THREE.Vector2();
  let pointerDown = null;
  const onPointerDown = (event) => { pointerDown = { x: event.clientX, y: event.clientY }; };
  const onClick = (event) => {
    if (pointerDown && Math.hypot(event.clientX - pointerDown.x, event.clientY - pointerDown.y) > 5) return;
    const bounds = renderer.domElement.getBoundingClientRect();
    if (!bounds.width || !bounds.height) return;
    pointer.x = ((event.clientX - bounds.left) / bounds.width) * 2 - 1;
    pointer.y = -((event.clientY - bounds.top) / bounds.height) * 2 + 1;
    raycaster.setFromCamera(pointer, camera);
    const hit = raycaster.intersectObjects(group.children, true).find(item => item.object && item.object.isMesh);
    const expressID = hit ? Number(hit.object.userData.ifcExpressID || 0) : 0;
    const selected = setSelection(container, expressID);
    if (options && typeof options.onSelect === 'function') options.onSelect(selected);
  };
  renderer.domElement.addEventListener('pointerdown', onPointerDown);
  renderer.domElement.addEventListener('click', onClick);
  renderer.domElement.style.cursor = 'crosshair';

  sessions.set(container, {
    renderer, controls, ro, camera, group, axes, viewData, sectionPlane: null,
    mode: (options && options.mode) || 'materials', selectedExpressID: 0,
    selectionMaterial: new THREE.MeshLambertMaterial({ color: 0xf2a900, emissive: 0x5a3500, side: THREE.DoubleSide }),
    onPointerDown, onClick, getRaf: () => raf,
  });
  return viewData;
}

function setViewMode(container, mode) {
  const session = sessions.get(container);
  if (session) {
    session.mode = mode;
    applySelection(session);
  }
}

function setAxesVisible(container, visible) {
  const session = sessions.get(container);
  if (session) session.axes.visible = !!visible;
}

function setSelection(container, expressID) {
  const session = sessions.get(container);
  if (!session) return null;
  session.selectedExpressID = Number(expressID || 0);
  applySelection(session);
  return session.viewData.objects.find((item) => Number(item.expressID) === session.selectedExpressID) || null;
}

function setSection(container, options) {
  const session = sessions.get(container);
  if (!session) return null;
  if (!options || !options.enabled) {
    session.sectionPlane = null;
    applySectionPlane(session.group, null);
    applySelection(session);
    return null;
  }
  const axis = ['x', 'y', 'z'].includes(String(options.axis || '').toLowerCase()) ? String(options.axis).toLowerCase() : 'y';
  const mapping = axis === 'x'
    ? { semanticIndex: 0, threeIndex: 0, direction: 1 }
    : axis === 'y'
    ? { semanticIndex: 1, threeIndex: 2, direction: -1 }
    : { semanticIndex: 2, threeIndex: 1, direction: 1 };
  const bounds = session.viewData.bounds;
  const fraction = Math.max(0, Math.min(1, Number(options.position) / 100));
  const coordinate = bounds.min[mapping.semanticIndex]
    + (bounds.max[mapping.semanticIndex] - bounds.min[mapping.semanticIndex]) * fraction;
  const sign = options.flip ? -1 : 1;
  const normalComponent = mapping.direction * sign;
  const normal = new THREE.Vector3(
    mapping.threeIndex === 0 ? normalComponent : 0,
    mapping.threeIndex === 1 ? normalComponent : 0,
    mapping.threeIndex === 2 ? normalComponent : 0
  );
  const threeCoordinate = mapping.direction * coordinate;
  session.sectionPlane = new THREE.Plane(normal, -normalComponent * threeCoordinate);
  applySectionPlane(session.group, session.sectionPlane);
  applySelection(session);
  return { axis, coordinate, position: fraction * 100, flip: !!options.flip };
}

function fit(container) {
  const session = sessions.get(container);
  if (session) frameModel(session.camera, session.controls, session.group);
}

function unmount(container) {
  const s = sessions.get(container);
  if (!s) return;
  cancelAnimationFrame(s.getRaf());
  s.ro.disconnect();
  s.controls.dispose();
  s.renderer.domElement.removeEventListener('pointerdown', s.onPointerDown);
  s.renderer.domElement.removeEventListener('click', s.onClick);
  s.group.traverse((object) => {
    if (!object.isMesh) return;
    object.geometry.dispose();
    ['ifcOriginalMaterial', 'ifcWhiteMaterial', 'ifcWireMaterial'].forEach((key) => {
      if (object.userData[key]) object.userData[key].dispose();
    });
  });
  s.axes.traverse((object) => {
    if (object.geometry) object.geometry.dispose();
    if (object.material) object.material.dispose();
  });
  s.selectionMaterial.dispose();
  s.renderer.dispose();
  sessions.delete(container);
  container.innerHTML = '';
}

window.IfcBridge = { mount, unmount, setViewMode, setAxesVisible, setSection, setSelection, fit };
