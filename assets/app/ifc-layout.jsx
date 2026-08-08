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
    const minH = Math.min(...objects.map(o => Number(o.bounds.min[horizontal])));
    const maxH = Math.max(...objects.map(o => Number(o.bounds.max[horizontal])));
    const minV = Math.min(...objects.map(o => Number(o.bounds.min[vertical])));
    const maxV = Math.max(...objects.map(o => Number(o.bounds.max[vertical])));
    if (![minH, maxH, minV, maxV].every(Number.isFinite)) return null;
    return { minH, maxH, minV, maxV, rangeH: Math.max(0.001, maxH - minH), rangeV: Math.max(0.001, maxV - minV) };
  }

  /**
   * Bibliographic-driven annotation engine (Phase 2 + Phase 3 of the
   * procedural framework): classify every projected IFC object into a
   * tag family with a stable identifier (doors D101, windows W205, wall
   * types WT-01, rooms RM 204...), map each to a CAD layer (ISO 13567 /
   * AIA scheme, e.g. A-ANNO-DIMS, A-DOOR, S-REBAR), derive dimension
   * chains (overall + subdivision for plans, datum baseline for
   * sections) and validate Neufert benchmarks (corridor, door and stair
   * minimums) producing a QC report.
   */
  function annotationMeta(value) {
    const hay = String(value || '').toLowerCase();
    if (/ifcdoor|\bdoor\b|puerta/i.test(hay)) return { family: 'door', code: 'D', layer: 'A-DOOR' };
    if (/ifcwindow|window|ventana|glazing|acristalamiento/i.test(hay)) return { family: 'window', code: 'W', layer: 'A-GLAZ' };
    if (/ifcspace|room|habitaci|local|space/i.test(hay)) return { family: 'room', code: 'RM', layer: 'A-SPCE' };
    if (/ifcstair|stair|escalera|ramp/i.test(hay)) return { family: 'stair', code: 'ST', layer: 'A-STRS' };
    if (/ifcwall|wall|\bmuro\b|glass partition/i.test(hay)) return { family: 'wall', code: 'WT', layer: 'A-WALL' };
    if (/ifccolumn|column|pilota|columna/i.test(hay)) return { family: 'column', code: 'C', layer: 'A-COL' };
    if (/ifcbeam|beam|viga|joist/i.test(hay)) return { family: 'beam', code: 'B', layer: 'A-BEAM' };
    if (/ifcslab|slab|losa|floor|plate|deck/i.test(hay)) return { family: 'slab', code: 'FL', layer: 'A-FLOR' };
    if (/ifcfoot|footing|foundation|zapata|cimentaci/i.test(hay)) return { family: 'footing', code: 'F', layer: 'S-FNDN' };
    if (/rebar|reinforc|stirrup|estribo|dowel|espiga|mesa|reinforcing/i.test(hay)) return { family: 'rebar', code: 'RB', layer: 'S-REB' };
    if (/soil|suelo|backfill|relleno|grass|grama|subbase/i.test(hay)) return { family: 'subgrade', code: 'SG', layer: 'A-SUBG' };
    return { family: 'element', code: 'EL', layer: 'A-GENR' };
  }

  function annotateProjection(objects, es) {
    const counters = {};
    return objects.map(object => {
      const meta = annotationMeta(`${textValue(object.name)} ${textValue(object.ifcType)} ${textValue(object.objectType)}`);
      const sequence = (counters[meta.family] = (counters[meta.family] || 0) + 1);
      const tag = meta.family === 'room' ? `${meta.code} ${sequence}` : `${meta.code}${String(sequence).padStart(3, '0')}`;
      return { ...meta, display: textValue(object.name || object.ifcType || tag), tag, expressID: textValue(object.expressID) };
    });
  }

  function dimensionChains(objects, setup, bounds, es) {
    if (!bounds) return [];
    const chains = [];
    const parts = objects.map(object => [Number(object.bounds.min[setup.horizontal]), Number(object.bounds.max[setup.horizontal])]).filter(pair => pair.every(Number.isFinite));
    const overall = bounds.minH === bounds.maxH ? 0 : bounds.rangeH;
    chains.push({ id: 'OVERALL', axis: 'H', layer: 'A-ANNO-DIMS', from: bounds.minH, to: bounds.maxH, value: overall, label: T(es, 'Total', 'Overall') });
    if (parts.length) {
      const positions = Array.from(new Set(parts.flat())).filter(value => Number.isFinite(value) && value > bounds.minH + 0.001 && value < bounds.maxH - 0.001).sort((a, b) => a - b).slice(0, 8);
      let last = bounds.minH;
      const segments = [];
      positions.forEach(position => {
        const run = position - last;
        if (run > 0.001) segments.push({ from: last, to: position, value: run });
        last = position;
      });
      const closing = bounds.maxH - last;
      if (closing > 0.001) segments.push({ from: last, to: bounds.maxH, value: closing });
      chains.push({ id: 'CHAIN', axis: 'H', layer: 'A-ANNO-DIMS', from: bounds.minH, to: bounds.maxH, value: overall, segments, label: T(es, 'Cadena', 'Chain') });
    }
    if (setup.vertical === 2) {
      const levels = Array.from(new Set(objects.map(object => Number(object.bounds.max[setup.vertical])))).filter(Number.isFinite).sort((a, b) => a - b).slice(0, 6);
      if (levels.length) chains.push({ id: 'BASELINE', axis: 'V', layer: 'A-ANNO-ELEV', levels, label: T(es, 'Niveles', 'Baseline datums') });
    }
    return chains;
  }

  function neufertChecks(objects, setup, bounds, es) {
    const findings = [];
    const walls = objects.filter(object => annotationMeta(`${textValue(object.name)} ${textValue(object.ifcType)} ${textValue(object.objectType)}`).family === 'wall');
    const doors = objects.filter(object => annotationMeta(`${textValue(object.name)} ${textValue(object.ifcType)} ${textValue(object.objectType)}`).family === 'door');
    const stairs = objects.filter(object => annotationMeta(`${textValue(object.name)} ${textValue(object.ifcType)} ${textValue(object.objectType)}`).family === 'stair');
    const plan = setup.vertical !== 2;
    if (plan && walls.length >= 2) {
      const intervals = walls.map(object => [Number(object.bounds.min[setup.horizontal]), Number(object.bounds.max[setup.horizontal])]).sort((a, b) => a[0] - b[0]);
      let gap = 0;
      let found = false;
      for (let index = 1; index < intervals.length; index += 1) {
        const candidate = intervals[index][0] - intervals[index - 1][1];
        if (candidate > 0.005) { found = true; gap = index === 1 ? candidate : Math.min(gap, candidate); }
      }
      if (found && gap < 1.2) findings.push({
        code: 'NEU-COR-D',
        layer: 'A-ANNO-DIMS',
        category: T(es, 'Circulación', 'Circulation'),
        message: T(es, `Corredor/espacio de ${fmtMetric(gap)} menor al mínimo de 1.20 m (Neufert).`, `Corridor/spacing of ${fmtMetric(gap)} below the 1.20 m Neufert minimum.`),
      });
    }
    doors.forEach(door => {
      const width = Math.abs(Number(door.bounds.max[setup.horizontal]) - Number(door.bounds.min[setup.horizontal]));
      if (!Number.isFinite(width)) return;
      findings.push({
        code: width < 0.8 ? 'NEU-DOOR-FAIL' : 'NEU-DOOR-OK',
        layer: 'A-DOOR',
        category: T(es, 'Puerta', 'Door'),
        message: `${textValue(door.name || door.ifcType)} · ${fmtMetric(width)} ${width < 0.8 ? T(es, '< 0.80 m mínimo (Neufert).', '< 0.80 m Neufert minimum.') : T(es, '≥ 0.80 m (Neufert).', '≥ 0.80 m (Neufert).')}`,
      });
    });
    stairs.forEach(stair => {
      const width = Math.abs(Number(stair.bounds.max[setup.horizontal]) - Number(stair.bounds.min[setup.horizontal]));
      if (!Number.isFinite(width)) return;
      if (width < 0.9) findings.push({
        code: 'NEU-STAIR',
        layer: 'A-STRS',
        category: T(es, 'Escalera', 'Stair'),
        message: `${textValue(stair.name || stair.ifcType)} · ${fmtMetric(width)} ${T(es, '< 0.90 m de anchura mínima.', '< 0.90 m minimum width.')}`,
      });
    });
    return findings;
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
    const meta = annotateProjection(objects, es);
    const chains = dimensionChains(objects, setup, bounds, es);
    const qc = neufertChecks(objects, setup, bounds, es);
    const tagOf = index => meta[index] || {};
    const tagCenter = object => {
      const anchorX = offsetX + ((((Number(object.bounds.min[setup.horizontal]) + Number(object.bounds.max[setup.horizontal])) / 2) - bounds.minH) * scale);
      const anchorY = offsetY + ((bounds.maxV - ((Number(object.bounds.min[setup.vertical]) + Number(object.bounds.max[setup.vertical])) / 2)) * scale);
      return { anchorX, anchorY };
    };
    const datumVisible = setup.vertical === 2 && bounds.minV <= 0 && bounds.maxV >= 0;
    const datumY = offsetY + (bounds.maxV * scale);
    const chain = chains.find(item => item.id === 'CHAIN');
    const segments = (chain && chain.segments) || [];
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
        return <g key={`${textValue(item.expressID)}-${index}`}><rect x={x} y={y} width={width} height={height} fill={objectFill(item)} fillOpacity={steel ? 1 : 0.82} stroke={steel ? COLORS.steel : COLORS.ink} strokeWidth={steel ? 0.9 : 0.45}><title>{textValue(item.ifcType)} · {textValue(item.name)} · #{textValue(item.expressID)} · {meta[index] && meta[index].tag}</title></rect></g>;
      })}
      {objects.map((item, index) => {
        const { tag, family } = tagOf(index);
        if (!tag || family === 'subgrade') return null;
        const centre = tagCenter(item);
        return <text key={`tag-${textValue(item.expressID)}`} x={centre.anchorX} y={Math.max(centre.anchorY - 3, 24)} textAnchor="middle" fontSize="5.5" fontWeight="700" fill={COLORS.green}>{tag}</text>;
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
      {segments.slice(0, 8).map((segment, index) => {
        const midX = offsetX + ((segment.from + (segment.to - segment.from) / 2) - bounds.minH) * scale;
        const lineY = Math.min(offsetY + bounds.rangeV * scale + 30, 250);
        return <g key={`chain-${index}`}><line x1={offsetX + (segment.from - bounds.minH) * scale} y1={lineY} x2={offsetX + (segment.to - bounds.minH) * scale} y2={lineY} stroke={COLORS.amber} strokeWidth="0.4" /><text x={midX} y={lineY - 2} textAnchor="middle" fontSize="5" fill={COLORS.amber} fontWeight="700">{fmtMetric(segment.value)}</text></g>;
      })}
      <text x="20" y="251" fontSize="8" fill={COLORS.muted}>{setup.axisLabels.join(' / ')} · {objects.length} {T(es, 'elementos proyectados', 'projected elements')} · {fmtMetric(bounds.rangeH)} × {fmtMetric(bounds.rangeV)}</text>
      <text x="540" y="251" textAnchor="end" fontSize="8" fontWeight="700" fill={COLORS.ink}>{T(es, 'DERIVADO DEL MODELO · DIMENSIONAL', 'MODEL-DERIVED · DIMENSIONED')}</text>
      {qc.length > 0 && <text x="280" y="264" textAnchor="middle" fontSize="7" fontWeight="700" fill={COLORS.steel}>{qc.length} {T(es, 'alerta(s) Neufert', 'Neufert alert(s)')}·{qc[0] && qc[0].message}</text>}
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
    const pdfChains = dimensionChains(objects, setup, bounds, es);
    const pdfChain = pdfChains.find(item => item.id === 'CHAIN');
    if (pdfChain && pdfChain.segments && pdfChain.segments.length) {
      const chainY = Math.min(offsetY + bounds.rangeV * scale + 26, y + height - 8);
      setPdfColor(doc, 'setDrawColor', COLORS.amber); doc.setLineWidth(0.3);
      pdfChain.segments.forEach((segment, index) => {
        doc.line(offsetX + (segment.from - bounds.minH) * scale, chainY, offsetX + (segment.to - bounds.minH) * scale, chainY);
        doc.setFont('helvetica', 'bold'); doc.setFontSize(5); doc.setTextColor(201, 122, 32);
        doc.text(fmtMetric(segment.value), offsetX + ((segment.from + (segment.to - segment.from) / 2) - bounds.minH) * scale, chainY - 2, { align: 'center' });
      });
    }
    const pdfQc = neufertChecks(objects, setup, bounds, es);
    if (pdfQc.length) {
      doc.setFont('helvetica', 'bold'); doc.setFontSize(5.5); doc.setTextColor(152, 65, 81);
      doc.text(`${pdfQc.length} ${pdfText(T(es, 'alerta(s) Neufert', 'Neufert alert(s)'))}`, offsetX, dimY - 8);
doc.setFontSize(5); doc.setTextColor(100, 116, 139);
      pdfQc.slice(0, 3).forEach((finding, index) => {
        doc.text(truncatePdf(doc, finding.message, width - pad * 2), offsetX, dimY - 8 + (index + 1) * 6);
      });
    }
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

  function slugOf(model) {
    return projectNameOf(model).toLowerCase().replace(/[^a-z0-9áéíóúñü]+/gi, '-').replace(/^-|-$/g, '') || 'ifc-project';
  }

  /**
   * Pre-render a drawing content item into plain projection data (objects,
   * dimension bounds, keynote annotations) so it can travel standalone.
   */
  function drawingRecord(content, model, notes, lang) {
    const es = lang === 'es';
    const setup = projectionSetup(content, model);
    const bounds = boundsFor(setup.objects, setup.horizontal, setup.vertical);
    const objects = setup.objects.map(object => ({
      name: textValue(object.name),
      ifcType: textValue(object.ifcType),
      objectType: textValue(object.objectType),
      expressID: textValue(object.expressID),
      bounds: object.bounds && Array.isArray(object.bounds.min) && Array.isArray(object.bounds.max)
        ? { min: object.bounds.min.map(Number), max: object.bounds.max.map(Number) }
        : null,
    })).filter(object => object.bounds);
    const annotated = annotateProjection(objects, es);
    const objectsWithTags = objects.map((object, index) => {
      const annotation = annotated[index] || annotationMeta(`${object.name} ${object.ifcType} ${object.objectType}`);
      return { ...object, family: annotation.family, layer: annotation.layer, tag: annotation.tag, display: annotation.display };
    });
    const annotations = KEYNOTE_PATTERNS.map(([id, pattern]) => {
      const note = notes.find(row => textValue(row.id).toUpperCase() === id);
      const item = objectsWithTags.find(object => pattern.test(`${object.name} ${object.ifcType}`));
      return note && item ? { id, bounds: item.bounds } : null;
    }).filter(Boolean).slice(0, 8);
    const chains = dimensionChains(objectsWithTags, setup, bounds, es);
    const qc = neufertChecks(objectsWithTags, setup, bounds, es);
    return {
      setup,
      objects: objectsWithTags,
      annotations,
      chains,
      qc,
      projection: bounds ? {
        objects: objectsWithTags,
        horizontal: setup.horizontal,
        vertical: setup.vertical,
        axisLabels: setup.axisLabels,
        minH: bounds.minH, maxH: bounds.maxH, minV: bounds.minV, maxV: bounds.maxV,
        rangeH: bounds.rangeH, rangeV: bounds.rangeV,
      } : null,
    };
  }

  /**
   * Build a self-contained `.obl` payload for a composed layout plus every
   * automatic view the active model can generate. The format mirrors the
   * native Open BIM Layout family: a single document archive that groups its
   * views under Plans / Sections / Elevations / Views and records an `source`
   * block linking the originating IFC (our equivalent of the `.obl_dat`
   * sidecar the native format keeps beside the `.obl`). Every sheet and each
   * automatic view is pre-rendered into plain data (projection objects,
   * annotation ids, table columns/rows) so the file renders standalone — no
   * portal, no React, no jsPDF needed to view it on a device.
   */
  function viewTypeOf(view, es) {
    const haystack = `${textValue(view.id)} ${textValue(view.title)} ${textValue(view.subtitle)}`.toLowerCase();
    if (/a-sec|secci|_iforme section|transvers/.test(haystack)) return 'section';
    if (/a-p\b|planta|plan de/.test(haystack)) return 'plan';
    if (/elev|alineaci|elevaci/.test(haystack)) return 'elevation';
    return 'view';
  }

  function buildOpenBimPayload(model, layout, lang) {
    const es = lang === 'es';
    const normalized = normalizeLayout(layout, model, lang);
    const libraryMap = Object.fromEntries(createLibrary(model, lang).map(item => [item.id, item]));
    const notes = safeArray((model && model.activeKeynotes) || documentationOf(model).keynotes);
    const projection = projectionOf(model);
    const hasGeometry = Boolean(projection && Array.isArray(projection.objects) && projection.objects.length);
    const libraryDrawings = createLibrary(model, lang).filter(item => item.kind === 'drawing');
    const autoViews = libraryDrawings
      .map(content => {
        const record = drawingRecord(content, model, notes, es);
        if (!record.projection) return null;
        const tags = record.objects.map(object => ({ id: object.tag, family: object.family, layer: object.layer, expressID: object.expressID, bounds: object.bounds }));
        return {
          id: textValue(content.sourceId),
          type: viewTypeOf({ id: content.sourceId, title: content.title, subtitle: content.subtitle }, es),
          title: textValue(content.title), subtitle: textValue(content.subtitle),
          projection: record.projection, annotations: record.annotations, chains: record.chains, qc: record.qc, tags,
        };
      })
      .filter(Boolean);
    if (hasGeometry) {
      const synthDefs = [
        { id: 'A-P', sourceId: 'A-P', title: T(es, 'Planta automática del modelo', 'Automatic plan of the model'), subtitle: 'XY' },
        { id: 'A-SEC-YZ', sourceId: 'A-SEC-YZ', title: T(es, 'Sección transversal automática', 'Automatic transverse section'), subtitle: 'YZ' },
        { id: 'A-SEC-XZ', sourceId: 'A-SEC-XZ', title: T(es, 'Sección longitudinal automática', 'Automatic longitudinal section'), subtitle: 'XZ' },
      ];
      const existing = new Set(autoViews.map(view => String(view.id).toLowerCase()));
      synthDefs.forEach(definition => {
        const content = { id: definition.id, sourceId: definition.sourceId, title: definition.title, subtitle: definition.subtitle };
        const record = drawingRecord(content, model, notes, es);
        if (!record.projection) return;
        autoViews.push({ id: definition.id, type: viewTypeOf(definition, es), title: definition.title, subtitle: definition.subtitle, projection: record.projection, annotations: record.annotations, chains: record.chains, qc: record.qc, tags: record.objects.map(object => ({ id: object.tag, family: object.family, layer: object.layer, expressID: object.expressID, bounds: object.bounds })) });
        existing.add(definition.id.toLowerCase());
      });
    }
    const documents = { plans: [], sections: [], elevations: [], views: [] };
    autoViews.forEach(view => {
      const bucket = view.type === 'plan' ? 'plans' : view.type === 'section' ? 'sections' : view.type === 'elevation' ? 'elevations' : 'views';
      (documents[bucket] || documents.views).push(textValue(view.id));
    });
    const sheets = normalized.sheets.map(sheet => {
      const page = getPageDimensions(sheet.size, sheet.orientation);
      const cards = safeArray(sheet.items).map(item => {
        const content = libraryMap[item.contentId];
        if (!content) return null;
        const width = item.width === 'half' ? 'half' : 'full';
        if (content.kind === 'drawing') {
          const record = drawingRecord(content, model, notes, es);
          return { width, kind: 'drawing', sourceId: textValue(content.sourceId), title: textValue(content.title), projection: record.projection, annotations: record.annotations, chains: record.chains, qc: record.qc, tags: record.objects.map(object => ({ id: object.tag, family: object.family, layer: object.layer, expressID: object.expressID, bounds: object.bounds })) };
        }
        const table = tableDefinition(model, content.id, es);
        return { width, kind: 'table', sourceId: textValue(content.sourceId), title: textValue(content.title), columns: table.columns, weights: table.weights, rows: table.rows };
      }).filter(Boolean);
      return {
        number: textValue(sheet.number),
        title: textValue(sheet.title),
        size: textValue(sheet.size),
        orientation: sheet.orientation === 'portrait' ? 'portrait' : 'landscape',
        revision: textValue(sheet.revision == null ? '0' : sheet.revision),
        pageLabel: pageLabel(sheet, es),
        pageWidth: page.width,
        pageHeight: page.height,
        cards,
      };
    });
    const sourceFile = textValue((model && model.name) || `${slugOf(model)}.ifc`);
    return {
      format: 'ARL89-OPENBIM-LAYOUT',
      version: 2,
      extension: 'obl',
      header: {
        application: 'ARL-89 OpenBIM Layout',
        container: 'EJ[p]-style sheet archive',
        documentGroups: ['Plans', 'Sections', 'Elevations', 'Views'],
      },
      exportedAt: new Date().toISOString(),
      project: {
        name: projectNameOf(model),
        ifcSha256: ifcHashOf(model),
        modelId: textValue((model && model.id) || ''),
      },
      source: {
        kind: 'ifc',
        file: sourceFile,
        sha256: ifcHashOf(model),
        modelId: textValue((model && model.id) || ''),
      },
      views: autoViews,
      documents,
      layout: normalized,
      sheets,
    };
  }

  function triggerDownload(blob, filename) {
    const url = URL.createObjectURL(blob);
    const anchor = document.createElement('a');
    anchor.href = url;
    anchor.download = filename;
    document.body.appendChild(anchor);
    anchor.click();
    setTimeout(() => { document.body.removeChild(anchor); URL.revokeObjectURL(url); }, 300);
  }

  function downloadOpenBimLayoutFile(model, layout, lang) {
    const payload = buildOpenBimPayload(model, layout, lang);
    triggerDownload(new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' }), `${slugOf(model)}.obl`);
    return payload;
  }

  function parseOpenBimLayout(text, model, lang) {
    const es = lang === 'es';
    const cleaned = String(text || '').replace(/^\uFEFF/, '');
    const trimmed = cleaned.replace(/^\s+/, '');
    let data = null;
    try {
      data = JSON.parse(cleaned);
    } catch (error) {
      const head = (trimmed || '').slice(0, 64);
      if (!/^[[{]/.test(trimmed) && /EJPE-2021|EJPE|CYPE|\.obl_dat|gltf_bim_model|BIMserver/i.test(head)) {
        throw new Error(es
          ? 'El archivo es un OpenBIM Layout nativo de CYPE (contenedor EJPE-2021, binario), que no se puede leer como un .obl ARL-89. Este visor abre composiciones JSON .obl del IFC activo; los modelos nativos se recomponen importando el IFC y descargando el .obl desde aquí.'
          : 'That is a native CYPE Open BIM Layout (binary EJPE-2021 container), which this tool cannot read as an ARL-89 .obl. This viewer opens the JSON .obl exported from the active IFC; to review a CYPE model, import its IFC and download the .obl from here.');
      }
      throw new Error(es
        ? `El archivo no es un .obl válido de ARL-89. Se esperaba un documento JSON (composición de hojas y vistas derivadas del IFC). ${error && error.message || ''}`.trim()
        : `That file is not a valid ARL-89 .obl. Expected a JSON document (sheet composition + IFC-derived views). ${error && error.message || ''}`.trim());
    }
    if (!data || data.format !== 'ARL89-OPENBIM-LAYOUT') throw new Error(es
      ? 'El archivo no es una composición OpenBIM de ARL-89 (falta la marca de formato).'
      : 'The file is not an ARL-89 OpenBIM composition (format marker missing).');
    return normalizeLayout(data.layout, model, lang);
  }

  /**
   * Standalone, offline viewer for a `.obl` payload: one self-contained
   * HTML file that renders every automatic view plus every composed sheet
   * (projection + tables + title block) with inline CSS/SVG — no portal, no
   * network. Opens on any device browser.
   */
  function buildOpenBimHtml(payload) {
    const dataJson = JSON.stringify(payload).replace(/</g, '\\u003c');
    const lang = /^es/i.test((navigator && navigator.language) || '') ? 'es' : 'en';
    const es = lang === 'es';
    const title = `${payload.project.name} · OpenBIM layout`;
    const colors = {
      ink: '#183042', muted: '#64748b', border: '#94a3b8', paper: '#ffffff',
      amber: '#c97a20', amberLight: '#fff4df', concrete: '#c8d0d5', cmu: '#d8cbb6',
      steel: '#984151', soil: '#8b6848', fill: '#bd9569', grass: '#6f9d58',
      slab: '#d9e8f0', green: '#2f7653',
    };
    const css = [
      '*{box-sizing:border-box}',
      'body{margin:0;background:#e8edf0;color:' + colors.ink + ';font:14px/1.35 system-ui,-apple-system,"Segoe UI",Roboto,Arial,sans-serif}',
      'header{position:sticky;top:0;z-index:5;display:flex;justify-content:space-between;align-items:baseline;gap:10px;flex-wrap:wrap;padding:12px 18px;background:' + colors.ink + ';color:#fff}',
      'header h1{margin:0;font-size:16px;font-weight:700}',
      'header .meta{font-size:11px;opacity:.85}',
      'main{padding:16px 14px 60px}',
      '.sheet{max-width:1180px;margin:0 auto 26px;background:' + colors.paper + ';box-shadow:0 12px 28px rgba(15,23,42,.16)}',
      '.sheet-inner{position:relative;width:100%;height:100%;padding:14px 16px 58px;overflow:hidden}',
      '.sheet-head{display:flex;justify-content:space-between;gap:12px;align-items:baseline;border-bottom:2px solid ' + colors.ink + ';padding-bottom:6px;margin-bottom:10px}',
      '.sheet-head strong{font-size:13px;color:' + colors.ink + '}',
      '.sheet-head span{font-size:11px;color:' + colors.muted + '}',
      '.cards{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:9px;align-content:start;height:calc(100% - 34px);overflow:hidden}',
      '.card{border:1.5px solid #aab7c2;border-radius:2px;background:#fff;min-width:0;overflow:hidden}',
      '.card.full{grid-column:1/-1}',
      '.card header{position:static;display:block;padding:5px 8px;background:#f3f6f8;border-bottom:1px solid #ccd5dc;font-size:11px;font-weight:700;color:' + colors.ink + '}',
      '.card .body{min-height:120px}',
      '.card svg{display:block;width:100%;height:auto}',
      '.card table{width:100%;border-collapse:collapse;table-layout:fixed;font-size:10px;color:#2c3e4b}',
      '.card th{text-align:left;padding:4px 6px;border:1px solid #aab7c2;background:#e7edf1;color:' + colors.ink + ';font-weight:700;overflow-wrap:anywhere}',
      '.card td{padding:3px 6px;border:1px solid #cbd5dc;vertical-align:top;overflow:hidden;text-overflow:ellipsis}',
      '.card .more{padding:3px 8px;color:' + colors.muted + ';font-size:9px}',
      '.empty{padding:20px 10px;text-align:center;color:' + colors.muted + ';font-size:11px}',
      '.title-block{position:absolute;left:16px;right:16px;bottom:12px;height:38px;display:grid;grid-template-columns:minmax(0,1.8fr) minmax(150px,.9fr) 84px;border:1.5px solid ' + colors.ink + ';color:' + colors.ink + ';font-size:9px}',
      '.title-block>div{min-width:0;padding:4px 7px;border-right:1px solid ' + colors.ink + '}',
      '.title-block strong{display:block;font-size:11px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}',
      '.title-block .number{display:grid;place-items:center;border-right:0;background:' + colors.ink + ';color:#fff;font-size:15px;font-weight:700}',
      '.legend{max-width:1180px;margin:-14px auto 0;padding:8px 14px;font-size:11px;color:' + colors.muted + '}',
      '.legend b{color:' + colors.ink + '}',
      '@media(max-width:720px){.cards{grid-template-columns:1fr}.card.half{grid-column:auto}}',
      '@media print{body{background:#fff}header,.legend{display:none}main{padding:0}.sheet{box-shadow:none;margin:0;max-width:none;page-break-after:always}html,body{font-size:12px}}',
    ].join('\n');
    const renderer = [
      '(function(){',
      '"use strict";',
      'var data = JSON.parse(document.getElementById("openbim-layout-data").textContent);',
      'var app = document.getElementById("app");',
      'var C = ' + JSON.stringify(colors) + ';',
      'function el(tag, cls, text){var e=document.createElement(tag);if(cls)e.className=cls;if(text!=null)e.appendChild(document.createTextNode(text));return e;}',
      'function fill(item){var name=item.name||"";var type=item.ifcType||"";if(/grass/i.test(name))return C.grass;if(/foundation backfill|backfill/i.test(name))return C.fill;if(/natural soil/i.test(name))return C.soil;if(/subbase/i.test(name))return "#a67c52";if(/REINFORC/i.test(type)||/rebar|stirrup|dowel|mesh/i.test(name))return C.steel;if(/WALL|BUILDINGELEMENTPART/i.test(type))return C.cmu;if(/SLAB|PLATE/i.test(type))return C.slab;return C.concrete;}',
      'function isSteel(item){var name=item.name||"";var type=item.ifcType||"";return /REINFORC/i.test(type)||/rebar|stirrup|dowel|mesh/i.test(name);}',
      'function fmt(v){var n=Number(v);if(!isFinite(n))return "\u2013";return n<10?n.toFixed(2)+" m":n.toFixed(1)+" m";}',
      'function svg(tag, attrs){var e=document.createElementNS("http://www.w3.org/2000/svg",tag);for(var k in attrs)e.setAttribute(k,attrs[k]);return e;}',
      'function text(tag, x, y, str, size, weight, fill, anchor){var t=svg(tag,{x:x,y:y});if(anchor)t.setAttribute("text-anchor",anchor);if(weight)t.setAttribute("font-weight",weight);t.setAttribute("font-size",size);t.setAttribute("fill",fill);t.appendChild(document.createTextNode(str));return t;}',
      'function renderDrawing(card){var body=el("div","body");var p=card.projection;if(!p){body.appendChild(el("div","empty","' + (es ? 'Vista pendiente: sin geometr\u00eda IFC proyectable.' : 'Pending view: no projectable IFC geometry.') + '"));return body;}',
      'var frame={x:20,y:22,width:520,height:210};',
      'var scale=Math.min(frame.width/p.rangeH,frame.height/p.rangeV);',
      'var ox=frame.x+(frame.width-p.rangeH*scale)/2;',
      'var oy=frame.y+(frame.height-p.rangeV*scale)/2;',
      'var s=svg("svg",{viewBox:"0 0 560 270",role:"img"});',
      's.appendChild(svg("rect",{x:18,y:20,width:524,height:214,fill:"#fbfdfe",stroke:C.border}));',
      'var objects=p.objects.slice().sort(function(a,b){var x=/soil|backfill|grass|subbase/i.test(a.name)?0:1;var y=/soil|backfill|grass|subbase/i.test(b.name)?0:1;return x-y;});',
      'objects.forEach(function(item,i){var x=ox+(Number(item.bounds.min[p.horizontal])-p.minH)*scale;var y=oy+(p.maxV-Number(item.bounds.max[p.vertical]))*scale;var w=Math.max(0.7,(Number(item.bounds.max[p.horizontal])-Number(item.bounds.min[p.horizontal]))*scale);var h=Math.max(0.7,(Number(item.bounds.max[p.vertical])-Number(item.bounds.min[p.vertical]))*scale);var steel=isSteel(item);var r=svg("rect",{x:x,y:y,width:w,height:h,fill:fill(item),"fill-opacity":steel?1:0.82,stroke:steel?C.steel:C.ink,"stroke-width":steel?0.9:0.45});var t=svg("title");t.appendChild(document.createTextNode((item.ifcType||"")+" \u00b7 "+(item.name||"")+" #"+(item.expressID||"")));r.appendChild(t);s.appendChild(r);});',
      'if(p.vertical===2&&p.minV<=0&&p.maxV>=0){var dy=oy+p.maxV*scale;s.appendChild(svg("line",{x1:18,y1:dy,x2:542,y2:dy,stroke:C.green,"stroke-dasharray":"7 3"}));s.appendChild(text("text",24,dy-4,"NSN \u00b10.00",8,700,C.green));}',
      'card.annotations.forEach(function(a,i){var ax=ox+(((Number(a.bounds.min[p.horizontal])+Number(a.bounds.max[p.horizontal]))/2)-p.minH)*scale;var ay=oy+(p.maxV-((Number(a.bounds.min[p.vertical])+Number(a.bounds.max[p.vertical]))/2))*scale;var right=i%2===1;var tx=right?525:35;var ty=36+Math.floor(i/2)*47;s.appendChild(svg("line",{x1:ax,y1:ay,x2:tx,y2:ty,stroke:C.steel,"stroke-width":0.7}));var circle=svg("circle",{cx:tx,cy:ty,r:10,fill:"#fff",stroke:C.steel});s.appendChild(circle);s.appendChild(text("text",tx,ty+2.8,a.id,7,700,C.ink,"middle"));});',
      'var dimY=Math.min(oy+p.rangeV*scale+14,240);var dimStart=ox;var dimEnd=ox+p.rangeH*scale;',
      's.appendChild(svg("line",{x1:dimStart,y1:dimY,x2:dimEnd,y2:dimY,stroke:C.ink,"stroke-width":0.5}));',
      's.appendChild(svg("line",{x1:dimStart,y1:dimY-4,x2:dimStart,y2:dimY+4,stroke:C.ink,"stroke-width":0.5}));',
      's.appendChild(svg("line",{x1:dimEnd,y1:dimY-4,x2:dimEnd,y2:dimY+4,stroke:C.ink,"stroke-width":0.5}));',
      's.appendChild(text("text",(dimStart+dimEnd)/2,dimY-4,fmt(p.rangeH),7,700,C.ink,"middle"));',
      'var chainObj=null,segments=[];if(card.chains){chainObj=card.chains.filter(function(c){return c.id==="CHAIN";})[0];segments=(chainObj&&chainObj.segments)||[];}segments.slice(0,8).forEach(function(segment,i){var midX=ox+((segment.from+(segment.to-segment.from)/2)-p.minH)*scale;var midY=Math.min(oy+p.rangeV*scale+30,250);s.appendChild(svg("line",{x1:ox+(segment.from-p.minH)*scale,y1:midY,x2:ox+(segment.to-p.minH)*scale,y2:midY,stroke:C.amber,"stroke-width":0.4}));s.appendChild(text("text",midX,midY-2,fmt(segment.value),5,700,C.amber,"middle"));});',
      '(card.tags||[]).forEach(function(tag){if(!tag||!/WALL|DOOR|WINDOW|COL|BEAM|RM|ST/.test(tag.family||""))return;var found=null,i;for(i=0;i<p.objects.length;i+=1){if(String(p.objects[i].expressID)===String(tag.expressID)){found=p.objects[i];break;}}if(!found)return;var ax=ox+(((Number(found.bounds.min[p.horizontal])+Number(found.bounds.max[p.horizontal]))/2)-p.minH)*scale;var ay=oy+(p.maxV-((Number(found.bounds.min[p.vertical])+Number(found.bounds.max[p.vertical]))/2))*scale;s.appendChild(text("text",ax,Math.max(ay-3,24),tag.id,5.5,700,C.green,"middle"));});',
      'if(card.qc&&card.qc.length){var qy=Math.min(oy+p.rangeV*scale+38,258);s.appendChild(text("text",280,264,"'+ (es ? 'ALERTAS NEUFERT \u00b7 ISO 19650' : 'NEUFERT \u00b7 ISO 19650 QC ALERTS') +' "+card.qc.length,5.5,700,C.steel,"middle"));card.qc.slice(0,3).forEach(function(f,i){s.appendChild(text("text",30,qy+(i+1)*4,f.category+" \u00b7 "+f.message,5,null,C.steel));});}',
      's.appendChild(text("text",20,251,p.axisLabels.join(" / ")+" \u00b7 "+objects.length+" ' + (es ? 'elementos' : 'elements') + ' \u00b7 "+fmt(p.rangeH)+" \u00d7 "+fmt(p.rangeV),8,null,C.muted));',
      's.appendChild(text("text",540,251,"' + (es ? 'DERIVADO DEL MODELO \u00b7 DIMENSIONAL' : 'MODEL-DERIVED \u00b7 DIMENSIONED') + '",8,700,C.ink,"end"));',
      'body.appendChild(s);return body;}',
      'function renderTable(card){var body=el("div","body");if(!card.columns.length){body.appendChild(el("div","empty","' + (es ? 'Sin datos en el modelo activo.' : 'No data in the active model.') + '"));return body;}',
      'var total=card.weights.reduce(function(a,b){return a+b;},0);',
      'var table=el("table");var head=document.createElement("thead");var hr=document.createElement("tr");card.columns.forEach(function(col,i){var th=el("th",null,col);th.style.width=(card.weights[i]/total*100)+"%";hr.appendChild(th);});head.appendChild(hr);table.appendChild(head);',
      'var shown=card.rows.slice(0,25);var tbody=document.createElement("tbody");shown.forEach(function(row){var tr=document.createElement("tr");card.columns.forEach(function(col,i){tr.appendChild(el("td",null,String(row[i]==null?"":row[i])));});tbody.appendChild(tr);});table.appendChild(tbody);body.appendChild(table);',
      'if(card.rows.length>shown.length){body.appendChild(el("div","more","+"+(card.rows.length-shown.length)+" ' + (es ? 'filas adicionales' : 'additional rows') + '"));}',
      'if(!card.rows.length){body.appendChild(el("div","empty","' + (es ? 'Sin datos en el modelo activo.' : 'No data in the active model.') + '"));}',
      'return body;}',
      'function renderCard(card){var wrapper=el("article","card "+(card.width==="half"?"half":"full"));var head=el("header");head.appendChild(el("strong",null,(card.sourceId?card.sourceId+" \u00b7 ":"")+card.title));wrapper.appendChild(head);wrapper.appendChild(card.kind==="drawing"?renderDrawing(card):renderTable(card));return wrapper;}',
      'if(data.views&&data.views.length){var vs=el("section","sheet");vs.style.maxWidth="1180px";var vi=el("div","sheet-inner");vi.style.padding="14px 16px 20px";var vh=el("div","sheet-head");vh.appendChild(el("strong",null,"' + (es ? 'VISTAS AUTOMÁTICAS DEL MODELO' : 'AUTOMATIC MODEL VIEWS') + '"));vh.appendChild(el("span",null,data.views.length+" ' + (es ? 'vistas derivadas del IFC' : 'IFC-derived views') + '"));vi.appendChild(vh);var dg=[["plans","' + (es ? 'PLANOS' : 'PLANS') + '"],["sections","' + (es ? 'SECCIONES' : 'SECTIONS') + '"],["elevations","' + (es ? 'ELEVACIONES' : 'ELEVATIONS') + '"],["views","' + (es ? 'VISTAS' : 'VIEWS') + '"]];var byId={};data.views.forEach(function(view){byId[view.id]=view;});var groupCount=0;var dataDocs=data.documents||{};function renderVCard(view){var vcard=el("article","card full");var vhead=el("header");vhead.appendChild(el("strong",null,view.id+" \u00b7 "+view.title));vcard.appendChild(vhead);vcard.appendChild(renderDrawing({projection:view.projection,annotations:view.annotations,chains:view.chains,tags:view.tags,qc:view.qc,title:view.title}));return vcard;}dg.forEach(function(g){var ids=Array.isArray(dataDocs[g[0]])?dataDocs[g[0]]:[],bucket=[],i;for(i=0;i<ids.length;i+=1){if(byId[ids[i]])bucket.push(byId[ids[i]]);}if(bucket.length){groupCount+=bucket.length;var gh=el("div","sheet-head");gh.style.marginTop="14px";gh.appendChild(el("strong",null,g[1]));gh.appendChild(el("span",null,bucket.length+" ' + (es ? 'vistas' : 'views') + '"));vi.appendChild(gh);var gc=el("div","cards");bucket.forEach(function(view){gc.appendChild(renderVCard(view));});vi.appendChild(gc);}});if(!groupCount){var fc=el("div","cards");data.forEach(function(view){fc.appendChild(renderVCard(view));});vi.appendChild(fc);}vs.appendChild(vi);app.appendChild(vs);}',
      'data.sheets.forEach(function(sheet){var sec=el("section","sheet");sec.style.aspectRatio=sheet.pageWidth+" / "+sheet.pageHeight;var inner=el("div","sheet-inner");',
      'var head=el("div","sheet-head");head.appendChild(el("strong",null,sheet.number+" \u00b7 "+sheet.title));head.appendChild(el("span",null,sheet.pageLabel));inner.appendChild(head);',
      'var cards=el("div","cards");sheet.cards.forEach(function(card){cards.appendChild(renderCard(card));});inner.appendChild(cards);',
      'var tb=el("div","title-block");var a=el("div");a.appendChild(el("strong",null,data.project.name));a.appendChild(document.createTextNode("' + (es ? 'DERIVADO DEL MODELO \u00b7 CONCEPTO \u00b7 NO APTO PARA CONSTRUCCI\u00d3N' : 'MODEL-DERIVED \u00b7 CONCEPT \u00b7 NOT FOR CONSTRUCTION') + '"));var b=el("div");b.appendChild(el("strong",null,sheet.title));b.appendChild(document.createTextNode("NTS \u00b7 Rev. "+(sheet.revision||"0")));var c=el("div","number");c.appendChild(document.createTextNode(sheet.number));tb.appendChild(a);tb.appendChild(b);tb.appendChild(c);inner.appendChild(tb);',
      'sec.appendChild(inner);app.appendChild(sec);});',
      'var legend=el("p","legend");legend.appendChild(document.createTextNode("IFC SHA-256 "+data.project.ifcSha256.slice(0,16)+" \u00b7 "+(data.exportedAt||"").slice(0,10)+" \u00b7 "));var b=el("b");b.appendChild(document.createTextNode("' + (es ? 'DERIVADO DEL MODELO \u00b7 CONCEPTO \u00b7 NO APTO PARA CONSTRUCCI\u00d3N' : 'MODEL-DERIVED \u00b7 CONCEPT \u00b7 NOT FOR CONSTRUCTION') + '"));legend.appendChild(b);document.body.insertBefore(legend,document.body.lastChild);',
      '})();',
    ].join('\n');
    return '<!doctype html>\n<html lang="' + lang + '">\n<head>\n<meta charset="utf-8">\n<meta name="viewport" content="width=device-width, initial-scale=1">\n<title>' + title + '</title>\n<style>\n' + css + '\n</style>\n</head>\n<body>\n<header><h1>' + title + '</h1><span class="meta">OpenBIM layout</span></header>\n<script type="application/json" id="openbim-layout-data">' + dataJson + '</scr' + 'ipt>\n<main id="app"></main>\n<script>\n' + renderer + '\n</scr' + 'ipt>\n</body>\n</html>\n';
  }

  function downloadOpenBimLayoutHtml(model, layout, lang) {
    const payload = buildOpenBimPayload(model, layout, lang);
    triggerDownload(new Blob([buildOpenBimHtml(payload)], { type: 'text/html;charset=utf-8' }), `${slugOf(model)}-openbim-layout.html`);
    return payload;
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
    const downloadOpenBim = () => {
      if (issues.length) {
        setMessage(`${T(es, 'Corrija la composición antes de exportar:', 'Fix the composition before exporting:')} ${issues[0].message}`);
        return;
      }
      try { downloadOpenBimLayoutFile(model, layout, lang); setMessage(T(es, 'Archivo .obl descargado con todas las vistas automáticas.', '.obl file downloaded with all automatic views.')); }
      catch (error) { setMessage(error.message || String(error)); }
    };
    const downloadHtml = () => {
      if (issues.length) {
        setMessage(`${T(es, 'Corrija la composición antes de exportar:', 'Fix the composition before exporting:')} ${issues[0].message}`);
        return;
      }
      try { downloadOpenBimLayoutHtml(model, layout, lang); setMessage(T(es, 'Visor HTML descargado — ábralo en cualquier dispositivo.', 'HTML viewer downloaded — open it on any device.')); }
      catch (error) { setMessage(error.message || String(error)); }
    };
    const onOpenFile = event => {
      const file = event.target.files && event.target.files[0];
      event.target.value = '';
      if (!file) return;
      const reader = new FileReader();
      reader.onload = () => {
        try {
          const next = parseOpenBimLayout(String(reader.result || ''), model, lang);
          setLayout(next);
          setActiveSheetId(next.sheets[0] ? next.sheets[0].id : '');
          setSelectedItemId('');
          setMessage(T(es, 'Composición abierta desde el archivo.', 'Composition opened from file.'));
        } catch (error) { setMessage(error.message || String(error)); }
      };
      reader.readAsText(file);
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
        <div style={{ display: 'flex', gap: 7, flexWrap: 'wrap' }}><button type="button" onClick={reset} style={outlineButtonStyle}>{T(es, 'Restablecer', 'Reset')}</button><button type="button" onClick={() => document.getElementById('hp-ifc-layout-open-file').click()} style={outlineButtonStyle}>{T(es, 'Abrir archivo', 'Open file')}</button><input id="hp-ifc-layout-open-file" type="file" accept=".obl,.openbimlayout,.json,application/json" onChange={onOpenFile} style={{ display: 'none' }} /><button type="button" onClick={downloadOpenBim} disabled={issues.length > 0} aria-disabled={issues.length > 0} title={issues.length ? issues[0].message : ''} style={{ ...outlineButtonStyle, opacity: issues.length ? .5 : 1, cursor: issues.length ? 'not-allowed' : 'pointer' }}>{T(es, 'Descargar .obl', 'Download .obl')}</button><button type="button" onClick={downloadHtml} disabled={issues.length > 0} aria-disabled={issues.length > 0} title={issues.length ? issues[0].message : ''} style={{ ...outlineButtonStyle, opacity: issues.length ? .5 : 1, cursor: issues.length ? 'not-allowed' : 'pointer' }}>{T(es, 'Descargar visor HTML', 'Download HTML viewer')}</button><button type="button" onClick={download} disabled={issues.length > 0} aria-disabled={issues.length > 0} title={issues.length ? issues[0].message : ''} style={{ ...primaryButtonStyle, opacity: issues.length ? .5 : 1, cursor: issues.length ? 'not-allowed' : 'pointer' }}>{T(es, 'Descargar hojas PDF', 'Download sheet PDF')}</button></div>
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
    buildOpenBimPayload,
    parseOpenBimLayout,
    downloadOpenBim: downloadOpenBimLayoutFile,
    downloadHtml: downloadOpenBimLayoutHtml,
    buildHtml: buildOpenBimHtml,
  };
  window.IfcOpenBimLayout = IfcOpenBimLayout;
})();
