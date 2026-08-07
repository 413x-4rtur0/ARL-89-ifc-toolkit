/* ARL-89 Tools Portal - plain-language client purchase guide PDF. */
(function () {
  const W = 612;
  const H = 792;
  const M = 46;
  const CW = W - M * 2;

  function clean(value) {
    const decoded = String(value == null ? '' : value).replace(/\\u([0-9a-f]{4})/gi, function (_match, code) {
      return String.fromCharCode(parseInt(code, 16));
    });
    return decoded.replace(/[\u2010-\u2015]/g, '-');
  }

  const slug = value => clean(value || 'ifc-project').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 60) || 'ifc-project';
  const localDate = () => {
    const now = new Date();
    return [now.getFullYear(), String(now.getMonth() + 1).padStart(2, '0'), String(now.getDate()).padStart(2, '0')].join('-');
  };

  function build(model, lang) {
    if (!window.jspdf || !window.jspdf.jsPDF) throw new Error(lang === 'es' ? 'El generador PDF no está disponible.' : 'PDF generator is unavailable.');
    const { jsPDF } = window.jspdf;
    const doc = new jsPDF({ unit: 'pt', format: 'letter', compress: true });
    const es = lang === 'es';
    const selection = model.activeReportSelection || model.reportSelection || {};
    const includeFlags = selection.include || {};
    const enabled = key => includeFlags[key] !== false;
    const documentation = model.documentation || {};
    const manifest = model.modelManifest || {};
    const runtime = manifest.runtimeProjection || null;
    const tokens = new Set([].concat(selection.elementIds || [], selection.elementNames || []).map(value => String(value).trim().toLowerCase()).filter(Boolean));
    const drawingIds = new Set([].concat(selection.drawingIds || []).map(value => String(value).trim().toLowerCase()).filter(Boolean));
    const hasDrawingFilter = selection.drawingSelectionMode === 'explicit' || drawingIds.size > 0;
    const drawingSelected = id => !hasDrawingFilter || drawingIds.has(String(id || '').toLowerCase());
    const identity = item => [item && item.id, item && item.expressID, item && item.name, item && item.element, item && item.type, item && item.ifcType].filter(value => value != null).map(value => String(value).trim().toLowerCase());
    const selected = item => !tokens.size || identity(item).some(value => tokens.has(value));
    const runtimeElements = ((runtime || {}).objects) || [];
    const sourceElements = tokens.size && runtimeElements.length ? runtimeElements : ((model.elements || []).length ? model.elements : runtimeElements);
    const selectedElements = sourceElements.filter(selected);
    const laborScenario = model.activeLaborScenario || {};
    const budgetScenario = model.activeBudgetScenario || {};
    const laborRoles = documentation.laborRoles || [];
    const laborBasis = documentation.laborBasis || {};
    const productivityStandards = documentation.productivityStandards || [];
    const scheduleRows = laborScenario.schedule || documentation.schedule || [];
    let y = 0;

    function mapValue(map, key, fallback) {
      return map && Object.prototype.hasOwnProperty.call(map, key) ? map[key] : fallback;
    }

    function roleQuantity(role) {
      return Number(mapValue(laborScenario.crew, role.id, role.quantity || 0));
    }

    function roleHourlyRate(role) {
      return Number(mapValue(laborScenario.hourlyRates, role.id, role.hourlyRate || 0));
    }

    function roleDailyRate(role) {
      const hourly = roleHourlyRate(role);
      return Number(mapValue(laborScenario.dailyRates, role.id, hourly * Number(role.hoursPerDay || laborBasis.hoursPerDay || 8)));
    }

    function roleClassification(role) {
      const codes = [].concat(role.occupationCodes || []).filter(Boolean);
      return [role.conventionClassification || role.trade || role.category || '-', codes.length ? `${es ? 'Códigos' : 'Codes'}: ${codes.join(', ')}` : ''].filter(Boolean).join('. ');
    }

    function roleEvidence(role) {
      const historical = Number(role.historicalHourlyRate || 0);
      return [
        historical > 0 ? `${es ? 'Histórico vencido' : 'Expired historical'} B/. ${historical.toFixed(2)}/h ${es ? 'hasta' : 'through'} ${role.historicalRateEffectiveTo || laborBasis.effectiveTo || '2025-12-31'}` : '',
        [].concat(role.capabilityIds || []).filter(Boolean).join(', '),
        role.qualification,
      ].filter(Boolean).join('. ');
    }

    function taskProductivityInfo(task) {
      const standardId = task.selectedProductivityStandardId != null ? task.selectedProductivityStandardId : mapValue(laborScenario.taskStandardIds, task.id, '');
      const standard = productivityStandards.find(row => row.id === standardId) || null;
      const output = task.dailyOutput != null ? Number(task.dailyOutput || 0) : Number(standard ? standard.output8h || 0 : task.productivityOverride || 0);
      const unit = task.outputUnit || (standard && standard.unit) || task.productivityOverrideUnit || task.workUnit || '';
      const outputLabel = output > 0 ? `${output.toFixed(output < 10 ? 3 : 2)} ${unit}${task.dailyOutput != null ? (es ? '/día' : '/day') : '/8h'}` : (es ? 'Pendiente' : 'Pending');
      const basis = task.productivityBasis || (standard ? `${standard.activityCode || standard.id}: ${standard.condition || standard.activity || ''}` : task.overrideSource || (es ? 'Sin base documentada' : 'No documented basis'));
      const evidence = standard
        ? [task.evidenceStatus || 'CAPAC_HISTORICAL_REFERENCE', standard.sourcePage, standard.status].filter(Boolean).join(' | ')
        : [task.overrideSource ? 'PROJECT_ASSUMPTION' : (task.evidenceStatus || 'PENDING_EVIDENCE'), task.overrideSource].filter(Boolean).join(' | ');
      return { outputLabel, basis, evidence };
    }

    const concreteSpanish = {
      'Ready-mix truck': 'Concreto premezclado en camión mezclador',
      'Site mix - mechanical mixer': 'Mezcla en sitio con mezcladora mecánica',
      'Site mix - manual': 'Mezcla manual en sitio',
      'Bagged 3000 psi dry concrete': 'Concreto seco premezclado de 3000 psi en sacos',
      'Specified test-model method': 'Método especificado para el modelo de prueba',
      'Included by supplier': 'Incluido por el proveedor',
      '1.37 m3 / 1.79 yd3 incl. 5% allowance': '1.37 m3 / 1.79 yd3 incl. 5% de reserva',
      'Supplier-controlled in the approved 3000 psi mix; do not add site water without written authorization and ticket correction': 'Controlada por el proveedor en la mezcla aprobada de 3000 psi; no añadir agua en obra sin autorización escrita y corrección del ticket',
      'Order 3000 psi mix; confirm supplier minimum load, slump, ticket, placement and cylinders': 'Pedir mezcla de 3000 psi; confirmar carga mínima, asentamiento, ticket, colocación y cilindros',
      'Planning alternative': 'Alternativa de planificación',
      '12 bags x 42.5 kg': '12 sacos x 42.5 kg',
      'Nominal 1:2:3 loose-volume estimate': 'Estimación nominal 1:2:3 por volumen suelto',
      'Trial/approved batch design, controlled water and strength tests required': 'Requiere dosificación de prueba/aprobada, agua controlada y ensayos de resistencia',
      'Trial/approved batch design, controlled water-cement ratio, aggregate-moisture correction and strength tests required': 'Requiere dosificación de prueba/aprobada, relación agua-cemento controlada, corrección por humedad de agregados y ensayos de resistencia',
      'Provisional project-planning check: 255 L / about 14 fills of one 5 US gal container (18.93 L each), based on w/c 0.50 for 510 kg cement; replace with approved mix-design batch water corrected for aggregate moisture': 'Comprobación provisional de planificación: 255 L / aprox. 14 llenados de un recipiente de 5 gal EE. UU. (18.93 L cada uno), basada en a/c 0.50 para 510 kg de cemento; reemplazar por el agua de la dosificación aprobada corregida por humedad de agregados',
      'Not preferred for structural concrete': 'No recomendado para concreto estructural',
      '0.71 m3 / 0.93 yd3; about 5 nominal 5 ft3 wheelbarrow capacities': '0.71 m3 / 0.93 yd3; aprox. 5 carretillas nominales de 5 ft3',
      '1.06 m3 / 1.39 yd3; about 8 nominal 5 ft3 wheelbarrow capacities': '1.06 m3 / 1.39 yd3; aprox. 8 carretillas nominales de 5 ft3',
      'Cochez/retail wheelbarrow capacity must be verified and calibrated level-full; use only with engineer approval and strict batching/testing': 'Verificar y calibrar al ras la capacidad real de la carretilla Cochez/retail; usar solo con aprobación del ingeniero y dosificación/ensayos estrictos',
      'Cochez/retail wheelbarrow capacity must be verified and calibrated level-full; use only with engineer approval, controlled water-cement ratio, aggregate-moisture correction and strict batching/testing': 'Verificar y calibrar al ras la capacidad real de la carretilla Cochez/retail; usar solo con aprobación del ingeniero, relación agua-cemento controlada, corrección por humedad de agregados y dosificación/ensayos estrictos',
      'Foundation/slab supplier alternative - choose instead of ready-mix': 'Alternativa del proveedor para fundación/losa; elegir en lugar del concreto en camión',
      '72 bags x 42.5 kg (68 net + allowance)': '72 sacos x 42.5 kg (68 netos + reserva)',
      'Included in each bag': 'Incluido en cada saco',
      '1.37 m3 / 1.79 yd3 foundation/slab purchase basis': '1.37 m3 / 1.79 yd3 como base de compra para fundación/losa',
      'Manufacturer reference: 216-288 L total / about 12-16 containers of 5 US gal (18.93 L each); verify the selected bag instructions and field consistency': 'Referencia del fabricante: 216-288 L total / aprox. 12-16 recipientes de 5 gal EE. UU. (18.93 L cada uno); verificar las instrucciones del saco seleccionado y la consistencia en obra',
      'Argos yield: 52 bags/m3; core-fill grout is a separate approved masonry application': 'Rendimiento Argos: 52 sacos/m3; el grout de relleno de núcleos es una aplicación de mampostería separada y aprobada',
      'Block-laying mortar': 'Mortero de pega de bloques',
      'Premixed mortar bags': 'Sacos de mortero premezclado',
      'Manual site batch': 'Dosificación manual en obra',
      'Mechanical mixer assisted': 'Mezcla asistida con mezcladora mecánica',
      'Full CMU core fill': 'Relleno completo de núcleos CMU',
      'Premixed/ready-mix masonry grout': 'Grout de mampostería premezclado o listo para usar',
      'Mechanical site mixer': 'Mezcladora mecánica en obra',
      '5 x 40 kg provisional': '5 x 40 kg provisionales',
      '0.068 m3 / 0.09 yd3 wet mortar': '0.068 m3 / 0.09 yd3 de mortero húmedo',
      '0.22 m3 / 0.29 yd3 incl. 10%': '0.22 m3 / 0.29 yd3 incl. 10%',
      'Factory-blended cementitious mortar; water per manufacturer': 'Mortero cementicio dosificado en fábrica; agua según el fabricante',
      'Planning allowance: 2 x 42.5 kg cement bags + 0.08 m3 / 0.10 yd3 clean masonry sand; water adjusted to approved workability': 'Reserva de planificación: 2 sacos de cemento de 42.5 kg + 0.08 m3 / 0.10 yd3 de arena limpia para mampostería; agua ajustada a la trabajabilidad aprobada',
      'Same approved site-batch materials as manual option': 'Los mismos materiales de dosificación aprobada en obra que la opción manual',
      '3000 psi project basis; flowable grout/concrete suitable for 162 modeled cores': 'Base de proyecto de 3000 psi; grout/concreto fluido apto para 162 núcleos modelados',
      'Approved grout trial mix; cement, fine aggregate and any coarse aggregate only as specified': 'Mezcla de prueba de grout aprobada; cemento, agregado fino y agregado grueso únicamente según especificación',
      'Basis is 0.068 m3 incl. 10% and provisional 0.014 m3/bag yield; approve mortar type and verify bag yield before purchase': 'La base es 0.068 m3 incl. 10% y un rendimiento provisional de 0.014 m3/saco; aprobar el tipo de mortero y verificar el rendimiento antes de comprar',
      'Calibrate boxes/buckets, account for sand moisture, and approve proportions/trial batch; hand mixing only if project quality plan permits': 'Calibrar cajones/cubetas, considerar la humedad de la arena y aprobar proporciones y mezcla de prueba; mezclar a mano solo si lo permite el plan de calidad',
      'Preferred site-batch method; control batch size, mixing time, water, retempering and pot life': 'Método preferido para dosificación en obra; controlar tamaño del lote, tiempo de mezclado, agua, retemplado y vida útil',
      'Confirm minimum order/yield, aggregate size, flow, cleanouts, lift height, consolidation and testing with engineer/supplier': 'Confirmar con ingeniero/proveedor el pedido o rendimiento mínimo, tamaño de agregado, fluidez, registros de limpieza, altura de tongadas, consolidación y ensayos',
      'Do not reuse the nominal 1:2:3 footing mix without an approved grout design; control water and test strength': 'No reutilizar la mezcla nominal 1:2:3 de la fundación sin un diseño de grout aprobado; controlar el agua y ensayar la resistencia',
      '216-288 L total (3-4 L per bag) / about 12-16 containers of 5 US gal (18.93 L each)': '216-288 L totales (3-4 L por saco) / aprox. 12-16 recipientes de 5 gal EE. UU. (18.93 L cada uno)',
    };

    const materialSpanish = {
      'Concrete - footings': ['Concreto - fundaciones', '0.648 m3 / 0.85 yd3', 'Incluido en el pedido total de 1.37 m3 / 1.79 yd3'],
      'Compacted soil - below footings': ['Suelo compactado - bajo fundaciones', '0.486 m3 / 0.64 yd3 compactados', '0.535 m3 / 0.70 yd3 incl. 10%; volumen suelto pendiente de la densidad'],
      'Compacted soil - below floor': ['Suelo compactado - bajo piso', '0.644 m3 / 0.84 yd3 compactados', '0.708 m3 / 0.93 yd3 incl. 10%; volumen suelto pendiente de la densidad'],
      'Compacted selected-earth foundation backfill': ['Relleno seleccionado compactado alrededor de la fundación', '0.736 m3 / 0.96 yd3 compactados', '0.809 m3 / 1.06 yd3 compactados incl. 10%; volumen de entrega suelto pendiente del factor de densidad/compactación'],
      'Compacted soil - project total': ['Suelo compactado - total del proyecto', '1.865 m3 / 2.44 yd3 compactados', '2.052 m3 / 2.68 yd3 compactados incl. 10%; confirmar factor de volumen suelto a compactado'],
      'Existing natural soil': ['Suelo natural existente', '3.264 m3 / 4.27 yd3 de condición existente representada', 'No es una compra de material; verificar excavación, capacidad portante y mejoramiento después de la investigación del sitio'],
      'Grass surface restoration': ['Restitución de superficie con césped', '16.00 m2 de área modelada', '16.00 m2 como base de planificación antes de reserva por desperdicio, especie y tierra vegetal'],
      'Concrete - 4 inch slab': ['Concreto - losa de 4 pulgadas', '0.654 m3 / 0.86 yd3', 'Incluido en el pedido de 1.37 m3 / 1.79 yd3 para fundación/losa'],
      'Concrete/grout - project total': ['Concreto/grout - total del proyecto', '1.503 m3 / 1.97 yd3 incl. 0.201 m3 / 0.26 yd3 de relleno de núcleos CMU', '1.58 m3 / 2.06 yd3 como cantidad combinada de planificación incl. 5%; pedir por separado salvo que una mezcla aprobada sirva para ambas aplicaciones'],
      '6 inch hollow CMU blocks': ['Bloques CMU huecos de 6 pulgadas', '79.72 equivalentes de bloque completo / 86 piezas modeladas / 162 huecos modelados', '84 bloques completos incl. 5% de reserva; exigir certificado y ensayos del proveedor; aprobar geometría de núcleos, clasificación, cortes y aparejo'],
      'No. 4 reinforcing bars': ['Barras de refuerzo No. 4', '48.80 m / 48.51 kg', '5 barras x 12 m; despiece final de dobleces, cortes y empalmes pendiente del ingeniero'],
      'No. 3 stirrup bars': ['Barras No. 3 para estribos', '34.66 m / 19.41 kg', '3 barras x 12 m; producen 54 estribos conceptuales sujetos al despiece aprobado'],
      'CMU full core-fill grout/concrete': ['Grout/concreto para relleno completo de núcleos CMU', '0.201 m3 / 0.26 yd3 según la geometría del modelo', '0.22 m3 / 0.29 yd3 incl. 10%; seleccionar una alternativa aprobada premezclada, lista para usar/bombeada o mezclada en obra'],
      'Block-laying mortar': ['Mortero de pega de bloques', '0.062 m3 / 0.08 yd3 de mortero húmedo (0.042625 m3 horizontal modelado + 0.019297 m3 de juntas verticales estimadas)', '0.068 m3 / 0.09 yd3 incl. 10%; aprox. 5 sacos premezclados de 40 kg con rendimiento provisional de 0.014 m3/saco; verificar rendimiento declarado'],
      'Slab isolation-joint material': ['Material para junta de aislamiento de losa', '10.11 m lineales', 'Producto final de relleno compresible/sellador y reserva pendientes de aprobación del detalle'],
      'Expanded floor mesh': ['Malla expandida para piso', '6.14 m2 instalados dentro del recubrimiento', '6.75 m2 incl. 10% de reserva'],
    };

    function concreteText(value) {
      const text = clean(value || '');
      return es ? (concreteSpanish[text] || text) : text;
    }

    function materialText(row, index) {
      if (!es) return [row.material, row.net, row.purchase][index];
      const translated = materialSpanish[clean(row.material || '')];
      return translated ? translated[index] : [row.material, row.net, row.purchase][index];
    }

    function buildDrawingRegister(rows) {
      const fallback = [
        { id: 'A-101', title: es ? 'Planta general del modelo' : 'Model general plan', type: es ? 'Planta' : 'Plan', status: 'CONCEPT' },
        { id: 'A-201', title: es ? 'Elevación longitudinal XZ' : 'Longitudinal XZ elevation', type: es ? 'Elevación' : 'Elevation', status: 'CONCEPT' },
        { id: 'A-202', title: es ? 'Elevación transversal YZ' : 'Transverse YZ elevation', type: es ? 'Elevación' : 'Elevation', status: 'CONCEPT' },
        { id: 'S-301', title: es ? 'Sección transversal' : 'Transverse section', type: es ? 'Sección' : 'Section', status: 'CONCEPT' },
        { id: 'S-302', title: es ? 'Sección longitudinal' : 'Longitudinal section', type: es ? 'Sección' : 'Section', status: 'CONCEPT' },
        { id: 'S-401', title: es ? 'Detalle muro-fundación-piso' : 'Wall-foundation-floor detail', type: es ? 'Detalle' : 'Detail', status: 'COORDINATION' },
        { id: 'S-402', title: es ? 'Detalle de conexiones de refuerzo' : 'Reinforcement connection detail', type: es ? 'Detalle' : 'Detail', status: 'COORDINATION' },
      ];
      const result = (rows || []).length ? rows.map(row => ({ ...row })) : fallback;
      return hasDrawingFilter ? result.filter(row => drawingSelected(row.id)) : result;
    }

    const drawings = buildDrawingRegister(documentation.drawingIndex || []);
    const keynotes = model.activeKeynotes || documentation.keynotes || [];
    const publishedHash = String(manifest.ifcSha256 || '');
    const runtimeHash = String((runtime || {}).ifcSha256 || '');
    const hashStatus = publishedHash && runtimeHash ? (publishedHash === runtimeHash ? 'PASS' : 'OPEN') : (publishedHash ? 'REVIEW' : 'OPEN');
    const dynamicAudit = [
      { id: 'RUN-01', scope: 'IFC runtime', finding: hashStatus === 'PASS' ? (es ? 'El archivo cargado coincide con el publicado' : 'Loaded file matches the published file') : (es ? 'Falta confirmar el archivo cargado' : 'Loaded file still needs confirmation'), evidence: `published=${publishedHash || '-'} / runtime=${runtimeHash || '-'}`, status: hashStatus, action: hashStatus === 'PASS' ? (es ? 'Cotizar con esta misma revisión' : 'Quote this same revision') : (es ? 'Recargar y comparar el hash' : 'Reload and compare the hash') },
      { id: 'RUN-02', scope: es ? 'Geometría runtime' : 'Runtime geometry', finding: runtime ? (es ? 'Geometría recibida del visor' : 'Geometry received from the viewer') : (es ? 'El visor no entregó geometría' : 'The viewer did not provide geometry'), evidence: runtime ? `${runtimeElements.length} IFC objects` : '-', status: runtime ? 'PASS' : 'OPEN', action: runtime ? (es ? 'Conservar la revisión del modelo' : 'Keep the model revision') : (es ? 'Abrir el IFC y esperar la carga' : 'Open the IFC and wait for loading') },
      { id: 'RUN-03', scope: es ? 'Selección' : 'Selection', finding: tokens.size ? (es ? 'Filtro de elementos aplicado' : 'Element filter applied') : (es ? 'Modelo completo' : 'Full model'), evidence: tokens.size ? `${selectedElements.length} / ${sourceElements.length}` : `${sourceElements.length}`, status: tokens.size && !selectedElements.length ? 'OPEN' : 'PASS', action: tokens.size && !selectedElements.length ? (es ? 'Revisar la selección' : 'Review the selection') : (es ? 'Mantener este alcance en la cotización' : 'Keep this scope in the quotation') },
      { id: 'RUN-04', scope: es ? 'Planos' : 'Drawings', finding: hasDrawingFilter ? (es ? 'Selección explícita de planos' : 'Explicit drawing selection') : (es ? 'Registro completo' : 'Full register'), evidence: `${drawings.length} drawings`, status: drawings.length || !hasDrawingFilter ? 'REVIEW' : 'OPEN', action: es ? 'Confirmar las hojas incluidas' : 'Confirm the included sheets' },
    ];
    const auditRows = [].concat(documentation.audit || [], dynamicAudit).filter((row, index, rows) => rows.findIndex(candidate => String(candidate.id) === String(row.id)) === index);

    function header(subtitle) {
      doc.setFillColor(38, 49, 58); doc.rect(0, 0, W, 94, 'F');
      doc.setTextColor(255, 255, 255); doc.setFont('helvetica', 'bold'); doc.setFontSize(23); doc.text('ARL-89', M, 42);
      doc.setFontSize(9); doc.setFont('helvetica', 'normal'); doc.text(es ? 'Guía sencilla para cotizar y comprar' : 'Simple quotation and purchase guide', M, 61);
      doc.setFont('helvetica', 'bold'); doc.setFontSize(16); doc.text(es ? 'Guía de compra del cliente' : 'Client Purchase Guide', W - M, 42, { align: 'right' });
      doc.setFont('helvetica', 'normal'); doc.setFontSize(8.5); doc.text(clean(subtitle || ''), W - M, 61, { align: 'right' });
      y = 118;
    }

    function newPage(subtitle) {
      doc.addPage();
      header(subtitle);
    }

    function ensure(height, subtitle) {
      if (y + height > H - 58) newPage(subtitle || (es ? 'Continuación' : 'Continued'));
    }

    function title(text) {
      ensure(30);
      doc.setFont('helvetica', 'bold'); doc.setFontSize(15); doc.setTextColor(38, 49, 58); doc.text(clean(text), M, y); y += 22;
    }

    function section(text) {
      ensure(34);
      doc.setFillColor(239, 243, 246); doc.roundedRect(M, y, CW, 25, 3, 3, 'F');
      doc.setTextColor(38, 49, 58); doc.setFont('helvetica', 'bold'); doc.setFontSize(10.5); doc.text(clean(text), M + 9, y + 17); y += 34;
    }

    function paragraph(text, options) {
      const opts = options || {};
      const lines = doc.splitTextToSize(clean(text), opts.width || CW);
      const leading = opts.leading || 13;
      ensure(lines.length * leading + 8);
      doc.setFont('helvetica', opts.bold ? 'bold' : 'normal'); doc.setFontSize(opts.size || 9.5); doc.setTextColor.apply(doc, opts.color || [65, 72, 78]);
      doc.text(lines, opts.x || M, y); y += lines.length * leading + (opts.after == null ? 8 : opts.after);
    }

    function callout(text, tone) {
      const lines = doc.splitTextToSize(clean(text), CW - 28);
      const height = Math.max(52, lines.length * 13 + 24);
      ensure(height + 8);
      const danger = tone === 'danger';
      doc.setFillColor.apply(doc, danger ? [252, 237, 238] : [255, 247, 226]);
      doc.setDrawColor.apply(doc, danger ? [169, 54, 62] : [217, 144, 26]);
      doc.roundedRect(M, y, CW, height, 5, 5, 'FD');
      doc.setFont('helvetica', 'bold'); doc.setFontSize(9.5); doc.setTextColor.apply(doc, danger ? [132, 38, 45] : [91, 63, 13]);
      doc.text(lines, M + 14, y + 20); y += height + 10;
    }

    function table(headers, widths, rows) {
      const headerHeight = 28;
      const drawHeader = () => {
        ensure(headerHeight + 18);
        doc.setFillColor(55, 67, 78); doc.rect(M, y, CW, headerHeight, 'F');
        doc.setTextColor(255, 255, 255); doc.setFont('helvetica', 'bold'); doc.setFontSize(7.5);
        let x = M;
        headers.forEach((cell, index) => { doc.text(doc.splitTextToSize(clean(cell), widths[index] - 10), x + 5, y + 11); x += widths[index]; });
        y += headerHeight;
      };
      drawHeader();
      (rows || []).forEach((row, rowIndex) => {
        const cells = row.map((cell, index) => doc.splitTextToSize(clean(cell), widths[index] - 10));
        const rowHeight = Math.max(24, Math.max.apply(null, cells.map(lines => lines.length)) * 10 + 12);
        if (y + rowHeight > H - 58) { newPage(es ? 'Continuación de tabla' : 'Table continued'); drawHeader(); }
        doc.setFillColor(rowIndex % 2 ? 248 : 255, rowIndex % 2 ? 249 : 255, rowIndex % 2 ? 250 : 255); doc.rect(M, y, CW, rowHeight, 'F');
        doc.setDrawColor(220); doc.line(M, y + rowHeight, W - M, y + rowHeight);
        doc.setTextColor(52, 59, 64); doc.setFont('helvetica', 'normal'); doc.setFontSize(8);
        let x = M;
        cells.forEach((lines, index) => { doc.text(lines, x + 5, y + 13); x += widths[index]; });
        y += rowHeight;
      });
      y += 10;
    }

    function choiceCard(number, titleText, main, detail, tone) {
      doc.setFont('helvetica', 'bold');
      doc.setFontSize(10.5);
      const titleLines = doc.splitTextToSize(clean(titleText), CW - 72);
      doc.setFontSize(11);
      const mainLines = doc.splitTextToSize(clean(main), CW - 84);
      doc.setFont('helvetica', 'normal');
      doc.setFontSize(8.5);
      const detailLines = doc.splitTextToSize(clean(detail), CW - 72);
      const height = Math.max(84, 24 + titleLines.length * 11 + mainLines.length * 13 + detailLines.length * 10 + 18);
      ensure(height + 10, es ? 'Opciones de concreto' : 'Concrete options');
      const fill = tone === 'green' ? [233, 247, 239] : tone === 'blue' ? [235, 243, 249] : [255, 246, 225];
      const accent = tone === 'green' ? [47, 122, 86] : tone === 'blue' ? [49, 95, 133] : [217, 144, 26];
      doc.setFillColor.apply(doc, fill); doc.setDrawColor.apply(doc, accent); doc.roundedRect(M, y, CW, height, 5, 5, 'FD');
      doc.setFillColor.apply(doc, accent); doc.circle(M + 24, y + 24, 12, 'F'); doc.setTextColor(255, 255, 255); doc.setFont('helvetica', 'bold'); doc.setFontSize(11); doc.text(String(number), M + 24, y + 28, { align: 'center' });
      let textY = y + 20;
      doc.setTextColor(38, 49, 58); doc.setFontSize(10.5); doc.text(titleLines, M + 46, textY); textY += titleLines.length * 11 + 7;
      doc.setFontSize(11); doc.text(mainLines, M + 46, textY); textY += mainLines.length * 13 + 5;
      doc.setFont('helvetica', 'normal'); doc.setFontSize(8.5); doc.setTextColor(80, 87, 93); doc.text(detailLines, M + 46, textY);
      y += height + 10;
    }

    header((model.project || 'Unfiled') + ' - ' + localDate());
    title(model.title || (es ? 'Proyecto IFC' : 'IFC project'));
    paragraph(es ? 'Documento sencillo para conversar con proveedores, comparar cotizaciones y entender qué falta aprobar.' : 'A simple document for supplier discussions, quotation comparison and understanding what still needs approval.', { size: 10.5 });
    callout(es ? 'DOCUMENTO CONCEPTUAL - NO APTO PARA CONSTRUCCIÓN. No compre ni instale acero, concreto estructural, CMU, malla o relleno sin revisión y aprobación profesional.' : 'CONCEPT DOCUMENT - NOT FOR CONSTRUCTION. Do not buy or install structural steel, concrete, CMU, mesh or fill without professional review and approval.', 'danger');

    section(es ? 'Modelo y selección usados' : 'Model and selection used');
    table(
      [es ? 'Dato' : 'Item', es ? 'Valor' : 'Value'],
      [160, 360],
      [
        [es ? 'Proyecto / archivo' : 'Project / file', `${model.project || 'Unfiled'} / ${model.name || model.filename || model.title || 'IFC'}`],
        ['IFC SHA-256', manifest.ifcSha256 || (es ? 'No disponible' : 'Unavailable')],
        [es ? 'Elementos' : 'Elements', tokens.size ? `${selectedElements.length} / ${sourceElements.length}` : (es ? `Modelo completo - ${sourceElements.length}` : `Full model - ${sourceElements.length}`)],
        [es ? 'Planos incluidos' : 'Included drawings', `${drawings.length}`],
        [es ? 'Cuadrilla activa' : 'Active crew', `${Number(laborScenario.selectedPeople || 0)} ${es ? 'personas' : 'people'}`],
      ]
    );

    if (enabled('audit')) {
      section(es ? 'Semáforo de revisión' : 'Review traffic light');
      table(
        ['ID', es ? 'Revisión' : 'Review', es ? 'Estado' : 'Status', es ? 'Qué hacer' : 'What to do'],
        [52, 205, 65, 198],
        auditRows.map(row => [row.id, `${row.scope}: ${row.finding}`, row.status, row.action])
      );
    }

    if (enabled('purchasing')) {
      newPage(es ? 'Elegir una alternativa' : 'Choose one alternative');
      title(es ? 'Concreto: elija una sola forma de suministro' : 'Concrete: choose one supply method');
      callout(es ? 'No sume las cuatro opciones. El relleno de núcleos CMU y el mortero de pega son aplicaciones separadas.' : 'Do not add all four options. CMU core fill and block-laying mortar are separate applications.');
      const options = model.concreteOptions || [];
      const tones = ['green', 'blue', 'amber', 'amber'];
      options.forEach((row, index) => choiceCard(
        index + 1,
        concreteText(row.method || `${es ? 'Alternativa' : 'Option'} ${index + 1}`),
        [concreteText(row.concrete), row.cement ? `${es ? 'Cemento' : 'Cement'}: ${concreteText(row.cement)}` : ''].filter(Boolean).join(' | '),
        [
          row.sand ? `${es ? 'Arena' : 'Sand'}: ${concreteText(row.sand)}` : '',
          row.stone ? `${es ? 'Piedra' : 'Stone'}: ${concreteText(row.stone)}` : '',
          row.water ? `${es ? 'Agua' : 'Water'}: ${concreteText(row.water)}` : '',
          concreteText(row.classification),
          concreteText(row.control),
        ].filter(Boolean).join('. '),
        tones[index] || 'amber'
      ));
      if (!options.length) paragraph(es ? 'No hay alternativas publicadas para este modelo.' : 'No supply alternatives are published for this model.', { bold: true });

      if ((model.masonryOptions || []).length) {
        section(es ? 'Mortero y relleno de bloques' : 'Mortar and block fill');
        table(
          [es ? 'Aplicación' : 'Application', es ? 'Método' : 'Method', es ? 'Cantidad' : 'Quantity', es ? 'Qué confirmar' : 'Confirm'],
          [105, 105, 95, 215],
          model.masonryOptions.map(row => [concreteText(row.application), concreteText(row.method), concreteText(row.quantity), `${concreteText(row.materials || '')}. ${concreteText(row.control || '')}`])
        );
      }
    }

    if (enabled('mto') || enabled('purchasing')) {
      if (y > 300) newPage(es ? 'Lista para cotizar' : 'Quotation list');
      title(es ? 'Materiales del modelo seleccionado' : 'Selected-model materials');
      paragraph(es ? 'La cantidad neta viene del modelo. La compra sugerida puede incluir redondeo o reserva. Pida que cada proveedor indique marca, unidad, rendimiento, entrega e impuesto.' : 'Net quantity comes from the model. Suggested purchase may include rounding or allowance. Ask each supplier to state brand, unit, yield, delivery and tax.');
      table(
        ['[ ]', es ? 'Material' : 'Material', es ? 'Neto' : 'Net', es ? 'Pedir cotización por' : 'Request quote for'],
        [28, 190, 112, 190],
        (model.materials || []).map(row => ['', materialText(row, 0), materialText(row, 1), materialText(row, 2)])
      );

      if (selectedElements.length) {
        section(es ? 'Elementos que forman la selección' : 'Elements in the selection');
        table(
          [es ? 'Elemento' : 'Element', 'IFC / ID', es ? 'Especificación / cantidad' : 'Specification / quantity'],
          [220, 110, 190],
          selectedElements.map((row, index) => [row.name || row.element || row.type || `${es ? 'Elemento' : 'Element'} ${index + 1}`, row.ifcType || row.type || row.expressID || row.id || '-', row.specification || row.quantity || row.net || row.material || '-'])
        );
      }

      if (model.premix && Object.keys(model.premix).length) {
        ensure(180, es ? 'Sacos premezclados y agua' : 'Premixed bags and water');
        section(es ? 'Sacos premezclados y agua' : 'Premixed bags and water');
        table(
          [es ? 'Dato' : 'Item', es ? 'Referencia de compra' : 'Purchase reference'],
          [175, 345],
          [
            [es ? 'Producto / saco' : 'Product / bag', `${concreteText(model.premix.product || '-')} / ${concreteText(model.premix.bagWeight || '-')}`],
            [es ? 'Compra con reserva' : 'Purchase with allowance', `${concreteText(model.premix.purchaseConcrete || '-')} = ${concreteText(model.premix.purchaseBags || '-')}`],
            [es ? 'Peso total' : 'Total mass', concreteText(model.premix.purchaseMass || '-')],
            [es ? 'Agua de referencia' : 'Reference water', concreteText(model.premix.waterReference || '-')],
          ]
        );
      }
    }

    if (enabled('labor')) {
      newPage(es ? 'Cuadrilla seleccionada' : 'Selected crew');
      title(es ? 'Mano de obra, oficios y capacidades múltiples verificadas' : 'Labor, trades, and verified multiple capabilities');
      callout(es ? `Escenario activo: ${Number(laborScenario.selectedPeople || 0)} personas, ${Number(laborScenario.laborDays || 0)} jornales y costo directo B/. ${Number(laborScenario.laborCost || 0).toFixed(2)}. Las tarifas horarias vigentes son datos del usuario; las referencias CAPAC 2022-2025 están vencidas y no se aplican automáticamente.` : `Active scenario: ${Number(laborScenario.selectedPeople || 0)} people, ${Number(laborScenario.laborDays || 0)} labor-days and B/. ${Number(laborScenario.laborCost || 0).toFixed(2)} direct cost. Current hourly rates are user inputs; CAPAC 2022-2025 references are expired and are not applied automatically.`);
      const activeLaborRoles = laborRoles.filter(row => roleQuantity(row) > 0 || row.enabled);
      table(
        [es ? 'Oficio / ocupación' : 'Trade / occupation', es ? 'Clasificación / códigos' : 'Classification / codes', es ? 'Cant.' : 'Qty', es ? 'B/./hora' : 'B/./hour', es ? 'B/./día' : 'B/./day', es ? 'Capacidades / control' : 'Capabilities / control'],
        [100, 140, 35, 60, 60, 125],
        activeLaborRoles.map(row => {
          const hourly = roleHourlyRate(row);
          const daily = roleDailyRate(row);
          return [row.role || row.occupation || row.id, roleClassification(row), roleQuantity(row), hourly > 0 ? hourly.toFixed(2) : (es ? 'Pendiente' : 'Pending'), daily > 0 ? daily.toFixed(2) : '-', roleEvidence(row)];
        })
      );
      if (!activeLaborRoles.length) paragraph(es ? 'No hay trabajadores habilitados en este escenario.' : 'No workers are enabled in this scenario.', { bold: true });
      if (scheduleRows.length) {
        section(es ? 'Base de rendimientos por tarea' : 'Task productivity basis');
        table(
          [es ? 'Tarea' : 'Task', es ? 'Cantidad' : 'Quantity', es ? 'Salida' : 'Output', es ? 'Base y evidencia' : 'Basis and evidence'],
          [145, 75, 85, 215],
          scheduleRows.map(row => {
            const info = taskProductivityInfo(row);
            return [row.id + ' ' + (row.task || ''), row.workQuantity ? `${row.workQuantity} ${row.workUnit || ''}` : '-', info.outputLabel, `${info.basis}. ${info.evidence}`];
          })
        );
      }
    }

    if (enabled('wbs')) {
      section(es ? 'Orden sencillo de trabajo' : 'Simple work sequence');
      table(
        ['WBS', es ? 'Actividad' : 'Activity', es ? 'Responsable' : 'Owner', es ? 'Duración / estado' : 'Duration / status'],
        [50, 220, 145, 105],
        ((laborScenario.wbs || documentation.wbs) || []).map(row => [row.id, row.name, row.owner, `${Number(row.forecastDays || 0)}d / ${row.blocked ? 'BLOCKED' : (row.status || 'REVIEW')}`])
      );
    }

    if (enabled('drawings') || enabled('specifications')) {
      newPage(es ? 'Planos y notas' : 'Drawings and notes');
      title(es ? 'Documentación para entender el modelo' : 'Documentation for understanding the model');
      callout(es ? 'Las plantas, elevaciones, secciones y detalles se derivan del IFC. Ayudan a coordinar, pero no sustituyen planos estructurales aprobados.' : 'Plans, elevations, sections and details are derived from the IFC. They help coordination but do not replace approved structural drawings.');
      if (enabled('drawings')) table(
        [es ? 'Plano' : 'Sheet', es ? 'Vista' : 'View', es ? 'Tipo' : 'Type', es ? 'Estado' : 'Status'],
        [62, 270, 92, 96],
        drawings.map(row => [row.id, row.title, row.type, row.status])
      );
      if (enabled('specifications') && keynotes.length) {
        section(es ? 'Notas clave' : 'Keynotes');
        table(
          [es ? 'Nota' : 'Keynote', es ? 'Qué identifica' : 'What it identifies', es ? 'Revisión' : 'Review'],
          [62, 330, 128],
          keynotes.map(row => [row.id || row.key, `${row.element || row.name || ''}. ${row.specification || row.text || ''}`, `${row.reference || ''}. ${row.status || 'REVIEW'}`])
        );
      }
      if (enabled('specifications') && (documentation.specifications || []).length) {
        section(es ? 'Especificaciones principales' : 'Main specifications');
        table(
          [es ? 'Sección' : 'Section', es ? 'Tema' : 'Topic', es ? 'Qué debe confirmarse' : 'What must be confirmed'],
          [70, 140, 310],
          documentation.specifications.map(row => [row.section, row.title, row.requirement])
        );
      }
    }

    if (enabled('purchasing')) {
      newPage(es ? 'Comparar cotizaciones' : 'Compare quotations');
      title(es ? 'Hoja para comparar tres proveedores' : 'Three-supplier comparison sheet');
      table(
        [es ? 'Dato' : 'Item', es ? 'Proveedor 1' : 'Supplier 1', es ? 'Proveedor 2' : 'Supplier 2', es ? 'Proveedor 3' : 'Supplier 3'],
        [145, 125, 125, 125],
        [
          [es ? 'Nombre / contacto' : 'Name / contact', '', '', ''],
          [es ? 'Marca y unidad' : 'Brand and unit', '', '', ''],
          [es ? 'Entrega / descarga' : 'Delivery / unloading', '', '', ''],
          [es ? 'Subtotal' : 'Subtotal', '', '', ''],
          ['ITBMS', '', '', ''],
          [es ? 'Total' : 'Total', '', '', ''],
          [es ? 'Tiempo de entrega' : 'Lead time', '', '', ''],
          [es ? 'Garantía / devolución' : 'Warranty / return', '', '', ''],
        ]
      );
      section(es ? 'Preguntas antes de aceptar' : 'Questions before accepting');
      [
        es ? '¿La cotización identifica resistencia 3000 psi, marca, rendimiento y unidad?' : 'Does the quotation identify 3000 psi strength, brand, yield and unit?',
        es ? '¿Incluye entrega, descarga, paletas, impuestos y devoluciones?' : 'Does it include delivery, unloading, pallets, taxes and returns?',
        es ? '¿Las barras, la malla y los CMU coinciden con la especificación aprobada?' : 'Do rebar, mesh and CMU match the approved specification?',
        es ? '¿La tierra se cotiza suelta o compactada y con qué densidad?' : 'Is soil quoted loose or compacted and at what density?',
        es ? '¿Se eligió una sola alternativa de concreto sin duplicar cantidades?' : 'Was only one concrete alternative chosen without duplicate quantities?',
      ].forEach((question, index) => paragraph(`[ ] ${index + 1}. ${question}`, { size: 9.5, after: 5 }));
    }

    newPage(es ? 'Autorizaciones' : 'Approvals');
    title(es ? 'Antes de comprar o construir' : 'Before purchasing or construction');
    callout(es ? 'No use esta guía como instrucción de obra. Solicite la versión aprobada de planos, especificaciones, presupuesto, estudio de suelo y diseño estructural.' : 'Do not use this guide as a construction instruction. Request the approved drawings, specifications, budget, soil study and structural design.', 'danger');
    table(
      [es ? 'Control' : 'Control', es ? 'Responsable' : 'Responsible', es ? 'Fecha / firma' : 'Date / signature'],
      [250, 135, 135],
      [
        [es ? 'Modelo y revisión IFC confirmados' : 'IFC model and revision confirmed', '', ''],
        [es ? 'Planos estructurales aprobados' : 'Structural drawings approved', '', ''],
        [es ? 'Cantidades y desperdicios verificados' : 'Quantities and waste verified', '', ''],
        [es ? 'Cotización y alcance aprobados' : 'Quotation and scope approved', '', ''],
        [es ? 'Cuadrilla, salarios y rendimientos validados' : 'Crew, pay and productivity validated', '', ''],
      ]
    );

    if (budgetScenario && Object.keys(budgetScenario).length) paragraph(es ? `Referencia del escenario activo: total B/. ${Number(budgetScenario.total || 0).toFixed(2)}. Este valor depende de precios y porcentajes ingresados por el usuario.` : `Active scenario reference: B/. ${Number(budgetScenario.total || 0).toFixed(2)} total. This value depends on user-entered prices and percentages.`, { bold: true });

    const pages = doc.getNumberOfPages();
    for (let page = 1; page <= pages; page += 1) {
      doc.setPage(page); doc.setDrawColor(222); doc.line(M, H - 40, W - M, H - 40);
      doc.setFont('helvetica', 'normal'); doc.setFontSize(7.5); doc.setTextColor(105);
      const footerLabel = 'ARL-89 - ' + clean(model.title || 'IFC project');
      let footerText = doc.splitTextToSize(footerLabel, 142)[0] || 'ARL-89';
      if (footerText.length < footerLabel.length) footerText = footerText.replace(/[ ,;:-]+$/, '') + '...';
      doc.text(footerText, M, H - 24);
      doc.setFont('helvetica', 'bold'); doc.setTextColor(169, 54, 62); doc.text(es ? 'CONCEPTUAL - NO APTO PARA CONSTRUCCIÓN' : 'CONCEPT - NOT FOR CONSTRUCTION', W / 2, H - 24, { align: 'center' });
      doc.setFont('helvetica', 'normal'); doc.setTextColor(105); doc.text((es ? 'Página ' : 'Page ') + page + ' / ' + pages, W - M, H - 24, { align: 'right' });
    }

    doc.setProperties({ title: clean((es ? 'Guía de compra del cliente - ' : 'Client purchase guide - ') + (model.title || 'IFC project')), subject: 'Plain-language IFC model basis, audit, MTO, quotation, labor, drawings and approval guide', author: 'ARL-89' });
    return doc;
  }

  function download(model, lang) {
    build(model, lang).save('arl89-client-purchase-guide-' + slug(model.title) + '.pdf');
  }

  window.IfcClientPurchaseReport = { build, download };
})();
