(function () {
  'use strict';

  const React = window.React;
  const { useEffect, useMemo, useState } = React;

  const PAGE_SIZES = Object.freeze({
    Letter: Object.freeze({ label: 'Letter', width: 612, height: 792, inches: '8.5 × 11 in' }),
    Legal: Object.freeze({ label: 'Legal', width: 612, height: 1008, inches: '8.5 × 14 in' }),
    Tabloid: Object.freeze({ label: 'Tabloid / ANSI B', width: 792, height: 1224, inches: '11 × 17 in' }),
    ArchD: Object.freeze({ label: 'Arch D', width: 1728, height: 2592, inches: '24 × 36 in' }),
  });

  const COLORS = {
    ink: '#183042',
    muted: '#64748b',
    border: '#94a3b8',
    paper: '#ffffff',
    amber: '#c97a20',
    amberLight: '#fff4df',
    blue: '#2772a4',
    concrete: '#c8d0d5',
    cmu: '#d8cbb6',
    steel: '#984151',
    soil: '#8b6848',
    fill: '#bd9569',
    grass: '#6f9d58',
    slab: '#d9e8f0',
    green: '#2f7653',
  };

  const KEYNOTE_PATTERNS = [
    ['K01', /footing|foundation/i],
    ['K02', /perimeter continuity|longitudinal|rebar/i],
    ['K03', /stirrup/i],
    ['K04', /dowel/i],
    ['K06', /floor slab|reinforcing mesh|isolation joint|mesh/i],
    ['K07', /subbase/i],
    ['K10', /cmu course|buildingelementpart|wall/i],
    ['K11', /grouted cmu core|grout/i],
    ['K12', /natural soil layer|natural soil/i],
    ['K13', /grass surface|grass/i],
    ['K14', /foundation backfill|backfill/i],
  ];

  const T = (es, spanish, english) => es ? spanish : english;
  const safeArray = value => Array.isArray(value) ? value : [];
  const textValue = value => value == null ? '' : String(value);
  const clamp = (value, minimum, maximum) => Math.max(minimum, Math.min(maximum, value));
  const uid = prefix => `${prefix}-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 8)}`;
  const fmtMetric = value => { const n = Number(value); if (!Number.isFinite(n)) return '–'; return n < 10 ? `${n.toFixed(2)} m` : `${n.toFixed(1)} m`; };
  const fmtScaleName = value => { const n = Number(value); if (!Number.isFinite(n) || n <= 0) return 'NTS'; const rounded = Math.max(1, Math.round(n)); return `1:${rounded >= 1000 ? `${Math.round(rounded / 100) * 100}` : rounded}`; };
  const manifestOf = model => (model && model.modelManifest) || {};
  const documentationOf = model => (model && model.documentation) || {};
  const projectionOf = model => manifestOf(model).runtimeProjection || (model && model.runtimeProjection) || null;
  const ifcHashOf = model => textValue((projectionOf(model) && projectionOf(model).ifcSha256) || manifestOf(model).ifcSha256 || 'unversioned');
  const projectNameOf = model => textValue((model && (model.title || model.project || model.name)) || 'IFC project');
  const storageKeyFor = model => `hp23-ifc-openbim-layout-v1:${textValue((model && model.id) || 'model')}:${ifcHashOf(model)}`;
  const pdfText = value => textValue(value)
    .replace(/[–—]/g, '-')
    .replace(/×/g, 'x')
    .replace(/[“”]/g, '"')
    .replace(/[‘’]/g, "'")
    .replace(/•/g, '-')
    .replace(/…/g, '...')
    .replace(/\u00a0/g, ' ');

  function getPageDimensions(sizeKey, orientation) {
    const size = PAGE_SIZES[sizeKey] || PAGE_SIZES.Tabloid;
    return orientation === 'portrait'
      ? { width: size.width, height: size.height }
      : { width: size.height, height: size.width };
  }

  function pageLabel(sheet, es) {
    const size = PAGE_SIZES[sheet.size] || PAGE_SIZES.Tabloid;
    return `${size.label} · ${size.inches} · ${sheet.orientation === 'portrait' ? T(es, 'vertical', 'portrait') : T(es, 'horizontal', 'landscape')}`;
  }

  function tableDefinition(model, contentId, es) {
    const doc = documentationOf(model);
    const laborScenario = (model && model.activeLaborScenario) || {};
    if (contentId === 'schedule:elements') return {
      columns: [T(es, 'Tipo', 'Type'), T(es, 'Elemento', 'Element'), T(es, 'Cant.', 'Qty'), T(es, 'Especificación', 'Specification')],
      weights: [1.0, 1.5, 0.55, 2.5],
      rows: (() => {
        const runtimeObjects = safeArray(projectionOf(model) && projectionOf(model).objects);
        if (!runtimeObjects.length) return safeArray(model && model.elements).map(row => [row.type, row.name, row.count, row.specification]);
        const published = safeArray(model && model.elements);
        const groups = runtimeObjects.reduce((result, item) => {
          const type = textValue(item.ifcType || 'UNCLASSIFIED');
          const name = textValue(item.name || T(es, 'Sin nombre', 'Unnamed'));
          if (!result[type]) result[type] = { type, names: {}, count: 0 };
          result[type].names[name] = true;
          result[type].count += 1;
          return result;
        }, {});
        return Object.values(groups).sort((left, right) => left.type.localeCompare(right.type)).map(row => {
          const names = Object.keys(row.names);
          const name = names.length === 1 ? names[0] : `${names.length} ${T(es, 'nombres vinculados', 'linked names')}`;
          const reference = published.find(item => textValue(item.type).toLowerCase() === row.type.toLowerCase() || names.some(value => textValue(item.name).toLowerCase() === value.toLowerCase()));
          return [row.type, name, row.count, reference ? reference.specification : T(es, 'Geometría del IFC activo', 'Active IFC geometry')];
        });
      })(),
    };
    if (contentId === 'schedule:materials') return {
      columns: [T(es, 'Material', 'Material'), T(es, 'Especificación', 'Specification'), T(es, 'Neto', 'Net'), T(es, 'Compra', 'Purchase')],
      weights: [1.35, 2.2, 1.0, 1.35],
      rows: safeArray(model && model.materials).map(row => [row.material, row.specification, row.net, row.purchase]),
    };
    if (contentId === 'schedule:drawings') return {
      columns: [T(es, 'Plano', 'Drawing'), T(es, 'Título', 'Title'), T(es, 'Tipo', 'Type'), T(es, 'Estado', 'Status')],
      weights: [0.7, 2.2, 1.0, 1.5],
      rows: safeArray(doc.drawingIndex).map(row => [row.id, row.title, row.type, row.status]),
    };
    if (contentId === 'schedule:wbs') return {
      columns: ['WBS', T(es, 'Partida', 'Work package'), T(es, 'Responsable', 'Owner'), T(es, 'Estado', 'Status'), '%'],
      weights: [0.55, 1.8, 1.5, 1.2, 0.4],
      rows: safeArray(laborScenario.wbs || doc.wbs).map(row => [row.id, row.name, row.owner, row.status, row.progress]),
    };
    if (contentId === 'schedule:tasks') return {
      columns: [T(es, 'Tarea', 'Task'), T(es, 'Inicio', 'Start'), T(es, 'Dur.', 'Dur.'), T(es, 'Predec.', 'Pred.'), T(es, 'Estado', 'Status')],
      weights: [2.4, 0.55, 0.55, 0.7, 1.15],
      rows: safeArray(laborScenario.schedule || doc.schedule).map(row => [`${textValue(row.id)} ${textValue(row.task)}`, row.start, row.duration, row.dependency, row.status]),
    };
    if (contentId === 'schedule:labor') return {
      columns: [T(es, 'Ocupación', 'Occupation'), T(es, 'Clasificación', 'Classification'), T(es, 'Cant.', 'Qty'), T(es, 'Rendimiento', 'Productivity')],
      weights: [1.6, 2.0, 0.55, 1.65],
      rows: safeArray(doc.laborRoles).map(row => [row.role, row.conventionClassification, laborScenario.crew && laborScenario.crew[row.id] != null ? laborScenario.crew[row.id] : row.quantity, `${textValue(row.productivity)} ${textValue(row.productivityUnit)}`]),
    };
    if (contentId === 'legend:keynotes') return {
      columns: [T(es, 'Clave', 'Key'), T(es, 'Elemento / especificación', 'Element / specification'), T(es, 'Referencia', 'Reference')],
      weights: [0.55, 3.4, 1.35],
      rows: safeArray((model && model.activeKeynotes) || doc.keynotes).map(row => [row.id, `${textValue(row.element)} — ${textValue(row.specification)}`, row.reference]),
    };
    if (contentId === 'legend:specifications') return {
      columns: [T(es, 'Sección', 'Section'), T(es, 'Título', 'Title'), T(es, 'Requisito', 'Requirement')],
      weights: [0.75, 1.35, 3.4],
      rows: safeArray(doc.specifications).map(row => [row.section, row.title, row.requirement]),
    };
    return { columns: [T(es, 'Dato', 'Data')], weights: [1], rows: [] };
  }

  function createLibrary(model, lang) {
    const es = lang === 'es';
    const doc = documentationOf(model);
    const laborScenario = (model && model.activeLaborScenario) || {};
    const currentElements = safeArray(projectionOf(model) && projectionOf(model).objects);
    const drawings = safeArray(doc.drawingIndex).map((drawing, index) => ({
      id: `drawing:${textValue(drawing.id || index + 1)}`,
      category: 'drawings',
      kind: 'drawing',
      sourceId: textValue(drawing.id || index + 1),
      title: textValue(drawing.title || `${T(es, 'Plano', 'Drawing')} ${index + 1}`),
      subtitle: [drawing.id, drawing.type, drawing.status].filter(Boolean).join(' · '),
      source: drawing,
    }));
    const legends = [
      { id: 'legend:keynotes', category: 'legends', kind: 'table', title: T(es, 'Leyenda de notas clave', 'Keynote legend'), subtitle: `${safeArray((model && model.activeKeynotes) || doc.keynotes).length} ${T(es, 'notas', 'notes')}` },
      { id: 'legend:specifications', category: 'legends', kind: 'table', title: T(es, 'Especificaciones', 'Specifications'), subtitle: `${safeArray(doc.specifications).length} ${T(es, 'secciones', 'sections')}` },
    ];
    const schedules = [
      { id: 'schedule:elements', category: 'schedules', kind: 'table', title: T(es, 'Cuadro de elementos', 'Element schedule'), subtitle: `${currentElements.length || safeArray(model && model.elements).length} ${T(es, 'elementos', 'elements')}` },
      { id: 'schedule:materials', category: 'schedules', kind: 'table', title: T(es, 'MTO de materiales', 'Material takeoff'), subtitle: `${safeArray(model && model.materials).length} ${T(es, 'filas', 'rows')}` },
      { id: 'schedule:drawings', category: 'schedules', kind: 'table', title: T(es, 'Registro de planos', 'Drawing register'), subtitle: `${safeArray(doc.drawingIndex).length} ${T(es, 'planos', 'drawings')}` },
      { id: 'schedule:wbs', category: 'schedules', kind: 'table', title: 'WBS', subtitle: `${safeArray(laborScenario.wbs || doc.wbs).length} ${T(es, 'partidas', 'work packages')}` },
      { id: 'schedule:tasks', category: 'schedules', kind: 'table', title: T(es, 'Programa de tareas', 'Task schedule'), subtitle: `${safeArray(laborScenario.schedule || doc.schedule).length} ${T(es, 'tareas', 'tasks')}` },
      { id: 'schedule:labor', category: 'schedules', kind: 'table', title: T(es, 'Cuadro de mano de obra', 'Labor schedule'), subtitle: `${safeArray(doc.laborRoles).length} ${T(es, 'ocupaciones', 'occupations')}` },
    ];
    return drawings.concat(legends, schedules);
  }

  function makePlaced(contentId, width) {
    return { instanceId: uid('item'), contentId, width: width === 'half' ? 'half' : 'full' };
  }

  function makeSheet(number, title, items) {
    return {
      id: uid('sheet'),
      number,
      title,
      size: 'Tabloid',
      orientation: 'landscape',
      revision: '0',
      items: safeArray(items),
    };
  }

  function nextSheetNumber(sheets) {
    const used = new Set(safeArray(sheets).map(sheet => textValue(sheet.number).trim().toLowerCase()));
    let index = 1;
    while (used.has(`s-${String(index).padStart(3, '0')}`)) index += 1;
    return `S-${String(index).padStart(3, '0')}`;
  }

  function copySheetNumber(sourceNumber, sheets) {
    const base = textValue(sourceNumber || 'S').trim();
    const used = new Set(safeArray(sheets).map(sheet => textValue(sheet.number).trim().toLowerCase()));
    let index = 1;
    let candidate = `${base}-C`;
    while (used.has(candidate.toLowerCase())) { index += 1; candidate = `${base}-C${index}`; }
    return candidate;
  }

  function createDefaultLayout(model, lang) {
    const es = lang === 'es';
    const drawings = createLibrary(model, lang).filter(item => item.kind === 'drawing');
    const first = drawings[0] && drawings[0].id;
    const second = drawings.find(item => /elev|section|secci|detail|detalle/i.test(`${item.title} ${item.subtitle}`)) || drawings[1];
    const documentationItems = [];
    if (first) documentationItems.push(makePlaced(first, 'full'));
    if (second && second.id !== first) documentationItems.push(makePlaced(second.id, 'half'));
    documentationItems.push(makePlaced('legend:keynotes', second && second.id !== first ? 'half' : 'full'));
    return {
      version: 1,
      sheets: [
        makeSheet('G-001', T(es, 'Documentación general del modelo', 'General model documentation'), documentationItems),
        makeSheet('Q-001', T(es, 'Cuadros y cantidades', 'Schedules and quantities'), [
          makePlaced('schedule:materials', 'full'),
          makePlaced('schedule:elements', 'half'),
          makePlaced('schedule:drawings', 'half'),
        ]),
      ],
    };
  }

  function normalizeLayout(value, model, lang) {
    if (!value || !Array.isArray(value.sheets) || !value.sheets.length) return createDefaultLayout(model, lang);
    const sheets = value.sheets.map((sheet, index) => ({
      id: textValue(sheet.id || uid('sheet')),
      number: textValue(sheet.number || `S-${String(index + 1).padStart(3, '0')}`),
      title: textValue(sheet.title || T(lang === 'es', 'Hoja sin título', 'Untitled sheet')),
      size: PAGE_SIZES[sheet.size] ? sheet.size : 'Tabloid',
      orientation: sheet.orientation === 'portrait' ? 'portrait' : 'landscape',
      revision: textValue(sheet.revision == null ? '0' : sheet.revision),
      items: safeArray(sheet.items).filter(item => item && item.contentId).map(item => ({
        instanceId: textValue(item.instanceId || uid('item')),
        contentId: textValue(item.contentId),
        width: item.width === 'half' ? 'half' : 'full',
      })),
    }));
    return { version: 1, sheets };
  }

  function projectionSetup(content, model) {
    const projection = projectionOf(model);
    const source = safeArray(projection && projection.objects).filter(item => item && item.bounds && Array.isArray(item.bounds.min) && Array.isArray(item.bounds.max));
    const drawingText = `${textValue(content && content.sourceId)} ${textValue(content && content.title)} ${textValue(content && content.subtitle)}`.toLowerCase();
    let horizontal = 0;
    let vertical = 1;
    let cutAxis = -1;
    let objects = source;
    const filterDiscipline = pattern => {
      return source.filter(item => pattern.test(`${textValue(item.name)} ${textValue(item.ifcType)} ${textValue(item.objectType)}`));
    };
    if (/s-102|reinforcement and connection|refuerzo y conexi[oó]n/.test(drawingText)) objects = filterDiscipline(/reinforc|rebar|stirrup|dowel|mesh|footing|foundation/i);
    else if (/s-103|slab.*mesh|losa.*malla|isolation joint|junta.*aislamiento/.test(drawingText)) objects = filterDiscipline(/slab|plate|mesh|isolation joint|cmu|wall/i);
    else if (/c-101|foundation and floor subbase|subbase de fundaci[oó]n y piso/.test(drawingText)) objects = filterDiscipline(/subbase|footing|foundation|slab/i);
    else if (/c-102|natural soil|grass|site restoration|suelo natural|grama|restauraci[oó]n del sitio/.test(drawingText)) objects = filterDiscipline(/natural soil|backfill|grass/i);
    if (/transvers|secci[oó]n a-a|section a-a|yz/.test(drawingText)) { horizontal = 1; vertical = 2; cutAxis = 0; }
    else if (/elev|longitud|section|secci[oó]n|detail|detalle|xz/.test(drawingText)) { horizontal = 0; vertical = 2; cutAxis = 1; }
    if (/detail|detalle|connection|conexi[oó]n/.test(drawingText)) {
      objects = objects.filter(item => /dowel|stirrup|rebar|reinforc|grouted cmu core|isolation|mesh|footing/i.test(`${textValue(item.name)} ${textValue(item.ifcType)}`)).slice(0, 100);
      cutAxis = -1;
    } else if ((/section|secci[oó]n/.test(drawingText)) && source.length && cutAxis >= 0) {
      const projectionBounds = projection && projection.bounds;
      const axisMin = projectionBounds && projectionBounds.min ? Number(projectionBounds.min[cutAxis]) : Math.min(...source.map(item => Number(item.bounds.min[cutAxis])));
      const axisMax = projectionBounds && projectionBounds.max ? Number(projectionBounds.max[cutAxis]) : Math.max(...source.map(item => Number(item.bounds.max[cutAxis])));
      const position = (axisMin + axisMax) / 2;
      const tolerance = Math.max(0.02, Math.abs(axisMax - axisMin) * 0.015);
      objects = objects.filter(item => Number(item.bounds.min[cutAxis]) - tolerance <= position && Number(item.bounds.max[cutAxis]) + tolerance >= position);
    }
    return { projection, objects, horizontal, vertical, axisLabels: [['X', 'Y'], ['X', 'Z'], ['Y', 'Z']].find(pair => pair[0] === ['X', 'Y', 'Z'][horizontal] && pair[1] === ['X', 'Y', 'Z'][vertical]) || [['X', 'Y', 'Z'][horizontal], ['X', 'Y', 'Z'][vertical]] };
  }

  function objectFill(item) {
    const name = textValue(item.name);
    const type = textValue(item.ifcType);
    if (/grass/i.test(name)) return COLORS.grass;
    if (/foundation backfill|backfill/i.test(name)) return COLORS.fill;
    if (/natural soil/i.test(name)) return COLORS.soil;
    if (/subbase/i.test(name)) return '#a67c52';
    if (/REINFORC/i.test(type) || /rebar|stirrup|dowel|mesh/i.test(name)) return COLORS.steel;
    if (/WALL|BUILDINGELEMENTPART/i.test(type)) return COLORS.cmu;
    if (/SLAB|PLATE/i.test(type)) return COLORS.slab;
    return COLORS.concrete;
  }

  function boundsFor(objects, horizontal, vertical) {
    if (!objects.length) return null;
    const minH = Math.min(...objects.map(item => Number(item.bounds.min[horizontal])));
    const maxH = Math.max(...objects.map(item => Number(item.bounds.max[horizontal])));
    const minV = Math.min(...objects.map(item => Number(item.bounds.min[vertical])));
    const maxV = Math.max(...objects.map(item => Number(item.bounds.max[vertical])));
    if (![minH, maxH, minV, maxV].every(Number.isFinite)) return null;
    return { minH, maxH, minV, maxV, rangeH: Math.max(0.001, maxH - minH), rangeV: Math.max(0.001, maxV - minV) };
  }

  function DrawingPreview({ content, model, es }) {
    const setup = projectionSetup(content, model);
    const bounds = boundsFor(setup.objects, setup.horizontal, setup.vertical);
    if (!bounds) return <div style={{ display: 'grid', minHeight: 140, placeItems: 'center', padding: 12, color: 'var(--text-faint)', font: '600 10px/1.4 var(--font-sans)', textAlign: 'center' }}>{T(es, 'Vista pendiente: el IFC activo no contiene geometría proyectable.', 'Pending view: the active IFC contains no projectable geometry.')}</div>;
    const frame = { x: 20, y: 22, width: 520, height: 210 };
    const scale = Math.min(frame.width / bounds.rangeH, frame.height / bounds.rangeV);
    const offsetX = frame.x + (frame.width - bounds.rangeH * scale) / 2;
    const offsetY = frame.y + (frame.height - bounds.rangeV * scale) / 2;
    const objects = setup.objects.slice().sort((a, b) => (/soil|backfill|grass|subbase/i.test(textValue(a.name)) ? 0 : 1) - (/soil|backfill|grass|subbase/i.test(textValue(b.name)) ? 0 : 1));
    const notes = safeArray((model && model.activeKeynotes) || documentationOf(model).keynotes);
    const annotations = KEYNOTE_PATTERNS.map(([id, pattern]) => {
      const note = notes.find(row => textValue(row.id).toUpperCase() === id);
      const item = objects.find(candidate => pattern.test(`${textValue(candidate.name)} ${textValue(candidate.ifcType)}`));
      return note && item ? { id, item } : null;
    }).filter(Boolean).slice(0, 8);
    const datumVisible = setup.vertical === 2 && bounds.minV <= 0 && bounds.maxV >= 0;
    const datumY = offsetY + (bounds.maxV * scale);
    return <svg viewBox="0 0 560 270" role="img" aria-label={`${content.title}; ${objects.length} ${T(es, 'elementos IFC', 'IFC elements')}`} style={{ display: 'block', width: '100%', minHeight: 145 }}>
      <title>{content.title}</title>
      <desc>{T(es, 'Proyección vectorial regenerada del IFC activo.', 'Vector projection regenerated from the active IFC.')}</desc>
      <rect x="18" y="20" width="524" height="214" fill="#fbfdfe" stroke={COLORS.border} />
      {objects.map((item, index) => {
        const x = offsetX + (Number(item.bounds.min[setup.horizontal]) - bounds.minH) * scale;
        const y = offsetY + (bounds.maxV - Number(item.bounds.max[setup.vertical])) * scale;
        const width = Math.max(0.7, (Number(item.bounds.max[setup.horizontal]) - Number(item.bounds.min[setup.horizontal])) * scale);
        const height = Math.max(0.7, (Number(item.bounds.max[setup.vertical]) - Number(item.bounds.min[setup.vertical])) * scale);
        const steel = /REINFORC/i.test(textValue(item.ifcType)) || /rebar|stirrup|dowel|mesh/i.test(textValue(item.name));
        return <rect key={`${textValue(item.expressID)}-${index}`} x={x} y={y} width={width} height={height} fill={objectFill(item)} fillOpacity={steel ? 1 : 0.82} stroke={steel ? COLORS.steel : COLORS.ink} strokeWidth={steel ? 0.9 : 0.45}><title>{textValue(item.ifcType)} · {textValue(item.name)} · #{textValue(item.expressID)}</title></rect>;
      })}
      {datumVisible && <g><line x1="18" y1={datumY} x2="542" y2={datumY} stroke={COLORS.green} strokeDasharray="7 3" /><text x="24" y={datumY - 4} fontSize="8" fontWeight="700" fill={COLORS.green}>NSN ±0.00</text></g>}
      {annotations.map((annotation, index) => {
        const anchorX = offsetX + ((((Number(annotation.item.bounds.min[setup.horizontal]) + Number(annotation.item.bounds.max[setup.horizontal])) / 2) - bounds.minH) * scale);
        const anchorY = offsetY + ((bounds.maxV - ((Number(annotation.item.bounds.min[setup.vertical]) + Number(annotation.item.bounds.max[setup.vertical])) / 2)) * scale);
        const right = index % 2 === 1;
        const tagX = right ? 525 : 35;
        const tagY = 36 + Math.floor(index / 2) * 47;
        return <g key={annotation.id}><line x1={anchorX} y1={anchorY} x2={tagX} y2={tagY} stroke={COLORS.steel} strokeWidth="0.7" /><circle cx={tagX} cy={tagY} r="10" fill="#fff" stroke={COLORS.steel} /><text x={tagX} y={tagY + 2.8} textAnchor="middle" fontSize="7" fontWeight="700" fill={COLORS.ink}>{annotation.id}</text></g>;
      })}
      <g stroke={COLORS.ink} strokeWidth="0.5" fill="none">
        <line x1={offsetX} y1={Math.min(offsetY + bounds.rangeV * scale + 14, 240)} x2={offsetX + bounds.rangeH * scale} y2={Math.min(offsetY + bounds.rangeV * scale + 14, 240)} />
        <line x1={offsetX} y1={Math.min(offsetY + bounds.rangeV * scale + 10, 236)} x2={offsetX} y2={Math.min(offsetY + bounds.rangeV * scale + 18, 244)} />
        <line x1={offsetX + bounds.rangeH * scale} y1={Math.min(offsetY + bounds.rangeV * scale + 10, 236)} x2={offsetX + bounds.rangeH * scale} y2={Math.min(offsetY + bounds.rangeV * scale + 18, 244)} />
      </g>
      <text x={(offsetX + bounds.rangeH * scale) / 2} y={Math.min(offsetY + bounds.rangeV * scale + 9, 234)} textAnchor="middle" fontSize="7" fontWeight="700" fill={COLORS.ink}>{fmtMetric(bounds.rangeH)}</text>
      <text x="20" y="251" fontSize="8" fill={COLORS.muted}>{setup.axisLabels.join(' / ')} · {objects.length} {T(es, 'elementos proyectados', 'projected elements')} · {fmtMetric(bounds.rangeH)} × {fmtMetric(bounds.rangeV)}</text>
      <text x="540" y="251" textAnchor="end" fontSize="8" fontWeight="700" fill={COLORS.ink}>{T(es, 'DERIVADO DEL MODELO · DIMENSIONAL', 'MODEL-DERIVED · DIMENSIONED')}</text>
    </svg>;
  }

  function TablePreview({ model, content, es }) {
    const table = tableDefinition(model, content.id, es);
    const rows = table.rows.slice(0, 7);
    return <div style={{ overflow: 'hidden', padding: '5px 7px 8px' }}>
      <table style={{ width: '100%', borderCollapse: 'collapse', tableLayout: 'fixed', font: '500 7px/1.25 var(--font-sans)', color: 'var(--text-body)' }}>
        <thead><tr>{table.columns.map((column, index) => <th key={`${column}-${index}`} style={{ width: `${table.weights[index] / table.weights.reduce((sum, value) => sum + value, 0) * 100}%`, padding: '4px', border: '1px solid #aab7c2', background: '#e7edf1', color: COLORS.ink, textAlign: 'left', overflowWrap: 'anywhere' }}>{column}</th>)}</tr></thead>
        <tbody>{rows.map((row, rowIndex) => <tr key={rowIndex}>{table.columns.map((column, columnIndex) => <td key={`${rowIndex}-${columnIndex}`} style={{ padding: '3px 4px', border: '1px solid #cbd5dc', verticalAlign: 'top', overflow: 'hidden', textOverflow: 'ellipsis' }}>{textValue(row[columnIndex])}</td>)}</tr>)}</tbody>
      </table>
      {table.rows.length > rows.length && <div style={{ marginTop: 4, color: 'var(--text-faint)', font: '600 7px/1.2 var(--font-sans)' }}>+{table.rows.length - rows.length} {T(es, 'filas adicionales', 'additional rows')}</div>}
      {!table.rows.length && <div style={{ padding: 14, textAlign: 'center', color: 'var(--text-faint)', font: '600 9px/1.3 var(--font-sans)' }}>{T(es, 'Sin datos en el modelo activo.', 'No data in the active model.')}</div>}
    </div>;
  }

  function ContentCard({ item, content, model, es, selected, onSelect, onRemove, onResize, onMove, onDragStart, onDrop }) {
    if (!content) return null;
    return <article
      draggable="true"
      tabIndex="0"
      aria-label={`${content.sourceId ? `${content.sourceId} · ` : ''}${content.title}. ${T(es, 'Presione Enter para seleccionar.', 'Press Enter to select.')}`}
      onDragStart={event => onDragStart(event, item.instanceId)}
      onDragOver={event => event.preventDefault()}
      onDrop={event => onDrop(event, item.instanceId)}
      onClick={() => onSelect(item.instanceId)}
      onKeyDown={event => { if (event.target !== event.currentTarget) return; if (event.key === 'Enter' || event.key === ' ') { event.preventDefault(); onSelect(item.instanceId); } }}
      style={{ gridColumn: item.width === 'half' ? 'span 1' : '1 / -1', minWidth: 0, border: `1.5px solid ${selected ? COLORS.amber : '#aab7c2'}`, borderRadius: 2, background: '#fff', boxShadow: selected ? '0 0 0 2px rgba(201,122,32,.18)' : 'none', overflow: 'hidden', cursor: 'pointer' }}
    >
      <header style={{ display: 'flex', alignItems: 'center', gap: 6, minHeight: 28, padding: '4px 6px', borderBottom: '1px solid #ccd5dc', background: selected ? COLORS.amberLight : '#f3f6f8' }}>
        <span aria-hidden="true" title={T(es, 'Arrastrar para ordenar', 'Drag to reorder')} style={{ color: COLORS.muted, cursor: 'grab' }}>⋮⋮</span>
        <strong style={{ minWidth: 0, flex: 1, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap', color: COLORS.ink, font: '700 8px/1.2 var(--font-sans)' }}>{content.sourceId ? `${content.sourceId} · ` : ''}{content.title}</strong>
        <button type="button" onClick={event => { event.stopPropagation(); onMove(-1); }} aria-label={T(es, 'Mover contenido hacia arriba', 'Move content up')} style={miniButtonStyle}>↑</button>
        <button type="button" onClick={event => { event.stopPropagation(); onMove(1); }} aria-label={T(es, 'Mover contenido hacia abajo', 'Move content down')} style={miniButtonStyle}>↓</button>
        <button type="button" onClick={event => { event.stopPropagation(); onResize(); }} aria-label={T(es, 'Alternar ancho', 'Toggle width')} style={{ ...miniButtonStyle, minWidth: 31 }}>{item.width === 'half' ? '½' : '1/1'}</button>
        <button type="button" onClick={event => { event.stopPropagation(); onRemove(); }} aria-label={T(es, 'Quitar contenido', 'Remove content')} style={{ ...miniButtonStyle, color: '#a63232' }}>×</button>
      </header>
      {content.kind === 'drawing' ? <DrawingPreview content={content} model={model} es={es} /> : <TablePreview content={content} model={model} es={es} />}
    </article>;
  }

  const miniButtonStyle = { minWidth: 24, height: 22, padding: '0 4px', border: '1px solid #aab7c2', borderRadius: 3, background: '#fff', color: COLORS.ink, font: '700 10px/1 var(--font-sans)', cursor: 'pointer' };
  const fieldStyle = { width: '100%', minHeight: 34, border: '1px solid var(--border-default)', borderRadius: 4, background: 'var(--bg-surface)', color: 'var(--text-body)', padding: '5px 7px', font: '500 11px/1.3 var(--font-sans)' };
  const primaryButtonStyle = { minHeight: 35, padding: '7px 11px', border: 0, borderRadius: 4, background: 'var(--amber-600)', color: '#fff', font: '700 10px/1 var(--font-sans)', cursor: 'pointer' };
  const outlineButtonStyle = { minHeight: 32, padding: '6px 9px', border: '1px solid var(--border-default)', borderRadius: 4, background: 'var(--bg-surface)', color: 'var(--text-body)', font: '700 9px/1 var(--font-sans)', cursor: 'pointer' };
  const panelStyle = { minWidth: 0, padding: 11, border: '1px solid var(--border-subtle)', borderRadius: 'var(--radius-sm)', background: 'var(--bg-sunken)' };
  const labelStyle = { display: 'grid', gap: 4, color: 'var(--text-faint)', font: '600 9px/1.2 var(--font-sans)' };

  function SheetPaper({ sheet, model, libraryMap, es, selectedItemId, handlers }) {
    const dimensions = getPageDimensions(sheet.size, sheet.orientation);
    return <div className="hp-ifc-layout-sheet-preview" style={{ width: '100%', maxWidth: sheet.orientation === 'portrait' ? 670 : 980, margin: '0 auto' }}>
      <div style={{ position: 'relative', width: '100%', aspectRatio: `${dimensions.width} / ${dimensions.height}`, padding: '18px 18px 76px', border: '1px solid #93a1ad', background: '#fff', boxShadow: '0 12px 28px rgba(15,23,42,.14)', overflow: 'hidden' }}>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2,minmax(0,1fr))', alignContent: 'start', gap: 8, height: '100%', overflow: 'auto' }}>
          {sheet.items.map((item, index) => <ContentCard
            key={item.instanceId}
            item={item}
            content={libraryMap[item.contentId]}
            model={model}
            es={es}
            selected={selectedItemId === item.instanceId}
            onSelect={handlers.selectItem}
            onRemove={() => handlers.removeItem(item.instanceId)}
            onResize={() => handlers.resizeItem(item.instanceId)}
            onMove={delta => handlers.moveItemWithin(item.instanceId, delta)}
            onDragStart={(event, instanceId) => handlers.dragStart(event, instanceId)}
            onDrop={(event, targetId) => handlers.dropItem(event, targetId, index)}
          />)}
          {!sheet.items.length && <button type="button" onClick={handlers.focusLibrary} style={{ gridColumn: '1/-1', minHeight: 210, border: '2px dashed #b8c3cc', borderRadius: 3, background: '#f8fafb', color: COLORS.muted, font: '700 11px/1.5 var(--font-sans)', cursor: 'pointer' }}>{T(es, 'Hoja vacía. Seleccione un plano, leyenda o cuadro de la biblioteca.', 'Empty sheet. Select a drawing, legend, or schedule from the library.')}</button>}
        </div>
        <div style={{ position: 'absolute', left: 18, right: 18, bottom: 16, height: 49, display: 'grid', gridTemplateColumns: 'minmax(0,1.8fr) minmax(150px,.9fr) 82px', border: `1.5px solid ${COLORS.ink}`, color: COLORS.ink, font: '600 7px/1.2 var(--font-sans)' }}>
          <div style={{ minWidth: 0, padding: '5px 7px', borderRight: `1px solid ${COLORS.ink}` }}><strong style={{ display: 'block', fontSize: 10, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{projectNameOf(model)}</strong><span>{T(es, 'DERIVADO DEL MODELO · CONCEPTO · NO APTO PARA CONSTRUCCIÓN', 'MODEL-DERIVED · CONCEPT · NOT FOR CONSTRUCTION')}</span></div>
          <div style={{ minWidth: 0, padding: '5px 7px', borderRight: `1px solid ${COLORS.ink}` }}><strong style={{ display: 'block', fontSize: 9, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{sheet.title}</strong><span>{pageLabel(sheet, es)} · NTS · Rev. {sheet.revision || '0'}</span></div>
          <div style={{ display: 'grid', placeItems: 'center', padding: 4, background: COLORS.ink, color: '#fff', fontSize: 14 }}>{sheet.number}</div>
        </div>
      </div>
    </div>;
  }

  function hexRgb(hex) {
    const value = textValue(hex).replace('#', '');
    return [parseInt(value.slice(0, 2), 16), parseInt(value.slice(2, 4), 16), parseInt(value.slice(4, 6), 16)];
  }

  function setPdfColor(doc, method, hex) {
    const rgb = hexRgb(hex);
    doc[method](rgb[0], rgb[1], rgb[2]);
  }

  function truncatePdf(doc, value, width) {
    const source = pdfText(value);
    if (doc.getTextWidth(source) <= width) return source;
    let result = source;
    while (result.length > 1 && doc.getTextWidth(`${result}...`) > width) result = result.slice(0, -1);
    return `${result.trim()}...`;
  }

  function drawPdfTable(doc, model, content, es, x, y, width, height) {
    const table = tableDefinition(model, content.id, es);
    const totalWeight = table.weights.reduce((sum, value) => sum + value, 0);
    const headerHeight = 13;
    const rowHeight = 12;
    const maxRows = Math.max(0, Math.floor((height - headerHeight - 14) / rowHeight));
    let cursor = x;
    doc.setFont('helvetica', 'bold'); doc.setFontSize(7);
    table.columns.forEach((column, index) => {
      const columnWidth = width * table.weights[index] / totalWeight;
      doc.setFillColor(229, 236, 241); doc.setDrawColor(148, 163, 184);
      doc.rect(cursor, y, columnWidth, headerHeight, 'FD');
      doc.setTextColor(24, 48, 66);
      doc.text(truncatePdf(doc, column, columnWidth - 6), cursor + 3, y + 9);
      cursor += columnWidth;
    });
    doc.setFont('helvetica', 'normal'); doc.setFontSize(7);
    table.rows.slice(0, maxRows).forEach((row, rowIndex) => {
      cursor = x;
      table.columns.forEach((column, columnIndex) => {
        const columnWidth = width * table.weights[columnIndex] / totalWeight;
        doc.setDrawColor(190, 201, 210);
        doc.rect(cursor, y + headerHeight + rowIndex * rowHeight, columnWidth, rowHeight);
        doc.setTextColor(44, 62, 75);
        doc.text(truncatePdf(doc, row[columnIndex], columnWidth - 6), cursor + 3, y + headerHeight + rowIndex * rowHeight + 8);
        cursor += columnWidth;
      });
    });
    if (!table.rows.length) {
      doc.setTextColor(100, 116, 139); doc.text(pdfText(T(es, 'Sin datos en el modelo activo.', 'No data in the active model.')), x + 4, y + headerHeight + 12);
    } else if (table.rows.length > maxRows) {
      doc.setFont('helvetica', 'bold'); doc.setTextColor(100, 116, 139);
      doc.text(`+${table.rows.length - maxRows} ${pdfText(T(es, 'filas adicionales', 'additional rows'))}`, x + 3, y + height - 3);
    }
  }

  function drawPdfProjection(doc, model, content, es, x, y, width, height) {
    const setup = projectionSetup(content, model);
    const bounds = boundsFor(setup.objects, setup.horizontal, setup.vertical);
    doc.setDrawColor(148, 163, 184); doc.setFillColor(250, 252, 253); doc.rect(x, y, width, height, 'FD');
    if (!bounds) {
      doc.setFont('helvetica', 'bold'); doc.setFontSize(8); doc.setTextColor(100, 116, 139);
      doc.text(pdfText(T(es, 'Vista pendiente: sin geometría IFC proyectable.', 'Pending view: no projectable IFC geometry.')), x + width / 2, y + height / 2, { align: 'center' });
      return;
    }
    const pad = Math.max(7, Math.min(18, width * 0.025));
    const footer = 16;
    const drawW = Math.max(1, width - pad * 2);
    const drawH = Math.max(1, height - pad * 2 - footer);
    const scale = Math.min(drawW / bounds.rangeH, drawH / bounds.rangeV);
    const offsetX = x + pad + (drawW - bounds.rangeH * scale) / 2;
    const offsetY = y + pad + (drawH - bounds.rangeV * scale) / 2;
    const objects = setup.objects.slice().sort((a, b) => (/soil|backfill|grass|subbase/i.test(textValue(a.name)) ? 0 : 1) - (/soil|backfill|grass|subbase/i.test(textValue(b.name)) ? 0 : 1));
    objects.forEach(item => {
      const rx = offsetX + (Number(item.bounds.min[setup.horizontal]) - bounds.minH) * scale;
      const ry = offsetY + (bounds.maxV - Number(item.bounds.max[setup.vertical])) * scale;
      const rw = Math.max(0.45, (Number(item.bounds.max[setup.horizontal]) - Number(item.bounds.min[setup.horizontal])) * scale);
      const rh = Math.max(0.45, (Number(item.bounds.max[setup.vertical]) - Number(item.bounds.min[setup.vertical])) * scale);
      const steel = /REINFORC/i.test(textValue(item.ifcType)) || /rebar|stirrup|dowel|mesh/i.test(textValue(item.name));
      setPdfColor(doc, 'setFillColor', objectFill(item));
      setPdfColor(doc, 'setDrawColor', steel ? COLORS.steel : COLORS.ink);
      doc.setLineWidth(steel ? 0.65 : 0.25);
      doc.rect(rx, ry, rw, rh, 'FD');
    });
    if (setup.vertical === 2 && bounds.minV <= 0 && bounds.maxV >= 0) {
      const datumY = offsetY + bounds.maxV * scale;
      setPdfColor(doc, 'setDrawColor', COLORS.green); doc.setLineWidth(0.6); doc.setLineDashPattern([5, 3], 0); doc.line(x + pad, datumY, x + width - pad, datumY); doc.setLineDashPattern([], 0);
      doc.setFont('helvetica', 'bold'); doc.setFontSize(7); doc.setTextColor(47, 118, 83); doc.text('NSN +/-0.00', x + pad + 2, datumY - 3);
    }
    const notes = safeArray((model && model.activeKeynotes) || documentationOf(model).keynotes);
    const annotations = KEYNOTE_PATTERNS.map(([id, pattern]) => {
      const note = notes.find(row => textValue(row.id).toUpperCase() === id);
      const item = objects.find(candidate => pattern.test(`${textValue(candidate.name)} ${textValue(candidate.ifcType)}`));
      return note && item ? { id, item } : null;
    }).filter(Boolean).slice(0, height < 120 ? 4 : 8);
    annotations.forEach((annotation, index) => {
      const anchorX = offsetX + ((((Number(annotation.item.bounds.min[setup.horizontal]) + Number(annotation.item.bounds.max[setup.horizontal])) / 2) - bounds.minH) * scale);
      const anchorY = offsetY + ((bounds.maxV - ((Number(annotation.item.bounds.min[setup.vertical]) + Number(annotation.item.bounds.max[setup.vertical])) / 2)) * scale);
      const right = index % 2 === 1;
      const tagX = right ? x + width - pad - 8 : x + pad + 8;
      const tagY = y + pad + 8 + Math.floor(index / 2) * Math.max(15, Math.min(27, (drawH - 16) / Math.max(1, Math.ceil(annotations.length / 2))));
      setPdfColor(doc, 'setDrawColor', COLORS.steel); doc.setLineWidth(0.4); doc.line(anchorX, anchorY, tagX, tagY); doc.setFillColor(255, 255, 255); doc.circle(tagX, tagY, 7, 'FD');
      doc.setFont('helvetica', 'bold'); doc.setFontSize(7.5); doc.setTextColor(24, 48, 66); doc.text(annotation.id, tagX, tagY + 2.4, { align: 'center' });
    });
    setPdfColor(doc, 'setDrawColor', COLORS.ink); doc.setLineWidth(0.5); const dimY = Math.min(offsetY + bounds.rangeV * scale + 12, y + height - 8);
    doc.line(offsetX, dimY, offsetX + bounds.rangeH * scale, dimY); doc.line(offsetX, dimY - 4, offsetX, dimY + 4); doc.line(offsetX + bounds.rangeH * scale, dimY - 4, offsetX + bounds.rangeH * scale, dimY + 4);
    doc.setFont('helvetica', 'bold'); doc.setFontSize(6.5); doc.setTextColor(24, 48, 66);
    doc.text(fmtMetric(bounds.rangeH), offsetX + bounds.rangeH * scale / 2, dimY - 4, { align: 'center' });
    doc.setFont('helvetica', 'bold'); doc.setFontSize(7); doc.setTextColor(100, 116, 139);
    doc.text(`${setup.axisLabels.join(' / ')} · ${objects.length} ${pdfText(T(es, 'elementos', 'elements'))} · ${fmtMetric(bounds.rangeH)} × ${fmtMetric(bounds.rangeV)}`, x + pad, y + height - 5);
  }

  function packRows(items) {
    const rows = [];
    let current = [];
    items.forEach(item => {
      if (item.width !== 'half') {
        if (current.length) rows.push(current);
        rows.push([item]); current = [];
      } else {
        current.push(item);
        if (current.length === 2) { rows.push(current); current = []; }
      }
    });
    if (current.length) rows.push(current);
    return rows;
  }

  function pdfSheetMetrics(sheet) {
    const page = getPageDimensions(sheet.size, sheet.orientation);
    const scaleFactor = Math.sqrt((page.width * page.height) / (792 * 1224));
    const margin = clamp(30 * scaleFactor, 26, 54);
    const titleBlock = clamp(50 * scaleFactor, 48, 72);
    const headerHeight = clamp(24 * scaleFactor, 22, 34);
    const gap = clamp(8 * scaleFactor, 7, 13);
    const contentTop = margin + headerHeight;
    const contentBottom = page.height - margin - titleBlock - 8;
    return { page, scaleFactor, margin, titleBlock, headerHeight, gap, contentTop, contentBottom, availableHeight: Math.max(1, contentBottom - contentTop) };
  }

  function validateLayout(model, rawLayout, lang) {
    const es = lang === 'es';
    const layout = normalizeLayout(rawLayout, model, lang);
    const rawSheets = rawLayout && Array.isArray(rawLayout.sheets) ? rawLayout.sheets : [];
    const libraryMap = Object.fromEntries(createLibrary(model, lang).map(item => [item.id, item]));
    const issues = [];
    const numberCounts = layout.sheets.reduce((result, sheet) => {
      const key = textValue(sheet.number).trim().toLowerCase();
      result[key] = Number(result[key] || 0) + 1;
      return result;
    }, {});
    layout.sheets.forEach((sheet, sheetIndex) => {
      const numberKey = textValue(sheet.number).trim().toLowerCase();
      const rawSheet = rawSheets[sheetIndex];
      if (rawSheet && Object.prototype.hasOwnProperty.call(rawSheet, 'number') && !textValue(rawSheet.number).trim()) issues.push({ sheetId: sheet.id, code: 'blank-number', message: `${T(es, 'Hoja', 'Sheet')} ${sheetIndex + 1}: ${T(es, 'escriba un número de hoja', 'enter a sheet number')}.` });
      if (numberCounts[numberKey] > 1) issues.push({ sheetId: sheet.id, code: 'duplicate-number', message: `${sheet.number}: ${T(es, 'el número de hoja está duplicado', 'the sheet number is duplicated')}.` });
      const missing = sheet.items.filter(item => !libraryMap[item.contentId]);
      if (missing.length) issues.push({ sheetId: sheet.id, code: 'missing-content', message: `${sheet.number}: ${missing.length} ${T(es, 'referencias ya no existen en el proyecto activo', 'references no longer exist in the active project')}.` });
      const rows = packRows(sheet.items.filter(item => libraryMap[item.contentId]));
      if (!rows.length) return;
      const metrics = pdfSheetMetrics(sheet);
      const rowHeight = (metrics.availableHeight - metrics.gap * Math.max(0, rows.length - 1)) / rows.length;
      if (rowHeight < 56) {
        issues.push({ sheetId: sheet.id, code: 'sheet-overflow', message: `${sheet.number}: ${T(es, 'demasiados contenidos para el área imprimible; muévalos a otra hoja', 'too many items for the printable area; move them to another sheet')}.` });
        return;
      }
      rows.forEach(row => row.forEach(item => {
        const content = libraryMap[item.contentId];
        if (!content || content.kind !== 'table') return;
        const table = tableDefinition(model, content.id, es);
        const tableHeight = Math.max(10, rowHeight - 24);
        const capacity = Math.max(0, Math.floor((tableHeight - 13 - 14) / 12));
        if (table.rows.length > capacity) issues.push({
          sheetId: sheet.id,
          code: 'table-overflow',
          message: `${sheet.number}: ${content.title} ${T(es, `necesita espacio para ${table.rows.length} filas y solo caben ${capacity}`, `needs room for ${table.rows.length} rows and only ${capacity} fit`)}.`,
        });
      }));
    });
    return issues;
  }

  function drawPdfContentCard(doc, model, content, es, x, y, width, height) {
    doc.setDrawColor(100, 116, 139); doc.setLineWidth(0.6); doc.rect(x, y, width, height);
    doc.setFillColor(240, 244, 247); doc.rect(x, y, width, 16, 'F');
    doc.setFont('helvetica', 'bold'); doc.setFontSize(8); doc.setTextColor(24, 48, 66);
    const header = `${content.sourceId ? `${content.sourceId} · ` : ''}${content.title}`;
    doc.text(truncatePdf(doc, header, width - 9), x + 4, y + 11);
    const innerX = x + 4; const innerY = y + 20; const innerW = width - 8; const innerH = Math.max(10, height - 24);
    if (content.kind === 'drawing') drawPdfProjection(doc, model, content, es, innerX, innerY, innerW, innerH);
    else drawPdfTable(doc, model, content, es, innerX, innerY, innerW, innerH);
  }

  function drawPdfTitleBlock(doc, model, sheet, es, pageWidth, pageHeight, margin, blockHeight) {
    const y = pageHeight - margin - blockHeight;
    const projectWidth = (pageWidth - margin * 2) * 0.55;
    const sheetWidth = (pageWidth - margin * 2) * 0.29;
    const numberWidth = pageWidth - margin * 2 - projectWidth - sheetWidth;
    doc.setDrawColor(24, 48, 66); doc.setLineWidth(1); doc.rect(margin, y, pageWidth - margin * 2, blockHeight);
    doc.line(margin + projectWidth, y, margin + projectWidth, y + blockHeight);
    doc.line(margin + projectWidth + sheetWidth, y, margin + projectWidth + sheetWidth, y + blockHeight);
    doc.setFont('helvetica', 'bold'); doc.setFontSize(10); doc.setTextColor(24, 48, 66);
    doc.text(truncatePdf(doc, projectNameOf(model), projectWidth - 12), margin + 6, y + 14);
    doc.setFont('helvetica', 'normal'); doc.setFontSize(7.2);
    doc.text(pdfText(T(es, 'DERIVADO DEL MODELO · CONCEPTO · NO APTO PARA CONSTRUCCIÓN', 'MODEL-DERIVED · CONCEPT · NOT FOR CONSTRUCTION')), margin + 6, y + 27);
    doc.text(`IFC SHA-256 ${pdfText(ifcHashOf(model).slice(0, 16))} · ${new Date().toISOString().slice(0, 10)}`, margin + 6, y + 39);
    doc.setFont('helvetica', 'bold'); doc.setFontSize(8.5);
    doc.text(truncatePdf(doc, sheet.title, sheetWidth - 12), margin + projectWidth + 6, y + 13);
    doc.setFont('helvetica', 'normal'); doc.setFontSize(7.2);
    doc.text(truncatePdf(doc, pageLabel(sheet, es), sheetWidth - 12), margin + projectWidth + 6, y + 26);
    doc.text(truncatePdf(doc, `NTS · Rev. ${pdfText(sheet.revision || '0')}`, sheetWidth - 12), margin + projectWidth + 6, y + 39);
    doc.setFillColor(24, 48, 66); doc.rect(margin + projectWidth + sheetWidth, y, numberWidth, blockHeight, 'F');
    doc.setFont('helvetica', 'bold');
    let numberFontSize = clamp(numberWidth * 0.12, 11, 18);
    doc.setFontSize(numberFontSize);
    const printableNumber = pdfText(sheet.number);
    const measuredNumber = Math.max(1, doc.getTextWidth(printableNumber));
    if (measuredNumber > numberWidth - 10) numberFontSize = Math.max(7, numberFontSize * (numberWidth - 10) / measuredNumber);
    doc.setFontSize(numberFontSize); doc.setTextColor(255, 255, 255);
    doc.text(truncatePdf(doc, printableNumber, numberWidth - 10), margin + projectWidth + sheetWidth + numberWidth / 2, y + blockHeight / 2 + numberFontSize * 0.32, { align: 'center' });
  }

  function buildLayoutPdf(model, rawLayout, lang) {
    if (!window.jspdf || !window.jspdf.jsPDF) throw new Error(lang === 'es' ? 'El generador PDF no está disponible.' : 'The PDF generator is unavailable.');
    const es = lang === 'es';
    const layout = normalizeLayout(rawLayout, model, lang);
    const issues = validateLayout(model, rawLayout, lang);
    if (issues.length) throw new Error(`${T(es, 'Corrija la composición antes de exportar:', 'Fix the composition before exporting:')} ${issues.slice(0, 3).map(issue => issue.message).join(' ')}`);
    const firstSheet = layout.sheets[0];
    const firstSize = PAGE_SIZES[firstSheet.size] || PAGE_SIZES.Tabloid;
    const jsPDF = window.jspdf.jsPDF;
    const doc = new jsPDF({ unit: 'pt', format: [firstSize.width, firstSize.height], orientation: firstSheet.orientation, compress: true, putOnlyUsedFonts: true });
    const libraryMap = Object.fromEntries(createLibrary(model, lang).map(item => [item.id, item]));
    layout.sheets.forEach((sheet, pageIndex) => {
      const base = PAGE_SIZES[sheet.size] || PAGE_SIZES.Tabloid;
      if (pageIndex > 0) doc.addPage([base.width, base.height], sheet.orientation);
      const metrics = pdfSheetMetrics(sheet);
      const { page, scaleFactor, margin, titleBlock, headerHeight, gap, contentTop, contentBottom, availableHeight } = metrics;
      doc.setDrawColor(24, 48, 66); doc.setLineWidth(0.8); doc.rect(margin, margin, page.width - margin * 2, page.height - margin * 2);
      doc.setFont('helvetica', 'bold'); doc.setFontSize(clamp(10 * scaleFactor, 9, 13)); doc.setTextColor(24, 48, 66);
      const pageMarker = pdfText(`${T(es, 'Hoja', 'Sheet')} ${pageIndex + 1}/${layout.sheets.length}`);
      const markerWidth = doc.getTextWidth(pageMarker);
      doc.text(truncatePdf(doc, `${sheet.number} · ${sheet.title}`, page.width - margin * 2 - markerWidth - 24), margin + 6, margin + 14);
      doc.setFont('helvetica', 'normal'); doc.setFontSize(7.2); doc.setTextColor(100, 116, 139);
      doc.text(pageMarker, page.width - margin - 6, margin + 14, { align: 'right' });
      const rows = packRows(sheet.items.filter(item => libraryMap[item.contentId]));
      const rowHeight = rows.length ? (availableHeight - gap * Math.max(0, rows.length - 1)) / rows.length : availableHeight;
      rows.forEach((row, rowIndex) => {
        const y = contentTop + rowIndex * (rowHeight + gap);
        const availableWidth = page.width - margin * 2;
        const cardWidth = row.length === 2 ? (availableWidth - gap) / 2 : availableWidth;
        row.forEach((item, columnIndex) => drawPdfContentCard(doc, model, libraryMap[item.contentId], es, margin + columnIndex * (cardWidth + gap), y, cardWidth, rowHeight));
      });
      if (!rows.length) {
        doc.setDrawColor(148, 163, 184); doc.setLineDashPattern([8, 4], 0); doc.rect(margin + 8, contentTop + 8, page.width - margin * 2 - 16, Math.max(40, availableHeight - 16)); doc.setLineDashPattern([], 0);
        doc.setFont('helvetica', 'bold'); doc.setFontSize(10); doc.setTextColor(100, 116, 139); doc.text(pdfText(T(es, 'HOJA VACÍA', 'EMPTY SHEET')), page.width / 2, contentTop + availableHeight / 2, { align: 'center' });
      }
      drawPdfTitleBlock(doc, model, sheet, es, page.width, page.height, margin, titleBlock);
    });
    doc.setProperties({
      title: pdfText(`${projectNameOf(model)} - OpenBIM layout`),
      subject: pdfText(T(es, 'Composición conceptual derivada del modelo IFC', 'Conceptual composition derived from the IFC model')),
      author: 'HP-23 ARL-89 IFC Visor',
      creator: 'HP-23 ARL-89 IFC Visor',
      keywords: 'IFC, OpenBIM, layout, drawings, schedules',
    });
    return doc;
  }

  function downloadLayoutPdf(model, layout, lang) {
    const doc = buildLayoutPdf(model, layout, lang);
    const slug = projectNameOf(model).toLowerCase().replace(/[^a-z0-9áéíóúñü]+/gi, '-').replace(/^-|-$/g, '') || 'ifc-project';
    doc.save(`${slug}-openbim-layout.pdf`);
    return doc;
  }

  function IfcOpenBimLayout({ model, lang }) {
    const es = lang === 'es';
    const storageKey = useMemo(() => storageKeyFor(model), [model && model.id, ifcHashOf(model)]);
    const library = useMemo(() => createLibrary(model, lang), [model, lang, projectionOf(model), model && model.activeKeynotes, model && model.activeLaborScenario]);
    const libraryMap = useMemo(() => Object.fromEntries(library.map(item => [item.id, item])), [library]);
    const [layout, setLayout] = useState(() => createDefaultLayout(model, lang));
    const [activeSheetId, setActiveSheetId] = useState('');
    const [selectedItemId, setSelectedItemId] = useState('');
    const [search, setSearch] = useState('');
    const [readyKey, setReadyKey] = useState('');
    const [message, setMessage] = useState('');
    const issues = useMemo(() => validateLayout(model, layout, lang), [model, layout, lang, model && model.activeLaborScenario, model && model.activeKeynotes]);

    useEffect(() => {
      let next = createDefaultLayout(model, lang);
      try {
        const saved = JSON.parse(window.localStorage.getItem(storageKey) || 'null');
        if (saved) next = normalizeLayout(saved, model, lang);
      } catch (error) { /* Browser storage is optional. */ }
      setLayout(next);
      setActiveSheetId(next.sheets[0] ? next.sheets[0].id : '');
      setSelectedItemId('');
      setReadyKey(storageKey);
      setMessage('');
    }, [storageKey]);

    useEffect(() => {
      if (readyKey !== storageKey) return;
      try { window.localStorage.setItem(storageKey, JSON.stringify(layout)); } catch (error) { /* Browser storage is optional. */ }
      if (model) model.activeSheetLayout = layout;
    }, [layout, model, readyKey, storageKey]);

    const activeSheet = layout.sheets.find(sheet => sheet.id === activeSheetId) || layout.sheets[0];
    const selectedItem = activeSheet && activeSheet.items.find(item => item.instanceId === selectedItemId);
    const normalizedSearch = search.trim().toLowerCase();
    const visibleLibrary = library.filter(item => !normalizedSearch || `${item.title} ${item.subtitle} ${item.sourceId}`.toLowerCase().includes(normalizedSearch));
    const groups = [
      ['drawings', T(es, 'Planos y vistas', 'Drawings and views')],
      ['legends', T(es, 'Leyendas', 'Legends')],
      ['schedules', T(es, 'Cuadros', 'Schedules')],
    ];

    const updateSheets = updater => setLayout(current => ({ ...current, sheets: updater(current.sheets) }));
    const updateActiveSheet = updater => updateSheets(sheets => sheets.map(sheet => sheet.id === activeSheet.id ? updater(sheet) : sheet));
    const addContent = contentId => {
      if (!activeSheet) return;
      if (activeSheet.items.length >= 10) {
        setMessage(T(es, 'Esta hoja alcanzó 10 contenidos. Cree otra hoja para conservar una salida legible.', 'This sheet reached 10 items. Create another sheet to keep the output legible.'));
        return;
      }
      updateActiveSheet(sheet => ({ ...sheet, items: sheet.items.concat(makePlaced(contentId, sheet.items.length ? 'half' : 'full')) }));
      setMessage(T(es, 'Contenido agregado a la hoja activa.', 'Content added to the active sheet.'));
    };
    const removeItem = instanceId => {
      updateActiveSheet(sheet => ({ ...sheet, items: sheet.items.filter(item => item.instanceId !== instanceId) }));
      if (selectedItemId === instanceId) setSelectedItemId('');
    };
    const resizeItem = instanceId => updateActiveSheet(sheet => ({ ...sheet, items: sheet.items.map(item => item.instanceId === instanceId ? { ...item, width: item.width === 'half' ? 'full' : 'half' } : item) }));
    const moveItemWithin = (instanceId, delta) => updateActiveSheet(sheet => {
      const items = sheet.items.slice();
      const from = items.findIndex(item => item.instanceId === instanceId);
      const to = clamp(from + delta, 0, items.length - 1);
      if (from < 0 || from === to) return sheet;
      const moved = items.splice(from, 1)[0]; items.splice(to, 0, moved);
      return { ...sheet, items };
    });
    const moveItemToSheet = targetSheetId => {
      if (!selectedItem || targetSheetId === activeSheet.id) return;
      const target = layout.sheets.find(sheet => sheet.id === targetSheetId);
      if (!target || target.items.length >= 10) {
        setMessage(T(es, 'La hoja de destino alcanzó 10 contenidos.', 'The destination sheet reached 10 items.'));
        return;
      }
      updateSheets(sheets => sheets.map(sheet => {
        if (sheet.id === activeSheet.id) return { ...sheet, items: sheet.items.filter(item => item.instanceId !== selectedItem.instanceId) };
        if (sheet.id === targetSheetId) return { ...sheet, items: sheet.items.concat(selectedItem) };
        return sheet;
      }));
      setActiveSheetId(targetSheetId); setSelectedItemId(selectedItem.instanceId);
    };
    const dragStart = (event, instanceId) => {
      event.dataTransfer.effectAllowed = 'move';
      event.dataTransfer.setData('text/hp-ifc-layout-item', JSON.stringify({ sheetId: activeSheet.id, instanceId }));
    };
    const dropItem = (event, targetId, targetIndex) => {
      event.preventDefault(); event.stopPropagation();
      let payload = null;
      try { payload = JSON.parse(event.dataTransfer.getData('text/hp-ifc-layout-item')); } catch (error) { payload = null; }
      if (!payload || !payload.instanceId) return;
      let moved = null;
      layout.sheets.forEach(sheet => { const found = sheet.items.find(item => item.instanceId === payload.instanceId); if (found) moved = found; });
      if (!moved) return;
      updateSheets(sheets => sheets.map(sheet => {
        const cleaned = sheet.items.filter(item => item.instanceId !== payload.instanceId);
        if (sheet.id !== activeSheet.id) return { ...sheet, items: cleaned };
        const index = clamp(targetIndex, 0, cleaned.length); cleaned.splice(index, 0, moved); return { ...sheet, items: cleaned };
      }));
      setSelectedItemId(payload.instanceId);
    };
    const addSheet = () => {
      const sheet = makeSheet(nextSheetNumber(layout.sheets), T(es, 'Nueva hoja', 'New sheet'), []);
      updateSheets(sheets => sheets.concat(sheet)); setActiveSheetId(sheet.id); setSelectedItemId('');
    };
    const duplicateSheet = sheetId => {
      const source = layout.sheets.find(sheet => sheet.id === sheetId); if (!source) return;
      const copy = { ...source, id: uid('sheet'), number: copySheetNumber(source.number, layout.sheets), title: `${source.title} ${T(es, 'copia', 'copy')}`, items: source.items.map(item => ({ ...item, instanceId: uid('item') })) };
      const index = layout.sheets.findIndex(sheet => sheet.id === sheetId);
      updateSheets(sheets => { const next = sheets.slice(); next.splice(index + 1, 0, copy); return next; });
      setActiveSheetId(copy.id); setSelectedItemId('');
    };
    const deleteSheet = sheetId => {
      if (layout.sheets.length === 1) { setMessage(T(es, 'La composición debe conservar al menos una hoja.', 'The composition must keep at least one sheet.')); return; }
      const index = layout.sheets.findIndex(sheet => sheet.id === sheetId);
      const remaining = layout.sheets.filter(sheet => sheet.id !== sheetId);
      setLayout(current => ({ ...current, sheets: remaining }));
      if (activeSheetId === sheetId) setActiveSheetId(remaining[Math.max(0, index - 1)].id);
      setSelectedItemId('');
    };
    const moveSheet = (sheetId, delta) => {
      const from = layout.sheets.findIndex(sheet => sheet.id === sheetId); const to = clamp(from + delta, 0, layout.sheets.length - 1);
      if (from < 0 || from === to) return;
      updateSheets(sheets => { const next = sheets.slice(); const moved = next.splice(from, 1)[0]; next.splice(to, 0, moved); return next; });
    };
    const reset = () => {
      const next = createDefaultLayout(model, lang); setLayout(next); setActiveSheetId(next.sheets[0].id); setSelectedItemId('');
      setMessage(T(es, 'Se restableció la composición predeterminada.', 'The default composition was restored.'));
    };
    const download = () => {
      if (issues.length) {
        setMessage(`${T(es, 'Corrija la composición antes de exportar:', 'Fix the composition before exporting:')} ${issues[0].message}`);
        return;
      }
      try { downloadLayoutPdf(model, layout, lang); setMessage(T(es, 'PDF de hojas generado.', 'Sheet PDF generated.')); }
      catch (error) { setMessage(error.message || String(error)); }
    };

    if (!activeSheet) return null;
    const physical = getPageDimensions(activeSheet.size, activeSheet.orientation);
    const handlers = {
      selectItem: setSelectedItemId,
      removeItem,
      resizeItem,
      moveItemWithin,
      dragStart,
      dropItem,
      focusLibrary: () => { const field = document.getElementById('hp-ifc-layout-library-search'); if (field) field.focus(); },
    };

    return <div>
      <style>{`.hp-ifc-layout-workspace{display:grid;grid-template-columns:minmax(205px,245px) minmax(410px,1fr) minmax(220px,265px);gap:12px;align-items:start}.hp-ifc-layout-library-list{display:grid;gap:6px;max-height:680px;overflow:auto;padding-right:2px}.hp-ifc-layout-sheet-list{display:grid;gap:6px;max-height:260px;overflow:auto}.hp-ifc-layout-sheet-preview *{box-sizing:border-box}@media(max-width:1120px){.hp-ifc-layout-workspace{grid-template-columns:minmax(195px,230px) minmax(390px,1fr)}.hp-ifc-layout-properties{grid-column:1/-1}}`}</style>
      <div style={{ display: 'flex', justifyContent: 'space-between', gap: 12, alignItems: 'flex-start', flexWrap: 'wrap', marginBottom: 12, padding: 12, border: '1px solid var(--border-subtle)', borderRadius: 'var(--radius-sm)', background: 'var(--bg-sunken)' }}>
        <div style={{ maxWidth: 720 }}><h3 style={{ margin: 0, color: 'var(--text-strong)', font: '700 var(--text-lg)/1.2 var(--font-display)' }}>{T(es, 'Composición OpenBIM de hojas', 'OpenBIM sheet composition')}</h3><p style={{ margin: '5px 0 0', color: 'var(--text-muted)', font: '500 11px/1.45 var(--font-sans)' }}>{T(es, 'Ordene vistas derivadas del IFC, leyendas y cuadros. La composición se guarda por proyecto y huella IFC; al cambiar el modelo, el contenido se regenera desde el modelo activo.', 'Arrange IFC-derived views, legends, and schedules. The composition is saved by project and IFC fingerprint; when the model changes, its content regenerates from the active model.')}</p></div>
        <div style={{ display: 'flex', gap: 7, flexWrap: 'wrap' }}><button type="button" onClick={reset} style={outlineButtonStyle}>{T(es, 'Restablecer', 'Reset')}</button><button type="button" onClick={download} disabled={issues.length > 0} aria-disabled={issues.length > 0} title={issues.length ? issues[0].message : ''} style={{ ...primaryButtonStyle, opacity: issues.length ? .5 : 1, cursor: issues.length ? 'not-allowed' : 'pointer' }}>{T(es, 'Descargar hojas PDF', 'Download sheet PDF')}</button></div>
        <div aria-live="polite" style={{ flexBasis: '100%', minHeight: 15, color: message && /no|error|unavailable|debe|corrija|fix|ajuste/i.test(message) ? 'var(--status-danger)' : 'var(--status-success)', font: '600 10px/1.3 var(--font-sans)' }}>{message}</div>
      </div>
      {!!issues.length && <div role="alert" style={{ margin: '-4px 0 12px', padding: '9px 11px', border: '1px solid var(--status-danger)', borderRadius: 'var(--radius-sm)', background: 'color-mix(in srgb, var(--status-danger) 7%, var(--bg-surface))', color: 'var(--text-body)', font: '600 10px/1.45 var(--font-sans)' }}><strong>{T(es, 'Preflight de impresión:', 'Print preflight:')}</strong><ul style={{ margin: '5px 0 0', paddingLeft: 18 }}>{issues.slice(0, 6).map((issue, index) => <li key={`${issue.sheetId}-${issue.code}-${index}`}>{issue.message}</li>)}</ul>{issues.length > 6 && <div>+{issues.length - 6} {T(es, 'observaciones adicionales', 'additional issues')}</div>}</div>}
      <div className="hp-ifc-layout-workspace">
        <aside style={panelStyle} aria-label={T(es, 'Biblioteca de contenido', 'Content library')}>
          <strong style={{ display: 'block', color: 'var(--text-strong)', font: '700 12px/1.2 var(--font-display)' }}>{T(es, 'Biblioteca del proyecto', 'Project library')}</strong>
          <label style={{ ...labelStyle, marginTop: 9 }}>{T(es, 'Buscar contenido', 'Find content')}<input id="hp-ifc-layout-library-search" type="search" value={search} onChange={event => setSearch(event.target.value)} placeholder={T(es, 'Plano, leyenda o cuadro', 'Drawing, legend, or schedule')} style={fieldStyle} /></label>
          <div className="hp-ifc-layout-library-list" style={{ marginTop: 10 }}>{groups.map(([key, label]) => {
            const items = visibleLibrary.filter(item => item.category === key); if (!items.length) return null;
            return <section key={key}><h4 style={{ margin: '7px 0 5px', color: 'var(--text-faint)', font: '700 9px/1.2 var(--font-mono)', letterSpacing: '.05em', textTransform: 'uppercase' }}>{label}</h4><div style={{ display: 'grid', gap: 5 }}>{items.map(item => <button key={item.id} type="button" onClick={() => addContent(item.id)} style={{ padding: '7px 8px', border: '1px solid var(--border-subtle)', borderRadius: 4, background: 'var(--bg-surface)', color: 'var(--text-body)', textAlign: 'left', cursor: 'pointer' }}><strong style={{ display: 'block', font: '700 10px/1.25 var(--font-sans)' }}>{item.sourceId ? `${item.sourceId} · ` : ''}{item.title}</strong><span style={{ display: 'block', marginTop: 3, color: 'var(--text-faint)', font: '500 8px/1.25 var(--font-sans)' }}>{item.subtitle || T(es, 'Contenido vinculado', 'Linked content')}</span><span style={{ display: 'block', marginTop: 4, color: 'var(--amber-700)', font: '700 8px/1 var(--font-sans)' }}>+ {T(es, 'Agregar a', 'Add to')} {activeSheet.number}</span></button>)}</div></section>;
          })}{!visibleLibrary.length && <p style={{ color: 'var(--text-faint)', font: '500 10px/1.4 var(--font-sans)' }}>{T(es, 'No hay coincidencias.', 'No matches.')}</p>}</div>
        </aside>

        <main style={{ minWidth: 0, padding: 12, border: '1px solid var(--border-subtle)', borderRadius: 'var(--radius-sm)', background: '#e8edf0' }} aria-label={T(es, 'Vista previa de la hoja activa', 'Active sheet preview')}>
          <div style={{ display: 'flex', justifyContent: 'space-between', gap: 10, alignItems: 'baseline', flexWrap: 'wrap', marginBottom: 9 }}><div><strong style={{ color: COLORS.ink, font: '700 12px/1.2 var(--font-display)' }}>{activeSheet.number} · {activeSheet.title}</strong><div style={{ marginTop: 3, color: COLORS.muted, font: '600 9px/1.2 var(--font-sans)' }}>{pageLabel(activeSheet, es)} · {physical.width} × {physical.height} pt</div></div><span style={{ color: issues.some(issue => issue.sheetId === activeSheet.id) ? 'var(--status-danger)' : COLORS.muted, font: '700 9px/1.2 var(--font-sans)' }}>{issues.some(issue => issue.sheetId === activeSheet.id) ? T(es, '⚠ Requiere ajuste antes de PDF', '⚠ Adjust before PDF') : T(es, 'Arrastre tarjetas o use ↑ ↓', 'Drag cards or use ↑ ↓')}</span></div>
          <SheetPaper sheet={activeSheet} model={model} libraryMap={libraryMap} es={es} selectedItemId={selectedItemId} handlers={handlers} />
        </main>

        <aside className="hp-ifc-layout-properties" style={panelStyle} aria-label={T(es, 'Hojas y propiedades', 'Sheets and properties')}>
          <div style={{ display: 'flex', justifyContent: 'space-between', gap: 8, alignItems: 'center' }}><strong style={{ color: 'var(--text-strong)', font: '700 12px/1.2 var(--font-display)' }}>{T(es, 'Orden de hojas', 'Sheet order')}</strong><button type="button" onClick={addSheet} style={outlineButtonStyle}>+ {T(es, 'Hoja', 'Sheet')}</button></div>
          <div className="hp-ifc-layout-sheet-list" style={{ marginTop: 8 }}>{layout.sheets.map((sheet, index) => {
            const active = sheet.id === activeSheet.id;
            return <div key={sheet.id} style={{ display: 'grid', gridTemplateColumns: '1fr auto', gap: 5, padding: 6, border: `1px solid ${active ? COLORS.amber : 'var(--border-subtle)'}`, borderRadius: 4, background: active ? COLORS.amberLight : 'var(--bg-surface)' }}><button type="button" onClick={() => { setActiveSheetId(sheet.id); setSelectedItemId(''); }} style={{ minWidth: 0, border: 0, background: 'transparent', color: 'var(--text-body)', textAlign: 'left', cursor: 'pointer' }}><strong style={{ display: 'block', font: '700 10px/1.2 var(--font-sans)' }}>{index + 1}. {sheet.number}</strong><span style={{ display: 'block', marginTop: 2, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap', color: 'var(--text-faint)', font: '500 8px/1.2 var(--font-sans)' }}>{sheet.title} · {sheet.items.length}</span></button><div style={{ display: 'grid', gridTemplateColumns: 'repeat(2,24px)', gap: 3 }}><button type="button" onClick={() => moveSheet(sheet.id, -1)} disabled={index === 0} aria-label={T(es, `Subir hoja ${sheet.number}`, `Move sheet ${sheet.number} up`)} style={{ ...miniButtonStyle, opacity: index === 0 ? .45 : 1 }}>↑</button><button type="button" onClick={() => moveSheet(sheet.id, 1)} disabled={index === layout.sheets.length - 1} aria-label={T(es, `Bajar hoja ${sheet.number}`, `Move sheet ${sheet.number} down`)} style={{ ...miniButtonStyle, opacity: index === layout.sheets.length - 1 ? .45 : 1 }}>↓</button><button type="button" onClick={() => duplicateSheet(sheet.id)} aria-label={T(es, `Duplicar hoja ${sheet.number}`, `Duplicate sheet ${sheet.number}`)} style={miniButtonStyle}>⧉</button><button type="button" onClick={() => deleteSheet(sheet.id)} aria-label={T(es, `Eliminar hoja ${sheet.number}`, `Delete sheet ${sheet.number}`)} style={{ ...miniButtonStyle, color: '#a63232' }}>×</button></div></div>;
          })}</div>
          <div style={{ marginTop: 13, paddingTop: 11, borderTop: '1px solid var(--border-subtle)' }}><strong style={{ display: 'block', marginBottom: 8, color: 'var(--text-strong)', font: '700 11px/1.2 var(--font-display)' }}>{T(es, 'Propiedades de hoja', 'Sheet properties')}</strong><div style={{ display: 'grid', gap: 8 }}>
            <label style={labelStyle}>{T(es, 'Número', 'Number')}<input type="text" maxLength="24" value={activeSheet.number} onChange={event => updateActiveSheet(sheet => ({ ...sheet, number: event.target.value }))} style={fieldStyle} /></label>
            <label style={labelStyle}>{T(es, 'Título', 'Title')}<input type="text" maxLength="120" value={activeSheet.title} onChange={event => updateActiveSheet(sheet => ({ ...sheet, title: event.target.value }))} style={fieldStyle} /></label>
            <label style={labelStyle}>{T(es, 'Tamaño de papel', 'Paper size')}<select value={activeSheet.size} onChange={event => updateActiveSheet(sheet => ({ ...sheet, size: event.target.value }))} style={fieldStyle}>{Object.entries(PAGE_SIZES).map(([key, size]) => <option key={key} value={key}>{size.label} · {size.inches}</option>)}</select></label>
            <label style={labelStyle}>{T(es, 'Orientación', 'Orientation')}<select value={activeSheet.orientation} onChange={event => updateActiveSheet(sheet => ({ ...sheet, orientation: event.target.value }))} style={fieldStyle}><option value="landscape">{T(es, 'Horizontal', 'Landscape')}</option><option value="portrait">{T(es, 'Vertical', 'Portrait')}</option></select></label>
            <label style={labelStyle}>{T(es, 'Revisión', 'Revision')}<input type="text" maxLength="16" value={activeSheet.revision} onChange={event => updateActiveSheet(sheet => ({ ...sheet, revision: event.target.value }))} style={fieldStyle} /></label>
          </div></div>
          <div style={{ marginTop: 13, paddingTop: 11, borderTop: '1px solid var(--border-subtle)' }}><strong style={{ display: 'block', color: 'var(--text-strong)', font: '700 11px/1.2 var(--font-display)' }}>{T(es, 'Elemento seleccionado', 'Selected item')}</strong>{selectedItem ? <div style={{ display: 'grid', gap: 7, marginTop: 8 }}><div style={{ color: 'var(--text-body)', font: '600 10px/1.35 var(--font-sans)' }}>{libraryMap[selectedItem.contentId] ? libraryMap[selectedItem.contentId].title : selectedItem.contentId}</div><button type="button" onClick={() => resizeItem(selectedItem.instanceId)} style={outlineButtonStyle}>{selectedItem.width === 'half' ? T(es, 'Usar ancho completo', 'Use full width') : T(es, 'Usar medio ancho', 'Use half width')}</button>{layout.sheets.length > 1 && <label style={labelStyle}>{T(es, 'Mover a otra hoja', 'Move to another sheet')}<select value={activeSheet.id} onChange={event => moveItemToSheet(event.target.value)} style={fieldStyle}>{layout.sheets.map(sheet => <option key={sheet.id} value={sheet.id}>{sheet.number} · {sheet.title}</option>)}</select></label>}<button type="button" onClick={() => removeItem(selectedItem.instanceId)} style={{ ...outlineButtonStyle, color: '#a63232' }}>{T(es, 'Quitar de la hoja', 'Remove from sheet')}</button></div> : <p style={{ margin: '7px 0 0', color: 'var(--text-faint)', font: '500 9px/1.4 var(--font-sans)' }}>{T(es, 'Seleccione una tarjeta para cambiar su ancho o moverla entre hojas.', 'Select a card to change its width or move it between sheets.')}</p>}</div>
          <p style={{ margin: '13px 0 0', paddingTop: 10, borderTop: '1px solid var(--border-subtle)', color: 'var(--text-faint)', font: '500 8px/1.45 var(--font-sans)' }}>{T(es, 'La escala se identifica como NTS porque esta composición conceptual no sustituye planos sellados ni una escala verificada de impresión.', 'Scale is identified as NTS because this conceptual composition does not replace sealed drawings or a verified print scale.')}</p>
        </aside>
      </div>
    </div>;
  }

  window.IfcLayoutReport = {
    PAGE_SIZES,
    getPageDimensions,
    createLibrary,
    createDefaultLayout,
    normalizeLayout,
    validate: validateLayout,
    build: buildLayoutPdf,
    download: downloadLayoutPdf,
  };
  window.IfcOpenBimLayout = IfcOpenBimLayout;
})();
