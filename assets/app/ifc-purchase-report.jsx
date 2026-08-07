/* ARL-89 Tools Portal - technical IFC report PDF. */
(function () {
  const PAGE_W = 612;
  const PAGE_H = 792;
  const MARGIN = 48;
  const CONTENT_W = PAGE_W - MARGIN * 2;

  function clean(value) {
    const decoded = String(value == null ? '' : value).replace(/\\u([0-9a-f]{4})/gi, function (_match, code) {
      return String.fromCharCode(parseInt(code, 16));
    });
    return decoded.replace(/[\u2010-\u2015]/g, '-');
  }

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

  function localizeConcrete(value, es) {
    const text = clean(value == null ? '' : value);
    return es ? (concreteSpanish[text] || text) : text;
  }

  function localDate() {
    const now = new Date();
    return [
      now.getFullYear(),
      String(now.getMonth() + 1).padStart(2, '0'),
      String(now.getDate()).padStart(2, '0')
    ].join('-');
  }

  function slug(value) {
    return clean(value || 'ifc-project').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 60) || 'ifc-project';
  }

  function build(model, lang) {
    if (!window.jspdf || !window.jspdf.jsPDF) throw new Error(lang === 'es' ? 'El generador PDF no esta disponible.' : 'PDF generator is unavailable.');
    const { jsPDF } = window.jspdf;
    const doc = new jsPDF({ unit: 'pt', format: 'letter', compress: true });
    const es = lang === 'es';
    let y = 0;
    const reportSelection = model.activeReportSelection || model.reportSelection || {};
    const includeFlags = reportSelection.include || {};
    const enabled = key => includeFlags[key] !== false;
    const selectedElementTokens = new Set([].concat(reportSelection.elementIds || [], reportSelection.elementNames || []).map(value => String(value).trim().toLowerCase()).filter(Boolean));
    const selectedDrawingIds = new Set([].concat(reportSelection.drawingIds || []).map(value => String(value).trim().toLowerCase()).filter(Boolean));
    const hasDrawingFilter = reportSelection.drawingSelectionMode === 'explicit' || selectedDrawingIds.size > 0;
    const drawingSelected = id => !hasDrawingFilter || selectedDrawingIds.has(String(id || '').toLowerCase());
    const documentation = model.documentation || {};
    const manifest = model.modelManifest || {};
    const runtimeProjection = manifest.runtimeProjection || null;
    const elementIdentity = item => [item && item.id, item && item.expressID, item && item.name, item && item.type, item && item.ifcType].filter(value => value != null).map(value => String(value).trim().toLowerCase());
    const elementIsSelected = item => !selectedElementTokens.size || elementIdentity(item).some(value => selectedElementTokens.has(value));
    const runtimeElements = ((runtimeProjection || {}).objects) || [];
    const sourceElements = selectedElementTokens.size && runtimeElements.length ? runtimeElements : ((model.elements || []).length ? model.elements : runtimeElements);
    const selectedElements = sourceElements.filter(elementIsSelected);
    const productivityStandards = documentation.productivityStandards || [];
    const laborRoles = documentation.laborRoles || [];
    const laborBasis = documentation.laborBasis || {};
    const scheduleRows = ((model.activeLaborScenario || {}).schedule || documentation.schedule || []);
    const selectionLabel = selectedElementTokens.size
      ? (es ? `${selectedElements.length} elementos seleccionados de ${sourceElements.length}` : `${selectedElements.length} selected elements of ${sourceElements.length}`)
      : (es ? `Modelo completo (${sourceElements.length} elementos inventariados)` : `Full model (${sourceElements.length} inventoried elements)`);

    function mapValue(map, key, fallback) {
      return map && Object.prototype.hasOwnProperty.call(map, key) ? map[key] : fallback;
    }

    function roleQuantity(role, scenario) {
      return Number(mapValue((scenario || {}).crew, role.id, role.quantity || 0));
    }

    function roleHourlyRate(role, scenario) {
      return Number(mapValue((scenario || {}).hourlyRates, role.id, role.hourlyRate || 0));
    }

    function roleDailyRate(role, scenario) {
      const hourly = roleHourlyRate(role, scenario);
      return Number(mapValue((scenario || {}).dailyRates, role.id, hourly * Number(role.hoursPerDay || laborBasis.hoursPerDay || 8)));
    }

    function roleClassification(role) {
      const codes = [].concat(role.occupationCodes || []).filter(Boolean);
      return [role.conventionClassification || role.trade || role.category || '-', codes.length ? `${es ? 'Códigos' : 'Codes'}: ${codes.join(', ')}` : ''].filter(Boolean).join('. ');
    }

    function roleRateEvidence(role) {
      const historical = Number(role.historicalHourlyRate || 0);
      const historicalNote = historical > 0
        ? `${es ? 'Referencia histórica vencida' : 'Expired historical reference'} B/. ${historical.toFixed(2)}/h ${es ? 'hasta' : 'through'} ${role.historicalRateEffectiveTo || laborBasis.effectiveTo || '2025-12-31'}`
        : '';
      return [role.rateBasis ? `${es ? 'Base de pago' : 'Pay basis'}: ${role.rateBasis}` : '', historicalNote, [].concat(role.capabilityIds || []).filter(Boolean).join(', '), role.qualification].filter(Boolean).join('. ');
    }

    function taskProductivityInfo(task) {
      const standardId = task.selectedProductivityStandardId != null
        ? task.selectedProductivityStandardId
        : mapValue((model.activeLaborScenario || {}).taskStandardIds, task.id, '');
      const standard = productivityStandards.find(row => row.id === standardId) || null;
      const output = task.dailyOutput != null
        ? Number(task.dailyOutput || 0)
        : Number(standard ? standard.output8h || 0 : task.productivityOverride || 0);
      const unit = task.outputUnit || (standard && standard.unit) || task.productivityOverrideUnit || task.workUnit || '';
      const outputLabel = output > 0
        ? `${output.toFixed(output < 10 ? 3 : 2)} ${unit}${task.dailyOutput != null ? (es ? '/día' : '/day') : '/8h'}`
        : (es ? 'Pendiente' : 'Pending');
      const basis = task.productivityBasis || (standard
        ? `${standard.activityCode || standard.id}: ${standard.condition || standard.activity || ''}`
        : task.overrideSource || (es ? 'Sin base documentada' : 'No documented basis'));
      const evidence = standard
        ? [task.evidenceStatus || 'CAPAC_HISTORICAL_REFERENCE', standard.id, standard.sourcePage, standard.status].filter(Boolean).join(' | ')
        : [task.overrideSource ? 'PROJECT_ASSUMPTION' : (task.evidenceStatus || 'PENDING_EVIDENCE'), task.overrideSource].filter(Boolean).join(' | ');
      const requiredCrew = Object.entries(task.crew || {}).map(([roleId, count]) => `${roleId} ${count}`).join(', ');
      const optionalCrew = Object.entries(task.optionalCrew || {}).map(([roleId, count]) => `${roleId} ${count} ${es ? 'opcional' : 'optional'}`).join(', ');
      const crew = [requiredCrew, optionalCrew].filter(Boolean).join(' | ') || '-';
      return { outputLabel, basis, evidence, crew };
    }

    function drawingRegister(rows) {
      const fallback = [
        { id: 'A-101', title: es ? 'Planta general derivada del modelo' : 'Model-derived general plan', type: es ? 'Planta' : 'Plan', status: 'CONCEPT / MODEL-DERIVED' },
        { id: 'A-201', title: es ? 'Elevación longitudinal XZ' : 'Longitudinal XZ elevation', type: es ? 'Elevación' : 'Elevation', status: 'CONCEPT / MODEL-DERIVED' },
        { id: 'A-202', title: es ? 'Elevación transversal YZ' : 'Transverse YZ elevation', type: es ? 'Elevación' : 'Elevation', status: 'CONCEPT / MODEL-DERIVED' },
        { id: 'S-301', title: es ? 'Sección transversal por el centro del modelo' : 'Transverse section through model center', type: es ? 'Sección' : 'Section', status: 'CONCEPT / MODEL-DERIVED' },
        { id: 'S-302', title: es ? 'Sección longitudinal por el centro del modelo' : 'Longitudinal section through model center', type: es ? 'Sección' : 'Section', status: 'CONCEPT / MODEL-DERIVED' },
        { id: 'S-401', title: es ? 'Detalle de interfaz muro, fundación y piso' : 'Wall, foundation, and floor interface detail', type: es ? 'Detalle' : 'Detail', status: 'CONCEPT / COORDINATION' },
        { id: 'S-402', title: es ? 'Detalle de conexiones de refuerzo' : 'Reinforcement connection detail', type: es ? 'Detalle' : 'Detail', status: 'CONCEPT / COORDINATION' },
      ];
      const result = (rows || []).length ? rows.map(row => ({ ...row })) : fallback;
      return hasDrawingFilter ? result.filter(row => drawingSelected(row.id)) : result;
    }

    const reportDrawings = drawingRegister(documentation.drawingIndex || []);
    const reportKeynotes = (model.activeKeynotes || documentation.keynotes || []);
    const publishedHash = String(manifest.ifcSha256 || '');
    const runtimeHash = String((runtimeProjection || {}).ifcSha256 || '');
    const hashStatus = publishedHash && runtimeHash ? (publishedHash === runtimeHash ? 'PASS' : 'OPEN') : (publishedHash ? 'REVIEW' : 'OPEN');
    const dynamicAudit = [
      { id: 'RUN-01', scope: 'IFC runtime', finding: hashStatus === 'PASS' ? (es ? 'Hash publicado coincide con el IFC cargado' : 'Published hash matches the loaded IFC') : (runtimeHash ? (es ? 'Revisar discrepancia de hash' : 'Review hash discrepancy') : (es ? 'Hash de ejecución no disponible' : 'Runtime hash unavailable')), evidence: `published=${publishedHash || '-'} / runtime=${runtimeHash || '-'}`, status: hashStatus, action: hashStatus === 'PASS' ? (es ? 'Conservar trazabilidad' : 'Preserve traceability') : (es ? 'Recargar y verificar el archivo activo' : 'Reload and verify the active file') },
      { id: 'RUN-02', scope: es ? 'Geometría runtime' : 'Runtime geometry', finding: runtimeProjection ? (es ? 'Proyección geométrica recibida del visor' : 'Viewer geometry projection received') : (es ? 'Sin proyección geométrica del visor' : 'No viewer geometry projection'), evidence: runtimeProjection ? `${runtimeElements.length} IFC objects` : '-', status: runtimeProjection ? 'PASS' : 'OPEN', action: runtimeProjection ? (es ? 'Usar esta misma revisión para vistas y reporte' : 'Use this same revision for views and report') : (es ? 'Abrir el IFC y esperar la carga 3D' : 'Open the IFC and wait for 3D loading') },
      { id: 'RUN-03', scope: es ? 'Selección' : 'Selection', finding: selectedElementTokens.size ? (es ? 'Filtro de elementos aplicado' : 'Element filter applied') : (es ? 'Alcance completo del modelo' : 'Full-model scope'), evidence: selectionLabel, status: selectedElementTokens.size && !selectedElements.length ? 'OPEN' : 'PASS', action: selectedElementTokens.size && !selectedElements.length ? (es ? 'Revisar IDs de la selección' : 'Review selection IDs') : (es ? 'Conservar alcance en la entrega' : 'Preserve scope in the deliverable') },
      { id: 'RUN-04', scope: es ? 'Planos' : 'Drawings', finding: hasDrawingFilter ? (es ? 'Filtro explícito de planos aplicado' : 'Explicit drawing filter applied') : (es ? 'Registro completo de planos' : 'Full drawing register'), evidence: `${reportDrawings.length} drawings / ${reportKeynotes.length} keynotes`, status: reportDrawings.length || !hasDrawingFilter ? 'REVIEW' : 'OPEN', action: es ? 'Confirmar hojas incluidas antes de emitir' : 'Confirm included sheets before issuing' },
      { id: 'RUN-05', scope: es ? 'Mano de obra runtime' : 'Runtime labor', finding: model.activeLaborScenario ? (es ? 'Escenario activo incluido' : 'Active scenario included') : (es ? 'Sin escenario activo' : 'No active scenario'), evidence: model.activeLaborScenario ? `${Number(model.activeLaborScenario.selectedPeople || 0)} people / ${Object.keys(model.activeLaborScenario.hourlyRates || {}).length} hourly rates` : '-', status: model.activeLaborScenario ? 'REVIEW' : 'OPEN', action: es ? 'Validar tarifas vigentes y evidencia por tarea' : 'Validate current rates and task evidence' },
    ];
    const auditRows = [].concat(documentation.audit || [], dynamicAudit).filter((row, index, rows) => rows.findIndex(candidate => String(candidate.id) === String(row.id)) === index);

    function pageHeader(continuation) {
      doc.setFillColor(32, 40, 48);
      doc.rect(0, 0, PAGE_W, 92, 'F');
      doc.setTextColor(255, 255, 255);
      doc.setFont('helvetica', 'bold');
      doc.setFontSize(22);
      doc.text('ARL-89', MARGIN, 43);
      doc.setFontSize(9);
      doc.setFont('helvetica', 'normal');
      doc.text(es ? 'Arquitectura y Construcción' : 'Architecture and Construction', MARGIN, 61);
      doc.setFont('helvetica', 'bold');
      doc.setFontSize(15);
      doc.text(es ? 'Reporte técnico del proyecto' : 'Technical Project Report', PAGE_W - MARGIN, 43, { align: 'right' });
      if (continuation) {
        doc.setFont('helvetica', 'normal');
        doc.setFontSize(9);
        doc.text(es ? 'Continuacion' : 'Continued', PAGE_W - MARGIN, 61, { align: 'right' });
      }
      doc.setTextColor(32, 40, 48);
      y = 116;
    }

    function newPage() {
      doc.addPage();
      pageHeader(true);
    }

    function ensure(height) {
      if (y + height > PAGE_H - 58) newPage();
    }

    function section(title) {
      ensure(34);
      doc.setFillColor(238, 241, 243);
      doc.roundedRect(MARGIN, y, CONTENT_W, 25, 3, 3, 'F');
      doc.setTextColor(32, 40, 48);
      doc.setFont('helvetica', 'bold');
      doc.setFontSize(11);
      doc.text(clean(title), MARGIN + 9, y + 17);
      y += 34;
    }

    function paragraph(text, options) {
      const opts = options || {};
      const width = opts.width || CONTENT_W;
      const fontSize = opts.fontSize || 9;
      const lineHeight = opts.lineHeight || 12;
      const lines = doc.splitTextToSize(clean(text), width);
      ensure(lines.length * lineHeight + 4);
      doc.setFont('helvetica', opts.bold ? 'bold' : 'normal');
      doc.setFontSize(fontSize);
      doc.setTextColor.apply(doc, opts.color || [55, 61, 66]);
      doc.text(lines, opts.x || MARGIN, y);
      y += lines.length * lineHeight + (opts.after == null ? 7 : opts.after);
    }

    function notice(text) {
      doc.setFont('helvetica', 'bold');
      doc.setFontSize(9);
      const lines = doc.splitTextToSize(clean(text), CONTENT_W - 32);
      const height = Math.max(42, lines.length * 12 + 18);
      ensure(height + 8);
      doc.setFillColor(255, 247, 226);
      doc.setDrawColor(222, 165, 36);
      doc.roundedRect(MARGIN, y, CONTENT_W, height, 4, 4, 'FD');
      doc.setTextColor(91, 63, 13);
      doc.text(lines, MARGIN + 12, y + 18);
      y += height + 10;
    }

    function table(headers, widths, rows) {
      const headerHeight = 28;
      const drawHeader = () => {
        ensure(headerHeight + 20);
        doc.setFillColor(55, 67, 78);
        doc.rect(MARGIN, y, CONTENT_W, headerHeight, 'F');
        doc.setTextColor(255, 255, 255);
        doc.setFont('helvetica', 'bold');
        doc.setFontSize(8);
        let x = MARGIN;
        headers.forEach((header, index) => {
          doc.text(doc.splitTextToSize(clean(header), widths[index] - 12), x + 6, y + 11);
          x += widths[index];
        });
        y += headerHeight;
      };
      drawHeader();
      rows.forEach((row, rowIndex) => {
        const cellLines = row.map((cell, index) => doc.splitTextToSize(clean(cell), widths[index] - 12));
        const rowHeight = Math.max(24, Math.max.apply(null, cellLines.map((lines) => lines.length)) * 10 + 12);
        if (y + rowHeight > PAGE_H - 58) {
          newPage();
          drawHeader();
        }
        doc.setFillColor(rowIndex % 2 ? 247 : 255, rowIndex % 2 ? 248 : 255, rowIndex % 2 ? 249 : 255);
        doc.rect(MARGIN, y, CONTENT_W, rowHeight, 'F');
        doc.setDrawColor(218, 222, 225);
        doc.line(MARGIN, y + rowHeight, MARGIN + CONTENT_W, y + rowHeight);
        doc.setTextColor(42, 47, 51);
        doc.setFont('helvetica', 'normal');
        doc.setFontSize(8);
        let x = MARGIN;
        cellLines.forEach((lines, index) => {
          doc.text(lines, x + 6, y + 13);
          x += widths[index];
        });
        y += rowHeight;
      });
      y += 12;
    }

    function technicalDrawingPages(documentation, manifest, laborScenario, budgetScenario) {
      const ink = [38, 49, 58];
      const amber = [217, 144, 26];
      const concrete = [201, 205, 208];
      const soil = [185, 140, 100];
      const steel = [182, 47, 53];
      const dimensions = (manifest || {}).dimensions || {};
      const counts = (manifest || {}).counts || {};
      const geometry = (manifest || {}).geometry || {};
      const runtimeProjection = (manifest || {}).runtimeProjection || null;
      const footprint = (dimensions.footprint || [3, 3])[0] || 3;
      const slabThickness = ((dimensions.slabSize || [0, 0, 0.1016])[2] || 0.1016) * 1000;
      const cmuBaseZ = (geometry.cmuBlocks || []).length ? Math.min.apply(null, geometry.cmuBlocks.map(item => Number((item.origin || [0, 0, 0])[2] || 0))) : 0;
      function drawIfcPlan(originX, originY, size, mode, label) {
        const scale = size / footprint;
        const px = value => originX + Number(value || 0) * scale;
        const py = value => originY + size - Number(value || 0) * scale;
        const boxes = (items, fill, stroke) => (items || []).forEach(item => {
          if (!item.origin || !item.size) return;
          doc.setFillColor.apply(doc, fill); doc.setDrawColor.apply(doc, stroke || ink); doc.setLineWidth(0.5);
          doc.rect(px(item.origin[0]), py(item.origin[1] + item.size[1]), item.size[0] * scale, item.size[1] * scale, 'FD');
        });
        doc.setFont('helvetica', 'bold'); doc.setFontSize(8); doc.setTextColor.apply(doc, ink); doc.text(label, originX, originY - 5);
        if (mode === 'subbase') { boxes(geometry.foundationSubbases, [203, 168, 132], ink); boxes(geometry.floorSubbases, [223, 203, 172], [49, 95, 133]); }
        if (mode === 'coordination' || mode === 'reinforcement') boxes(geometry.footings, [255, 243, 216], amber);
        if (mode !== 'subbase') boxes((geometry.cmuBlocks || []).filter(item => Math.abs(Number((item.origin || [0, 0, 0])[2]) - cmuBaseZ) < 0.01), [231, 234, 236], [125, 135, 143]);
        if (mode === 'coordination' || mode === 'mesh') boxes(geometry.slabs, [236, 241, 245], ink);
        if (mode === 'coordination' || mode === 'reinforcement') (geometry.reinforcingBars || []).filter(item => /perimeter continuity/.test(item.name || '')).forEach(bar => (bar.segments || []).forEach(segment => { doc.setDrawColor.apply(doc, steel); doc.setLineWidth(1); doc.line(px(segment[0][0]), py(segment[0][1]), px(segment[1][0]), py(segment[1][1])); }));
        if (mode !== 'subbase') (geometry.groutedCells || []).filter(item => Math.abs(Number((item.origin || [0, 0, 0])[2]) - cmuBaseZ) < 0.01).forEach(item => { doc.setFillColor.apply(doc, steel); doc.circle(px(item.origin[0] + item.size[0] / 2), py(item.origin[1] + item.size[1] / 2), 1.2, 'F'); });
        doc.setDrawColor.apply(doc, ink); doc.setLineWidth(0.7); doc.rect(originX, originY, size, size);
        if (mode === 'coordination') {
          const positioned = reportKeynotes.filter(item => {
            const position = item.position || item.modelPosition || item;
            const x = Array.isArray(position) ? position[0] : (position.x == null ? position.modelX : position.x);
            const yValue = Array.isArray(position) ? position[1] : (position.y == null ? position.modelY : position.y);
            return Number.isFinite(Number(x)) && Number.isFinite(Number(yValue));
          });
          positioned.forEach((item, index) => {
            const position = item.position || item.modelPosition || item;
            const x = Number(Array.isArray(position) ? position[0] : (position.x == null ? position.modelX : position.x));
            const yValue = Number(Array.isArray(position) ? position[1] : (position.y == null ? position.modelY : position.y));
            if (x < 0 || yValue < 0 || x > footprint || yValue > footprint) return;
            doc.setFillColor.apply(doc, steel); doc.circle(px(x), py(yValue), 6, 'F');
            doc.setTextColor(255, 255, 255); doc.setFont('helvetica', 'bold'); doc.setFontSize(5.5);
            doc.text(clean(item.id || item.key || `K${String(index + 1).padStart(2, '0')}`), px(x), py(yValue) + 2, { align: 'center' });
          });
        }
      }

      function drawRuntimeProjection(originX, originY, width, height, view) {
        if (!runtimeProjection || !(runtimeProjection.objects || []).length) return 0;
        const all = runtimeProjection.objects.filter(elementIsSelected);
        if (!all.length) return 0;
        const overall = {
          min: [0, 1, 2].map(axis => Math.min.apply(null, all.map(item => Number(item.bounds.min[axis])))),
          max: [0, 1, 2].map(axis => Math.max.apply(null, all.map(item => Number(item.bounds.max[axis])))),
        };
        let objects = all;
        let horizontal = 0;
        let vertical = 2;
        if (view === 'section-transverse') {
          const cut = (Number(overall.min[0]) + Number(overall.max[0])) / 2;
          const tolerance = Math.max(0.01, (Number(overall.max[0]) - Number(overall.min[0])) * 0.005);
          horizontal = 1; vertical = 2;
          objects = all.filter(item => Number(item.bounds.min[0]) - tolerance <= cut && Number(item.bounds.max[0]) + tolerance >= cut);
        } else if (view === 'section-longitudinal') {
          const cut = (Number(overall.min[1]) + Number(overall.max[1])) / 2;
          const tolerance = Math.max(0.01, (Number(overall.max[1]) - Number(overall.min[1])) * 0.005);
          horizontal = 0; vertical = 2;
          objects = all.filter(item => Number(item.bounds.min[1]) - tolerance <= cut && Number(item.bounds.max[1]) + tolerance >= cut);
        } else if (view === 'connections') {
          horizontal = 0; vertical = 2;
          objects = all.filter(item => /dowel|stirrup|rebar|reinforc|grouted cmu core|isolation|mesh|footing/i.test(`${item.name || ''} ${item.ifcType || ''}`));
        }
        if (!objects.length) return 0;
        const minH = Math.min.apply(null, objects.map(item => Number(item.bounds.min[horizontal])));
        const maxH = Math.max.apply(null, objects.map(item => Number(item.bounds.max[horizontal])));
        const minV = Math.min.apply(null, objects.map(item => Number(item.bounds.min[vertical])));
        const maxV = Math.max.apply(null, objects.map(item => Number(item.bounds.max[vertical])));
        const rangeH = Math.max(0.001, maxH - minH);
        const rangeV = Math.max(0.001, maxV - minV);
        const scale = Math.min(width / rangeH, height / rangeV);
        const offsetX = originX + (width - rangeH * scale) / 2;
        const offsetY = originY + (height - rangeV * scale) / 2;
        objects.forEach(item => {
          const type = `${item.ifcType || ''} ${item.name || ''}`;
          const fill = /REINFORC|dowel|stirrup/i.test(type) ? steel : /WALL|BUILDINGELEMENTPART/i.test(type) ? [231, 234, 236] : /soil|subbase/i.test(type) ? soil : concrete;
          const x = offsetX + (Number(item.bounds.min[horizontal]) - minH) * scale;
          const top = offsetY + (maxV - Number(item.bounds.max[vertical])) * scale;
          const itemWidth = Math.max(0.7, (Number(item.bounds.max[horizontal]) - Number(item.bounds.min[horizontal])) * scale);
          const itemHeight = Math.max(0.7, (Number(item.bounds.max[vertical]) - Number(item.bounds.min[vertical])) * scale);
          doc.setFillColor.apply(doc, fill); doc.setDrawColor.apply(doc, ink); doc.setLineWidth(0.35); doc.rect(x, top, itemWidth, itemHeight, 'FD');
        });
        if (minV <= 0 && maxV >= 0) {
          const gradeY = offsetY + (maxV - 0) * scale;
          doc.setDrawColor(72, 119, 67); doc.setLineWidth(0.8); doc.line(originX, gradeY, originX + width, gradeY);
          doc.setTextColor(72, 119, 67); doc.setFont('helvetica', 'bold'); doc.setFontSize(6.5); doc.text('NSN Z=0.00', originX + 4, gradeY - 3);
        }
        doc.setDrawColor.apply(doc, ink); doc.setLineWidth(0.7); doc.rect(originX, originY, width, height);
        return objects.length;
      }

      if ((enabled('drawings') && reportDrawings.length) || enabled('specifications')) {
        newPage();
        section(es ? '8. Índice de planos y notas clave' : '8. Drawing index and keynotes');
        notice((es ? 'Registro seleccionado: ' : 'Selected register: ') + reportDrawings.length + (es ? ' vistas. Base: ' : ' views. Basis: ') + selectionLabel + '. SHA-256: ' + String((manifest || {}).ifcSha256 || 'unavailable').slice(0, 16) + '. ' + (es ? 'Todas las vistas se rotulan CONCEPT / MODEL-DERIVED hasta revisión profesional.' : 'Every view remains labelled CONCEPT / MODEL-DERIVED until professional review.'));
        if (enabled('drawings') && reportDrawings.length) table(
          [es ? 'Plano' : 'Sheet', es ? 'Título' : 'Title', es ? 'Tipo' : 'Type', es ? 'Estado' : 'Status'],
          [62, 265, 90, 99],
          reportDrawings.map((row) => [row.id, row.title, row.type, row.status])
        );
        if (enabled('specifications')) table(
          [es ? 'Nota' : 'Keynote', es ? 'Elemento / especificación' : 'Element / specification', es ? 'REP / revisión' : 'REP / review'],
          [58, 275, 183],
          reportKeynotes.map((row) => [row.id || row.key, (row.element || row.name || '') + '. ' + (row.specification || row.text || ''), (row.reference || '') + '. ' + (row.status || 'REVIEW')])
        );
      }

      const showGeneralPlan = drawingSelected('A-101');
      const elevationEntries = [];
      if (drawingSelected('A-201')) elevationEntries.push(['North', 'N', 0], ['South', 'S', 0]);
      if (drawingSelected('A-202')) elevationEntries.push(['East', 'E', 1], ['West', 'W', 1]);
      if (enabled('drawings') && (showGeneralPlan || elevationEntries.length)) {
        newPage();
        section(es ? '9. Planta y elevaciones seleccionadas' : '9. Selected plan and elevations');
        if (showGeneralPlan) {
          doc.setDrawColor.apply(doc, ink); doc.setTextColor.apply(doc, ink);
          drawIfcPlan(155, y + 15, 220, 'coordination', 'A-101 - CONCEPT / MODEL-DERIVED');
          doc.setFont('helvetica', 'bold'); doc.setFontSize(9); doc.text(Number(footprint).toFixed(2) + ' m', 375, y + 10, { align: 'right' });
          if (!reportKeynotes.some(item => item && (item.position || item.modelPosition || Number.isFinite(Number(item.x))))) {
            doc.setFontSize(8); doc.setTextColor.apply(doc, steel); doc.text('K04', 382, y + 48); doc.text('K01', 161, y + 34); doc.text('K06', 360, y + 220);
          }
          y += 258;
        }
        if (elevationEntries.length) {
          const elevationIds = [drawingSelected('A-201') ? 'A-201' : '', drawingSelected('A-202') ? 'A-202' : ''].filter(Boolean).join(' / ');
          doc.setTextColor.apply(doc, ink); doc.setFontSize(11); doc.text(`${elevationIds} - CONCEPT / MODEL-DERIVED`, MARGIN, y);
          y += 14;
          const elevationGap = elevationEntries.length > 1 ? (CONTENT_W - 108) / (elevationEntries.length - 1) : 0;
          elevationEntries.forEach((entry, entryIndex) => {
            const originX = MARGIN + entryIndex * elevationGap;
            doc.setFontSize(8); doc.text(entry[1], originX, y + 8);
            for (let row = 0; row < Number(dimensions.courses || 3); row += 1) {
              const records = (geometry.cmuBlocks || []).filter(item => String(item.name || '').startsWith(entry[0] + ' CMU course ' + (row + 1) + ' ')).sort((a, b) => Number((a.origin || [])[entry[2]] || 0) - Number((b.origin || [])[entry[2]] || 0));
              const total = records.reduce((sum, item) => sum + Number((item.size || [])[entry[2]] || 0), 0) || 1;
              const pieces = records.map(item => Number((item.size || [])[entry[2]] || 0) / total * 108);
              let pieceX = originX;
              pieces.forEach((piece) => { doc.setFillColor(231, 234, 236); doc.setDrawColor(130, 140, 148); doc.rect(pieceX, y + 16 + row * 14, piece, 14, 'FD'); pieceX += piece; });
            }
            doc.setFillColor.apply(doc, concrete); doc.rect(originX, y + 58, 108, 13, 'F');
          });
          y += 88;
          notice((es ? 'Elevaciones IFC de ' : 'IFC elevations of ') + (dimensions.courses || 3) + (es ? ' hiladas en aparejo corrido, con la segunda hilada desplazada medio módulo. Confinamiento, altura final, aberturas y techo no están modelados.' : ' courses in running bond, with course 2 offset one-half module. Confinement, final height, openings and roof are not modelled.'));
        }
      }

      const disciplineDefinitions = [
        ['S-102', 'reinforcement', es ? 'Refuerzo y conexiones representados en el IFC activo' : 'Reinforcement and connections represented in the active IFC', es ? 'Doblado, desarrollo, grout y cuadro de barras aprobado' : 'Approved bends, development, grout and bar schedule'],
        ['S-103', 'mesh', es ? 'Losa, junta perimetral, malla y recubrimiento' : 'Slab, perimeter joint, mesh and cover', es ? 'Producto de malla, traslapos y material de junta' : 'Mesh product, laps and joint material'],
        ['C-101', 'subbase', es ? 'Franjas de subbase de fundación y paño bajo piso' : 'Foundation subbase strips and floor pad', es ? 'Geotecnia, material y densidad de campo' : 'Geotechnical basis, material and field density'],
        ['C-102', 'subbase', es ? 'Suelo natural, rellenos y restitución del sitio' : 'Natural soil, fills, and site restoration', es ? 'Geotecnia, drenaje, material, compactación y paisajismo' : 'Geotechnics, drainage, material, compaction, and landscaping'],
      ].filter(row => drawingSelected(row[0]));
      if (enabled('drawings') && disciplineDefinitions.length) {
        newPage();
        section(es ? '10. Planos derivados por disciplina' : '10. Model-derived discipline plans');
        const planSize = disciplineDefinitions.length > 3 ? 116 : 145;
        const planGap = disciplineDefinitions.length > 1 ? (CONTENT_W - planSize * disciplineDefinitions.length) / (disciplineDefinitions.length - 1) : 0;
        disciplineDefinitions.forEach((row, index) => drawIfcPlan(MARGIN + index * (planSize + planGap), y + 28, planSize, row[1], row[0]));
        y += planSize + 53;
        table(
          [es ? 'Plano' : 'Sheet', es ? 'Contenido IFC' : 'IFC content', es ? 'Control pendiente' : 'Pending control'],
          [65, 220, 231],
          disciplineDefinitions.map(row => [row[0], row[2], row[3]])
        );
      }

      const sectionDefinitions = [
        ['S-302', 'LONGITUDINAL', 'section-longitudinal'],
        ['S-301', 'TRANSVERSAL', 'section-transverse'],
      ].filter(row => drawingSelected(row[0]));
      if (enabled('drawings') && sectionDefinitions.length) {
        newPage();
        section(es ? '11. Secciones seleccionadas desde el IFC activo' : '11. Selected sections from the active IFC');
        if (runtimeProjection) {
          doc.setFont('helvetica', 'bold'); doc.setFontSize(8); doc.setTextColor.apply(doc, ink);
          const sectionHeight = sectionDefinitions.length === 1 ? 260 : 180;
          const sectionCounts = sectionDefinitions.map(row => {
            doc.text(`${row[0]} - ${row[1]} - CONCEPT / MODEL-DERIVED`, MARGIN, y + 7);
            const count = drawRuntimeProjection(MARGIN, y + 14, CONTENT_W, sectionHeight, row[2]);
            y += sectionHeight + 30;
            return [row[1], count];
          });
          notice((es ? 'Intersecciones por límites IFC: ' : 'IFC bounds intersections: ') + sectionCounts.map(row => `${row[0].toLowerCase()} ${row[1]}`).join(', ') + '. ' + (es ? 'Son vistas automáticas de coordinación; para la malla recortada exacta use Corte 3D en el visor.' : 'These are automatic coordination views; use the viewer 3D Section for the exact clipped mesh.'));
        } else {
          notice(es ? 'La geometría de ejecución del visor no estaba disponible al descargar. El reporte no dibuja una conexión inventada; abra el IFC, espere la carga 3D y vuelva a descargar.' : 'Runtime viewer geometry was unavailable at download. The report does not draw an invented connection; open the IFC, wait for the 3D load, and download again.');
        }
      }

      const detailIds = ['S-401', 'S-402'].filter(drawingSelected);
      if (enabled('drawings') && detailIds.length) {
        newPage();
        section(es ? '11B. Detalles de conexiones representadas' : '11B. Represented connection details');
        if (runtimeProjection) {
          doc.setFont('helvetica', 'bold'); doc.setFontSize(8); doc.setTextColor.apply(doc, ink);
          doc.text(`${detailIds.join(' / ')} - CONCEPT / COORDINATION`, MARGIN, y + 7);
          const detailCount = drawRuntimeProjection(MARGIN, y + 14, CONTENT_W, 205, 'connections');
          y += 232;
          const connectionObjects = (runtimeProjection.objects || []).filter(elementIsSelected).filter(item => /dowel|stirrup|rebar|reinforc|grouted cmu core|isolation|mesh|footing/i.test(`${item.name || ''} ${item.ifcType || ''}`));
          const groups = [
            ['CMU dowel', /CMU dowel/i], ['Perimeter bar', /perimeter continuity/i], ['Stirrup', /stirrup/i], ['Filled CMU core', /Grouted CMU core/i], ['Floor mesh', /REINFORCINGMESH|expanded/i], ['Isolation joint', /isolation/i],
          ].map(([name, pattern]) => [name, connectionObjects.filter(item => pattern.test(`${item.name || ''} ${item.ifcType || ''}`)).length]).filter(row => row[1]);
          notice((es ? 'El detalle muestra ' : 'The detail shows ') + detailCount + (es ? ' objetos seleccionados. Su presencia geométrica no valida anclaje, desarrollo, traslapo ni capacidad.' : ' selected objects. Geometric presence does not validate anchorage, development, lap or capacity.'));
          table([es ? 'Elemento de conexión IFC' : 'IFC connection element', es ? 'Cantidad cargada' : 'Loaded count', es ? 'Uso' : 'Use'], [220, 80, 216], groups.map(row => [row[0], row[1], es ? 'Geometría presente; requiere detalle y aprobación profesional' : 'Geometry present; detail and professional approval required']));
        } else {
          notice(es ? 'La geometría de ejecución del visor no estaba disponible al descargar; no se inventó un detalle.' : 'Runtime viewer geometry was unavailable at download; no detail was invented.');
        }
      }

      if (enabled('specifications')) {
        newPage();
        section(es ? '12. Matriz REP-2021 y especificaciones' : '12. REP-2021 matrix and specifications');
        notice(es ? 'Revisión de coordinación, no certificación de cumplimiento. Los temas OPEN/REVISE bloquean la liberación para construcción.' : 'Coordination review, not a compliance certification. OPEN/REVISE items block construction release.');
        table(
          [es ? 'Tema' : 'Topic', es ? 'Modelo' : 'Model', es ? 'Requisito / acción' : 'Requirement / action', es ? 'Estado' : 'Status'],
          [118, 112, 224, 62],
          (documentation.repReview || []).map((row) => [row.item, row.model, row.requirement, row.status])
        );
        table(
          [es ? 'Sección' : 'Section', es ? 'Título' : 'Title', es ? 'Requisito' : 'Requirement'],
          [70, 135, 311],
          (documentation.specifications || []).map((row) => [row.section, row.title, row.requirement])
        );
      }

      if (enabled('labor')) {
        if (y > 330) newPage();
        section(es ? '13. Mano de obra, oficios y cuadrilla seleccionada' : '13. Labor, trades and selected crew');
        notice((es ? 'Escenario activo: ' : 'Active scenario: ') + ((laborScenario && laborScenario.selectedPeople) || laborRoles.reduce((sum, row) => sum + roleQuantity(row, laborScenario), 0)) + (es ? ' personas; ' : ' people; ') + ((laborScenario && laborScenario.laborDays) || 0) + (es ? ' jornales; costo directo B/. ' : ' labor-days; direct cost B/. ') + Number((laborScenario && laborScenario.laborCost) || 0).toFixed(2) + '. ' + (laborBasis.notice || (es ? 'Las tarifas vigentes deben ser ingresadas y verificadas por el usuario; los salarios históricos no se aplican automáticamente.' : 'Current rates must be entered and verified by the user; historical wages are not applied automatically.')));
        table(
          [es ? 'Oficio / ocupación' : 'Trade / occupation', es ? 'Clasificación / códigos' : 'Classification / codes', es ? 'Cant.' : 'Qty', es ? 'Tarifa vigente' : 'Current rate', es ? 'Pago diario' : 'Daily pay', es ? 'Capacidades / evidencia' : 'Capabilities / evidence'],
          [95, 125, 30, 65, 65, 136],
          laborRoles.map((row) => {
            const hourly = roleHourlyRate(row, laborScenario);
            const daily = roleDailyRate(row, laborScenario);
            return [
              row.role || row.occupation || row.id,
              roleClassification(row),
              roleQuantity(row, laborScenario),
              hourly > 0 ? `B/. ${hourly.toFixed(2)}/h` : (es ? 'PENDIENTE' : 'PENDING'),
              daily > 0 ? `B/. ${daily.toFixed(2)} / ${Number(row.hoursPerDay || laborBasis.hoursPerDay || 8)}h` : '-',
              roleRateEvidence(row),
            ];
          })
        );
        if (scheduleRows.length) {
          section(es ? '13B. Rendimientos por tarea y evidencia' : '13B. Task productivity and evidence');
          table(
            [es ? 'Tarea' : 'Task', es ? 'Cantidad' : 'Quantity', es ? 'Cuadrilla base' : 'Base crew', es ? 'Salida' : 'Output', es ? 'Fundamento / evidencia' : 'Basis / evidence'],
            [105, 70, 85, 85, 171],
            scheduleRows.map((row) => {
              const info = taskProductivityInfo(row);
              return [row.id + ' ' + (row.task || ''), row.workQuantity ? `${row.workQuantity} ${row.workUnit || ''}` : '-', info.crew, info.outputLabel, `${info.basis}. ${info.evidence}`];
            })
          );
        }
      }

      if (enabled('wbs')) {
        if (y > 300) newPage();
        section(es ? '14. WBS, programa, recursos y herramientas' : '14. WBS, schedule, resources and tools');
        table(
          ['WBS', es ? 'Paquete de trabajo' : 'Work package', es ? 'Responsable' : 'Owner', es ? 'Estado / avance' : 'Status / progress'],
          [45, 190, 170, 111],
          ((laborScenario && laborScenario.wbs) || documentation.wbs || []).map((row) => [row.id, row.name, row.owner, (row.blocked ? 'BLOCKED - SKILL' : (row.status || 'REVIEW')) + ' / ' + Number(row.progress || 0) + '% / ' + Number(row.forecastDays || 0) + 'd / B/. ' + Number(row.laborCost || 0).toFixed(2)])
        );
        table(
          [es ? 'Tarea' : 'Task', es ? 'Inicio' : 'Start', es ? 'Duración' : 'Duration', es ? 'Predecesora' : 'Predecessor', es ? 'Estado' : 'Status'],
          [230, 55, 62, 78, 91],
          ((laborScenario && laborScenario.schedule) || documentation.schedule || []).map((row) => [row.id + ' ' + row.task, (Number(row.start || 0) + 1) + 'd', Number(row.duration || 0) + 'd', row.dependency || '-', (row.status || 'REVIEW') + (row.laborDays ? ' / ' + row.laborDays + ' labor-days / B/. ' + Number(row.laborCost || 0).toFixed(2) : '')])
        );
        table(
          [es ? 'Tarea' : 'Task', es ? 'Cantidad/rendimiento' : 'Quantity/output', es ? 'Materiales' : 'Materials', es ? 'Equipo/herramientas' : 'Equipment/tools'],
          [105, 110, 155, 146],
          ((laborScenario && laborScenario.schedule) || documentation.schedule || []).map((row) => [row.id, row.workQuantity ? row.workQuantity + ' ' + row.workUnit + ' / ' + Number(row.dailyOutput || 0).toFixed(2) + '/day' : '-', row.materials || '-', (row.equipment || '-') + '. ' + (row.tools || '-')])
        );
      }

      if ((enabled('wbs') || enabled('purchasing')) && budgetScenario && (budgetScenario.rows || []).length) {
        section(es ? '15. Presupuesto de obra por WBS' : '15. Construction budget by WBS');
        notice(es ? 'Precios ingresados por el usuario; las cantidades proceden de la base IFC/MTO. Verificar cotizaciones, alcance, desperdicio, impuestos y que no se dupliquen alternativas.' : 'User-entered prices; quantities come from the IFC/MTO basis. Verify quotations, scope, waste, taxes and that alternatives are not duplicated.');
        table(
          ['WBS', es ? 'Categoría / partida' : 'Category / item', es ? 'Cantidad' : 'Quantity', es ? 'P. unitario' : 'Unit price', es ? 'Importe' : 'Amount'],
          [45, 251, 80, 70, 70],
          budgetScenario.rows.map(row => [row.wbs, row.category + ' - ' + row.description, Number(row.quantity).toFixed(Number(row.quantity) < 10 ? 3 : 2) + ' ' + row.unit, 'B/. ' + Number(row.unitPrice || 0).toFixed(2), 'B/. ' + Number(row.amount || 0).toFixed(2)])
        );
        table(
          [es ? 'Resumen' : 'Summary', es ? 'Base / porcentaje' : 'Basis / percent', es ? 'Importe B/.' : 'Amount B/.'],
          [260, 126, 130],
          [
            [es ? 'Materiales' : 'Materials', '-', Number(budgetScenario.materialSubtotal || 0).toFixed(2)],
            [es ? 'Equipos' : 'Equipment', '-', Number(budgetScenario.equipmentSubtotal || 0).toFixed(2)],
            [es ? 'Mano de obra seleccionada' : 'Selected labor', '-', Number(budgetScenario.laborSubtotal || 0).toFixed(2)],
            [es ? 'Costo directo' : 'Direct cost', '-', Number(budgetScenario.directSubtotal || 0).toFixed(2)],
            [es ? 'Indirectos' : 'Overhead', Number(budgetScenario.indirectPercent || 0).toFixed(2) + '%', Number(budgetScenario.indirectAmount || 0).toFixed(2)],
            [es ? 'Imprevistos' : 'Contingency', Number(budgetScenario.contingencyPercent || 0).toFixed(2) + '%', Number(budgetScenario.contingencyAmount || 0).toFixed(2)],
            [es ? 'Impuesto' : 'Tax', Number(budgetScenario.taxPercent || 0).toFixed(2) + '%', Number(budgetScenario.taxAmount || 0).toFixed(2)],
            [es ? 'TOTAL PRESUPUESTO' : 'BUDGET TOTAL', '-', Number(budgetScenario.total || 0).toFixed(2)],
          ]
        );
      }

      if (enabled('audit') && (documentation.controls || []).length) table(
        [es ? 'Puerta' : 'Gate', es ? 'Entregable' : 'Deliverable', es ? 'Estado' : 'Status'],
        [110, 316, 90],
        documentation.controls.map((row) => [row.gate, row.deliverable, row.status])
      );
    }

    pageHeader(false);
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(17);
    doc.setTextColor(32, 40, 48);
    doc.text(clean(model.title || 'IFC project'), MARGIN, y);
    y += 20;
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(9);
    doc.setTextColor(96, 103, 108);
    doc.text(clean((es ? 'Proyecto: ' : 'Project: ') + (model.project || 'Unfiled')), MARGIN, y);
    doc.text(clean((es ? 'Generado: ' : 'Generated: ') + localDate()), PAGE_W - MARGIN, y, { align: 'right' });
    y += 20;
    paragraph(model.description || '', { fontSize: 9, lineHeight: 12 });

    section(es ? '0. Base del modelo y alcance seleccionado' : '0. Model basis and selected scope');
    table(
      [es ? 'Dato de control' : 'Control item', es ? 'Valor usado por este reporte' : 'Value used by this report'],
      [165, 351],
      [
        [es ? 'Proyecto / archivo' : 'Project / file', `${model.project || 'Unfiled'} / ${model.name || model.filename || model.title || 'IFC project'}`],
        ['IFC SHA-256', manifest.ifcSha256 || (es ? 'No disponible' : 'Unavailable')],
        [es ? 'Esquema / fuente' : 'Schema / source', `${manifest.schemaVersion || '-'} / ${manifest.source || model.source || '-'}`],
        [es ? 'Selección de elementos' : 'Element selection', selectionLabel],
        [es ? 'Secciones incluidas' : 'Included sections', Object.keys({ audit: 1, drawings: 1, specifications: 1, mto: 1, purchasing: 1, labor: 1, wbs: 1 }).filter(enabled).join(', ')],
      ]
    );

    if (enabled('audit')) {
      section(es ? '0A. Resumen de auditoría' : '0A. Audit summary');
      table(
        ['ID', es ? 'Alcance' : 'Scope', es ? 'Hallazgo' : 'Finding', es ? 'Evidencia' : 'Evidence', es ? 'Estado' : 'Status', es ? 'Acción requerida' : 'Required action'],
        [50, 70, 126, 92, 54, 124],
        auditRows.map(row => [row.id, row.scope, row.finding, row.evidence, row.status, row.action])
      );
    }

    notice(es
      ? 'DOCUMENTO CONCEPTUAL - NO APTO PARA CONSTRUCCIÓN. Las vistas son derivadas automáticamente del IFC; cantidades, refuerzo, conexiones, suelo, niveles, cuadrillas, rendimientos y costos requieren revisión y aprobación profesional. Seleccione UNA sola alternativa de concreto.'
      : 'CONCEPT DOCUMENT - NOT FOR CONSTRUCTION. Views are generated automatically from the IFC; quantities, reinforcement, connections, soil, levels, crews, productivity and costs require professional review and approval. Select ONE concrete alternative.');

    if (enabled('purchasing')) {
      section(es ? '1. Alternativas de suministro del concreto' : '1. Concrete supply alternatives');
      table(
      [es ? 'Método' : 'Method', es ? 'Compra' : 'Purchase', es ? 'Control y alcance' : 'Control and scope'],
      [135, 145, 236],
      (model.concreteOptions || []).map((row) => [
        localizeConcrete(row.method, es),
        localizeConcrete(row.concrete, es) + '. ' + (es ? 'Cemento: ' : 'Cement: ') + localizeConcrete(row.cement, es) + '. ' + (es ? 'Arena: ' : 'Sand: ') + localizeConcrete(row.sand, es) + '. ' + (es ? 'Piedra: ' : 'Stone: ') + localizeConcrete(row.stone, es) + '. ' + (es ? 'Agua: ' : 'Water: ') + localizeConcrete(row.water || '-', es),
        localizeConcrete(row.classification, es) + '. ' + localizeConcrete(row.control, es),
      ])
      );

      if ((model.masonryOptions || []).length) {
      section(es ? '1B. Mortero de pega y relleno completo de CMU' : '1B. Block mortar and full CMU core fill');
      table(
        [es ? 'Aplicación' : 'Application', es ? 'Método' : 'Method', es ? 'Cantidad' : 'Quantity', es ? 'Materiales y control' : 'Materials and control'],
        [95, 105, 105, 211],
        model.masonryOptions.map((row) => [row.application, row.method, row.quantity, row.materials + '. ' + row.control])
      );
      }

      const premix = model.premix || {};
      if (Object.keys(premix).length) {
      section(es ? '2. Detalle de sacos premezclados' : '2. Premixed bag detail');
      table(
        [es ? 'Dato' : 'Item', es ? 'Cantidad / especificacion' : 'Quantity / specification'],
        [180, 336],
        [
          [es ? 'Producto' : 'Product', premix.product + ' - ' + premix.bagWeight],
          [es ? 'Rendimiento declarado' : 'Declared yield', premix.declaredYield],
          [es ? 'Volumen neto' : 'Net volume', premix.netConcrete + ' = ' + premix.netBagsExact + (es ? ', redondeado a ' : ', rounded to ') + premix.netBagsRounded],
          [es ? 'Compra con reserva' : 'Purchase with allowance', premix.purchaseConcrete + ' = ' + premix.purchaseBags],
          [es ? 'Peso total' : 'Total mass', premix.purchaseMass],
          [es ? 'Agua de referencia' : 'Reference water', premix.waterReference],
        ]
      );
      notice(premix.choiceNote || '');
      paragraph(premix.controlNote || '', { fontSize: 8, lineHeight: 11, color: [96, 103, 108] });
      }
    }

    if (enabled('mto') || enabled('purchasing')) {
      section(es ? '3. Lista general para cotización y MTO' : '3. General quotation list and MTO');
      notice(es ? 'Neto = cantidad geométrica/modelada. Compra sugerida = redondeo y reserva de planificación. No sumar opciones excluyentes de concreto o acero.' : 'Net = modelled/geometric quantity. Suggested purchase = planning rounding and allowance. Do not add mutually exclusive concrete or rebar options.');
      table(
      [es ? 'Material' : 'Material', es ? 'Cantidad neta' : 'Net quantity', es ? 'Compra sugerida' : 'Suggested purchase'],
      [150, 130, 236],
      (model.materials || []).map((row) => [row.material, row.net, row.purchase])
      );

      if (selectedElements.length) {
        table(
          [es ? 'Elemento seleccionado' : 'Selected element', 'IFC / ID', es ? 'Cantidad / especificación' : 'Quantity / specification'],
          [220, 112, 184],
          selectedElements.map((row, index) => [row.name || row.element || row.type || `${es ? 'Elemento' : 'Element'} ${index + 1}`, row.ifcType || row.type || row.expressID || row.id || '-', row.quantity || row.net || row.specification || row.material || '-'])
        );
      }
    }

    if (enabled('mto') && (model.earthwork || []).length) {
      section(es ? '4. Tierra compactada y subbases' : '4. Compacted soil and subbases');
      table(
        [es ? 'Zona' : 'Zone', es ? 'Espesor' : 'Thickness', es ? 'Neto' : 'Net', es ? 'Compra / control' : 'Purchase / control'],
        [125, 75, 115, 201],
        model.earthwork.map((row) => [row.zone, row.thickness, row.net, row.purchase + '. ' + row.control])
      );
    }

    if (enabled('purchasing') && (model.rebarOptions || []).length) {
      section(es ? '5. Alternativas de compra de barras' : '5. Rebar purchase alternatives');
      table(
        [es ? 'Barra' : 'Bar', es ? 'Largo' : 'Stock', es ? 'Piezas' : 'Pieces', es ? 'Comprado' : 'Purchased', es ? 'Retazo / nota' : 'Offcut / note'],
        [48, 105, 46, 82, 235],
        model.rebarOptions.map((row) => [row.bar, row.stock, row.pieces, row.purchased, row.offcut + '. ' + row.note])
      );
    }

    if (enabled('purchasing')) {
      section(es ? '6. Notas antes de comprar' : '6. Notes before purchasing');
      [
        es ? 'Cantidades conceptuales basadas en la geometría y supuestos del modelo seleccionado.' : 'Concept quantities are based on the selected model geometry and stated assumptions.',
        es ? 'Confirme diseño estructural, traslapos, juntas, calibre de malla, pedidos mínimos y disponibilidad.' : 'Confirm structural design, laps, joints, mesh gauge, minimum orders, and availability.',
        es ? 'El volumen de tierra mostrado es compacto; el pedido suelto requiere factor de compactación y densidad aprobados.' : 'Soil volume is compacted; loose delivery requires approved compaction and density factors.',
        es ? 'Precios e impuestos no están incluidos salvo que el presupuesto activo indique lo contrario. Solicite cotización vigente al proveedor.' : 'Prices and taxes are excluded unless the active budget states otherwise. Request a current supplier quotation.',
      ].forEach((note) => paragraph('- ' + note, { fontSize: 9, lineHeight: 12, after: 3 }));
    }

    if (enabled('specifications') && (model.sources || []).length) {
      section(es ? '7. Referencias verificadas' : '7. Verified references');
      model.sources.forEach((source) => paragraph(source.name + ': ' + source.url, { fontSize: 6.25, lineHeight: 7.5, after: 1.5, color: [70, 91, 110] }));
    }

    if (Object.keys(documentation).length && (enabled('drawings') || enabled('specifications') || enabled('labor') || enabled('wbs') || enabled('audit'))) technicalDrawingPages(documentation, manifest, model.activeLaborScenario || null, model.activeBudgetScenario || null);

    const pages = doc.getNumberOfPages();
    for (let page = 1; page <= pages; page += 1) {
      doc.setPage(page);
      doc.setDrawColor(220);
      doc.line(MARGIN, PAGE_H - 40, PAGE_W - MARGIN, PAGE_H - 40);
      doc.setFont('helvetica', 'normal');
      doc.setFontSize(7.5);
      doc.setTextColor(110);
      const footerLabel = 'ARL-89 - ' + clean(model.title || 'IFC project');
      let footerText = doc.splitTextToSize(footerLabel, 142)[0] || 'ARL-89';
      if (footerText.length < footerLabel.length) footerText = footerText.replace(/[ ,;:-]+$/, '') + '...';
      doc.text(footerText, MARGIN, PAGE_H - 25);
      doc.setFont('helvetica', 'bold'); doc.setTextColor(169, 54, 62); doc.text(es ? 'CONCEPTUAL - NO APTO PARA CONSTRUCCIÓN' : 'CONCEPT - NOT FOR CONSTRUCTION', PAGE_W / 2, PAGE_H - 25, { align: 'center' });
      doc.setFont('helvetica', 'normal'); doc.setTextColor(110);
      doc.text((es ? 'Página ' : 'Page ') + page + ' / ' + pages, PAGE_W - MARGIN, PAGE_H - 25, { align: 'right' });
    }
    doc.setProperties({ title: clean((es ? 'Reporte técnico - ' : 'Technical report - ') + (model.title || 'IFC project')), subject: 'IFC technical report, material takeoff, drawings and project controls', author: 'ARL-89' });
    return doc;
  }

  function download(model, lang) {
    const doc = build(model, lang);
    doc.save('arl89-technical-report-' + slug(model.title) + '.pdf');
  }

  window.IfcTechnicalReport = { build, download };
})();
