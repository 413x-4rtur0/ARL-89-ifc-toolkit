/* ARL-89 Tools Portal — authenticated IFC project explorer and viewer. */
(function () {
  const { Button, Badge, Card, Input } = window.HP23DesignSystem_129dfa;
  const Ic = window.HPIcons;

  const sizeLabel = (bytes) => {
    if (!bytes) return '0 KB';
    if (bytes < 1024 * 1024) return `${Math.max(1, Math.round(bytes / 1024))} KB`;
    return `${(bytes / 1024 / 1024).toFixed(1)} MB`;
  };

  const concreteSpanish = {
    'Ready-mix truck': 'Concreto premezclado en camión mezclador',
    'Site mix - mechanical mixer': 'Mezcla en sitio con mezcladora mecánica',
    'Site mix - manual': 'Mezcla manual en sitio',
    'Bagged 3000 psi dry concrete': 'Concreto seco premezclado de 3000 psi en sacos',
    'Specified test-model method': 'Método especificado para el modelo de prueba',
    'Planning alternative': 'Alternativa de planificación',
    'Not preferred for structural concrete': 'No recomendado para concreto estructural',
    'Foundation/slab supplier alternative - choose instead of ready-mix': 'Alternativa del proveedor para fundación/losa; elegir en lugar del concreto en camión',
    'Included by supplier': 'Incluido por el proveedor',
    'Included in each bag': 'Incluido en cada saco',
    '12 bags x 42.5 kg': '12 sacos x 42.5 kg',
    '72 bags x 42.5 kg (68 net + allowance)': '72 sacos x 42.5 kg (68 netos + reserva)',
    '0.71 m3 / 0.93 yd3; about 5 nominal 5 ft3 wheelbarrow capacities': '0.71 m3 / 0.93 yd3; aprox. 5 carretillas nominales de 5 ft3',
    '1.06 m3 / 1.39 yd3; about 8 nominal 5 ft3 wheelbarrow capacities': '1.06 m3 / 1.39 yd3; aprox. 8 carretillas nominales de 5 ft3',
    'Supplier-controlled in the approved 3000 psi mix; do not add site water without written authorization and ticket correction': 'Controlada por el proveedor en la mezcla aprobada de 3000 psi; no añadir agua en obra sin autorización escrita y corrección del ticket',
    'Provisional project-planning check: 255 L / about 14 fills of one 5 US gal container (18.93 L each), based on w/c 0.50 for 510 kg cement; replace with approved mix-design batch water corrected for aggregate moisture': 'Comprobación provisional de planificación: 255 L / aprox. 14 llenados de un recipiente de 5 gal EE. UU. (18.93 L cada uno), basada en a/c 0.50 para 510 kg de cemento; reemplazar por el agua de la dosificación aprobada corregida por humedad de agregados',
    'Manufacturer reference: 216-288 L total / about 12-16 containers of 5 US gal (18.93 L each); verify the selected bag instructions and field consistency': 'Referencia del fabricante: 216-288 L total / aprox. 12-16 recipientes de 5 gal EE. UU. (18.93 L cada uno); verificar las instrucciones del saco seleccionado y la consistencia en obra',
    '1.37 m3 / 1.79 yd3 incl. 5% allowance': '1.37 m3 / 1.79 yd3 incl. 5% de reserva',
    'Nominal 1:2:3 loose-volume estimate': 'Estimación nominal 1:2:3 por volumen suelto',
    '1.37 m3 / 1.79 yd3 foundation/slab purchase basis': '1.37 m3 / 1.79 yd3 como base de compra para fundación/losa',
    'Order 3000 psi mix; confirm supplier minimum load, slump, ticket, placement and cylinders': 'Pedir mezcla de 3000 psi; confirmar carga mínima, asentamiento, ticket, colocación y cilindros',
    'Trial/approved batch design, controlled water-cement ratio, aggregate-moisture correction and strength tests required': 'Requiere dosificación de prueba/aprobada, relación agua-cemento controlada, corrección por humedad de agregados y ensayos de resistencia',
    'Cochez/retail wheelbarrow capacity must be verified and calibrated level-full; use only with engineer approval, controlled water-cement ratio, aggregate-moisture correction and strict batching/testing': 'Verificar y calibrar al ras la capacidad real de la carretilla Cochez/retail; usar solo con aprobación del ingeniero, relación agua-cemento controlada, corrección por humedad de agregados y dosificación/ensayos estrictos',
    'Argos yield: 52 bags/m3; core-fill grout is a separate approved masonry application': 'Rendimiento Argos: 52 sacos/m3; el grout de relleno de núcleos es una aplicación de mampostería separada y aprobada',
  };
  const localizeIfcValue = (value, lang) => {
    const text = String(value == null ? '' : value);
    return lang === 'es' ? (concreteSpanish[text] || text) : text;
  };

  function IfcToolDashboard({ lang }) {
    const [items, setItems] = React.useState(null);
    const [selected, setSelected] = React.useState(null);
    const [query, setQuery] = React.useState('');
    const [viewMode, setViewMode] = React.useState('materials');
    const [fitSignal, setFitSignal] = React.useState(0);
    const [showAxes, setShowAxes] = React.useState(true);
    const [runtimeProjection, setRuntimeProjection] = React.useState(null);
    const [infoTab, setInfoTab] = React.useState('drawings');
    const [selectedIfcType, setSelectedIfcType] = React.useState('all');
    const [selectedExpressID, setSelectedExpressID] = React.useState(0);
    const [reportElementIds, setReportElementIds] = React.useState([]);
    const [reportDrawingIds, setReportDrawingIds] = React.useState([]);
    const [reportIncludes, setReportIncludes] = React.useState({ audit: true, drawings: true, specifications: true, mto: true, purchasing: true, labor: true, wbs: true });
    const [error, setError] = React.useState('');
    const [project, setProject] = React.useState('');
    const [title, setTitle] = React.useState('');
    const [file, setFile] = React.useState(null);
    const [uploading, setUploading] = React.useState(false);

    const load = React.useCallback(() => {
      setError('');
      return window.StaffUtil.listIfcProjects()
        .then((next) => {
          setItems(next);
          setSelected((current) => next.find((item) => current && item.id === current.id) || next[0] || null);
        })
        .catch((err) => setError(err.message || String(err)));
    }, []);
    React.useEffect(() => { load(); }, [load]);
    React.useEffect(() => {
      setRuntimeProjection(null);
      setInfoTab('drawings');
      setSelectedIfcType('all');
      setSelectedExpressID(0);
      setReportElementIds([]);
      setReportDrawingIds(((selected && selected.documentation && selected.documentation.drawingIndex) || []).map(item => item.id));
      setReportIncludes({ audit: true, drawings: true, specifications: true, mto: true, purchasing: true, labor: true, wbs: true });
    }, [selected && selected.id]);

    const activeModel = React.useMemo(() => {
      if (!selected) return null;
      // Keep report/keynote/labor scenario annotations off the React state object.
      // The child workbenches intentionally attach current interactive choices to
      // this per-render model envelope so the PDF buttons can consume them.
      if (!runtimeProjection) return { ...selected };
      const published = selected.modelManifest && Object.keys(selected.modelManifest).length ? selected.modelManifest : null;
      const runtimeManifest = {
        schemaVersion: 3,
        source: runtimeProjection.source,
        ifcSha256: runtimeProjection.ifcSha256 || '',
        dimensions: {
          footprint: [runtimeProjection.bounds.size[0], runtimeProjection.bounds.size[1]],
          modelBounds: runtimeProjection.bounds,
        },
        geometry: {
          modelObjects: runtimeProjection.objects.map(item => ({
            name: item.name,
            ifcType: item.ifcType,
            expressID: item.expressID,
            origin: item.bounds.min,
            size: item.bounds.size,
            bounds: item.bounds,
          })),
        },
        counts: runtimeProjection.objects.reduce((counts, item) => {
          counts[item.ifcType] = Number(counts[item.ifcType] || 0) + 1;
          return counts;
        }, {}),
        takeoff: {},
      };
      return { ...selected, modelManifest: published ? { ...published, runtimeProjection } : { ...runtimeManifest, runtimeProjection } };
    }, [selected, runtimeProjection]);

    const normalized = query.trim().toLowerCase();
    const visible = (items || []).filter((item) => !normalized || `${item.project} ${item.title} ${item.name}`.toLowerCase().includes(normalized));
    const groups = visible.reduce((result, item) => {
      (result[item.project] = result[item.project] || []).push(item);
      return result;
    }, {});
    const activeManifest = (activeModel && activeModel.modelManifest) || {};
    const activeDimensions = activeManifest.dimensions || {};
    const activeCounts = activeManifest.counts || {};
    const activeAssumptions = activeManifest.assumptions || {};
    const cmuGeometryRepresentation = String(activeDimensions.cmuGeometryRepresentation || '').trim();
    const cmuCoreOpening = Array.isArray(activeDimensions.cmuCoreOpeningAssumption) ? activeDimensions.cmuCoreOpeningAssumption : [];
    const cmuBasis = String(activeAssumptions.Masonry || activeAssumptions.masonry || '');
    const hasExplicitCmuDimensions = [
      activeDimensions.cmuReferenceActualUnitLength,
      activeDimensions.cmuThickness,
      activeDimensions.cmuReferenceActualUnitHeight,
      activeDimensions.cmuNominalModuleLength,
      activeDimensions.cmuNominalThickness,
      activeDimensions.courseHeight,
    ].every(value => Number.isFinite(Number(value)) && Number(value) > 0);
    const hasExplicitCmuCore = cmuCoreOpening.length >= 2 && cmuCoreOpening.slice(0, 2).every(value => Number.isFinite(Number(value)) && Number(value) > 0);
    const hasExplicitCmuCounts = ['grouted_cmu_cells', 'empty_cmu_cells'].every(key => Object.prototype.hasOwnProperty.call(activeCounts, key) && Number.isFinite(Number(activeCounts[key])));
    const hasCmuSpecification = hasExplicitCmuDimensions
      && hasExplicitCmuCore
      && hasExplicitCmuCounts
      && /IfcArbitraryProfileDefWithVoids/i.test(cmuGeometryRepresentation)
      && /RT DGNTI-COPANIT 48-2001/i.test(cmuBasis)
      && /running bond/i.test(cmuBasis);
    const selectableElements = (runtimeProjection && runtimeProjection.objects) || [];
    const ifcTypes = Array.from(new Set(selectableElements.map(item => item.ifcType))).sort();
    const filteredSelectableElements = selectableElements.filter(item => selectedIfcType === 'all' || item.ifcType === selectedIfcType);
    const selectedElement = selectableElements.find(item => Number(item.expressID) === Number(selectedExpressID)) || null;
    const activeReportSelection = {
      include: reportIncludes,
      elementIds: reportElementIds,
      elementNames: selectableElements.filter(item => reportElementIds.includes(Number(item.expressID))).map(item => item.name),
      drawingIds: reportDrawingIds,
      drawingSelectionMode: 'explicit',
    };
    if (activeModel) activeModel.activeReportSelection = activeReportSelection;
    const infoTabs = [
      ['drawings', lang === 'es' ? 'Planos' : 'Drawings'],
      ['layout', lang === 'es' ? 'Composición OpenBIM' : 'OpenBIM Layout'],
      ['audit', lang === 'es' ? 'Auditoría' : 'Audit'],
      ['crew', lang === 'es' ? 'Mano de obra' : 'Labor'],
      ['wbs', 'WBS'],
      ['tasks', lang === 'es' ? 'Tareas' : 'Tasks'],
      ['labordb', lang === 'es' ? 'Base laboral' : 'Labor DB'],
      ['tools', lang === 'es' ? 'Herramientas y equipos' : 'Tools and equipment'],
      ['takeoff', lang === 'es' ? 'MTO de construcción' : 'Construction MTO'],
      ['quote', lang === 'es' ? 'Cotización' : 'Quote'],
      ['reports', lang === 'es' ? 'Reportes PDF' : 'PDF reports'],
    ];
    const handleInfoTabKeyDown = (event, index) => {
      if (!['ArrowLeft', 'ArrowRight', 'Home', 'End'].includes(event.key)) return;
      event.preventDefault();
      let next = index;
      if (event.key === 'ArrowLeft') next = (index - 1 + infoTabs.length) % infoTabs.length;
      if (event.key === 'ArrowRight') next = (index + 1) % infoTabs.length;
      if (event.key === 'Home') next = 0;
      if (event.key === 'End') next = infoTabs.length - 1;
      setInfoTab(infoTabs[next][0]);
      const target = document.getElementById(`hp-ifc-tab-${infoTabs[next][0]}`);
      if (target) target.focus();
    };

    const upload = (event) => {
      event.preventDefault();
      if (!file) {
        setError(lang === 'es' ? 'Selecciona un archivo .ifc.' : 'Choose an .ifc file.');
        return;
      }
      setUploading(true); setError('');
      window.StaffUtil.uploadIfcProject(file, project.trim(), title.trim())
        .then((item) => load().then(() => setSelected(item)))
        .then(() => { setProject(''); setTitle(''); setFile(null); })
        .catch((err) => setError(err.message || String(err)))
        .finally(() => setUploading(false));
    };

    return (
      <div>
        <div style={{ display: 'flex', alignItems: 'flex-end', justifyContent: 'space-between', gap: 16, flexWrap: 'wrap', marginBottom: 18 }}>
          <div>
            <div style={{ display: 'inline-flex', alignItems: 'center', gap: 8, font: '500 var(--text-xs)/1 var(--font-mono)', letterSpacing: '0.06em', textTransform: 'uppercase', color: 'var(--status-success)' }}><Ic.Box size={14} />{lang === 'es' ? 'Biblioteca privada' : 'Private library'}</div>
            <h1 style={{ margin: '9px 0 0', font: '800 var(--text-3xl)/1.05 var(--font-display)', letterSpacing: '-0.02em', color: 'var(--text-strong)' }}>IFC Visor</h1>
            <p style={{ margin: '7px 0 0', font: '400 var(--text-sm)/1.5 var(--font-sans)', color: 'var(--text-muted)' }}>{lang === 'es' ? 'Explora proyectos IFC y abre cada modelo en el visor 3D protegido.' : 'Explore IFC projects and open each model in the protected 3D viewer.'}</p>
          </div>
          <Badge tone="neutral" dot>{(items || []).length} IFC</Badge>
        </div>

        {error && <div style={{ marginBottom: 14, padding: '11px 13px', border: '1px solid var(--status-danger)', borderRadius: 'var(--radius-sm)', color: 'var(--status-danger)', font: '500 var(--text-sm)/1.4 var(--font-sans)' }}>{error}</div>}

        <div className="hp-ifc-workspace" style={{ display: 'grid', gridTemplateColumns: '300px minmax(0, 1fr)', gap: 14, alignItems: 'stretch' }}>
          <Card elevation="raised">
            <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 12 }}>
              <Ic.FileText size={17} style={{ color: 'var(--amber-600)' }} />
              <h2 style={{ margin: 0, font: '700 var(--text-md)/1 var(--font-display)', color: 'var(--text-strong)' }}>{lang === 'es' ? 'Proyectos y archivos' : 'Projects and files'}</h2>
            </div>
            <Input placeholder={lang === 'es' ? 'Buscar IFC…' : 'Search IFC…'} value={query} onChange={(event) => setQuery(event.target.value)} />
            <div style={{ marginTop: 12, maxHeight: 570, overflowY: 'auto', paddingRight: 3 }}>
              {Object.keys(groups).sort().map((name) => (
                <div key={name} style={{ marginBottom: 15 }}>
                  <div style={{ padding: '0 3px 7px', font: '600 10px/1 var(--font-mono)', letterSpacing: '0.07em', textTransform: 'uppercase', color: 'var(--text-faint)' }}>{name}</div>
                  {groups[name].map((item) => {
                    const active = selected && selected.id === item.id;
                    return (
                      <button key={item.id} type="button" onClick={() => setSelected(item)} style={{ width: '100%', display: 'flex', alignItems: 'flex-start', gap: 9, padding: '10px', marginBottom: 6, textAlign: 'left', cursor: 'pointer', border: `1px solid ${active ? 'var(--amber-500)' : 'var(--border-subtle)'}`, borderRadius: 'var(--radius-sm)', background: active ? 'color-mix(in srgb, var(--amber-500) 12%, var(--bg-surface))' : 'var(--bg-sunken)', color: 'var(--text-body)' }}>
                        <Ic.Box size={16} style={{ color: active ? 'var(--amber-600)' : 'var(--text-faint)', marginTop: 1 }} />
                        <span style={{ minWidth: 0, flex: 1 }}>
                          <span style={{ display: 'block', font: '600 var(--text-sm)/1.25 var(--font-sans)', color: 'var(--text-strong)' }}>{item.title}</span>
                          <span style={{ display: 'block', marginTop: 4, font: '400 10px/1.2 var(--font-mono)', color: 'var(--text-faint)', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{item.name} · {sizeLabel(item.size)}</span>
                        </span>
                      </button>
                    );
                  })}
                </div>
              ))}
              {items === null && <p style={{ font: '400 var(--text-sm)/1.4 var(--font-sans)', color: 'var(--text-faint)' }}>{lang === 'es' ? 'Cargando…' : 'Loading…'}</p>}
              {items && visible.length === 0 && <p style={{ font: '400 var(--text-sm)/1.4 var(--font-sans)', color: 'var(--text-faint)' }}>{lang === 'es' ? 'No hay archivos que coincidan.' : 'No matching files.'}</p>}
            </div>
          </Card>

          <Card elevation="raised">
            {selected ? (
              <React.Fragment>
                <div style={{ display: 'flex', alignItems: 'flex-start', gap: 14, marginBottom: 12, flexWrap: 'wrap' }}>
                  <div style={{ flex: 1, minWidth: 220 }}>
                    <div style={{ font: '500 10px/1 var(--font-mono)', letterSpacing: '0.06em', textTransform: 'uppercase', color: 'var(--text-faint)' }}>{selected.project}</div>
                    <h2 style={{ margin: '5px 0 0', font: '700 var(--text-xl)/1.15 var(--font-display)', color: 'var(--text-strong)' }}>{selected.title}</h2>
                  </div>
                  <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
                    {[
                      ['materials', lang === 'es' ? 'Texturas IFC' : 'IFC materials'],
                      ['white', lang === 'es' ? 'Blanco' : 'White'],
                      ['wireframe', lang === 'es' ? 'Alámbrico' : 'Wireframe'],
                    ].map(([key, label]) => <Button key={key} size="sm" variant={viewMode === key ? 'primary' : 'outline'} onClick={() => setViewMode(key)}>{label}</Button>)}
                    <Button size="sm" variant={showAxes ? 'primary' : 'outline'} onClick={() => setShowAxes((value) => !value)}>{lang === 'es' ? 'Ejes XYZ' : 'XYZ axes'}</Button>
                    <Button size="sm" variant="outline" onClick={() => setFitSignal((n) => n + 1)}>{lang === 'es' ? 'Ver todo' : 'Fit all'}</Button>
                    <Button size="sm" variant="primary" iconRight={<Ic.Download size={14} />} onClick={() => { try { window.IfcTechnicalReport.download(activeModel, lang); } catch (err) { setError(err.message); } }}>{lang === 'es' ? 'Reporte técnico PDF' : 'Technical report PDF'}</Button>
                    <Button size="sm" variant="outline" iconRight={<Ic.Download size={14} />} onClick={() => { try { window.IfcClientPurchaseReport.download(activeModel, lang); } catch (err) { setError(err.message); } }}>{lang === 'es' ? 'Compra para cliente PDF' : 'Client purchase PDF'}</Button>
                    <Button size="sm" variant="ghost" iconRight={<Ic.Download size={14} />} onClick={() => window.StaffUtil.downloadIfcFile(selected.id, selected.name).catch((err) => setError(err.message))}>{lang === 'es' ? 'Descargar' : 'Download'}</Button>
                  </div>
                </div>
                <window.IfcViewer
                  key={selected.id}
                  lang={lang}
                  height={560}
                  viewMode={viewMode}
                  fitSignal={fitSignal}
                  showAxes={showAxes}
                  selectedExpressID={selectedExpressID}
                  onSelect={(item) => {
                    setSelectedExpressID(item ? Number(item.expressID) : 0);
                    if (item && item.ifcType) setSelectedIfcType(item.ifcType);
                  }}
                  onGeometry={setRuntimeProjection}
                  loadArrayBuffer={() => window.StaffUtil.loadIfcArrayBuffer(selected.id)}
                />
                <div style={{ display: 'grid', gridTemplateColumns: 'minmax(180px, .7fr) minmax(260px, 1.3fr) minmax(280px, 2fr)', gap: 8, marginTop: 10 }} className="hp-ifc-element-selector">
                  <label style={{ display: 'grid', gap: 5, font: '600 10px/1.2 var(--font-sans)', color: 'var(--text-faint)' }}>{lang === 'es' ? 'Filtrar clase IFC' : 'Filter IFC class'}
                    <select value={selectedIfcType} onChange={(event) => { setSelectedIfcType(event.target.value); setSelectedExpressID(0); }} style={{ minHeight: 38, border: '1px solid var(--border-default)', borderRadius: 'var(--radius-sm)', background: 'var(--bg-surface)', color: 'var(--text-body)', padding: '5px 8px' }}>
                      <option value="all">{lang === 'es' ? `Todas (${selectableElements.length})` : `All (${selectableElements.length})`}</option>
                      {ifcTypes.map(type => <option key={type} value={type}>{type} ({selectableElements.filter(item => item.ifcType === type).length})</option>)}
                    </select>
                  </label>
                  <label style={{ display: 'grid', gap: 5, font: '600 10px/1.2 var(--font-sans)', color: 'var(--text-faint)' }}>{lang === 'es' ? 'Seleccionar elemento del modelo' : 'Select model element'}
                    <select value={selectedExpressID || ''} onChange={(event) => setSelectedExpressID(Number(event.target.value || 0))} style={{ minHeight: 38, border: '1px solid var(--border-default)', borderRadius: 'var(--radius-sm)', background: 'var(--bg-surface)', color: 'var(--text-body)', padding: '5px 8px' }}>
                      <option value="">{lang === 'es' ? 'Ninguno - también puede hacer clic en 3D' : 'None - you can also click in 3D'}</option>
                      {filteredSelectableElements.map(item => <option key={item.expressID} value={item.expressID}>#{item.expressID} · {item.name}</option>)}
                    </select>
                  </label>
                  <div style={{ minHeight: 38, padding: '8px 10px', border: '1px solid var(--border-subtle)', borderRadius: 'var(--radius-sm)', background: 'var(--bg-sunken)', font: '500 10px/1.4 var(--font-sans)', color: 'var(--text-body)' }}>
                    {selectedElement ? <React.Fragment>
                      <div style={{ display: 'flex', justifyContent: 'space-between', gap: 8, alignItems: 'flex-start' }}><strong>{selectedElement.name}</strong><button type="button" onClick={() => setReportElementIds(current => current.includes(Number(selectedElement.expressID)) ? current.filter(id => id !== Number(selectedElement.expressID)) : current.concat(Number(selectedElement.expressID)))} style={{ border: '1px solid var(--border-default)', borderRadius: 4, background: reportElementIds.includes(Number(selectedElement.expressID)) ? 'var(--amber-600)' : 'var(--bg-surface)', color: reportElementIds.includes(Number(selectedElement.expressID)) ? 'var(--text-inverse)' : 'var(--text-body)', padding: '4px 7px', cursor: 'pointer', font: '700 9px/1 var(--font-sans)' }}>{reportElementIds.includes(Number(selectedElement.expressID)) ? (lang === 'es' ? 'Incluido' : 'Included') : (lang === 'es' ? 'Añadir al reporte' : 'Add to report')}</button></div>
                      <div style={{ marginTop: 4, color: 'var(--text-faint)' }}>#{selectedElement.expressID} · {selectedElement.ifcType}{selectedElement.predefinedType ? ` · ${selectedElement.predefinedType}` : ''}{selectedElement.tag ? ` · Tag ${selectedElement.tag}` : ''}</div>
                      {selectedElement.globalId && <div style={{ marginTop: 3, fontFamily: 'var(--font-mono)' }}>GlobalId: {selectedElement.globalId}</div>}
                      <div style={{ marginTop: 3, fontFamily: 'var(--font-mono)' }}>X {selectedElement.bounds.min[0].toFixed(3)}…{selectedElement.bounds.max[0].toFixed(3)} · Y {selectedElement.bounds.min[1].toFixed(3)}…{selectedElement.bounds.max[1].toFixed(3)} · Z {selectedElement.bounds.min[2].toFixed(3)}…{selectedElement.bounds.max[2].toFixed(3)} m</div>
                    </React.Fragment> : (lang === 'es' ? 'Seleccione desde la lista o directamente sobre el modelo. El elemento se resalta y sus límites permanecen vinculados al IFC activo.' : 'Select from the list or directly on the model. The element is highlighted and its bounds remain linked to the active IFC.')}
                  </div>
                </div>
                <p style={{ margin: '11px 0 0', font: '400 var(--text-sm)/1.5 var(--font-sans)', color: 'var(--text-muted)' }}>{selected.description}</p>
                {hasCmuSpecification && <div style={{ marginTop: 12, padding: 12, border: '1px solid var(--border-subtle)', borderRadius: 'var(--radius-sm)', background: 'var(--bg-sunken)' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', gap: 10, flexWrap: 'wrap', alignItems: 'baseline' }}><h3 style={{ margin: 0, font: '700 var(--text-md)/1.2 var(--font-display)', color: 'var(--text-strong)' }}>{lang === 'es' ? 'CMU hueco y base RT DGNTI-COPANIT' : 'Hollow CMU and RT DGNTI-COPANIT basis'}</h3><span style={{ font: '700 10px/1 var(--font-mono)', color: 'var(--status-success)' }}>{cmuGeometryRepresentation}</span></div>
                  <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(155px, 1fr))', gap: 7, marginTop: 9 }}>
                    {[
                      [lang === 'es' ? 'Referencia' : 'Reference', 'RT DGNTI-COPANIT 48-2001'],
                      [lang === 'es' ? 'Unidad real base' : 'Actual unit basis', `${Number(activeDimensions.cmuReferenceActualUnitLength).toFixed(3)} × ${Number(activeDimensions.cmuThickness).toFixed(3)} × ${Number(activeDimensions.cmuReferenceActualUnitHeight).toFixed(3)} m`],
                      [lang === 'es' ? 'Módulo nominal' : 'Nominal module', `${Number(activeDimensions.cmuNominalModuleLength).toFixed(4)} × ${Number(activeDimensions.cmuNominalThickness).toFixed(4)} × ${Number(activeDimensions.courseHeight).toFixed(4)} m`],
                      [lang === 'es' ? 'Huecos modelados' : 'Modelled hollows', `${Number(activeCounts.grouted_cmu_cells)} ${lang === 'es' ? 'rellenos /' : 'filled /'} ${Number(activeCounts.empty_cmu_cells)} ${lang === 'es' ? 'vacíos' : 'empty'}`],
                      [lang === 'es' ? 'Aparejo' : 'Bond', lang === 'es' ? 'Corrido; hiladas alternas a medio módulo' : 'Running bond; alternate half-module courses'],
                      [lang === 'es' ? 'Geometría del núcleo' : 'Core geometry', `${Number(cmuCoreOpening[0] * 1000).toFixed(0)} × ${Number(cmuCoreOpening[1] * 1000).toFixed(0)} mm ${lang === 'es' ? 'supuesto publicado' : 'published assumption'}`],
                    ].map(([label, value]) => <div key={label} style={{ padding: '8px 9px', border: '1px solid var(--border-subtle)', borderRadius: 'var(--radius-sm)', background: 'var(--bg-surface)' }}><div style={{ font: '600 9px/1.2 var(--font-sans)', color: 'var(--text-faint)', textTransform: 'uppercase', letterSpacing: '.04em' }}>{label}</div><div style={{ marginTop: 4, font: '600 11px/1.35 var(--font-sans)', color: 'var(--text-body)' }}>{value}</div></div>)}
                  </div>
                  <p style={{ margin: '8px 0 0', font: '500 10px/1.45 var(--font-sans)', color: 'var(--text-faint)' }}>{lang === 'es' ? 'Activa Corte 3D y mueve el plano para ver las paredes, tabiques y relleno de cada hueco. La referencia COPANIT identifica el tipo y la base dimensional; resistencia, absorción, tolerancias y clasificación estructural deben comprobarse con el certificado y ensayos del proveedor.' : 'Enable 3D section and move the plane to inspect face shells, webs and grout in each hollow. The COPANIT reference identifies the unit type and dimensional basis; strength, absorption, tolerances and structural classification require supplier certificates and tests.'}</p>
                </div>}
                {selected.details && Object.keys(selected.details).length > 0 && (
                  <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, minmax(0, 1fr))', gap: 7, marginTop: 12 }}>
                    {Object.entries(selected.details).map(([key, value]) => <div key={key} style={{ padding: '8px 10px', background: 'var(--bg-sunken)', border: '1px solid var(--border-subtle)', borderRadius: 'var(--radius-sm)', font: '400 var(--text-xs)/1.35 var(--font-sans)', color: 'var(--text-body)' }}><strong>{key}:</strong> {value}</div>)}
                  </div>
                )}
                <div style={{ marginTop: 18 }}>
                  <div role="tablist" aria-label={lang === 'es' ? 'Información del proyecto IFC' : 'IFC project information'} style={{ display: 'flex', flexWrap: 'wrap', gap: 6, paddingBottom: 9, borderBottom: '1px solid var(--border-subtle)' }}>
                    {infoTabs.map(([key, label], index) => {
                      const active = infoTab === key;
                      const panelId = key === 'layout' ? 'hp-ifc-panel-layout' : key === 'takeoff' ? 'hp-ifc-panel-takeoff' : key === 'reports' ? 'hp-ifc-panel-reports' : 'hp-ifc-panel-documentation';
                      return <button key={key} id={`hp-ifc-tab-${key}`} type="button" role="tab" tabIndex={active ? 0 : -1} aria-selected={active} aria-controls={panelId} onClick={() => setInfoTab(key)} onKeyDown={event => handleInfoTabKeyDown(event, index)} style={{ minHeight: 36, padding: '7px 12px', border: `1px solid ${active ? 'var(--amber-600)' : 'var(--border-subtle)'}`, borderRadius: 'var(--radius-sm)', background: active ? 'var(--amber-600)' : 'var(--bg-sunken)', color: active ? 'var(--text-inverse)' : 'var(--text-body)', font: '700 var(--text-xs)/1.2 var(--font-sans)', cursor: 'pointer' }}>{label}</button>;
                    })}
                  </div>
                </div>
                <section id="hp-ifc-panel-layout" role="tabpanel" aria-labelledby="hp-ifc-tab-layout" hidden={infoTab !== 'layout'} style={{ display: infoTab === 'layout' ? 'block' : 'none', marginTop: 18 }}>
                  <window.IfcOpenBimLayout model={activeModel} lang={lang} />
                </section>
                <section id="hp-ifc-panel-reports" role="tabpanel" aria-labelledby="hp-ifc-tab-reports" hidden={infoTab !== 'reports'} style={{ display: infoTab === 'reports' ? 'block' : 'none', marginTop: 18 }}>
                  <h3 style={{ margin: 0, font: '700 var(--text-lg)/1.2 var(--font-display)', color: 'var(--text-strong)' }}>{lang === 'es' ? 'Compositor de reportes PDF' : 'PDF report composer'}</h3>
                  <p style={{ margin: '7px 0 12px', font: '400 var(--text-sm)/1.5 var(--font-sans)', color: 'var(--text-muted)' }}>{lang === 'es' ? 'Seleccione capítulos, planos y elementos IFC. Sin una selección de elementos, el reporte conserva el alcance completo del modelo.' : 'Select chapters, drawings, and IFC elements. With no element selection, the report keeps the complete model scope.'}</p>
                  <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(150px, 1fr))', gap: 7 }}>
                    {[
                      ['audit', lang === 'es' ? 'Auditoría' : 'Audit'],
                      ['drawings', lang === 'es' ? 'Planos y detalles' : 'Drawings and details'],
                      ['specifications', lang === 'es' ? 'Keynotes y especificaciones' : 'Keynotes and specifications'],
                      ['mto', 'MTO'],
                      ['purchasing', lang === 'es' ? 'Compras' : 'Purchasing'],
                      ['labor', lang === 'es' ? 'Mano de obra' : 'Labor'],
                      ['wbs', 'WBS / Gantt'],
                    ].map(([key, label]) => <label key={key} style={{ display: 'flex', alignItems: 'center', gap: 7, padding: '8px 9px', border: '1px solid var(--border-subtle)', borderRadius: 'var(--radius-sm)', background: 'var(--bg-sunken)', font: '600 11px/1.2 var(--font-sans)', color: 'var(--text-body)' }}><input type="checkbox" checked={!!reportIncludes[key]} onChange={(event) => setReportIncludes(current => ({ ...current, [key]: event.target.checked }))} />{label}</label>)}
                  </div>
                  <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, minmax(0, 1fr))', gap: 10, marginTop: 11 }} className="hp-ifc-report-selector-grid">
                    <div style={{ padding: 10, border: '1px solid var(--border-subtle)', borderRadius: 'var(--radius-sm)', background: 'var(--bg-sunken)' }}>
                      <div style={{ display: 'flex', justifyContent: 'space-between', gap: 8, alignItems: 'center' }}><strong style={{ font: '700 11px/1.2 var(--font-sans)', color: 'var(--text-strong)' }}>{lang === 'es' ? `Planos (${reportDrawingIds.length})` : `Drawings (${reportDrawingIds.length})`}</strong><button type="button" onClick={() => setReportDrawingIds(reportDrawingIds.length ? [] : (((selected.documentation || {}).drawingIndex || []).map(item => item.id)))} style={{ border: '1px solid var(--border-default)', borderRadius: 4, background: 'var(--bg-surface)', color: 'var(--text-body)', padding: '4px 7px', cursor: 'pointer', font: '700 9px/1 var(--font-sans)' }}>{reportDrawingIds.length ? (lang === 'es' ? 'Quitar todos' : 'Clear all') : (lang === 'es' ? 'Todos' : 'All')}</button></div>
                      <div style={{ display: 'grid', gap: 6, marginTop: 8 }}>{(((selected.documentation || {}).drawingIndex) || []).map(item => <label key={item.id} style={{ display: 'flex', gap: 7, alignItems: 'flex-start', font: '500 10px/1.35 var(--font-sans)', color: 'var(--text-body)' }}><input type="checkbox" checked={reportDrawingIds.includes(item.id)} onChange={(event) => setReportDrawingIds(current => event.target.checked ? current.concat(item.id) : current.filter(id => id !== item.id))} /><span><strong>{item.id}</strong> · {item.title}</span></label>)}</div>
                    </div>
                    <div style={{ padding: 10, border: '1px solid var(--border-subtle)', borderRadius: 'var(--radius-sm)', background: 'var(--bg-sunken)' }}>
                      <div style={{ display: 'flex', justifyContent: 'space-between', gap: 8, alignItems: 'center' }}><strong style={{ font: '700 11px/1.2 var(--font-sans)', color: 'var(--text-strong)' }}>{lang === 'es' ? `Elementos destacados (${reportElementIds.length})` : `Highlighted elements (${reportElementIds.length})`}</strong>{reportElementIds.length > 0 && <button type="button" onClick={() => setReportElementIds([])} style={{ border: '1px solid var(--border-default)', borderRadius: 4, background: 'var(--bg-surface)', color: 'var(--text-body)', padding: '4px 7px', cursor: 'pointer', font: '700 9px/1 var(--font-sans)' }}>{lang === 'es' ? 'Limpiar' : 'Clear'}</button>}</div>
                      {reportElementIds.length ? <div style={{ display: 'grid', gap: 6, marginTop: 8 }}>{selectableElements.filter(item => reportElementIds.includes(Number(item.expressID))).map(item => <div key={item.expressID} style={{ display: 'flex', justifyContent: 'space-between', gap: 8, font: '500 10px/1.35 var(--font-sans)', color: 'var(--text-body)' }}><span>#{item.expressID} · {item.name}</span><button type="button" aria-label={`${lang === 'es' ? 'Quitar' : 'Remove'} ${item.name}`} onClick={() => setReportElementIds(current => current.filter(id => id !== Number(item.expressID)))} style={{ border: 0, background: 'transparent', color: 'var(--status-danger)', cursor: 'pointer', fontWeight: 700 }}>×</button></div>)}</div> : <p style={{ margin: '8px 0 0', font: '400 10px/1.4 var(--font-sans)', color: 'var(--text-faint)' }}>{lang === 'es' ? 'No hay filtro: se reporta el modelo completo. Añada elementos desde el selector 3D para destacarlos.' : 'No filter: the complete model is reported. Add items from the 3D selector to highlight them.'}</p>}
                    </div>
                  </div>
                  <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', marginTop: 12 }}>
                    <Button variant="primary" iconRight={<Ic.Download size={14} />} onClick={() => { try { window.IfcTechnicalReport.download(activeModel, lang); } catch (err) { setError(err.message); } }}>{lang === 'es' ? 'Descargar reporte técnico completo' : 'Download full technical report'}</Button>
                    <Button variant="outline" iconRight={<Ic.Download size={14} />} onClick={() => { try { window.IfcClientPurchaseReport.download(activeModel, lang); } catch (err) { setError(err.message); } }}>{lang === 'es' ? 'Descargar compra para cliente' : 'Download client purchase report'}</Button>
                  </div>
                </section>
                <section id="hp-ifc-panel-takeoff" role="tabpanel" aria-labelledby="hp-ifc-tab-takeoff" hidden={infoTab !== 'takeoff'} style={{ display: infoTab === 'takeoff' ? 'block' : 'none', marginTop: 18 }}>
                  <h3 style={{ margin: 0, font: '700 var(--text-md)/1.2 var(--font-display)', color: 'var(--text-strong)' }}>{lang === 'es' ? 'Tabla de elementos' : 'Element schedule'}</h3>
                  <div style={{ marginTop: 8, overflowX: 'auto', border: '1px solid var(--border-subtle)', borderRadius: 'var(--radius-sm)' }}>
                    <table style={{ width: '100%', borderCollapse: 'collapse', font: '400 var(--text-xs)/1.4 var(--font-sans)', color: 'var(--text-body)' }}>
                      <thead><tr style={{ background: 'var(--bg-sunken)', textAlign: 'left' }}><th style={{ padding: 9 }}>{lang === 'es' ? 'Clase IFC' : 'IFC class'}</th><th style={{ padding: 9 }}>{lang === 'es' ? 'Elemento' : 'Element'}</th><th style={{ padding: 9 }}>{lang === 'es' ? 'Cantidad' : 'Count'}</th><th style={{ padding: 9 }}>{lang === 'es' ? 'Especificación' : 'Specification'}</th></tr></thead>
                      <tbody>{(selected.elements || []).map((row, index) => <tr key={`${row.type}-${index}`} style={{ borderTop: '1px solid var(--border-subtle)' }}><td style={{ padding: 9, fontFamily: 'var(--font-mono)' }}>{row.type}</td><td style={{ padding: 9 }}>{row.name}</td><td style={{ padding: 9, fontWeight: 700 }}>{row.count}</td><td style={{ padding: 9 }}>{row.specification}</td></tr>)}</tbody>
                    </table>
                    {(!selected.elements || selected.elements.length === 0) && <p style={{ margin: 0, padding: 12, color: 'var(--text-faint)' }}>{lang === 'es' ? 'Este IFC todavía no tiene una tabla de elementos publicada.' : 'This IFC does not yet have a published element schedule.'}</p>}
                  </div>
                <div>
                  <h3 style={{ margin: 0, font: '700 var(--text-md)/1.2 var(--font-display)', color: 'var(--text-strong)' }}>{lang === 'es' ? 'Reporte de cantidades de materiales' : 'Material quantity report'}</h3>
                  <div style={{ marginTop: 8, overflowX: 'auto', border: '1px solid var(--border-subtle)', borderRadius: 'var(--radius-sm)' }}>
                    <table style={{ width: '100%', borderCollapse: 'collapse', font: '400 var(--text-xs)/1.4 var(--font-sans)', color: 'var(--text-body)' }}>
                      <thead><tr style={{ background: 'var(--bg-sunken)', textAlign: 'left' }}><th style={{ padding: 9 }}>{lang === 'es' ? 'Material' : 'Material'}</th><th style={{ padding: 9 }}>{lang === 'es' ? 'Especificación / suministro' : 'Specification / supply'}</th><th style={{ padding: 9 }}>{lang === 'es' ? 'Cantidad neta' : 'Net quantity'}</th><th style={{ padding: 9 }}>{lang === 'es' ? 'Compra sugerida' : 'Suggested purchase'}</th></tr></thead>
                      <tbody>{(selected.materials || []).map((row, index) => <tr key={`${row.material}-${index}`} style={{ borderTop: '1px solid var(--border-subtle)' }}><td style={{ padding: 9, fontWeight: 600 }}>{row.material}</td><td style={{ padding: 9 }}>{row.specification}</td><td style={{ padding: 9, fontFamily: 'var(--font-mono)' }}>{row.net}</td><td style={{ padding: 9 }}>{row.purchase}</td></tr>)}</tbody>
                    </table>
                    {(!selected.materials || selected.materials.length === 0) && <p style={{ margin: 0, padding: 12, color: 'var(--text-faint)' }}>{lang === 'es' ? 'Este IFC todavía no tiene un reporte de cantidades publicado.' : 'This IFC does not yet have a published quantity report.'}</p>}
                  </div>
                  <p style={{ margin: '8px 0 0', font: '400 11px/1.45 var(--font-sans)', color: 'var(--text-faint)' }}>{lang === 'es' ? 'Cantidades conceptuales basadas en la geometría del modelo y los supuestos mostrados; verifica desperdicio, traslapos, juntas, pedido mínimo y diseño estructural antes de comprar o construir.' : 'Concept quantities based on model geometry and the stated assumptions; verify waste, laps, joints, minimum order, and structural design before purchasing or construction.'}</p>
                </div>
                {(selected.earthwork || []).length > 0 && <div style={{ marginTop: 18 }}>
                  <h3 style={{ margin: 0, font: '700 var(--text-md)/1.2 var(--font-display)', color: 'var(--text-strong)' }}>{lang === 'es' ? 'Movimiento de tierra y subbases' : 'Earthwork and subbases'}</h3>
                  <div style={{ marginTop: 8, overflowX: 'auto', border: '1px solid var(--border-subtle)', borderRadius: 'var(--radius-sm)' }}>
                    <table style={{ width: '100%', minWidth: 820, borderCollapse: 'collapse', font: '400 var(--text-xs)/1.4 var(--font-sans)', color: 'var(--text-body)' }}>
                      <thead><tr style={{ background: 'var(--bg-sunken)', textAlign: 'left' }}><th style={{ padding: 9 }}>{lang === 'es' ? 'Zona' : 'Zone'}</th><th style={{ padding: 9 }}>{lang === 'es' ? 'Geometría' : 'Geometry'}</th><th style={{ padding: 9 }}>{lang === 'es' ? 'Espesor' : 'Thickness'}</th><th style={{ padding: 9 }}>{lang === 'es' ? 'Neto compacto' : 'Compacted net'}</th><th style={{ padding: 9 }}>{lang === 'es' ? 'Compra base' : 'Purchase basis'}</th><th style={{ padding: 9 }}>{lang === 'es' ? 'Control' : 'Control'}</th></tr></thead>
                      <tbody>{selected.earthwork.map((row, index) => <tr key={`${row.zone}-${index}`} style={{ borderTop: '1px solid var(--border-subtle)' }}><td style={{ padding: 9, fontWeight: 700 }}>{row.zone}</td><td style={{ padding: 9 }}>{row.geometry}</td><td style={{ padding: 9 }}>{row.thickness}</td><td style={{ padding: 9, fontFamily: 'var(--font-mono)' }}>{row.net}</td><td style={{ padding: 9 }}>{row.purchase}</td><td style={{ padding: 9 }}>{row.control}</td></tr>)}</tbody>
                    </table>
                  </div>
                  <p style={{ margin: '8px 0 0', font: '400 11px/1.45 var(--font-sans)', color: 'var(--text-faint)' }}>{lang === 'es' ? 'Los volúmenes en m³ y yd³ son compactados. El volumen suelto de entrega requiere densidad, Proctor y factor de compactación aprobados.' : 'Volumes in m3 and yd3 are compacted. Loose delivery volume requires approved density, Proctor and compaction factors.'}</p>
                </div>}
                {(selected.concreteOptions || []).length > 0 && <div style={{ marginTop: 18 }}>
                  <h3 style={{ margin: 0, font: '700 var(--text-md)/1.2 var(--font-display)', color: 'var(--text-strong)' }}>{lang === 'es' ? 'Alternativas de suministro del concreto' : 'Concrete supply alternatives'}</h3>
                  <div style={{ marginTop: 8, overflowX: 'auto', border: '1px solid var(--border-subtle)', borderRadius: 'var(--radius-sm)' }}>
                    <table style={{ width: '100%', minWidth: 1050, borderCollapse: 'collapse', font: '400 var(--text-xs)/1.4 var(--font-sans)', color: 'var(--text-body)' }}>
                      <thead><tr style={{ background: 'var(--bg-sunken)', textAlign: 'left' }}><th style={{ padding: 9 }}>{lang === 'es' ? 'Método' : 'Method'}</th><th style={{ padding: 9 }}>{lang === 'es' ? 'Clasificación' : 'Classification'}</th><th style={{ padding: 9 }}>{lang === 'es' ? 'Cemento' : 'Cement'}</th><th style={{ padding: 9 }}>{lang === 'es' ? 'Arena (m³ / yd³)' : 'Sand (m3 / yd3)'}</th><th style={{ padding: 9 }}>{lang === 'es' ? 'Piedra (m³ / yd³)' : 'Stone (m3 / yd3)'}</th><th style={{ padding: 9 }}>{lang === 'es' ? 'Agua (L / 5 gal)' : 'Water (L / 5 gal)'}</th><th style={{ padding: 9 }}>{lang === 'es' ? 'Concreto / base' : 'Concrete / basis'}</th><th style={{ padding: 9 }}>{lang === 'es' ? 'Control requerido' : 'Required control'}</th></tr></thead>
                  <tbody>{selected.concreteOptions.map((row, index) => <tr key={`${row.method}-${index}`} style={{ borderTop: '1px solid var(--border-subtle)' }}><td style={{ padding: 9, fontWeight: 700 }}>{localizeIfcValue(row.method, lang)}</td><td style={{ padding: 9 }}>{localizeIfcValue(row.classification, lang)}</td><td style={{ padding: 9 }}>{localizeIfcValue(row.cement, lang)}</td><td style={{ padding: 9 }}>{localizeIfcValue(row.sand, lang)}</td><td style={{ padding: 9 }}>{localizeIfcValue(row.stone, lang)}</td><td style={{ padding: 9 }}>{localizeIfcValue(row.water || '-', lang)}</td><td style={{ padding: 9 }}>{localizeIfcValue(row.concrete, lang)}</td><td style={{ padding: 9 }}>{localizeIfcValue(row.control, lang)}</td></tr>)}</tbody>
                    </table>
                  </div>
                </div>}
                {(selected.masonryOptions || []).length > 0 && <div style={{ marginTop: 18 }}>
                  <h3 style={{ margin: 0, font: '700 var(--text-md)/1.2 var(--font-display)', color: 'var(--text-strong)' }}>{lang === 'es' ? 'Mortero de pega y relleno completo de CMU' : 'Block mortar and full CMU core fill'}</h3>
                  <div style={{ marginTop: 8, overflowX: 'auto', border: '1px solid var(--border-subtle)', borderRadius: 'var(--radius-sm)' }}>
                    <table style={{ width: '100%', minWidth: 920, borderCollapse: 'collapse', font: '400 var(--text-xs)/1.4 var(--font-sans)', color: 'var(--text-body)' }}>
                      <thead><tr style={{ background: 'var(--bg-sunken)', textAlign: 'left' }}><th style={{ padding: 9 }}>{lang === 'es' ? 'Aplicación' : 'Application'}</th><th style={{ padding: 9 }}>{lang === 'es' ? 'Método' : 'Method'}</th><th style={{ padding: 9 }}>{lang === 'es' ? 'Cantidad' : 'Quantity'}</th><th style={{ padding: 9 }}>{lang === 'es' ? 'Materiales' : 'Materials'}</th><th style={{ padding: 9 }}>{lang === 'es' ? 'Control' : 'Control'}</th></tr></thead>
                      <tbody>{selected.masonryOptions.map((row, index) => <tr key={`${row.application}-${row.method}-${index}`} style={{ borderTop: '1px solid var(--border-subtle)' }}><td style={{ padding: 9, fontWeight: 700 }}>{row.application}</td><td style={{ padding: 9 }}>{row.method}</td><td style={{ padding: 9, fontFamily: 'var(--font-mono)' }}>{row.quantity}</td><td style={{ padding: 9 }}>{row.materials}</td><td style={{ padding: 9 }}>{row.control}</td></tr>)}</tbody>
                    </table>
                  </div>
                </div>}
                {selected.premix && Object.keys(selected.premix).length > 0 && <div style={{ marginTop: 18 }}>
                  <h3 style={{ margin: 0, font: '700 var(--text-md)/1.2 var(--font-display)', color: 'var(--text-strong)' }}>{lang === 'es' ? 'Detalle de concreto premezclado en sacos' : 'Premixed concrete bag detail'}</h3>
                  <div style={{ marginTop: 8, padding: '10px 12px', background: 'var(--status-warning-bg, #fff7e2)', border: '1px solid var(--status-warning, #d99f22)', borderRadius: 'var(--radius-sm)', font: '600 var(--text-xs)/1.45 var(--font-sans)', color: 'var(--text-body)' }}>{selected.premix.choiceNote}</div>
                  <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, minmax(0, 1fr))', gap: 8, marginTop: 9 }} className="hp-ifc-premix-grid">
                    {[
                      [lang === 'es' ? 'Compra' : 'Purchase', selected.premix.purchaseBags],
                      [lang === 'es' ? 'Peso del saco' : 'Bag weight', selected.premix.bagWeight],
                      [lang === 'es' ? 'Peso total' : 'Total mass', selected.premix.purchaseMass],
                      [lang === 'es' ? 'Agua de referencia' : 'Reference water', selected.premix.waterReference],
                    ].map(([label, value]) => <div key={label} style={{ padding: 11, background: 'var(--bg-sunken)', border: '1px solid var(--border-subtle)', borderRadius: 'var(--radius-sm)' }}><div style={{ font: '500 10px/1.2 var(--font-sans)', color: 'var(--text-faint)', textTransform: 'uppercase', letterSpacing: '.04em' }}>{label}</div><div style={{ marginTop: 5, font: '700 var(--text-md)/1.2 var(--font-display)', color: 'var(--text-strong)' }}>{value}</div></div>)}
                  </div>
                  <div style={{ marginTop: 8, overflowX: 'auto', border: '1px solid var(--border-subtle)', borderRadius: 'var(--radius-sm)' }}>
                    <table style={{ width: '100%', borderCollapse: 'collapse', font: '400 var(--text-xs)/1.4 var(--font-sans)', color: 'var(--text-body)' }}>
                      <tbody>{[
                        [lang === 'es' ? 'Producto' : 'Product', selected.premix.product],
                        [lang === 'es' ? 'Rendimiento declarado' : 'Declared yield', selected.premix.declaredYield],
                        [lang === 'es' ? 'Volumen neto' : 'Net concrete', selected.premix.netConcrete],
                        [lang === 'es' ? 'Sacos netos' : 'Net bags', `${selected.premix.netBagsExact} → ${selected.premix.netBagsRounded}`],
                        [lang === 'es' ? 'Compra con 5%' : 'Purchase with 5%', `${selected.premix.purchaseConcrete} → ${selected.premix.purchaseBags}`],
                      ].map(([label, value], index) => <tr key={label} style={{ borderTop: index ? '1px solid var(--border-subtle)' : 'none' }}><th style={{ width: '32%', padding: 9, textAlign: 'left', background: 'var(--bg-sunken)' }}>{label}</th><td style={{ padding: 9 }}>{value}</td></tr>)}</tbody>
                    </table>
                  </div>
                  <p style={{ margin: '8px 0 0', font: '400 11px/1.45 var(--font-sans)', color: 'var(--text-faint)' }}>{selected.premix.controlNote}</p>
                </div>}
                {(selected.rebarOptions || []).length > 0 && <div style={{ marginTop: 18 }}>
                  <h3 style={{ margin: 0, font: '700 var(--text-md)/1.2 var(--font-display)', color: 'var(--text-strong)' }}>{lang === 'es' ? 'Alternativas de compra de barras' : 'Rebar purchase alternatives'}</h3>
                  <div style={{ marginTop: 8, overflowX: 'auto', border: '1px solid var(--border-subtle)', borderRadius: 'var(--radius-sm)' }}>
                    <table style={{ width: '100%', borderCollapse: 'collapse', font: '400 var(--text-xs)/1.4 var(--font-sans)', color: 'var(--text-body)' }}>
                      <thead><tr style={{ background: 'var(--bg-sunken)', textAlign: 'left' }}><th style={{ padding: 9 }}>{lang === 'es' ? 'Barra' : 'Bar'}</th><th style={{ padding: 9 }}>{lang === 'es' ? 'Largo comercial' : 'Stock length'}</th><th style={{ padding: 9 }}>{lang === 'es' ? 'Piezas' : 'Pieces'}</th><th style={{ padding: 9 }}>{lang === 'es' ? 'Comprado' : 'Purchased'}</th><th style={{ padding: 9 }}>{lang === 'es' ? 'Retazo' : 'Offcut'}</th><th style={{ padding: 9 }}>{lang === 'es' ? 'Nota' : 'Note'}</th></tr></thead>
                      <tbody>{selected.rebarOptions.map((row, index) => <tr key={`${row.bar}-${row.stock}-${index}`} style={{ borderTop: '1px solid var(--border-subtle)' }}><td style={{ padding: 9, fontWeight: 700 }}>{row.bar}</td><td style={{ padding: 9 }}>{row.stock}</td><td style={{ padding: 9, fontFamily: 'var(--font-mono)' }}>{row.pieces}</td><td style={{ padding: 9 }}>{row.purchased}</td><td style={{ padding: 9 }}>{row.offcut}</td><td style={{ padding: 9 }}>{row.note}</td></tr>)}</tbody>
                    </table>
                  </div>
                </div>}
                {(selected.sources || []).length > 0 && <div style={{ marginTop: 12, padding: '10px 12px', background: 'var(--bg-sunken)', border: '1px solid var(--border-subtle)', borderRadius: 'var(--radius-sm)', font: '400 11px/1.6 var(--font-sans)', color: 'var(--text-faint)' }}>
                  <strong>{lang === 'es' ? 'Referencias de compra verificadas: ' : 'Verified purchasing references: '}</strong>
                  {selected.sources.map((source, index) => <React.Fragment key={source.url}>{index > 0 ? ' · ' : ''}<a href={source.url} target="_blank" rel="noopener noreferrer" style={{ color: 'var(--text-link)' }}>{source.name}</a></React.Fragment>)}
                </div>}
                </section>
                <section id="hp-ifc-panel-documentation" role="tabpanel" aria-labelledby={`hp-ifc-tab-${infoTab}`} hidden={infoTab === 'layout' || infoTab === 'takeoff' || infoTab === 'reports'} style={{ display: infoTab === 'layout' || infoTab === 'takeoff' || infoTab === 'reports' ? 'none' : 'block' }}>
                  <window.IfcDocumentation model={activeModel} lang={lang} section={infoTab} />
                </section>
              </React.Fragment>
            ) : <div style={{ minHeight: 560, display: 'grid', placeItems: 'center', color: 'var(--text-faint)' }}>{lang === 'es' ? 'Selecciona un IFC.' : 'Select an IFC file.'}</div>}
          </Card>
        </div>

        <div style={{ marginTop: 14 }}>
          <Card elevation="raised">
            <form onSubmit={upload}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}><Ic.Download size={17} style={{ transform: 'rotate(180deg)', color: 'var(--amber-600)' }} /><h2 style={{ margin: 0, font: '700 var(--text-md)/1 var(--font-display)', color: 'var(--text-strong)' }}>{lang === 'es' ? 'Agregar IFC al explorador' : 'Add an IFC to the explorer'}</h2></div>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1.2fr auto', gap: 9, alignItems: 'end', marginTop: 12 }} className="hp-ifc-upload-grid">
                <Input label={lang === 'es' ? 'Proyecto' : 'Project'} placeholder="Foundation Studies" value={project} onChange={(event) => setProject(event.target.value)} />
                <Input label={lang === 'es' ? 'Título del modelo' : 'Model title'} placeholder={lang === 'es' ? 'Modelo estructural' : 'Structural model'} value={title} onChange={(event) => setTitle(event.target.value)} />
                <label style={{ display: 'flex', flexDirection: 'column', gap: 7, font: '500 var(--text-xs)/1 var(--font-sans)', color: 'var(--text-muted)' }}>
                  IFC
                  <input type="file" accept=".ifc,application/x-step" onChange={(event) => setFile(event.target.files[0] || null)} style={{ minHeight: 39, padding: 7, border: '1px solid var(--border-default)', borderRadius: 'var(--radius-sm)', background: 'var(--bg-surface)', color: 'var(--text-body)' }} />
                </label>
                <Button type="submit" variant="primary" disabled={uploading}>{uploading ? (lang === 'es' ? 'Subiendo…' : 'Uploading…') : (lang === 'es' ? 'Agregar' : 'Add IFC')}</Button>
              </div>
            </form>
          </Card>
        </div>
      </div>
    );
  }

  window.IfcToolDashboard = IfcToolDashboard;
})();
