/* ARL-89 Tools Portal - conceptual drawing set, REP review and project controls. */
(function () {
  const { Card, Badge } = window.HP23DesignSystem_129dfa;
  const { useEffect, useMemo, useRef, useState } = window.React;

  const colors = {
    ink: '#26313a', muted: '#68737c', amber: '#d9901a', amberSoft: '#fff3d8',
    concrete: '#c9cdd0', soil: '#b98c64', fill: '#dbc39f', cmu: '#e3e6e8',
    steel: '#b62f35', mesh: '#496b8a', green: '#2f7a56', red: '#a9363e', blue: '#315f85'
  };

  function modelData(model) {
    const manifest = model.modelManifest || {};
    const dimensions = manifest.dimensions || {};
    const geometry = manifest.geometry || {};
    return { manifest, dimensions, geometry, counts: manifest.counts || {}, takeoff: manifest.takeoff || {} };
  }

  function fixed(value, digits) {
    return Number(value || 0).toFixed(digits === undefined ? 2 : digits);
  }

  function Marker({ x, y, text }) {
    const number = String(text || '').replace(/^K/i, '');
    return <g><circle cx={x} cy={y} r="11" fill={colors.ink} /><text x={x} y={y + 3.5} textAnchor="middle" fill="#fff" fontSize="9" fontWeight="700">{number}</text></g>;
  }

  function SheetFrame({ code, title, children }) {
    return (
      <div style={{ border: '1px solid var(--border-subtle)', borderRadius: 'var(--radius-sm)', overflow: 'hidden', background: '#fff' }}>
        <div style={{ padding: '9px 11px', display: 'flex', justifyContent: 'space-between', gap: 10, borderBottom: '1px solid #d9dde0', color: colors.ink }}>
          <strong style={{ font: '700 12px/1.2 var(--font-display)' }}>{title}</strong>
          <span style={{ font: '700 10px/1.2 var(--font-mono)', color: colors.amber }}>{code}</span>
        </div>
        <div style={{ padding: 8 }}>{children}</div>
        <div style={{ padding: '6px 10px', borderTop: '1px solid #e2e5e7', font: '600 9px/1.3 var(--font-sans)', color: colors.red }}>CONCEPT / NOT FOR CONSTRUCTION</div>
      </div>
    );
  }

  function PlanView({ es, data, mode }) {
    const drawingMode = mode || 'coordination';
    const dims = data.dimensions;
    const geometry = data.geometry;
    const outer = (dims.footprint || [3, 3])[0] || 3;
    const x0 = 122, y0 = 28, size = 236, scale = size / outer;
    const px = value => x0 + Number(value || 0) * scale;
    const py = value => y0 + size - Number(value || 0) * scale;
    const rect = item => ({ x: px(item.origin[0]), y: py(item.origin[1] + item.size[1]), width: item.size[0] * scale, height: item.size[1] * scale });
    const mainBars = (geometry.reinforcingBars || []).filter(item => /perimeter continuity/.test(item.name));
    const cmuBase = Number(dims.cmuBaseElevation === undefined ? (dims.footingHeight || 0.20) : dims.cmuBaseElevation);
    const cmuPlanBlocks = (geometry.cmuBlocks || []).filter(item => Math.abs(Number(item.origin[2] || 0) - cmuBase) < 0.01);
    const modes = {
      coordination: { code: 'A-101', es: 'Planta de fundación y piso', en: 'Foundation and floor plan' },
      reinforcement: { code: 'S-102', es: 'Planta de refuerzo y conexiones', en: 'Reinforcement and connection plan' },
      mesh: { code: 'S-103', es: 'Planta de losa, junta y malla', en: 'Slab, joint and mesh plan' },
      subbase: { code: 'C-101', es: 'Planta de subbases compactadas', en: 'Compacted subbase plan' },
    };
    const sheet = modes[drawingMode] || modes.coordination;
    const showFootings = drawingMode === 'coordination' || drawingMode === 'reinforcement';
    const showSlab = drawingMode === 'coordination' || drawingMode === 'mesh';
    const showRebar = drawingMode === 'coordination' || drawingMode === 'reinforcement';
    const showConnections = drawingMode === 'coordination' || drawingMode === 'reinforcement' || drawingMode === 'mesh';
    const showCmu = drawingMode === 'coordination' || drawingMode === 'reinforcement' || drawingMode === 'mesh';
    return <SheetFrame code={sheet.code} title={es ? sheet.es : sheet.en}>
      <svg viewBox="0 0 500 300" role="img" aria-label="3 by 3 metre foundation and floor plan" style={{ width: '100%', minHeight: 260 }}>
        <defs><pattern id="meshGrid" width="14" height="14" patternUnits="userSpaceOnUse"><path d="M0 0L14 14M14 0L0 14" stroke={colors.mesh} strokeWidth="0.7" opacity="0.45" /></pattern></defs>
        {drawingMode === 'subbase' && (geometry.foundationSubbases || []).map((item, index) => <rect key={`fs${index}`} {...rect(item)} fill={colors.soil} stroke={colors.ink} strokeWidth="1.3" opacity="0.72" />)}
        {drawingMode === 'subbase' && (geometry.floorSubbases || []).map((item, index) => <rect key={`ps${index}`} {...rect(item)} fill={colors.fill} stroke={colors.blue} strokeWidth="1.4" opacity="0.85" />)}
        {showFootings && (geometry.footings || []).map((item, index) => <rect key={`f${index}`} {...rect(item)} fill={colors.amberSoft} stroke={colors.amber} strokeWidth="1.5" />)}
        {showCmu && cmuPlanBlocks.map((item, index) => <rect key={`cmu${index}`} {...rect(item)} fill={colors.cmu} stroke="#7f8a91" strokeWidth="0.65" opacity="0.9" />)}
        {showSlab && (geometry.slabs || []).map((item, index) => <rect key={`s${index}`} {...rect(item)} fill="url(#meshGrid)" stroke={colors.ink} strokeWidth="2" />)}
        {showRebar && mainBars.map((bar, bi) => (bar.segments || []).map((segment, si) => <line key={`b${bi}-${si}`} x1={px(segment[0][0])} y1={py(segment[0][1])} x2={px(segment[1][0])} y2={py(segment[1][1])} stroke={colors.steel} strokeWidth="1.3" opacity="0.82" />))}
        {showConnections && (geometry.groutedCells || []).filter(item => Math.abs(Number((item.origin || [0, 0, 0])[2]) - cmuBase) < 0.01).map((item, index) => <circle key={`g${index}`} cx={px(item.origin[0] + item.size[0] / 2)} cy={py(item.origin[1] + item.size[1] / 2)} r="2.7" fill={colors.steel} stroke="#fff" strokeWidth="0.6" />)}
        <line x1={x0} y1="15" x2={x0 + size} y2="15" stroke={colors.muted} /><line x1={x0} y1="10" x2={x0} y2="21" stroke={colors.muted} /><line x1={x0 + size} y1="10" x2={x0 + size} y2="21" stroke={colors.muted} />
        <text x={x0 + size / 2} y="11" textAnchor="middle" fontSize="11" fill={colors.ink}>{fixed(outer)} m</text>
        <line x1="103" y1={y0} x2="103" y2={y0 + size} stroke={colors.muted} /><line x1="98" y1={y0} x2="109" y2={y0} stroke={colors.muted} /><line x1="98" y1={y0 + size} x2="109" y2={y0 + size} stroke={colors.muted} />
        <text x="91" y={y0 + size / 2} textAnchor="middle" fontSize="11" fill={colors.ink} transform={`rotate(-90 91 ${y0 + size / 2})`}>{fixed(outer)} m</text>
        {drawingMode !== 'subbase' && <><text x="240" y="138" textAnchor="middle" fill={colors.blue} fontSize="11" fontWeight="700">{fixed((dims.slabSize || [0, 0, 0])[2] * 1000, 1)} mm FLOOR SLAB</text><text x="240" y="155" textAnchor="middle" fill={colors.blue} fontSize="9">EXPANDED MESH - {fixed(dims.meshCover * 1000, 0)} mm EDGE COVER</text></>}
        {drawingMode === 'subbase' && <><text x="240" y="138" textAnchor="middle" fill={colors.blue} fontSize="11" fontWeight="700">{fixed(dims.floorSubbaseDepth * 1000, 0)} mm FLOOR SUBBASE</text><text x="240" y="155" textAnchor="middle" fill={colors.ink} fontSize="9">{fixed(dims.foundationSubbaseDepth * 1000, 0)} mm FOUNDATION STRIPS</text></>}
        {drawingMode === 'coordination' && <><Marker x="128" y="35" text="K01" /><Marker x="338" y="226" text="K06" /><Marker x="353" y="47" text="K04" /><Marker x="136" y="252" text="K08" /></>}
        {showConnections && <text x="372" y="54" fontSize="9" fill={colors.red}>{data.counts.number_4_cmu_dowels || 0} {es ? 'espigas modeladas' : 'modelled dowels'}</text>}
        <text x="250" y="284" textAnchor="middle" fontSize="9" fill={colors.muted}>{es ? 'Geometría extraída del IFC' : 'Geometry extracted from IFC'} · SHA {String(data.manifest.ifcSha256 || '').slice(0, 10)}</text>
      </svg>
    </SheetFrame>;
  }

  function ElevationView({ es, data }) {
    const courses = Number(data.dimensions.courses || 3);
    const courseHeight = Number(data.dimensions.courseHeight || 0.20);
    const blocks = data.geometry.cmuBlocks || [];
    const sides = [['North', 'N', 28, 35, 0], ['South', 'S', 265, 35, 0], ['East', 'E', 28, 165, 1], ['West', 'W', 265, 165, 1]];
    const rowPieces = (side, row, axis) => blocks
      .filter(item => String(item.name || '').startsWith(side + ' CMU course ' + (row + 1) + ' '))
      .sort((a, b) => Number((a.origin || [])[axis] || 0) - Number((b.origin || [])[axis] || 0))
      .map(item => Number((item.size || [])[axis] || 0));
    return <SheetFrame code="A-201" title={es ? 'Elevaciones N/S/E/O' : 'North/south/east/west elevations'}>
      <svg viewBox="0 0 500 300" role="img" aria-label="Four conceptual CMU elevations" style={{ width: '100%', minHeight: 260 }}>
        {sides.map(([side, name, x, y, axis]) => <g key={name}>
          <rect x={x} y={y + 68} width="205" height="20" fill={colors.concrete} stroke={colors.ink} />
          {Array.from({ length: courses }).map((_, row) => { const pieces = rowPieces(side, row, axis); const total = pieces.reduce((sum, piece) => sum + piece, 0) || 1; let cursor = x; return <g key={row}>{pieces.map((piece, col) => { const width = piece / total * 205; const block = <rect key={col} x={cursor} y={y + 8 + row * (60 / courses)} width={width} height={60 / courses} fill={colors.cmu} stroke="#8c969d" strokeWidth="0.7" />; cursor += width; return block; })}</g>; })}
          <line x1={x - 6} y1={y + 94} x2={x + 211} y2={y + 94} stroke={colors.soil} strokeWidth="4" />
          <text x={x + 5} y={y} fontSize="11" fontWeight="700" fill={colors.ink}>{name}</text>
          <text x={x + 102} y={y + 112} textAnchor="middle" fontSize="9" fill={colors.muted}>{courses} {es ? 'hiladas CMU 6 in' : 'courses 6 in CMU'} / {fixed(courses * courseHeight)} m</text>
        </g>)}
        <Marker x="227" y="44" text="K05" /><text x="245" y="48" fontSize="9" fill={colors.red}>{es ? 'confinamiento aún no modelado' : 'confinement still not modelled'}</text>
        <Marker x="227" y="176" text="K10" /><text x="245" y="180" fontSize="9" fill={colors.blue}>{es ? 'juntas alternadas 1/2 módulo' : 'half-module staggered joints'}</text>
        <text x="250" y="294" textAnchor="middle" fontSize="8.5" fill={colors.muted}>{es ? 'Elevaciones derivadas de hiladas y dimensiones IFC' : 'Elevations derived from IFC courses and dimensions'}</text>
      </svg>
    </SheetFrame>;
  }

  function SectionView({ es, data, sectionPosition }) {
    const dims = data.dimensions;
    const cut = sectionPosition === undefined ? 1.50 : Number(sectionPosition);
    return <SheetFrame code="S-301" title={es ? 'Sección A-A' : 'Section A-A'}>
      <svg viewBox="0 0 500 330" role="img" aria-label="Section through footing CMU floor and subbases" style={{ width: '100%', minHeight: 280 }}>
        <rect x="0" y="237" width="500" height="93" fill={colors.soil} opacity="0.55" />
        <rect x="58" y="210" width="150" height="27" fill={colors.fill} stroke={colors.ink} />
        <rect x="65" y="170" width="136" height="40" fill={colors.concrete} stroke={colors.ink} strokeWidth="2" />
        <circle cx="88" cy="190" r="4" fill={colors.steel} /><circle cx="178" cy="190" r="4" fill={colors.steel} />
        <path d="M88 195Q133 215 178 195" fill="none" stroke={colors.steel} strokeWidth="2" strokeDasharray="6 3" />
        {[0, 1, 2].map((r) => <rect key={r} x="102" y={110 + r * 20} width="62" height="20" fill={colors.cmu} stroke={colors.ink} />)}
        <path d="M132 188L132 122" stroke={colors.steel} strokeWidth="4" /><text x="169" y="132" fontSize="9" fill={colors.red}>K04 #4 ≤{fixed(dims.cmuDowelSpacingMaximum * 1000, 0)} mm</text>
        <rect x="201" y="188" width="7" height="22" fill={colors.ink} /><text x="174" y="181" fontSize="8" fill={colors.ink}>{fixed(dims.slabIsolationJoint * 1000, 0)} mm joint</text>
        <rect x="208" y="188" width="220" height="22" fill={colors.concrete} stroke={colors.ink} />
        <rect x="208" y="210" width="220" height="18" fill={colors.fill} stroke={colors.ink} />
        <line x1="214" y1="196" x2="422" y2="196" stroke={colors.mesh} strokeWidth="2" strokeDasharray="4 3" />
        <line x1="0" y1="237" x2="500" y2="237" stroke={colors.ink} strokeWidth="2" />
        <text x="280" y="181" fontSize="10" fill={colors.blue}>K06 {fixed((dims.slabSize || [0, 0, 0])[2] * 1000, 1)} mm slab + mesh</text><text x="276" y="224" fontSize="10" fill={colors.ink}>{fixed(dims.floorSubbaseDepth * 1000, 0)} mm {es ? 'subbase compactada' : 'compacted floor subbase'}</text>
        <text x="18" y="226" fontSize="9" fill={colors.ink}>{fixed(dims.foundationSubbaseDepth * 1000, 0)} mm subbase</text><text x="18" y="248" fontSize="9" fill={colors.ink}>{es ? 'suelo natural' : 'natural soil'}</text>
        <line x1="42" y1="170" x2="42" y2="210" stroke={colors.muted} /><text x="33" y="193" fontSize="9" fill={colors.ink} transform="rotate(-90 33 193)">{fixed(dims.footingHeight * 1000, 0)} mm</text>
        <line x1="65" y1="158" x2="201" y2="158" stroke={colors.muted} /><text x="133" y="154" textAnchor="middle" fontSize="9" fill={colors.ink}>{fixed(dims.footingWidth * 1000, 0)} mm</text>
        <Marker x="78" y="178" text="K02" /><Marker x="184" y="202" text="K03" /><Marker x="230" y="215" text="K06" /><Marker x="76" y="219" text="K07" />
        <text x="485" y="320" textAnchor="end" fontSize="8.5" fill={colors.muted}>{es ? 'Corte IFC en X=' : 'IFC cut at X='}{fixed(cut, 2)} m</text>
      </svg>
    </SheetFrame>;
  }

  function DetailView({ es, data }) {
    const dims = data.dimensions;
    return <SheetFrame code="S-401" title={es ? 'Detalles D1/D2/D3 - conexiones' : 'Details D1/D2/D3 - connections'}>
      <svg viewBox="0 0 500 330" role="img" aria-label="Wall dowel and slab mesh interface details" style={{ width: '100%', minHeight: 280 }}>
        <text x="20" y="24" fontSize="12" fontWeight="700" fill={colors.ink}>D1 - {es ? 'CMU a fundación' : 'CMU to foundation'}</text>
        <rect x="42" y="232" width="190" height="48" fill={colors.concrete} stroke={colors.ink} strokeWidth="2" />
        <rect x="103" y="78" width="68" height="154" fill={colors.cmu} stroke={colors.ink} strokeWidth="2" />
        {[98, 128, 158, 188].map((y) => <line key={y} x1="103" y1={y} x2="171" y2={y} stroke="#89939b" />)}
        <path d="M137 252L137 110" stroke={colors.steel} strokeWidth="5" /><path d="M137 252Q137 267 156 267" fill="none" stroke={colors.steel} strokeWidth="5" />
        <text x="15" y="110" fontSize="10" fill={colors.red}>#4 x {fixed(dims.cmuDowelReferenceLength * 1000, 0)} mm ≤{fixed(dims.cmuDowelSpacingMaximum * 1000, 0)} mm</text><text x="15" y="126" fontSize="9" fill={colors.muted}>{data.counts.number_4_cmu_dowels || 0} {es ? 'espigas; ' : 'dowels; '}{data.counts.grouted_cmu_cells || 0} {es ? 'núcleos rellenos / 0 vacíos' : 'filled cores / 0 empty'}</text>
        <Marker x="195" y="244" text="K04" />
        <line x1="250" y1="40" x2="250" y2="304" stroke="#d8dcdf" />
        <text x="270" y="24" fontSize="12" fontWeight="700" fill={colors.ink}>D2 - {es ? 'Interfaz losa/muro' : 'Slab/wall interface'}</text>
        <rect x="296" y="50" width="52" height="112" fill={colors.cmu} stroke={colors.ink} strokeWidth="2" />
        <rect x="348" y="128" width="132" height="28" fill={colors.concrete} stroke={colors.ink} />
        <line x1="354" y1="137" x2="473" y2="137" stroke={colors.mesh} strokeWidth="3" strokeDasharray="5 3" />
        <rect x="348" y="156" width="132" height="20" fill={colors.fill} stroke={colors.ink} />
        <rect x="344" y="128" width="4" height="28" fill={colors.ink} /><text x="355" y="116" fontSize="9" fill={colors.blue}>{es ? 'malla termina con' : 'mesh ends with'} {fixed(dims.meshCover * 1000, 0)} mm {es ? 'recubrimiento' : 'cover'}</text>
        <text x="271" y="190" fontSize="8.5" fill={colors.red}>{es ? 'La malla no sustituye las espigas del muro.' : 'Mesh does not replace wall dowels.'}</text>
        <Marker x="446" y="145" text="K06" />
        <text x="270" y="218" fontSize="12" fontWeight="700" fill={colors.ink}>D3 - {es ? 'esquina de fundación' : 'foundation corner'}</text>
        <path d="M290 292L290 246L414 246" fill="none" stroke={colors.concrete} strokeWidth="34" />
        <path d="M282 294L282 238L420 238" fill="none" stroke={colors.steel} strokeWidth="4" />
        <path d="M302 294L302 258L420 258" fill="none" stroke={colors.steel} strokeWidth="4" />
        <path d="M350 232L350 266" stroke={colors.steel} strokeWidth="4" strokeDasharray="6 3" />
        <line x1="350" y1="275" x2="420" y2="275" stroke={colors.muted} /><text x="385" y="288" textAnchor="middle" fontSize="9" fill={colors.red}>{fixed(dims.conceptSpliceLength, 2)} m {es ? 'empalme ilustrado' : 'illustrated splice'}</text>
        <Marker x="446" y="246" text="K08" />
        <text x="270" y="316" fontSize="8.5" fill={colors.red}>{data.counts.number_4_perimeter_bars || 0} {es ? 'trayectorias continuas modeladas; aprobar desarrollo.' : 'continuous paths modelled; approve development.'}</text>
      </svg>
    </SheetFrame>;
  }

  function DataTable({ headers, rows, minWidth }) {
    return <div style={{ overflowX: 'auto', border: '1px solid var(--border-subtle)', borderRadius: 'var(--radius-sm)' }}><table style={{ width: '100%', minWidth: minWidth || 760, borderCollapse: 'collapse', font: '400 var(--text-xs)/1.4 var(--font-sans)', color: 'var(--text-body)' }}><thead><tr style={{ background: 'var(--bg-sunken)', textAlign: 'left' }}>{headers.map((h) => <th key={h} style={{ padding: 9 }}>{h}</th>)}</tr></thead><tbody>{rows.map((row, ri) => <tr key={ri} style={{ borderTop: '1px solid var(--border-subtle)' }}>{row.map((cell, ci) => <td key={ci} style={{ padding: 9, verticalAlign: 'top', fontWeight: ci === 0 ? 650 : 400 }}>{cell}</td>)}</tr>)}</tbody></table></div>;
  }

  function SectionTitle({ children, eyebrow }) {
    return <div style={{ margin: '24px 0 10px' }}>{eyebrow && <div style={{ font: '600 10px/1 var(--font-mono)', color: 'var(--amber-600)', letterSpacing: '.07em', textTransform: 'uppercase' }}>{eyebrow}</div>}<h3 style={{ margin: eyebrow ? '6px 0 0' : 0, font: '700 var(--text-lg)/1.2 var(--font-display)', color: 'var(--text-strong)' }}>{children}</h3></div>;
  }

  function RuntimeSvgView({ projection, view, sectionPosition, sectionPositionY, sectionDepth = 0.25, es, keynotes = [], extraKeynotes = [], keynotePositions = {}, selectedExpressID = '', elementTypeFilter = 'ALL', onSelectElement, onStartKeynoteDrag, onNudgeKeynote }) {
    const all = (projection && projection.objects) || [];
    const overall = projection && projection.bounds ? projection.bounds : { min: [0, 0, 0], max: [1, 1, 1] };
    const cutToleranceX = Math.max(0.01, (overall.max[0] - overall.min[0]) * 0.005);
    const cutToleranceY = Math.max(0.01, (overall.max[1] - overall.min[1]) * 0.005);
    const filteredAll = elementTypeFilter === 'ALL' ? all : all.filter(item => String(item.ifcType || 'UNCLASSIFIED') === elementTypeFilter);
    const viewSource = filteredAll;
    let objects = viewSource;
    let horizontal = 0;
    let vertical = 1;
    let label = es ? 'Planta automática' : 'Automatic plan';
    if (view === 'elevations') {
      vertical = 2;
      label = es ? 'Elevación longitudinal automática (XZ)' : 'Automatic longitudinal elevation (XZ)';
    }
    if (view === 'elevation-transverse') {
      horizontal = 1;
      vertical = 2;
      label = es ? 'Elevación transversal automática (YZ)' : 'Automatic transverse elevation (YZ)';
    }
    if (view === 'section') {
      horizontal = 1;
      vertical = 2;
      label = `${es ? 'Sección transversal automática' : 'Automatic transverse section'} X=${fixed(sectionPosition, 2)} m`;
      objects = viewSource.filter(item => item.bounds.min[0] - cutToleranceX <= sectionPosition && item.bounds.max[0] + cutToleranceX >= sectionPosition);
    }
    if (view === 'section-longitudinal') {
      horizontal = 0;
      vertical = 2;
      label = `${es ? 'Sección longitudinal automática' : 'Automatic longitudinal section'} Y=${fixed(sectionPositionY, 2)} m`;
      objects = viewSource.filter(item => item.bounds.min[1] - cutToleranceY <= sectionPositionY && item.bounds.max[1] + cutToleranceY >= sectionPositionY);
    }
    if (view === 'details') {
      horizontal = 0;
      vertical = 2;
      label = es ? 'Elementos reales de conexión del IFC' : 'Actual IFC connection elements';
      objects = viewSource.filter(item => /dowel|stirrup|rebar|reinforc|grouted cmu core|isolation|mesh|footing/i.test(`${item.name || ''} ${item.ifcType || ''}`)).slice(0, 80);
    }
    if (!objects.length) return <SheetFrame code="AUTO-SVG" title={label}><svg viewBox="0 0 500 330" role="img" aria-label={es ? 'Vista IFC sin elementos proyectables' : 'IFC view without projectable elements'} style={{ width: '100%', minHeight: 280 }}><text x="250" y="165" textAnchor="middle" fill={colors.muted}>{es ? 'El IFC activo no contiene elementos para este corte o filtro.' : 'The active IFC contains no elements for this cut or filter.'}</text></svg></SheetFrame>;
    const minH = Math.min.apply(null, objects.map(item => item.bounds.min[horizontal]));
    const maxH = Math.max.apply(null, objects.map(item => item.bounds.max[horizontal]));
    const minV = Math.min.apply(null, objects.map(item => item.bounds.min[vertical]));
    const maxV = Math.max.apply(null, objects.map(item => item.bounds.max[vertical]));
    const rangeH = Math.max(0.001, maxH - minH);
    const rangeV = Math.max(0.001, maxV - minV);
    const scale = Math.min(430 / rangeH, 245 / rangeV);
    const offsetX = 35 + (430 - rangeH * scale) / 2;
    const offsetY = 34 + (245 - rangeV * scale) / 2;
    const fillFor = (type, name) => /grass/i.test(name) ? '#75a85b' : /foundation backfill/i.test(name) ? '#b58a5a' : /natural soil/i.test(name) ? '#79573b' : /subbase/i.test(name) ? '#a67c52' : /REINFORC/i.test(type) ? colors.steel : /WALL|BUILDINGELEMENTPART/i.test(type) ? colors.cmu : /SLAB|PLATE/i.test(type) ? '#dce9f2' : colors.concrete;
    const isSteel = item => /REINFORC/i.test(item.ifcType || '') || /rebar|stirrup|dowel|mesh/i.test(item.name || '');
    const drawPriority = item => /natural soil|foundation backfill|grass|subbase/i.test(item.name || '') ? 0 : isSteel(item) ? 2 : 1;
    const renderedObjects = objects.slice().sort((left, right) => drawPriority(left) - drawPriority(right));
    const opacityFor = item => {
      if (isSteel(item)) return 1;
      if (view === 'elevations' || view === 'elevation-transverse') return 1;
      if (view === 'details') return 0.20;
      if (view === 'section' || view === 'section-longitudinal') return 0.88;
      return 0.82;
    };
    const typeCounts = objects.reduce((counts, item) => ({ ...counts, [item.ifcType]: Number(counts[item.ifcType] || 0) + 1 }), {});
    const summary = Object.entries(typeCounts).slice(0, 5).map(([type, count]) => `${type.replace(/^IFC/, '')} ${count}`).join(' · ');
    const annotationRules = [
      ['K01', /footing/i],
      ['K02', /perimeter continuity|longitudinal/i],
      ['K03', /stirrup/i],
      ['K04', /dowel/i],
      ['K06', /floor slab|reinforcing mesh|isolation joint/i],
      ['K07', /subbase/i],
      ['K10', /cmu course|buildingelementpart|wall/i],
      ['K11', /grouted cmu core|grout/i],
      ['K14', /foundation backfill/i],
      ['K12', /natural soil layer/i],
      ['K13', /grass surface/i],
    ];
    const keynoteById = keynotes.reduce((result, note) => ({ ...result, [String(note.id || '').toUpperCase()]: note }), {});
    const defaultAnnotations = annotationRules.map(([id, pattern]) => {
      const item = objects.find(candidate => pattern.test(`${candidate.name || ''} ${candidate.ifcType || ''}`));
      return item ? { id, item, note: keynoteById[id] || null } : null;
    }).filter(Boolean);
    const localAnnotations = extraKeynotes.map(note => {
      const item = objects.find(candidate => String(candidate.expressID) === String(note.expressID));
      return item ? { id: note.id, item, note, local: true } : null;
    }).filter(Boolean);
    const localIds = new Set(localAnnotations.map(annotation => annotation.id));
    const annotations = localAnnotations.concat(defaultAnnotations.filter(annotation => !localIds.has(annotation.id))).slice(0, 20);
    const annotationRows = Math.ceil(annotations.length / 2);
    const annotationStep = annotationRows > 1 ? Math.min(49, 216 / (annotationRows - 1)) : 0;
    const datumVisible = vertical === 2 && minV <= 0 && maxV >= 0;
    const datumY = offsetY + (maxV - 0) * scale;
    return <SheetFrame code="AUTO-SVG" title={label}>
      <svg viewBox="0 0 500 330" role="img" aria-label={`${label}; ${objects.length} IFC elements`} style={{ width: '100%', minHeight: 280 }}>
        <title>{label}</title><desc>{es ? 'Proyección SVG regenerada de la geometría del IFC activo.' : 'SVG projection regenerated from the active IFC geometry.'}</desc>
        <rect x="34" y="33" width="432" height="247" fill="none" stroke={colors.ink} />
        {renderedObjects.map((item, index) => {
          const x = offsetX + (item.bounds.min[horizontal] - minH) * scale;
          const y = offsetY + (maxV - item.bounds.max[vertical]) * scale;
          const width = Math.max(0.8, (item.bounds.max[horizontal] - item.bounds.min[horizontal]) * scale);
          const height = Math.max(0.8, (item.bounds.max[vertical] - item.bounds.min[vertical]) * scale);
          const selected = String(item.expressID) === String(selectedExpressID);
          return <rect key={`${item.expressID}-${index}`} x={x} y={y} width={width} height={height} fill={fillFor(item.ifcType || '', item.name || '')} fillOpacity={selected ? 1 : opacityFor(item)} stroke={selected ? colors.blue : (isSteel(item) ? colors.steel : colors.ink)} strokeWidth={selected ? 2.5 : (isSteel(item) ? 1.15 : 0.65)} style={{ cursor: 'pointer' }} onClick={() => onSelectElement && onSelectElement(item)}><title>{item.ifcType} · {item.name} · #{item.expressID}{selected ? ` · ${es ? 'seleccionado' : 'selected'}` : ''}</title></rect>;
        })}
        {datumVisible && <g><line x1="34" y1={datumY} x2="466" y2={datumY} stroke={colors.green} strokeWidth="1.15" strokeDasharray="7 3" /><rect x="36" y={datumY - 15} width="76" height="14" fill="#fff" opacity="0.92" /><text x="40" y={datumY - 5} fontSize="8.5" fontWeight="700" fill={colors.green}>NSN ±0.00</text></g>}
        {annotations.map((annotation, index) => {
          const anchorX = offsetX + (((annotation.item.bounds.min[horizontal] + annotation.item.bounds.max[horizontal]) / 2) - minH) * scale;
          const anchorY = offsetY + (maxV - ((annotation.item.bounds.min[vertical] + annotation.item.bounds.max[vertical]) / 2)) * scale;
          const right = index % 2 === 1;
          const defaultX = right ? 450 : 50;
          const defaultY = 44 + Math.floor(index / 2) * annotationStep;
          const saved = keynotePositions[`${view}:${annotation.id}`] || {};
          const tagX = Number(saved.x === undefined ? defaultX : saved.x);
          const tagY = Number(saved.y === undefined ? defaultY : saved.y);
          const calloutLabel = annotation.note && annotation.note.specification ? `${annotation.id}: ${annotation.note.specification}` : annotation.id;
          return <g key={`annotation-${annotation.id}`} role="button" aria-label={`${es ? 'Mover llamada' : 'Move callout'} ${calloutLabel}`} tabIndex="0" style={{ cursor: 'grab', touchAction: 'none' }} onPointerDown={event => { if (onSelectElement) onSelectElement(annotation.item); if (onStartKeynoteDrag) onStartKeynoteDrag(event, annotation.id, tagX, tagY); }} onKeyDown={event => {
            const movement = { ArrowLeft: [-4, 0], ArrowRight: [4, 0], ArrowUp: [0, -4], ArrowDown: [0, 4] }[event.key];
            if (movement && onNudgeKeynote) { event.preventDefault(); onNudgeKeynote(annotation.id, movement[0], movement[1], tagX, tagY); }
            if ((event.key === 'Enter' || event.key === ' ') && onSelectElement) { event.preventDefault(); onSelectElement(annotation.item); }
          }}>
            <title>{calloutLabel}</title>
            <line x1={anchorX} y1={anchorY} x2={tagX} y2={tagY} stroke={colors.red} strokeWidth="0.8" />
            <circle cx={anchorX} cy={anchorY} r="2.2" fill={colors.red} />
            <Marker x={tagX} y={tagY} text={annotation.id} />
          </g>;
        })}
        <line x1="34" y1="296" x2="466" y2="296" stroke={colors.muted} /><text x="34" y="312" fontSize="8.5" fill={colors.muted}>{summary || (es ? 'Sin clasificación IFC disponible' : 'No IFC classification available')}</text>
        <text x="466" y="312" textAnchor="end" fontSize="8.5" fill={colors.muted}>{objects.length} {es ? 'elementos proyectados' : 'projected elements'}</text>
      </svg>
    </SheetFrame>;
  }

  function DrawingWorkbench({ model, data, es }) {
    const [view, setView] = useState('coordination');
    const [sectionPosition, setSectionPosition] = useState(1.50);
    const [sectionPositionY, setSectionPositionY] = useState(1.50);
    const [drawingScale, setDrawingScale] = useState('25');
    const [selectedExpressID, setSelectedExpressID] = useState('');
    const [elementTypeFilter, setElementTypeFilter] = useState('ALL');
    const [elementQuery, setElementQuery] = useState('');
    const [keynotePositions, setKeynotePositions] = useState({});
    const [extraKeynotes, setExtraKeynotes] = useState([]);
    const [newKeynoteText, setNewKeynoteText] = useState('');
    const [newKeynoteReference, setNewKeynoteReference] = useState('');
    const [layoutReady, setLayoutReady] = useState(false);
    const canvas = useRef(null);
    const runtimeProjection = data.manifest.runtimeProjection || null;
    const runtimeAvailable = !!runtimeProjection;
    const runtimeObjects = runtimeAvailable ? (runtimeProjection.objects || []) : [];
    const documentation = model.documentation || {};
    const keynotes = documentation.keynotes || [];
    const bimImplications = documentation.bimImplications || [];
    const layoutStorageKey = `hp23-ifc-drawing-layout-v1:${model.id || 'model'}:${data.manifest.ifcSha256 || 'unversioned'}`;
    const elementTypes = useMemo(() => Array.from(new Set(runtimeObjects.map(item => String(item.ifcType || 'UNCLASSIFIED')))).sort(), [runtimeProjection]);
    const filteredRuntimeObjects = useMemo(() => {
      const query = elementQuery.trim().toLowerCase();
      return runtimeObjects.filter(item => {
        if (elementTypeFilter !== 'ALL' && String(item.ifcType || 'UNCLASSIFIED') !== elementTypeFilter) return false;
        if (!query) return true;
        return `${item.name || ''} ${item.ifcType || ''} ${item.expressID || ''}`.toLowerCase().includes(query);
      });
    }, [runtimeProjection, elementTypeFilter, elementQuery]);
    const selectedElement = runtimeObjects.find(item => String(item.expressID) === String(selectedExpressID)) || null;
    const combinedKeynotes = useMemo(() => keynotes.concat(extraKeynotes), [keynotes, extraKeynotes]);
    const reportKeynotes = useMemo(() => combinedKeynotes.map(note => {
      const element = runtimeObjects.find(item => String(item.expressID) === String(note.expressID));
      const position = element && element.bounds ? [0, 1, 2].map(axis => (Number(element.bounds.min[axis]) + Number(element.bounds.max[axis])) / 2) : note.position;
      return {
        ...note,
        position,
        drawingView: view,
        drawingLayout: keynotePositions[`${view}:${note.id}`] || null,
      };
    }), [combinedKeynotes, runtimeProjection, view, keynotePositions]);
    const choices = runtimeAvailable ? [
      ['coordination', es ? 'Planta de piso automática (XY)' : 'Automatic floor plan (XY)'],
      ['elevations', es ? 'Elevación longitudinal automática (XZ)' : 'Automatic longitudinal elevation (XZ)'],
      ['elevation-transverse', es ? 'Elevación transversal automática (YZ)' : 'Automatic transverse elevation (YZ)'],
      ['section', es ? 'Sección transversal automática (YZ)' : 'Automatic transverse section (YZ)'],
      ['section-longitudinal', es ? 'Sección longitudinal automática (XZ)' : 'Automatic longitudinal section (XZ)'],
      ['details', es ? 'Elementos reales de conexión' : 'Actual connection elements'],
    ] : [
      ['coordination', es ? 'Planta coordinada' : 'Coordinated plan'],
      ['reinforcement', es ? 'Planta de refuerzo' : 'Reinforcement plan'],
      ['mesh', es ? 'Planta de losa y malla' : 'Slab and mesh plan'],
      ['subbase', es ? 'Planta de subbases' : 'Subbase plan'],
      ['elevations', es ? 'Elevaciones N/S/E/O' : 'N/S/E/W elevations'],
      ['section', es ? 'Sección A-A' : 'Section A-A'],
      ['details', es ? 'Detalles de conexiones' : 'Connection details'],
    ];
    const sectionMin = runtimeAvailable ? Number(runtimeProjection.bounds.min[0] || 0) : 0.30;
    const sectionMax = runtimeAvailable ? Number(runtimeProjection.bounds.max[0] || 3) : 2.70;
    const sectionMinY = runtimeAvailable ? Number(runtimeProjection.bounds.min[1] || 0) : 0.30;
    const sectionMaxY = runtimeAvailable ? Number(runtimeProjection.bounds.max[1] || 3) : 2.70;
    useEffect(() => {
      if (runtimeAvailable) {
        setSectionPosition((sectionMin + sectionMax) / 2);
        setSectionPositionY((sectionMinY + sectionMaxY) / 2);
      }
    }, [model.id, runtimeAvailable, sectionMin, sectionMax, sectionMinY, sectionMaxY]);
    useEffect(() => {
      setLayoutReady(false);
      let saved = {};
      try { saved = JSON.parse(window.localStorage.getItem(layoutStorageKey) || '{}'); } catch (error) { saved = {}; }
      setKeynotePositions(saved.positions && typeof saved.positions === 'object' ? saved.positions : {});
      setExtraKeynotes(Array.isArray(saved.extraKeynotes) ? saved.extraKeynotes : []);
      setSelectedExpressID('');
      setElementTypeFilter('ALL');
      setElementQuery('');
      setLayoutReady(true);
    }, [layoutStorageKey]);
    useEffect(() => {
      if (!layoutReady) return;
      try { window.localStorage.setItem(layoutStorageKey, JSON.stringify({ positions: keynotePositions, extraKeynotes })); } catch (error) { /* Browser storage is optional. */ }
    }, [layoutReady, layoutStorageKey, keynotePositions, extraKeynotes]);
    const selected = choices.find(item => item[0] === view) || choices[0];
    useEffect(() => {
      model.activeDrawingScenario = { view, sectionPosition, sectionPositionY, drawingScale, elementTypeFilter, selectedExpressID, keynotePositions, extraKeynotes };
      model.activeKeynotes = reportKeynotes;
    }, [model, view, sectionPosition, sectionPositionY, drawingScale, elementTypeFilter, selectedExpressID, keynotePositions, extraKeynotes, reportKeynotes]);
    const clamp = (value, minimum, maximum) => Math.max(minimum, Math.min(maximum, value));
    const beginKeynoteDrag = (event, id, initialX, initialY) => {
      const svg = event.currentTarget && event.currentTarget.ownerSVGElement;
      if (!svg) return;
      event.preventDefault();
      event.stopPropagation();
      const toSvgPoint = pointerEvent => {
        const rect = svg.getBoundingClientRect();
        const box = svg.viewBox && svg.viewBox.baseVal;
        if (!rect.width || !rect.height || !box) return { x: Number(initialX || 0), y: Number(initialY || 0) };
        return {
          x: box.x + (pointerEvent.clientX - rect.left) / rect.width * box.width,
          y: box.y + (pointerEvent.clientY - rect.top) / rect.height * box.height,
        };
      };
      const initialPointer = toSvgPoint(event);
      const deltaX = Number(initialX || 0) - initialPointer.x;
      const deltaY = Number(initialY || 0) - initialPointer.y;
      const move = pointerEvent => {
        const point = toSvgPoint(pointerEvent);
        setKeynotePositions(current => ({ ...current, [`${view}:${id}`]: { x: clamp(point.x + deltaX, 20, 480), y: clamp(point.y + deltaY, 20, 280) } }));
      };
      const finish = () => {
        window.removeEventListener('pointermove', move);
        window.removeEventListener('pointerup', finish);
        window.removeEventListener('pointercancel', finish);
      };
      window.addEventListener('pointermove', move);
      window.addEventListener('pointerup', finish);
      window.addEventListener('pointercancel', finish);
    };
    const nudgeKeynote = (id, deltaX, deltaY, currentX, currentY) => {
      setKeynotePositions(current => ({ ...current, [`${view}:${id}`]: { x: clamp(Number(currentX || 0) + deltaX, 20, 480), y: clamp(Number(currentY || 0) + deltaY, 20, 280) } }));
    };
    const resetKeynoteLayout = () => setKeynotePositions({});
    const addProjectKeynote = () => {
      const specification = newKeynoteText.trim();
      if (!selectedElement || !specification) return;
      const nextNumber = Math.max(0, ...combinedKeynotes.map(note => Number(String(note.id || '').replace(/\D/g, '')) || 0)) + 1;
      const note = {
        id: `K${String(nextNumber).padStart(2, '0')}`,
        expressID: String(selectedElement.expressID),
        element: selectedElement.name || selectedElement.ifcType || `#${selectedElement.expressID}`,
        specification,
        reference: newKeynoteReference.trim() || (es ? 'Nota local del proyecto' : 'Local project note'),
        status: es ? 'AUTORÍA LOCAL · REVISAR' : 'LOCAL AUTHORING · REVIEW',
        local: true,
      };
      setExtraKeynotes(current => current.concat(note));
      setNewKeynoteText('');
      setNewKeynoteReference('');
    };
    const removeProjectKeynote = id => {
      setExtraKeynotes(current => current.filter(note => note.id !== id));
      setKeynotePositions(current => Object.fromEntries(Object.entries(current).filter(([key]) => !key.endsWith(`:${id}`))));
    };
    const exportSvg = () => {
      const source = canvas.current && canvas.current.querySelector('svg');
      if (!source) return;
      const copy = source.cloneNode(true);
      copy.setAttribute('xmlns', 'http://www.w3.org/2000/svg');
      copy.setAttribute('data-ifc-sha256', String(data.manifest.ifcSha256 || ''));
      copy.setAttribute('data-drawing-scale', `1:${drawingScale}`);
      const box = copy.viewBox && copy.viewBox.baseVal;
      const note = document.createElementNS('http://www.w3.org/2000/svg', 'text');
      note.setAttribute('x', String((box && box.width ? box.width : 500) - 10));
      note.setAttribute('y', String((box && box.height ? box.height : 300) - 6));
      note.setAttribute('text-anchor', 'end');
      note.setAttribute('font-size', '8');
      note.setAttribute('fill', colors.muted);
      note.textContent = `${selected[1]} · 1:${drawingScale} · IFC ${String(data.manifest.ifcSha256 || '').slice(0, 10)}`;
      copy.appendChild(note);
      const blob = new Blob([new XMLSerializer().serializeToString(copy)], { type: 'image/svg+xml;charset=utf-8' });
      const url = URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = `arl89-${view}-ifc.svg`;
      document.body.appendChild(link);
      link.click();
      link.remove();
      setTimeout(() => URL.revokeObjectURL(url), 1000);
    };
    let drawing = <PlanView es={es} data={data} mode={view} />;
    if (view === 'elevations') drawing = <ElevationView es={es} data={data} />;
    if (view === 'section') drawing = <SectionView es={es} data={data} sectionPosition={sectionPosition} />;
    if (view === 'details') drawing = <DetailView es={es} data={data} />;
    if (runtimeAvailable) drawing = <RuntimeSvgView es={es} projection={runtimeProjection} view={view} sectionPosition={sectionPosition} sectionPositionY={sectionPositionY} keynotes={keynotes} extraKeynotes={extraKeynotes} keynotePositions={keynotePositions} selectedExpressID={selectedExpressID} elementTypeFilter={elementTypeFilter} onSelectElement={item => setSelectedExpressID(String(item.expressID))} onStartKeynoteDrag={beginKeynoteDrag} onNudgeKeynote={nudgeKeynote} />;
    const selectedBounds = selectedElement && selectedElement.bounds ? selectedElement.bounds : null;
    const selectedSize = selectedBounds ? selectedBounds.max.map((value, index) => Number(value) - Number(selectedBounds.min[index])) : [];
    return <div>
      <style>{`.hp-ifc-openbim-workspace{display:grid;grid-template-columns:minmax(190px,220px) minmax(360px,1fr) minmax(210px,250px);gap:10px;align-items:start;margin-top:10px}.hp-ifc-openbim-panel{border:1px solid var(--border-subtle);border-radius:var(--radius-sm);background:var(--bg-sunken);padding:10px;min-width:0}.hp-ifc-openbim-canvas{min-width:0}.hp-ifc-openbim-list{display:grid;gap:5px;max-height:360px;overflow-y:auto;margin-top:8px}@media(max-width:1050px){.hp-ifc-openbim-workspace{grid-template-columns:minmax(190px,230px) minmax(360px,1fr)}.hp-ifc-openbim-properties{grid-column:1/-1}}@media(max-width:720px){.hp-ifc-openbim-workspace{grid-template-columns:minmax(0,1fr)}.hp-ifc-openbim-properties{grid-column:auto}}`}</style>
      <div style={{ display: 'flex', flexWrap: 'wrap', gap: 10, alignItems: 'end', padding: 11, background: 'var(--bg-sunken)', border: '1px solid var(--border-subtle)', borderRadius: 'var(--radius-sm)' }}>
        <label style={{ display: 'grid', gap: 5, minWidth: 230, flex: '1 1 230px', font: '600 10px/1.2 var(--font-sans)', color: 'var(--text-body)' }}>{es ? 'Vista desde el modelo' : 'Model-derived view'}<select value={view} onChange={event => setView(event.target.value)} style={{ minHeight: 36, border: '1px solid var(--border-default)', borderRadius: 4, background: 'var(--bg-surface)', color: 'var(--text-body)', padding: '4px 7px' }}>{choices.map(item => <option key={item[0]} value={item[0]}>{item[1]}</option>)}</select></label>
        <label style={{ display: 'grid', gap: 5, minWidth: 170, font: '600 10px/1.2 var(--font-sans)', color: 'var(--text-body)' }}>{es ? 'Rótulo de escala (metadato)' : 'Scale label (metadata)'}<select value={drawingScale} onChange={event => setDrawingScale(event.target.value)} style={{ minHeight: 36, border: '1px solid var(--border-default)', borderRadius: 4, background: 'var(--bg-surface)', color: 'var(--text-body)', padding: '4px 7px' }}>{['20', '25', '50'].map(value => <option key={value} value={value}>1:{value}</option>)}</select></label>
        {view === 'section' && <label style={{ display: 'grid', gap: 5, minWidth: 220, flex: '1 1 220px', font: '600 10px/1.2 var(--font-sans)', color: 'var(--text-body)' }}>{es ? 'Posición de corte transversal X' : 'Transverse section position X'}: {fixed(sectionPosition, 2)} m<input type="range" min={sectionMin} max={sectionMax} step={Math.max(0.01, (sectionMax - sectionMin) / 50)} value={sectionPosition} onChange={event => setSectionPosition(Number(event.target.value))} /></label>}
        {view === 'section-longitudinal' && <label style={{ display: 'grid', gap: 5, minWidth: 220, flex: '1 1 220px', font: '600 10px/1.2 var(--font-sans)', color: 'var(--text-body)' }}>{es ? 'Posición de corte longitudinal Y' : 'Longitudinal section position Y'}: {fixed(sectionPositionY, 2)} m<input type="range" min={sectionMinY} max={sectionMaxY} step={Math.max(0.01, (sectionMaxY - sectionMinY) / 50)} value={sectionPositionY} onChange={event => setSectionPositionY(Number(event.target.value))} /></label>}
        {runtimeAvailable && <button type="button" onClick={resetKeynoteLayout} style={{ minHeight: 36, padding: '7px 12px', border: '1px solid var(--border-default)', borderRadius: 4, background: 'var(--bg-surface)', color: 'var(--text-body)', font: '700 11px/1 var(--font-sans)', cursor: 'pointer' }}>{es ? 'Restablecer llamadas' : 'Reset callouts'}</button>}
        <button type="button" onClick={exportSvg} style={{ minHeight: 36, padding: '7px 12px', border: 0, borderRadius: 4, background: 'var(--amber-600)', color: '#fff', font: '700 11px/1 var(--font-sans)', cursor: 'pointer' }}>{es ? 'Descargar SVG actual' : 'Download current SVG'}</button>
      </div>
      {runtimeAvailable ? <div className="hp-ifc-openbim-workspace">
        <aside className="hp-ifc-openbim-panel" aria-label={es ? 'Navegador de elementos IFC' : 'IFC element navigator'}>
          <strong style={{ display: 'block', font: '700 12px/1.2 var(--font-display)', color: 'var(--text-strong)' }}>{es ? 'Navegador del modelo' : 'Model navigator'}</strong>
          <label style={{ display: 'grid', gap: 4, marginTop: 9, font: '600 9px/1.2 var(--font-sans)', color: 'var(--text-faint)' }}>{es ? 'Buscar elemento' : 'Find element'}<input type="search" value={elementQuery} onChange={event => setElementQuery(event.target.value)} placeholder={es ? 'Nombre, clase o ID' : 'Name, class or ID'} style={{ minHeight: 34, width: '100%', border: '1px solid var(--border-default)', borderRadius: 4, background: 'var(--bg-surface)', color: 'var(--text-body)', padding: '4px 7px' }} /></label>
          <label style={{ display: 'grid', gap: 4, marginTop: 8, font: '600 9px/1.2 var(--font-sans)', color: 'var(--text-faint)' }}>{es ? 'Visibilidad por clase IFC' : 'Visibility by IFC class'}<select value={elementTypeFilter} onChange={event => { const next = event.target.value; setElementTypeFilter(next); if (selectedElement && next !== 'ALL' && selectedElement.ifcType !== next) setSelectedExpressID(''); }} style={{ minHeight: 34, width: '100%', border: '1px solid var(--border-default)', borderRadius: 4, background: 'var(--bg-surface)', color: 'var(--text-body)', padding: '4px 7px' }}><option value="ALL">{es ? `Todos (${runtimeObjects.length})` : `All (${runtimeObjects.length})`}</option>{elementTypes.map(type => <option key={type} value={type}>{type}</option>)}</select></label>
          <div style={{ marginTop: 8, font: '500 9px/1.35 var(--font-sans)', color: 'var(--text-faint)' }}>{filteredRuntimeObjects.length} {es ? 'resultados; seleccione en la lista o directamente en el plano.' : 'results; select in the list or directly in the drawing.'}</div>
          <div className="hp-ifc-openbim-list">{filteredRuntimeObjects.slice(0, 120).map(item => {
            const active = String(item.expressID) === String(selectedExpressID);
            return <button key={item.expressID} type="button" aria-pressed={active} onClick={() => setSelectedExpressID(String(item.expressID))} style={{ padding: '7px 8px', border: `1px solid ${active ? colors.blue : 'var(--border-subtle)'}`, borderRadius: 4, background: active ? 'var(--bg-surface)' : 'transparent', color: 'var(--text-body)', textAlign: 'left', cursor: 'pointer', font: '500 9px/1.3 var(--font-sans)' }}><span style={{ display: 'block', fontWeight: 700 }}>#{item.expressID} {item.name || (es ? 'Sin nombre' : 'Unnamed')}</span><span style={{ color: 'var(--text-faint)' }}>{item.ifcType || 'UNCLASSIFIED'}</span></button>;
          })}</div>
          {filteredRuntimeObjects.length > 120 && <div style={{ marginTop: 6, font: '500 9px/1.3 var(--font-sans)', color: 'var(--text-faint)' }}>{es ? 'Refine la búsqueda para ver resultados adicionales.' : 'Refine the search to see more results.'}</div>}
        </aside>
        <div className="hp-ifc-openbim-canvas" ref={canvas}>{drawing}<div style={{ marginTop: 7, font: '500 10px/1.4 var(--font-sans)', color: 'var(--text-faint)' }}>{es ? 'Arrastre una burbuja de nota clave o use sus flechas del teclado; la disposición queda guardada solamente en este navegador.' : 'Drag a keynote bubble or use its keyboard arrows; the layout is saved only in this browser.'}</div></div>
        <aside className="hp-ifc-openbim-panel hp-ifc-openbim-properties" aria-label={es ? 'Propiedades del elemento seleccionado' : 'Selected element properties'}>
          <strong style={{ display: 'block', font: '700 12px/1.2 var(--font-display)', color: 'var(--text-strong)' }}>{es ? 'Selección y propiedades' : 'Selection and properties'}</strong>
          {selectedElement ? <dl style={{ display: 'grid', gridTemplateColumns: 'max-content 1fr', gap: '6px 8px', margin: '10px 0 0', font: '500 9px/1.35 var(--font-sans)', color: 'var(--text-body)' }}>
            <dt style={{ color: 'var(--text-faint)' }}>ID</dt><dd style={{ margin: 0 }}>#{selectedElement.expressID}</dd>
            <dt style={{ color: 'var(--text-faint)' }}>{es ? 'Nombre' : 'Name'}</dt><dd style={{ margin: 0, overflowWrap: 'anywhere' }}>{selectedElement.name || '-'}</dd>
            <dt style={{ color: 'var(--text-faint)' }}>{es ? 'Clase' : 'Class'}</dt><dd style={{ margin: 0 }}>{selectedElement.ifcType || '-'}</dd>
            <dt style={{ color: 'var(--text-faint)' }}>X/Y/Z</dt><dd style={{ margin: 0 }}>{selectedSize.map(value => fixed(value, 3)).join(' × ')} m</dd>
            <dt style={{ color: 'var(--text-faint)' }}>Min</dt><dd style={{ margin: 0 }}>{selectedBounds.min.map(value => fixed(value, 3)).join(', ')}</dd>
            <dt style={{ color: 'var(--text-faint)' }}>Max</dt><dd style={{ margin: 0 }}>{selectedBounds.max.map(value => fixed(value, 3)).join(', ')}</dd>
          </dl> : <p style={{ margin: '9px 0 0', font: '500 9px/1.4 var(--font-sans)', color: 'var(--text-faint)' }}>{es ? 'Seleccione un elemento en el navegador o en el dibujo para inspeccionar sus metadatos y crear una llamada.' : 'Select an element in the navigator or drawing to inspect its metadata and create a callout.'}</p>}
          <div style={{ marginTop: 16, paddingTop: 11, borderTop: '1px solid var(--border-subtle)' }}>
            <strong style={{ display: 'block', font: '700 11px/1.2 var(--font-display)', color: 'var(--text-strong)' }}>{es ? 'Agregar nota clave del proyecto' : 'Add project keynote'}</strong>
            <label style={{ display: 'grid', gap: 4, marginTop: 8, font: '600 9px/1.2 var(--font-sans)', color: 'var(--text-faint)' }}>{es ? 'Especificación / nota' : 'Specification / note'}<textarea rows="3" value={newKeynoteText} onChange={event => setNewKeynoteText(event.target.value)} disabled={!selectedElement} style={{ width: '100%', resize: 'vertical', border: '1px solid var(--border-default)', borderRadius: 4, background: 'var(--bg-surface)', color: 'var(--text-body)', padding: 7 }} /></label>
            <label style={{ display: 'grid', gap: 4, marginTop: 8, font: '600 9px/1.2 var(--font-sans)', color: 'var(--text-faint)' }}>{es ? 'Referencia' : 'Reference'}<input type="text" value={newKeynoteReference} onChange={event => setNewKeynoteReference(event.target.value)} disabled={!selectedElement} placeholder={es ? 'Plano, norma o especificación' : 'Drawing, standard, or specification'} style={{ minHeight: 34, width: '100%', border: '1px solid var(--border-default)', borderRadius: 4, background: 'var(--bg-surface)', color: 'var(--text-body)', padding: '4px 7px' }} /></label>
            <button type="button" disabled={!selectedElement || !newKeynoteText.trim()} onClick={addProjectKeynote} style={{ width: '100%', minHeight: 34, marginTop: 8, border: 0, borderRadius: 4, background: 'var(--amber-600)', color: '#fff', font: '700 10px/1 var(--font-sans)', cursor: selectedElement && newKeynoteText.trim() ? 'pointer' : 'not-allowed', opacity: selectedElement && newKeynoteText.trim() ? 1 : 0.55 }}>{es ? 'Crear llamada en la vista' : 'Create callout in view'}</button>
            {!!extraKeynotes.length && <div style={{ display: 'grid', gap: 6, marginTop: 10 }}>{extraKeynotes.map(note => <div key={note.id} style={{ display: 'flex', justifyContent: 'space-between', gap: 7, alignItems: 'start', font: '500 9px/1.35 var(--font-sans)', color: 'var(--text-body)' }}><span><strong>{note.id}</strong> {note.specification}</span><button type="button" onClick={() => removeProjectKeynote(note.id)} aria-label={`${es ? 'Eliminar' : 'Remove'} ${note.id}`} style={{ border: '1px solid var(--border-default)', borderRadius: 4, background: 'var(--bg-surface)', color: colors.red, cursor: 'pointer' }}>×</button></div>)}</div>}
          </div>
        </aside>
      </div> : <div ref={canvas} style={{ marginTop: 10, maxWidth: 780 }}>{drawing}</div>}
      <div style={{ marginTop: 7, font: '500 10px/1.4 var(--font-sans)', color: 'var(--text-faint)' }}>{runtimeAvailable ? (es ? 'Las vistas se regeneran del IFC activo: planta XY, elevación y sección longitudinal XZ, y sección transversal YZ. Z positivo apunta al cielo y NSN es Z=0.00 m; los SVG documentales se proyectan desde los límites de cada elemento.' : 'Views regenerate from the active IFC: XY plan, XZ elevation and longitudinal section, and YZ transverse section. Positive Z points upward and NSN is Z=0.00 m; documentary SVGs project each element bounds.') : (es ? 'Esperando la geometría del IFC activo; la vista de manifiesto es provisional.' : 'Waiting for active IFC geometry; the manifest view is provisional.')}</div>
      <SectionTitle eyebrow={es ? 'Llamadas del dibujo' : 'Drawing callouts'}>{es ? 'Tabla de notas clave' : 'Keynote schedule'}</SectionTitle>
      <DataTable minWidth={900} headers={[es ? 'Núm.' : 'No.', es ? 'Elemento' : 'Element', es ? 'Especificación y estado' : 'Specification and status', es ? 'Referencia' : 'Reference', es ? 'Origen' : 'Source']} rows={combinedKeynotes.map((row) => [String(row.id || '').replace(/^K/i, ''), row.element, <div><div>{row.specification}</div><div style={{ marginTop: 4, color: 'var(--text-faint)' }}>{row.status}</div></div>, row.reference, row.local ? <button type="button" onClick={() => removeProjectKeynote(row.id)} style={{ border: '1px solid var(--border-default)', borderRadius: 4, background: 'var(--bg-surface)', color: colors.red, cursor: 'pointer' }}>{es ? 'Local · eliminar' : 'Local · remove'}</button> : (es ? 'Modelo / proyecto' : 'Model / project')])} />
      {!!bimImplications.length && <><SectionTitle eyebrow="BIM">{es ? 'Control de actualización documental' : 'Documentation update control'}</SectionTitle><DataTable minWidth={760} headers={[es ? 'Contenido' : 'Content', es ? 'Origen y actualización' : 'Source and update', es ? 'Control requerido' : 'Required control']} rows={bimImplications.map((row) => [row.content, row.update, row.control])} /></>}
    </div>;
  }

  function LabordbEditor({ es }) {
    const [roles, setRoles] = React.useState(null);
    const [rates, setRates] = React.useState(null);
    const [productivity, setProductivity] = React.useState(null);
    const [notice, setNotice] = React.useState('');
    const [draft, setDraft] = React.useState({});
    const [prodDraft, setProdDraft] = React.useState({});
    const base = window.ARL89_REST || '/wp-json/arl89/v1';
    const dbApi = async (method, path, body) => {
      const headers = { 'Content-Type': 'application/json' };
      let token = ''; try { token = localStorage.getItem('arl89_staff_token') || ''; } catch (e) {}
      if (token) headers.Authorization = 'Bearer ' + token;
      const res = await fetch(base + path, { method, headers, body: body ? JSON.stringify(body) : undefined });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error((data && data.message) || ('Request failed (' + res.status + ')'));
      return data;
    };
    const load = async () => {
      setNotice(es ? 'Cargando base de datos…' : 'Loading database…');
      try {
        const [r, ra, p] = await Promise.all([dbApi('GET', '/labor-roles'), dbApi('GET', '/labor-rates'), dbApi('GET', '/labor-productivity')]);
        setRoles(r.items || []); setRates(ra.items || []); setProductivity(p.items || []);
        setNotice(es ? 'Base de datos cargada.' : 'Database loaded.');
      } catch (err) { setNotice(err.message); }
    };
    React.useEffect(() => { load(); }, []);
    const saveRole = async (key, customHourly, active) => {
      try {
        const d = await dbApi('PUT', '/labor-roles/' + encodeURIComponent(key), { customHourly: customHourly === '' || customHourly === null || customHourly === undefined ? null : Number(customHourly), active });
        setRoles(current => (current || []).map(x => x.role_key === key ? d.item : x));
        setDraft(current => ({ ...current, [key]: '' }));
        setNotice(es ? 'Rol actualizado.' : 'Role updated.');
      } catch (err) { setNotice(err.message); }
    };
    const resetRole = async (key) => {
      try { const d = await dbApi('POST', '/labor-roles/' + encodeURIComponent(key) + '/reset', {}); setRoles(d.items || []); setDraft(current => ({ ...current, [key]: '' })); setNotice(es ? 'Rol restablecido a referencia.' : 'Role reset to reference.'); }
      catch (err) { setNotice(err.message); }
    };
    const saveProductivity = async (taskKey, value) => {
      try {
        await dbApi('PUT', '/labor-productivity?taskKey=' + encodeURIComponent(taskKey) + '&customPerDay=' + encodeURIComponent(value === '' ? '' : String(value)), {});
        setProductivity(current => (current || []).map(x => x.task_key === taskKey ? { ...x, custom_per_day: value === '' ? null : Number(value), custom: { custom_per_day: value === '' ? null : Number(value) } } : x));
        setProdDraft(current => ({ ...current, [taskKey]: '' }));
        setNotice(es ? 'Rendimiento actualizado.' : 'Productivity updated.');
      } catch (err) { setNotice(err.message); }
    };
    const toggleActive = (key, active) => saveRole(key, undefined, active);
    const inputStyle = { minHeight: 34, width: 92, border: '1px solid var(--border-default)', borderRadius: 4, background: 'var(--bg-surface)', color: 'var(--text-body)', padding: '4px 7px' };
    const btnStyle = { minHeight: 32, padding: '6px 10px', border: '1px solid var(--border-default)', borderRadius: 4, background: 'var(--bg-surface)', color: 'var(--text-body)', font: '700 9px/1 var(--font-sans)', cursor: 'pointer' };
    return <React.Fragment>
      <SectionTitle eyebrow={es ? 'Base de datos laboral' : 'Labor database'}>{es ? 'Roles, tarifas y rendimientos (wp_arl89_labor_*)' : 'Roles, rates and productivity (wp_arl89_labor_*)'}</SectionTitle>
      <div style={{ display: 'flex', gap: 8, alignItems: 'center', flexWrap: 'wrap', marginBottom: 10 }}>
        <button type="button" onClick={load} style={{ ...btnStyle, background: 'var(--amber-600)', color: '#fff', border: 0 }}>{es ? 'Recargar' : 'Reload'}</button>
        {!!notice && <span style={{ font: '600 9px/1.3 var(--font-sans)', color: 'var(--text-faint)' }}>{notice}</span>}
        <span style={{ font: '500 9px/1.3 var(--font-sans)', color: 'var(--text-faint)' }}>{es ? 'Los cambios se guardan en el servidor por rol/tarea; vacío usa la referencia. Requiere sesión staff.' : 'Changes persist server-side per role/task; empty uses the reference. Requires staff session.'}</span>
      </div>
      <SectionTitle eyebrow="roles">{es ? 'Roles y tarifas horarias' : 'Roles and hourly rates'}</SectionTitle>
      {roles === null ? <div style={{ font: '500 10px/1.4 var(--font-sans)', color: 'var(--text-faint)' }}>{es ? 'Cargando…' : 'Loading…'}</div> : <div style={{ display: 'grid', gap: 6, marginBottom: 12 }}>{roles.map(role => <div key={role.role_key} style={{ display: 'grid', gridTemplateColumns: 'minmax(0,1fr) 110px 130px 110px 120px', gap: 8, alignItems: 'center', padding: '7px 9px', border: '1px solid var(--border-subtle)', borderRadius: 'var(--radius-sm)', background: 'var(--bg-sunken)' }}>
        <div style={{ minWidth: 0 }}><strong style={{ font: '700 10px/1.2 var(--font-sans)', color: 'var(--text-strong)' }}>{role.label_es || role.role_key}</strong><div style={{ font: '500 9px/1.3 var(--font-sans)', color: 'var(--text-faint)' }}>{role.category || ''} · B/. {(Number(role.effectiveHourly) || 0).toFixed(2)}/h {role.isOverride ? `· ${es ? 'anulado' : 'override'}` : ''}</div></div>
        <input aria-label={`${role.role_key} custom hourly`} type="number" min="0" step="0.01" placeholder={role.isOverride ? String(role.custom_hourly) : ''} value={draft[role.role_key] ?? ''} onChange={event => setDraft(current => ({ ...current, [role.role_key]: event.target.value }))} style={inputStyle} />
        <button type="button" onClick={() => saveRole(role.role_key, draft[role.role_key], role.active)} style={btnStyle}>{es ? 'Guardar' : 'Save'}</button>
        {role.isOverride ? <button type="button" onClick={() => resetRole(role.role_key)} style={btnStyle}>{es ? 'Restablecer' : 'Reset'}</button> : <span />}
        <label style={{ display: 'flex', gap: 6, alignItems: 'center', font: '600 9px/1.2 var(--font-sans)', color: 'var(--text-faint)' }}><input type="checkbox" checked={!!role.active} onChange={event => toggleActive(role.role_key, event.target.checked)} />{es ? 'Activo' : 'Active'}</label>
      </div>)}</div>}
      <SectionTitle eyebrow="productividad">{es ? 'Rendimientos por tarea' : 'Productivity per task'}</SectionTitle>
      {productivity === null ? <div style={{ font: '500 10px/1.4 var(--font-sans)', color: 'var(--text-faint)' }}>{es ? 'Cargando…' : 'Loading…'}</div> : <div style={{ display: 'grid', gap: 6, marginBottom: 12 }}>{productivity.map(row => <div key={row.task_key} style={{ display: 'grid', gridTemplateColumns: 'minmax(0,1fr) 130px 120px 90px', gap: 8, alignItems: 'center', padding: '7px 9px', border: '1px solid var(--border-subtle)', borderRadius: 'var(--radius-sm)', background: 'var(--bg-sunken)' }}>
        <div style={{ minWidth: 0 }}><strong style={{ font: '700 10px/1.2 var(--font-sans)', color: 'var(--text-strong)' }}>{row.task_key}</strong><div style={{ font: '500 9px/1.3 var(--font-sans)', color: 'var(--text-faint)' }}>{row.description || row.unit || ''}</div></div>
        <div style={{ font: '500 9px/1.3 var(--font-sans)', color: 'var(--text-faint)' }}>{es ? 'Base' : 'Base'}: {Number(row.min_per_day || 0).toFixed(2)} {row.unit || ''}/d{row.custom_per_day != null && <div style={{ color: colors.amber }}>{es ? 'Personalizado' : 'Custom'}: {Number(row.custom_per_day).toFixed(2)}</div>}</div>
        <input aria-label={`${row.task_key} custom per day`} type="number" min="0" step="0.01" placeholder={row.custom_per_day != null ? String(row.custom_per_day) : ''} value={prodDraft[row.task_key] ?? ''} onChange={event => setProdDraft(current => ({ ...current, [row.task_key]: event.target.value }))} style={inputStyle} />
        <button type="button" onClick={() => saveProductivity(row.task_key, prodDraft[row.task_key])} style={btnStyle}>{es ? 'Guardar' : 'Save'}</button>
      </div>)}</div>}
      <SectionTitle eyebrow="tarifas">{es ? 'Tarifas históricas (solo lectura)' : 'Historical rates (read-only)'}</SectionTitle>
      {rates === null ? <div style={{ font: '500 10px/1.4 var(--font-sans)', color: 'var(--text-faint)' }}>{es ? 'Cargando…' : 'Loading…'}</div> : <DataTable minWidth={900} headers={[es ? 'Familia' : 'Family', es ? 'Categoría' : 'Category', es ? 'B/. por hora' : 'B/. per hour', es ? 'Sector' : 'Sector', es ? 'Año' : 'Year', es ? 'Vigencia' : 'Effective']} rows={rates.map(row => [row.occupation_family || row.role_key, row.category, Number(row.hourly_pab || row.hourly || 0).toFixed(2), row.sector, row.year, `${row.effective_from || ''} - ${row.effective_to || ''}`])} />}
    </React.Fragment>;
  }

  function IfcDocumentation({ model, lang, section = 'drawings' }) {
    const doc = model.documentation || {};
    const es = lang === 'es';
    const data = modelData(model);
    const laborRoles = doc.laborRoles || [];
    const payableLaborRoles = laborRoles.filter(role => role.rateBasis !== 'base_worker_plus_bonus');
    const productivityStandards = doc.productivityStandards || [];
    const occupationCatalog = doc.occupationCatalog || [];
    const professionalRoles = doc.professionalRoles || [];
    const workers = doc.workers || [];
    const laborBasis = doc.laborBasis || {};
    const budgetItems = doc.budgetItems || [];
    const [crew, setCrew] = useState(() => laborRoles.reduce((result, role) => ({ ...result, [role.id]: Number(role.quantity || 0) }), {}));
    const [crewEnabled, setCrewEnabled] = useState(() => laborRoles.reduce((result, role) => ({ ...result, [role.id]: role.enabled === true || Number(role.quantity || 0) > 0 }), {}));
    const [hourlyRates, setHourlyRates] = useState(() => laborRoles.reduce((result, role) => ({ ...result, [role.id]: Number(role.hourlyRate || 0) }), {}));
    const [taskStandardIds, setTaskStandardIds] = useState(() => (doc.schedule || []).reduce((result, task) => ({ ...result, [task.id]: task.selectedProductivityStandardId || '' }), {}));
    const [taskOverrides, setTaskOverrides] = useState(() => (doc.schedule || []).reduce((result, task) => ({ ...result, [task.id]: Number(task.productivityOverride || 0) }), {}));
    const [tradePicker, setTradePicker] = useState('');
    const [scenarioNotice, setScenarioNotice] = useState('');
    const [occupationCode, setOccupationCode] = useState(() => (occupationCatalog[0] && occupationCatalog[0].code) || '');
    const [budgetPrices, setBudgetPrices] = useState(() => budgetItems.reduce((result, item) => ({ ...result, [item.id]: Number(item.unitPrice || 0) }), {}));
    const [indirectPercent, setIndirectPercent] = useState(0);
    const [contingencyPercent, setContingencyPercent] = useState(0);
    const [taxPercent, setTaxPercent] = useState(0);
    const hoursPerDay = Number(laborBasis.hoursPerDay || 8);
    const dailyRates = useMemo(() => laborRoles.reduce((result, role) => ({ ...result, [role.id]: Number(hourlyRates[role.id] || 0) * Number(role.hoursPerDay || hoursPerDay) }), {}), [laborRoles, hourlyRates, hoursPerDay]);
    const normalizeUnit = value => String(value || '').toLowerCase().replace(/\s*\/.*$/, '').replace(/\s+compacted$/, '').trim();
    useEffect(() => {
      setCrew(laborRoles.reduce((result, role) => ({ ...result, [role.id]: Number(role.quantity || 0) }), {}));
      setCrewEnabled(laborRoles.reduce((result, role) => ({ ...result, [role.id]: role.enabled === true || Number(role.quantity || 0) > 0 }), {}));
      setHourlyRates(laborRoles.reduce((result, role) => ({ ...result, [role.id]: Number(role.hourlyRate || 0) }), {}));
      setTaskStandardIds((doc.schedule || []).reduce((result, task) => ({ ...result, [task.id]: task.selectedProductivityStandardId || '' }), {}));
      setTaskOverrides((doc.schedule || []).reduce((result, task) => ({ ...result, [task.id]: Number(task.productivityOverride || 0) }), {}));
      setOccupationCode((occupationCatalog[0] && occupationCatalog[0].code) || '');
      setBudgetPrices(budgetItems.reduce((result, item) => ({ ...result, [item.id]: Number(item.unitPrice || 0) }), {}));
      setIndirectPercent(0); setContingencyPercent(0); setTaxPercent(0);
    }, [model.id]);
const adjustedSchedule = useMemo(() => {
      const tasks = (doc.schedule || []).filter(t => t && typeof t === 'object' && t.id != null);
      const isMultiLike = id => id === 'multi' || id === 'multihelper';
      const multiRole = laborRoles.find(r => r.id === 'multi');
      const multiRatio = Number(multiRole && multiRole.versatility ? multiRole.versatility : 0.80);
      const helperMulti = laborRoles.find(r => r.id === 'multihelper');
      const helperFactor = Number(helperMulti && helperMulti.helperFactor ? helperMulti.helperFactor : 0.8);
      const helperLike = id => /helper|general|ayudant/i.test(id);
      // Pass 1 — compute each task's own output/duration from the crew.
      // crewUnits = min over roles of (available / required); a missing
      // specialty slot can be covered by a multi-occupation worker (at its
      // versatility factor, default 0.80) and an absent helper slot by a
      // multihelper (at helperFactor). Anything else uncovered blocks the task.
      const computed = tasks.map(item => {
        const requirements = item.crew || {};
        const optionalRequirements = item.optionalCrew || {};
        const selectedStandardId = taskStandardIds[item.id] || '';
        const standard = productivityStandards.find(row => row.id === selectedStandardId) || null;
        const standardRoleIds = standard ? (standard.crew || []).map(required => required.roleId).filter(Boolean).filter(id => !isMultiLike(id)) : [];
        const requiredRoleIds = Array.from(new Set(Object.keys(requirements).filter(id => id !== 'crew_lead').concat(standardRoleIds)));
        // Allocate multi-occupation coverage to the absent required roles.
        let multiPool = Math.max(0, Number(crew.multi || 0));
        let helperPool = Math.max(0, Number(crew.multihelper || 0));
        const absentRoles = requiredRoleIds.filter(id => Number(crew[id] || 0) === 0);
        const covered = {};
        absentRoles.forEach(id => {
          if (helperPool > 0 && helperLike(id)) { covered[id] = { by: 'multihelper', factor: helperFactor }; helperPool -= 1; }
          else if (multiPool > 0) { covered[id] = { by: 'multi', factor: multiRatio }; multiPool -= 1; }
        });
        const missing = absentRoles.filter(id => !(id in covered));
        const effectiveRatio = id => {
          const direct = Number(crew[id] || 0);
          const qty = Math.max(1, Number(requirements[id] || 1));
          if (direct > 0) return direct / qty;
          if (id in covered) return Number(covered[id].factor) / qty;
          return 0;
        };
        const ids = Object.keys(requirements).filter(id => id !== 'crew_lead' && !isMultiLike(id));
        const optionalIds = Object.keys(optionalRequirements).filter(id => !isMultiLike(id) && Number(crew[id] || 0) > 0);
        const ratios = ids.map(effectiveRatio);
        const requirementCapacity = ratios.length ? Math.min.apply(null, ratios) : 1;
        const standardRatios = standard ? (standard.crew || []).filter(req => !isMultiLike(req.roleId)).map(req => effectiveRatio(req.roleId)) : [];
        const standardCapacity = standardRatios.length ? Math.min.apply(null, standardRatios) : requirementCapacity;
        const crewUnits = missing.length ? 0 : Math.max(0, Math.min(requirementCapacity, standardCapacity));
        const outputUnit = standard ? standard.unit : (item.productivityOverrideUnit || item.workUnit);
        const unitMismatch = Number(item.workQuantity || 0) > 0 && normalizeUnit(item.workUnit) !== normalizeUnit(outputUnit);
        const overrideOutput = Number(taskOverrides[item.id] || 0);
        const evidenceMissing = Number(item.workQuantity || 0) > 0 && ((!standard && overrideOutput <= 0) || (standard && Number(standard.output8h || 0) <= 0));
        const baseDailyOutput = standard ? Number(standard.output8h || 0) * hoursPerDay / 8 : overrideOutput;
        const dailyOutput = missing.length || unitMismatch || evidenceMissing ? 0 : baseDailyOutput * Math.max(0, crewUnits);
        const productionDuration = Number(item.workQuantity || 0) > 0 && dailyOutput > 0 ? Math.max(1, Math.ceil(Number(item.workQuantity) / dailyOutput)) : 0;
        const crewDuration = Math.max(1, Math.ceil(Number(item.duration || 1) / Math.max(0.01, crewUnits || 1)));
        const blockingReasons = missing.map(id => `${es ? 'Falta' : 'Missing'} ${id}`);
        if (unitMismatch) blockingReasons.push(`${es ? 'Unidad incompatible' : 'Unit mismatch'}: ${item.workUnit} / ${outputUnit}`);
        if (evidenceMissing) blockingReasons.push(es ? 'Falta rendimiento/evidencia' : 'Missing productivity/evidence');
        const duration = blockingReasons.length ? Number(item.duration || 1) : (Number(item.workQuantity || 0) > 0 ? productionDuration : crewDuration);
        const optionalAssigned = optionalIds.reduce((sum, id) => sum + Math.min(Number(crew[id] || 0), Number(optionalRequirements[id] || 0)), 0);
        const assigned = blockingReasons.length ? 0 : ids.reduce((sum, id) => sum + Number(requirements[id] || 1) * crewUnits, 0) + optionalAssigned + Object.keys(covered).reduce((sum, id) => sum + Number(requirements[id] || 1), 0);
        const dailyLaborCost = blockingReasons.length ? 0
          : ids.reduce((sum, id) => {
              const qty = Number(requirements[id] || 1) * crewUnits;
              const billedAs = id in covered ? covered[id].by : id;
              const rate = Number(dailyRates[billedAs] || 0) || Number(dailyRates[id] || 0);
              return sum + qty * rate;
            }, 0)
            + optionalIds.reduce((sum, id) => sum + Math.min(Number(crew[id] || 0), Number(optionalRequirements[id] || 0)) * Number(dailyRates[id] || 0), 0);
        const productivityBasis = standard
          ? `${standard.activityCode || standard.id} · ${standard.condition || standard.activity} · ${Number(standard.output8h || 0)} ${standard.unit || item.workUnit}/8 h · ${standard.sourcePage || standard.status || ''}`
          : `${item.overrideSource || (es ? 'Supuesto del proyecto' : 'Project assumption')} · ${overrideOutput} ${item.productivityOverrideUnit || `${item.workUnit}/crew-day`}`;
        return { item, missing, covered, blockingReasons, crewUnits, duration, assigned, optionalAssigned, dailyOutput, baseDailyOutput, outputUnit: normalizeUnit(outputUnit), outputBasisUnit: outputUnit, dailyLaborCost, productivityBasis, publishedProductivityStandardId: item.selectedProductivityStandardId || '', selectedProductivityStandardId: selectedStandardId, productivityStatus: standard ? standard.status : item.evidenceStatus, status: blockingReasons.length ? 'BLOCKED - EVIDENCE/SKILL' : item.status, dependency: item.dependency };
      });
      // Pass 2 — dependency-aware start. A task starts at the latest end of its
      // predecessors (dependency ids), so parallel branches overlap instead of a
      // running cursor forcing everything sequential. Cycle-safe.
      const byId = {};
      tasks.forEach((item, i) => { byId[item.id] = i; });
      const cachedStart = {};
      const cachedEnd = {};
      const visiting = {};
      const depIds = item => (item ? String(item.dependency || '') : '').split(/[\s,;]+/).map(s => s.trim()).filter(s => s && s !== '-');
      const startOf = (index) => {
        const c = computed[index];
        if (index === undefined || !c) return 0;
        if (typeof cachedStart[index] === 'number') return cachedStart[index];
        if (visiting[index]) { cachedStart[index] = 0; cachedEnd[index] = c.duration; return 0; } // cycle guard
        visiting[index] = true;
        let s = 0;
        depIds(c).forEach(dep => {
          const depIndex = byId[dep];
          if (depIndex === undefined) return;
          const prior = cachedEnd[depIndex] ?? endOf(depIndex) ?? 0;
          if (typeof prior === 'number') s = Math.max(s, prior);
        });
        cachedStart[index] = s;
        cachedEnd[index] = s + c.duration;
        visiting[index] = false;
        return s;
      };
      const endOf = (index) => {
        if (typeof cachedEnd[index] === 'number') return cachedEnd[index];
        startOf(index);
        return cachedEnd[index];
      };
      const rows = computed.map(item => {
        const start = startOf(byId[item.id]);
        return { ...item, start, laborDays: item.assigned * item.duration, laborCost: item.dailyLaborCost * item.duration };
      });
      return rows;
    }, [doc.schedule, crew, dailyRates, taskStandardIds, taskOverrides, productivityStandards, hoursPerDay, laborRoles, es]);
    const scheduleDays = Math.max(1, adjustedSchedule.reduce((max, item) => Math.max(max, item.start + item.duration), 0));
    const laborDays = adjustedSchedule.reduce((sum, item) => sum + item.laborDays, 0);
    const laborCost = adjustedSchedule.reduce((sum, item) => sum + item.laborCost, 0);
    const selectedPeople = payableLaborRoles.reduce((sum, role) => sum + Number(crew[role.id] || 0), 0);
    const blockedTasks = adjustedSchedule.filter(item => item.blockingReasons.length);
    const reactiveWbs = useMemo(() => (doc.wbs || []).map(item => {
      const tasks = adjustedSchedule.filter(task => String(task.id).split('.')[0] === String(item.id).split('.')[0]);
      return { ...item, forecastDays: tasks.reduce((sum, task) => sum + task.duration, 0), laborCost: tasks.reduce((sum, task) => sum + task.laborCost, 0), blocked: tasks.some(task => task.blockingReasons.length) };
    }), [doc.wbs, adjustedSchedule]);
    const budgetRows = useMemo(() => budgetItems.map(item => ({ ...item, unitPrice: Number(budgetPrices[item.id] || 0), amount: Number(item.quantity || 0) * Number(budgetPrices[item.id] || 0) })), [budgetItems, budgetPrices]);
    const materialSubtotal = budgetRows.filter(item => item.category === 'Material').reduce((sum, item) => sum + item.amount, 0);
    const equipmentSubtotal = budgetRows.filter(item => item.category === 'Equipment').reduce((sum, item) => sum + item.amount, 0);
    const supervisionRoleIds = ['foreman', 'pm', 'admin', 'architect', 'engineer'];
    const supervisionSubtotal = scheduleDays * laborRoles
      .filter(role => supervisionRoleIds.includes(role.id) && Number(crew[role.id] || 0) > 0)
      .reduce((sum, role) => sum + Number(crew[role.id] || 0) * Number(dailyRates[role.id] || 0), 0);
    const directSubtotal = laborCost + supervisionSubtotal + materialSubtotal + equipmentSubtotal;
    const indirectAmount = directSubtotal * Number(indirectPercent || 0) / 100;
    const contingencyAmount = (directSubtotal + indirectAmount) * Number(contingencyPercent || 0) / 100;
    const beforeTax = directSubtotal + indirectAmount + contingencyAmount;
    const taxAmount = beforeTax * Number(taxPercent || 0) / 100;
    const budgetTotal = beforeTax + taxAmount;
    const selectedOccupation = occupationCatalog.find(item => item.code === occupationCode) || occupationCatalog[0] || null;
    useEffect(() => {
      model.activeLaborScenario = { crew, hourlyRates, dailyRates, taskStandardIds, taskOverrides, schedule: adjustedSchedule, wbs: reactiveWbs, laborDays, laborCost, selectedPeople, hoursPerDay, blockedTasks: blockedTasks.map(item => item.id) };
    }, [model, crew, hourlyRates, dailyRates, taskStandardIds, taskOverrides, adjustedSchedule, reactiveWbs, laborDays, laborCost, selectedPeople, hoursPerDay, blockedTasks.length]);
    useEffect(() => {
      model.activeBudgetScenario = { rows: budgetRows, materialSubtotal, equipmentSubtotal, laborSubtotal: laborCost, supervisionSubtotal, directSubtotal, indirectPercent, indirectAmount, contingencyPercent, contingencyAmount, taxPercent, taxAmount, total: budgetTotal };
    }, [model, budgetRows, materialSubtotal, equipmentSubtotal, laborCost, supervisionSubtotal, directSubtotal, indirectPercent, indirectAmount, contingencyPercent, contingencyAmount, taxPercent, taxAmount, budgetTotal]);
    const scenarioApi = async (method, body) => {
      const base = window.ARL89_REST || '/wp-json/arl89/v1';
      let token = ''; try { token = localStorage.getItem('arl89_staff_token') || ''; } catch (e) {}
      const headers = { 'Content-Type': 'application/json' };
      if (token) headers.Authorization = 'Bearer ' + token;
      const res = await fetch(base + '/ifc-projects/' + model.id + '/scenario', { method, headers, body: body ? JSON.stringify(body) : undefined });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error((data && data.message) || ('Scenario request failed (' + res.status + ')'));
      return data;
    };
    const applyScenario = scenario => {
      if (!scenario || typeof scenario !== 'object') return;
      if (scenario.crew && typeof scenario.crew === 'object') setCrew(current => ({ ...current, ...scenario.crew }));
      if (scenario.hourlyRates && typeof scenario.hourlyRates === 'object') setHourlyRates(current => ({ ...current, ...scenario.hourlyRates }));
      if (scenario.taskStandardIds && typeof scenario.taskStandardIds === 'object') setTaskStandardIds(current => ({ ...current, ...scenario.taskStandardIds }));
      if (scenario.taskOverrides && typeof scenario.taskOverrides === 'object') setTaskOverrides(current => ({ ...current, ...scenario.taskOverrides }));
      if (scenario.budgetPrices && typeof scenario.budgetPrices === 'object') setBudgetPrices(current => ({ ...current, ...scenario.budgetPrices }));
      if (typeof scenario.indirectPercent === 'number') setIndirectPercent(scenario.indirectPercent);
      if (typeof scenario.contingencyPercent === 'number') setContingencyPercent(scenario.contingencyPercent);
      if (typeof scenario.taxPercent === 'number') setTaxPercent(scenario.taxPercent);
    };
    const buildScenario = () => ({
      savedAt: new Date().toISOString(),
      name: 'default',
      crew, hourlyRates, dailyRates, taskStandardIds, taskOverrides,
      budgetPrices, indirectPercent, contingencyPercent, taxPercent,
      scheduleDays,
    });
    const saveScenario = async () => {
      if (!model.id) { setScenarioNotice(es ? 'No hay modelo para guardar.' : 'No model to save.'); return; }
      setScenarioNotice(es ? 'Guardando escenario…' : 'Saving scenario…');
      try { await scenarioApi('PUT', buildScenario()); setScenarioNotice(es ? 'Escenario guardado.' : 'Scenario saved.'); }
      catch (err) { setScenarioNotice(err.message); }
    };
    const restoreScenario = async () => {
      if (!model.id) { setScenarioNotice(es ? 'No hay modelo para restaurar.' : 'No model to restore.'); return; }
      setScenarioNotice(es ? 'Restaurando…' : 'Restoring…');
      try { const data = await scenarioApi('GET'); if (data.item) { applyScenario(data.item); setScenarioNotice(es ? 'Escenario restaurado.' : 'Scenario restored.'); } else { setScenarioNotice(es ? 'Sin escenario guardado.' : 'No saved scenario.'); } }
      catch (err) { setScenarioNotice(err.message); }
    };
    useEffect(() => {
      let active = true;
      if (!model.id) return () => { active = false; };
      setScenarioNotice('');
      scenarioApi('GET')
        .then(data => { if (active && data.item) { applyScenario(data.item); setScenarioNotice(es ? 'Escenario restaurado.' : 'Scenario restored.'); } })
        .catch(() => {});
      return () => { active = false; };
    }, [model.id]);
    if (!Object.keys(doc).length && data.manifest.runtimeProjection && section === 'drawings') return <div style={{ marginTop: 24 }}>
      <Card elevation="raised">
        <div style={{ font: '600 10px/1 var(--font-mono)', letterSpacing: '.07em', textTransform: 'uppercase', color: 'var(--amber-600)' }}>{es ? 'Generación desde IFC activo' : 'Active IFC generation'}</div>
        <h2 style={{ margin: '7px 0 0', font: '800 var(--text-2xl)/1.1 var(--font-display)', color: 'var(--text-strong)' }}>{es ? 'Visor SVG de plantas, elevaciones, secciones y detalles' : 'SVG plan, elevation, section and detail viewer'}</h2>
        <p style={{ margin: '9px 0 0', maxWidth: 950, font: '400 var(--text-sm)/1.55 var(--font-sans)', color: 'var(--text-muted)' }}>{es ? 'Las proyecciones se regeneran al abrir o cambiar el archivo IFC. Los nombres y tipos provienen del modelo; las especificaciones o notas que no existan en sus propiedades quedan pendientes de autoría y revisión.' : 'Projections regenerate when the IFC file is opened or changed. Names and types come from the model; specifications or notes absent from its properties remain pending authoring and review.'}</p>
        <SectionTitle eyebrow={es ? 'Herramientas de dibujo' : 'Drawing tools'}>{es ? 'Vistas SVG desde la geometría del modelo' : 'SVG views from model geometry'}</SectionTitle>
        <DrawingWorkbench model={model} data={data} es={es} />
      </Card>
    </div>;
    if (!Object.keys(doc).length) return null;
    const statusColor = status => /OPEN|ABIER|REVISE|REVISAR|BLOCKED|BLOQUE/i.test(status) ? colors.red : /review|revisi|clarify|aclar/i.test(status) ? colors.amber : colors.green;
    const sectionTitles = {
      drawings: [es ? 'Documentación coordinada' : 'Coordinated documentation', es ? 'Planos y base técnica' : 'Drawings and technical basis'],
      crew: [es ? 'Mano de obra' : 'Labor', es ? 'Cuadrilla, capacidad y calificaciones' : 'Crew, capacity and qualifications'],
      wbs: [es ? 'Gestión' : 'Management', es ? 'Estructura de desglose del trabajo' : 'Work breakdown structure'],
      tasks: [es ? 'Programa reactivo' : 'Reactive schedule', es ? 'Tareas, Gantt y recursos' : 'Tasks, Gantt and resources'],
      tools: [es ? 'Recursos de ejecución' : 'Execution resources', es ? 'Herramientas y equipos necesarios' : 'Required tools and equipment'],
      quote: [es ? 'Presupuesto reactivo' : 'Reactive budget', es ? 'Cotización de obra por WBS' : 'Construction quote by WBS'],
      audit: [es ? 'Auditoría integral' : 'Full audit', es ? 'Hallazgos, evidencia y acciones' : 'Findings, evidence, and actions'],
      labordb: [es ? 'Base de datos laboral' : 'Labor database', es ? 'Roles, tarifas y rendimientos' : 'Roles, rates and productivity'],
    };
    if (!sectionTitles[section]) return null;
    const sectionTitle = sectionTitles[section];
    return <div style={{ marginTop: 24 }}>
      <Card elevation="raised">
        <div style={{ display: 'flex', justifyContent: 'space-between', gap: 14, flexWrap: 'wrap', alignItems: 'flex-start' }}>
          <div><div style={{ font: '600 10px/1 var(--font-mono)', letterSpacing: '.07em', textTransform: 'uppercase', color: 'var(--amber-600)' }}>{sectionTitle[0]}</div><h2 style={{ margin: '7px 0 0', font: '800 var(--text-2xl)/1.1 var(--font-display)', color: 'var(--text-strong)' }}>{sectionTitle[1]}</h2></div>
          <Badge tone="warning" dot>{es ? 'Concepto - revisión REP-2021' : 'Concept - REP-2021 review'}</Badge>
        </div>
        {section === 'drawings' && <React.Fragment>
          <p style={{ margin: '9px 0 0', maxWidth: 950, font: '400 var(--text-sm)/1.55 var(--font-sans)', color: 'var(--text-muted)' }}>{doc.summary}</p>
          <SectionTitle eyebrow={es ? 'Herramientas de dibujo' : 'Drawing tools'}>{es ? 'Generador de vistas desde el modelo IFC' : 'IFC model-derived view generator'}</SectionTitle>
          <DrawingWorkbench model={model} data={data} es={es} />
          <SectionTitle eyebrow={es ? 'Identificación' : 'Identification'}>{es ? 'Índice de planos y notas clave' : 'Drawing index and keynotes'}</SectionTitle>
          <DataTable headers={[es ? 'Plano' : 'Sheet', es ? 'Título' : 'Title', es ? 'Tipo' : 'Type', es ? 'Estado' : 'Status']} rows={(doc.drawingIndex || []).map((r) => [r.id, r.title, r.type, r.status])} />
          <div style={{ height: 10 }} />
          <DataTable minWidth={980} headers={[es ? 'Nota' : 'Keynote', es ? 'Elemento' : 'Element', es ? 'Especificación' : 'Specification', es ? 'Referencia' : 'Reference', es ? 'Revisión' : 'Review']} rows={(doc.keynotes || []).map((r) => [r.id, r.element, r.specification, r.reference, r.status])} />
          <SectionTitle eyebrow="REP-2021">{es ? 'Matriz de revisión técnica' : 'Technical review matrix'}</SectionTitle>
          <div style={{ padding: '10px 12px', marginBottom: 9, background: 'var(--status-warning-bg, #fff7e2)', border: '1px solid var(--status-warning, #d99f22)', borderRadius: 'var(--radius-sm)', font: '600 var(--text-xs)/1.45 var(--font-sans)', color: 'var(--text-body)' }}>{es ? 'No es una certificación de cumplimiento. Las partidas abiertas bloquean la compra estructural final y la construcción.' : 'This is not a compliance certification. Open items block final structural purchasing and construction.'}</div>
          <DataTable minWidth={960} headers={[es ? 'Tema' : 'Topic', es ? 'Modelo actual' : 'Current model', es ? 'Requisito/revisión' : 'Requirement/review', es ? 'Estado' : 'Status']} rows={(doc.repReview || []).map((r) => [r.item, r.model, r.requirement, <strong style={{ color: statusColor(r.status) }}>{r.status}</strong>])} />
          <SectionTitle eyebrow={es ? 'Especificaciones' : 'Specifications'}>{es ? 'Secciones técnicas del proyecto' : 'Project technical sections'}</SectionTitle>
          <DataTable minWidth={850} headers={[es ? 'Sección' : 'Section', es ? 'Título' : 'Title', es ? 'Requisito' : 'Requirement']} rows={(doc.specifications || []).map((r) => [r.section, r.title, r.requirement])} />
        </React.Fragment>}

        {section === 'audit' && <React.Fragment>
          <div style={{ padding: '9px 11px', marginTop: 12, marginBottom: 9, border: '1px solid var(--border-subtle)', borderRadius: 'var(--radius-sm)', background: 'var(--bg-sunken)', font: '500 10px/1.45 var(--font-sans)', color: 'var(--text-muted)' }}>{es ? 'Registro coordinado de revisión del modelo, documentación, cantidades, planificación, presupuesto y controles. Cada hallazgo conserva su evidencia y la acción requerida; un estado abierto no constituye aprobación para construcción.' : 'Coordinated review register for the model, documentation, quantities, planning, budget, and controls. Each finding retains its evidence and required action; an open status is not approval for construction.'}</div>
          {(() => {
            const sv = value => value == null ? '–' : String(value);
            const rows = Array.isArray(doc.audit) ? doc.audit : [];
            const isOpen = s => /OPEN|ABIER|REVISE|REVISAR|BLOCKED|BLOQUE/i.test(s);
            const isReview = s => /review|revisi|clarify|aclar/i.test(s) && !isOpen(s);
            const open = rows.filter(row => isOpen(sv(row.status)));
            const review = rows.filter(row => !isOpen(sv(row.status)) && isReview(sv(row.status)));
            const ok = rows.filter(row => !isOpen(sv(row.status)) && !isReview(sv(row.status)));
            const scopes = rows.reduce((acc, row) => { const key = sv(row.scope); acc[key] = Number(acc[key] || 0) + 1; return acc; }, {});
            const stat = (label, value, color) => <div style={{ padding: '10px 12px', border: `1px solid ${color}`, borderRadius: 'var(--radius-sm)', background: 'var(--bg-sunken)' }}><span style={{ font: '800 22px/1 var(--font-display)', color }}>{value}</span><span style={{ display: 'block', marginTop: 6, font: '700 9px/1.2 var(--font-sans)', color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '.06em' }}>{label}</span></div>;
            const table = (label, statusLabel, list) => list.length ? <React.Fragment><SectionTitle eyebrow={statusLabel}>{label} · {list.length}</SectionTitle><DataTable minWidth={1280} headers={['ID', es ? 'Alcance' : 'Scope', es ? 'Hallazgo' : 'Finding', es ? 'Evidencia' : 'Evidence', es ? 'Estado' : 'Status', es ? 'Acción requerida' : 'Required action']} rows={list.map(row2 => [row2.id, row2.scope, row2.finding, row2.evidence, <strong style={{ color: statusColor(row2.status) }}>{row2.status}</strong>, row2.action])} /></React.Fragment> : null;
            return <React.Fragment>
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, minmax(0, 1fr))', gap: 8, marginBottom: 10 }}>{stat(es ? 'Abiertos' : 'Open', open.length, colors.red)}{stat(es ? 'En revisión' : 'In review', review.length, colors.amber)}{stat(es ? 'Cerrados' : 'Closed', ok.length, colors.green)}</div>
              {Object.keys(scopes).length > 1 && <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6, marginBottom: 10 }}>{Object.entries(scopes).sort((a, b) => b[1] - a[1]).map(([scope, count]) => <span key={scope} style={{ padding: '4px 9px', border: '1px solid var(--border-default)', borderRadius: 999, background: 'var(--bg-surface)', font: '600 9px/1 var(--font-sans)', color: 'var(--text-body)' }}>{scope} · {count}</span>)}</div>}
              {table(es ? 'Hallazgos abiertos' : 'Open findings', es ? 'Bloqueo' : 'Blocking', open)}
              {table(es ? 'En revisión' : 'In review', es ? 'En proceso' : 'In progress', review)}
              {table(es ? 'Cerrados' : 'Closed', es ? 'Resuelto' : 'Resolved', ok)}
              {!rows.length && <p style={{ margin: '12px 0 0', font: '500 10px/1.4 var(--font-sans)', color: 'var(--text-faint)' }}>{es ? 'Sin hallazgos registrados en el modelo activo.' : 'No findings recorded in the active model.'}</p>}
            </React.Fragment>;
          })()}
        </React.Fragment>}

        {section === 'wbs' && <React.Fragment>
        <SectionTitle eyebrow={es ? 'Gestión' : 'Management'}>{es ? 'WBS - estructura de desglose del trabajo' : 'WBS - work breakdown structure'}</SectionTitle>
        <div className="hp-ifc-wbs-grid" style={{ display: 'grid', gridTemplateColumns: 'repeat(3, minmax(0, 1fr))', gap: 8 }}>
          {reactiveWbs.map((item) => <div key={item.id} style={{ padding: 11, border: '1px solid var(--border-subtle)', borderRadius: 'var(--radius-sm)', background: 'var(--bg-sunken)' }}><div style={{ display: 'flex', justifyContent: 'space-between', gap: 8 }}><strong style={{ color: 'var(--text-strong)' }}>{item.id} {item.name}</strong><span style={{ font: '700 10px/1 var(--font-mono)', color: statusColor(item.blocked ? 'BLOCKED' : item.status) }}>{item.progress}%</span></div><div style={{ marginTop: 7, height: 6, borderRadius: 5, background: 'var(--border-subtle)' }}><div style={{ width: `${item.progress}%`, height: '100%', borderRadius: 5, background: statusColor(item.blocked ? 'BLOCKED' : item.status) }} /></div><div style={{ marginTop: 7, font: '400 10px/1.35 var(--font-sans)', color: 'var(--text-faint)' }}>{item.owner} · {item.blocked ? 'BLOCKED - SKILL' : item.status} · {item.forecastDays}d · B/. {item.laborCost.toFixed(2)}</div></div>)}
        </div>
        </React.Fragment>}

        {section === 'crew' && <React.Fragment>
        <SectionTitle eyebrow={es ? 'Mano de obra' : 'Hand labor'}>{es ? 'Cuadrilla, capacidad y calificaciones' : 'Crew, capacity and qualifications'}</SectionTitle>
        <div style={{ padding: '10px 12px', marginBottom: 10, background: blockedTasks.length ? '#fff0f1' : '#eef8f3', border: `1px solid ${blockedTasks.length ? colors.red : colors.green}`, borderRadius: 'var(--radius-sm)', font: '600 var(--text-xs)/1.45 var(--font-sans)', color: 'var(--text-body)' }}>
          {selectedPeople} {es ? 'personas seleccionadas' : 'selected people'} · {laborDays.toFixed(2)} {es ? 'jornales' : 'labor-days'} · {scheduleDays} {es ? 'días relativos' : 'relative days'} · B/. {laborCost.toFixed(2)} {es ? 'mano de obra directa' : 'direct labor'} · {blockedTasks.length ? `${blockedTasks.length} ${es ? 'tareas bloqueadas por oficio, unidad o evidencia' : 'tasks blocked by trade, unit, or evidence'}` : (es ? 'todas las actividades tienen recursos y base de rendimiento' : 'all activities have resources and productivity basis')}. {es ? 'Ingrese la tarifa horaria vigente; cero significa pendiente, no salario legal.' : 'Enter the current hourly rate; zero means pending, not a legal wage.'}
        </div>
        <div style={{ padding: '9px 11px', marginBottom: 10, border: '1px solid var(--border-subtle)', borderRadius: 'var(--radius-sm)', background: 'var(--bg-sunken)', font: '500 10px/1.45 var(--font-sans)', color: 'var(--text-muted)' }}>{laborBasis.notice || (es ? 'Cuadrilla inicial: un albañil y un ayudante. Las tarifas y condiciones vigentes requieren confirmación.' : 'Starting crew: one mason and one helper. Current rates and conditions require confirmation.')}<br />{laborBasis.classificationRule || ''}</div>
        <div style={{ display: 'grid', gap: 5, maxWidth: 620, marginBottom: 12, font: '600 10px/1.2 var(--font-sans)', color: 'var(--text-faint)' }}>{es ? 'Añadir un oficio/ocupación disponible a la cuadrilla' : 'Add an available trade/occupation to the crew'}<select value={tradePicker} onChange={event => { const id = event.target.value; if (!id) return; setCrew(current => ({ ...current, [id]: Math.max(1, Number(current[id] || 0)) })); setCrewEnabled(current => ({ ...current, [id]: true })); setTradePicker(''); }} style={{ minHeight: 38, border: '1px solid var(--border-default)', borderRadius: 4, background: 'var(--bg-surface)', color: 'var(--text-body)', padding: '5px 8px' }}><option value="">{es ? '— Elegir oficio / ocupación —' : '— Choose trade / occupation —'}</option>{payableLaborRoles.map(role => <option key={role.id} value={role.id}>{role.role}{(role.occupationCodes || []).length ? ` · ${(role.occupationCodes || []).join(', ')}` : ''}</option>)}</select></div>
        <div style={{ display: 'flex', gap: 8, alignItems: 'center', flexWrap: 'wrap', marginBottom: 12 }}>
          <button type="button" onClick={saveScenario} style={{ minHeight: 34, padding: '7px 14px', border: 0, borderRadius: 4, background: 'var(--amber-600)', color: '#fff', font: '700 10px/1 var(--font-sans)', cursor: 'pointer' }}>{es ? 'Guardar escenario' : 'Save scenario'}</button>
          <button type="button" onClick={restoreScenario} style={{ minHeight: 34, padding: '7px 14px', border: '1px solid var(--border-default)', borderRadius: 4, background: 'var(--bg-surface)', color: 'var(--text-body)', font: '700 10px/1 var(--font-sans)', cursor: 'pointer' }}>{es ? 'Restaurar guardado' : 'Restore saved'}</button>
          {!!scenarioNotice && <span style={{ font: '600 9px/1.3 var(--font-sans)', color: 'var(--text-faint)' }}>{scenarioNotice}</span>}
        </div>
        <div className="hp-ifc-wbs-grid" style={{ display: 'grid', gridTemplateColumns: 'repeat(3, minmax(0, 1fr))', gap: 8, marginBottom: 10 }}>
          {payableLaborRoles.map(role => <div key={role.id} style={{ padding: 10, border: `1px solid ${crewEnabled[role.id] ? colors.green : 'var(--border-subtle)'}`, borderRadius: 'var(--radius-sm)', background: 'var(--bg-sunken)', display: 'grid', gap: 7 }}>
            <label style={{ display: 'flex', gap: 7, alignItems: 'center', font: '700 11px/1.2 var(--font-sans)', color: 'var(--text-strong)' }}><input type="checkbox" checked={!!crewEnabled[role.id]} onChange={event => { const enabled = event.target.checked; setCrewEnabled(current => ({ ...current, [role.id]: enabled })); setCrew(current => ({ ...current, [role.id]: enabled ? Math.max(1, Number(current[role.id] || 0)) : 0 })); }} />{role.role}</label>
            <span style={{ font: '600 9px/1.3 var(--font-sans)', color: 'var(--text-faint)' }}>{role.conventionClassification || (es ? 'Clasificación por verificar' : 'Classification to verify')}</span>
            <label style={{ display: 'grid', gap: 4, font: '500 9px/1.2 var(--font-sans)', color: 'var(--text-faint)' }}>{es ? 'Trabajadores' : 'Workers'}<select disabled={!crewEnabled[role.id]} aria-label={`${role.role} quantity`} value={Number(crew[role.id] || 0)} onChange={event => { const quantity = Number(event.target.value); setCrew(current => ({ ...current, [role.id]: quantity })); setCrewEnabled(current => ({ ...current, [role.id]: quantity > 0 })); }} style={{ minHeight: 34, border: '1px solid var(--border-default)', borderRadius: 4, background: 'var(--bg-surface)', color: 'var(--text-body)', padding: '4px 7px' }}>{Array.from({ length: Number(role.max || 8) + 1 }).map((_, value) => <option key={value} value={value}>{value}</option>)}</select></label>
            <label style={{ display: 'grid', gap: 4, font: '500 9px/1.2 var(--font-sans)', color: 'var(--text-faint)' }}>{es ? 'Tarifa vigente B/. por hora' : 'Current B/. hourly rate'}<input disabled={!crewEnabled[role.id]} type="number" min="0" step="0.01" value={Number(hourlyRates[role.id] || 0)} onChange={event => setHourlyRates(current => ({ ...current, [role.id]: Math.max(0, Number(event.target.value || 0)) }))} style={{ minHeight: 34, border: '1px solid var(--border-default)', borderRadius: 4, background: 'var(--bg-surface)', color: 'var(--text-body)', padding: '4px 7px' }} /><span>{hoursPerDay} h/día = B/. {Number(dailyRates[role.id] || 0).toFixed(2)}</span></label>
            <span style={{ font: '400 9px/1.35 var(--font-sans)', color: 'var(--text-faint)' }}>{role.capacity}. {role.productivitySource}</span>
            {Number(role.historicalHourlyRate || 0) > 0 && <span style={{ font: '600 9px/1.35 var(--font-sans)', color: colors.amber }}>{es ? 'Referencia histórica vencida' : 'Expired historical reference'}: B/. {Number(role.historicalHourlyRate).toFixed(2)}/h · {role.historicalRateEffectiveTo}</span>}
          </div>)}
        </div>
        <DataTable minWidth={1300} headers={[es ? 'Estado' : 'Status', es ? 'Oficio' : 'Role', es ? 'Clasificación convenio' : 'Convention classification', es ? 'Códigos' : 'Codes', es ? 'Cantidad' : 'Quantity', es ? 'Tarifa horaria' : 'Hourly rate', es ? 'Pago diario' : 'Daily pay', es ? 'Capacidades' : 'Capabilities', es ? 'Calificación/control' : 'Qualification/control']} rows={payableLaborRoles.map(role => [crewEnabled[role.id] ? (es ? 'Activo' : 'Enabled') : (es ? 'Inactivo' : 'Disabled'), role.role, role.conventionClassification || '-', (role.occupationCodes || []).join(', ') || '-', Number(crew[role.id] || 0), `B/. ${Number(hourlyRates[role.id] || 0).toFixed(2)}/h`, `B/. ${Number(dailyRates[role.id] || 0).toFixed(2)}`, (role.capabilityIds || []).join(', ') || role.skills, role.qualification])} />
        {!!laborRoles.find(role => role.rateBasis === 'base_worker_plus_bonus') && <div style={{ padding: '9px 11px', marginTop: 10, border: '1px solid var(--border-subtle)', borderRadius: 'var(--radius-sm)', background: 'var(--bg-sunken)', font: '500 10px/1.45 var(--font-sans)', color: 'var(--text-muted)' }}>{laborBasis.crewLeadRule}</div>}

        {!!workers.length && <><SectionTitle eyebrow={es ? 'Personal' : 'Personnel'}>{es ? 'Trabajadores de la plantilla y capacidades verificables' : 'Template workers and verifiable capabilities'}</SectionTitle><DataTable minWidth={980} headers={[es ? 'Trabajador' : 'Worker', es ? 'Activo' : 'Enabled', es ? 'Ocupación contractual' : 'Contract occupation', es ? 'Capacidades' : 'Capabilities', es ? 'Certificaciones/control' : 'Certifications/control']} rows={workers.map(worker => [worker.name, worker.enabled ? (es ? 'Sí' : 'Yes') : (es ? 'No' : 'No'), worker.contractOccupationCode, (worker.capabilities || []).join(', '), (worker.certifications || []).join('; ')])} /></>}

        {!!occupationCatalog.length && <><SectionTitle eyebrow="CAPAC">{es ? `Catálogo histórico de ocupaciones (${occupationCatalog.length})` : `Historical occupation catalog (${occupationCatalog.length})`}</SectionTitle><label style={{ display: 'grid', gap: 5, maxWidth: 680, font: '600 10px/1.2 var(--font-sans)', color: 'var(--text-faint)' }}>{es ? 'Seleccione una ocupación para revisar' : 'Select an occupation to review'}<select value={occupationCode} onChange={event => setOccupationCode(event.target.value)} style={{ minHeight: 38, border: '1px solid var(--border-default)', borderRadius: 4, background: 'var(--bg-surface)', color: 'var(--text-body)', padding: '5px 8px' }}>{occupationCatalog.map(item => <option key={item.code} value={item.code}>{item.code} · {item.title}</option>)}</select></label>{selectedOccupation && <div style={{ marginTop: 9 }}><DataTable minWidth={800} headers={[es ? 'Código' : 'Code', es ? 'Familia' : 'Family', es ? 'Ocupación' : 'Occupation', es ? 'Categoría' : 'Category', es ? 'Alcance' : 'Scope', es ? 'Fuente' : 'Source']} rows={[[selectedOccupation.code, selectedOccupation.family, selectedOccupation.title, selectedOccupation.category, selectedOccupation.conventionScope, `${es ? 'Página' : 'Page'} ${selectedOccupation.sourcePage} · ${selectedOccupation.status}`]]} /></div>}</>}

        {!!(doc.wageRates || []).length && <><SectionTitle eyebrow={es ? 'Tarifas' : 'Rates'}>{es ? 'Referencias históricas vencidas - no nómina vigente' : 'Expired historical references - not current payroll'}</SectionTitle><DataTable minWidth={1050} headers={[es ? 'Familia' : 'Family', es ? 'Categoría' : 'Category', es ? 'B/. por hora' : 'B/. per hour', es ? 'Vigencia' : 'Effective dates', es ? 'Estado' : 'Status', es ? 'Fuente' : 'Source']} rows={(doc.wageRates || []).map(row => [row.occupationFamily, row.category, Number(row.hourlyPAB || 0).toFixed(2), `${row.effectiveFrom} - ${row.effectiveTo}`, row.status, row.sourcePage])} /></>}

        {!!professionalRoles.length && <><SectionTitle eyebrow={es ? 'Proyecto' : 'Project'}>{es ? 'Roles profesionales y técnicos separados de CAPAC' : 'Professional and technical roles separate from CAPAC'}</SectionTitle><DataTable minWidth={1100} headers={[es ? 'Rol' : 'Role', es ? 'Disciplina' : 'Discipline', es ? 'Licencia' : 'License', es ? 'Responsabilidad' : 'Responsibility', es ? 'Clasificación' : 'Classification']} rows={professionalRoles.map(role => [role.title, role.discipline, role.licenseRequired ? (es ? 'Requerida' : 'Required') : (es ? 'Según alcance' : 'By scope'), role.responsibility, role.classification])} /></>}
        </React.Fragment>}

        {section === 'labordb' && <LabordbEditor es={es} />}

        {section === 'tasks' && <React.Fragment>
        <SectionTitle eyebrow={es ? 'Programa reactivo' : 'Reactive schedule'}>{es ? 'Gantt conceptual según cuadrilla seleccionada' : 'Concept Gantt from selected crew'}</SectionTitle>
        <div style={{ padding: '9px 11px', marginBottom: 10, border: '1px solid var(--border-subtle)', borderRadius: 'var(--radius-sm)', background: 'var(--bg-sunken)', font: '500 10px/1.45 var(--font-sans)', color: 'var(--text-muted)' }}>{es ? 'Cada actividad usa un estándar documentado compatible o un rendimiento de proyecto explícito. Cambiar la base, el rendimiento o la cuadrilla recalcula producción, duración, jornales, costo, WBS y presupuesto; una unidad o evidencia incompatible bloquea la actividad.' : 'Each activity uses a compatible documented standard or an explicit project output. Changing the basis, output, or crew recalculates production, duration, labor-days, cost, WBS, and budget; incompatible units or evidence block the activity.'}</div>
        <div className="hp-ifc-wbs-grid" style={{ display: 'grid', gridTemplateColumns: 'repeat(2, minmax(0, 1fr))', gap: 8, marginBottom: 12 }}>
          {adjustedSchedule.filter(item => Number(item.workQuantity || 0) > 0).map(item => {
            const publishedStandard = productivityStandards.find(row => row.id === item.publishedProductivityStandardId) || null;
            const publishedFamily = publishedStandard ? String(publishedStandard.activityCode || '').split('-')[0] : '';
            const explicitlyAllowed = [].concat(item.allowedProductivityStandardIds || item.productivityStandardIds || []);
            const candidates = productivityStandards.filter(row => {
              if (row.id === item.selectedProductivityStandardId || explicitlyAllowed.includes(row.id)) return true;
              if (!publishedStandard || !publishedFamily) return false;
              return String(row.activityCode || '').split('-')[0] === publishedFamily && normalizeUnit(row.unit) === normalizeUnit(item.workUnit);
            });
            const selectedStandard = productivityStandards.find(row => row.id === item.selectedProductivityStandardId) || null;
            const overrideUnit = item.productivityOverrideUnit || `${item.workUnit}/crew-day`;
            return <div key={`productivity-${item.id}`} style={{ padding: 10, border: `1px solid ${item.blockingReasons.length ? colors.red : 'var(--border-subtle)'}`, borderRadius: 'var(--radius-sm)', background: 'var(--bg-sunken)', display: 'grid', gap: 7 }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', gap: 8, alignItems: 'flex-start' }}><strong style={{ font: '700 11px/1.3 var(--font-display)', color: 'var(--text-strong)' }}>{item.id} {item.task}</strong><span style={{ whiteSpace: 'nowrap', font: '700 9px/1.2 var(--font-mono)', color: item.blockingReasons.length ? colors.red : colors.green }}>{item.workQuantity} {item.workUnit}</span></div>
              <label style={{ display: 'grid', gap: 4, font: '600 9px/1.2 var(--font-sans)', color: 'var(--text-faint)' }}>{es ? 'Base de rendimiento de la actividad' : 'Activity productivity basis'}<select value={item.selectedProductivityStandardId || ''} onChange={event => setTaskStandardIds(current => ({ ...current, [item.id]: event.target.value }))} style={{ minHeight: 36, border: '1px solid var(--border-default)', borderRadius: 4, background: 'var(--bg-surface)', color: 'var(--text-body)', padding: '4px 7px' }}><option value="">{es ? 'Supuesto documentado del proyecto' : 'Documented project assumption'}</option>{candidates.map(row => <option key={row.id} value={row.id}>{row.activityCode || row.id} · {row.activity} · {row.output8h} {row.unit}/8 h</option>)}</select></label>
              {!selectedStandard && <label style={{ display: 'grid', gap: 4, font: '600 9px/1.2 var(--font-sans)', color: 'var(--text-faint)' }}>{es ? 'Rendimiento base por cuadrilla y día' : 'Base output per crew-day'}<input type="number" min="0" step="0.01" value={Number(taskOverrides[item.id] || 0)} onChange={event => setTaskOverrides(current => ({ ...current, [item.id]: Math.max(0, Number(event.target.value || 0)) }))} style={{ minHeight: 34, border: '1px solid var(--border-default)', borderRadius: 4, background: 'var(--bg-surface)', color: 'var(--text-body)', padding: '4px 7px' }} /><span>{overrideUnit} · {item.overrideSource || (es ? 'Fuente de proyecto pendiente' : 'Project source pending')}</span></label>}
              {selectedStandard && <div style={{ padding: '7px 8px', border: '1px solid var(--border-subtle)', borderRadius: 4, background: 'var(--bg-surface)', font: '500 9px/1.4 var(--font-sans)', color: 'var(--text-body)' }}><strong>{selectedStandard.output8h} {selectedStandard.unit}/8 h</strong> · {(selectedStandard.crew || []).map(required => { const role = laborRoles.find(candidate => candidate.id === required.roleId); return `${role ? role.role : required.roleId} × ${required.fraction}`; }).join(' + ') || (es ? 'Cuadrilla no publicada' : 'Crew not published')}<br /><span style={{ color: 'var(--text-faint)' }}>{selectedStandard.condition} · {selectedStandard.sourcePage} · {selectedStandard.status}</span></div>}
              <div style={{ font: '600 9px/1.4 var(--font-sans)', color: item.blockingReasons.length ? colors.red : 'var(--text-body)' }}>{es ? 'Salida calculada' : 'Calculated output'}: {Number(item.dailyOutput || 0).toFixed(2)} {item.outputUnit || normalizeUnit(item.workUnit)}/{es ? 'día' : 'day'} · {Number(item.crewUnits || 0).toFixed(2)} {es ? 'cuadrillas equivalentes' : 'equivalent crews'}{item.blockingReasons.length ? ` · ${item.blockingReasons.join(' · ')}` : ''}</div>
            </div>;
          })}
        </div>
        <div style={{ overflowX: 'auto', border: '1px solid var(--border-subtle)', borderRadius: 'var(--radius-sm)' }}><div style={{ minWidth: Math.max(960, 220 + scheduleDays * 34) }}>
          <div style={{ display: 'grid', gridTemplateColumns: `220px repeat(${scheduleDays}, 1fr)`, background: 'var(--bg-sunken)', borderBottom: '1px solid var(--border-subtle)' }}><div style={{ padding: 8, font: '700 10px/1 var(--font-sans)' }}>{es ? 'Actividad' : 'Activity'}</div>{Array.from({ length: scheduleDays }).map((_, i) => <div key={i} style={{ padding: '8px 0', textAlign: 'center', font: '600 9px/1 var(--font-mono)', borderLeft: '1px solid var(--border-subtle)' }}>{i + 1}</div>)}</div>
          {adjustedSchedule.map((item) => <div key={item.id} style={{ display: 'grid', gridTemplateColumns: '220px 1fr', borderTop: '1px solid var(--border-subtle)', minHeight: 42 }}><div style={{ padding: '6px 8px', font: '500 10px/1.25 var(--font-sans)', color: 'var(--text-body)' }}><strong>{item.id}</strong> {item.task}<br /><span style={{ color: item.blockingReasons.length ? colors.red : 'var(--text-faint)' }}>{item.blockingReasons.length ? item.blockingReasons.join(' · ') : `${item.assigned.toFixed(2)} ${es ? 'personas equivalentes' : 'equivalent people'} · ${item.laborDays.toFixed(2)} ${es ? 'jornales' : 'labor-days'} · B/. ${item.laborCost.toFixed(2)}`}</span>{Number(item.workQuantity || 0) > 0 && <><br /><span style={{ color: 'var(--text-faint)' }}>{Number(item.dailyOutput || 0).toFixed(2)} {item.outputUnit || normalizeUnit(item.workUnit)}/{es ? 'día' : 'day'} · {item.productivityStatus || (es ? 'base por revisar' : 'basis under review')}</span></>}</div><div style={{ position: 'relative', backgroundImage: `repeating-linear-gradient(to right, transparent 0, transparent calc(${100 / scheduleDays}% - 1px), var(--border-subtle) calc(${100 / scheduleDays}% - 1px), var(--border-subtle) ${100 / scheduleDays}%)` }}><div style={{ position: 'absolute', top: 11, left: `${item.start / scheduleDays * 100}%`, width: `${item.duration / scheduleDays * 100}%`, height: 18, borderRadius: 3, background: statusColor(item.status), color: '#fff', font: '700 9px/18px var(--font-mono)', textAlign: 'center' }}>{item.duration}d</div></div></div>)}
        </div></div>

        <SectionTitle eyebrow={es ? 'Recursos por tarea' : 'Task resources'}>{es ? 'Mano de obra, materiales, equipos y herramientas' : 'Labor, materials, equipment and tools'}</SectionTitle>
        <DataTable minWidth={1650} headers={[es ? 'Tarea' : 'Task', es ? 'Cantidad y salida' : 'Quantity and output', es ? 'Base / evidencia' : 'Basis / evidence', es ? 'Bloqueos' : 'Blocking reasons', es ? 'Cuadrilla' : 'Crew', es ? 'Materiales' : 'Materials', es ? 'Equipo' : 'Equipment', es ? 'Herramientas' : 'Tools']} rows={adjustedSchedule.map(item => {
          const required = Object.entries(item.crew || {}).map(([id, qty]) => `${id} ${Number(crew[id] || 0)}/${qty}`).join(', ');
          const optional = Object.entries(item.optionalCrew || {}).map(([id, qty]) => `${id} ${Math.min(Number(crew[id] || 0), Number(qty || 0))}/${qty} ${es ? 'opcional' : 'optional'}`).join(', ');
          return [item.id + ' ' + item.task, item.workQuantity ? `${item.workQuantity} ${item.workUnit} / ${Number(item.dailyOutput || 0).toFixed(2)} ${item.outputUnit || normalizeUnit(item.workUnit)}/${es ? 'día' : 'day'}` : '-', item.workQuantity ? item.productivityBasis : '-', item.blockingReasons.join(' · ') || '-', [required, optional].filter(Boolean).join(' · ') || '-', item.materials || '-', item.equipment || '-', item.tools || '-'];
        })} />
        </React.Fragment>}

        {section === 'tools' && <React.Fragment>
          <div style={{ padding: '9px 11px', marginTop: 12, marginBottom: 9, border: '1px solid var(--border-subtle)', borderRadius: 'var(--radius-sm)', background: 'var(--bg-sunken)', font: '500 10px/1.45 var(--font-sans)', color: 'var(--text-muted)' }}>{es ? 'La lista se deriva de cada tarea del programa. Confirme disponibilidad, operador competente, energía/combustible, mantenimiento, calibración, protecciones y equipo de seguridad antes de liberar el frente.' : 'The list is derived from each scheduled task. Confirm availability, competent operator, power/fuel, maintenance, calibration, guarding, and safety equipment before releasing the work front.'}</div>
          <SectionTitle eyebrow={es ? 'Plan por actividad' : 'Activity plan'}>{es ? 'Herramientas y equipos asignados a tareas' : 'Tools and equipment assigned to tasks'}</SectionTitle>
          <DataTable minWidth={1050} headers={[es ? 'Tarea' : 'Task', es ? 'Estado' : 'Status', es ? 'Herramientas' : 'Tools', es ? 'Equipo' : 'Equipment', es ? 'Ocupaciones requeridas' : 'Required occupations']} rows={adjustedSchedule.map(item => [item.id + ' ' + item.task, <strong style={{ color: statusColor(item.status) }}>{item.status}</strong>, item.tools || '-', item.equipment || '-', Object.entries(item.crew || {}).map(([id, qty]) => `${id} × ${qty}`).join(', ') || '-'])} />
          <SectionTitle eyebrow={es ? 'Costo de uso' : 'Usage cost'}>{es ? 'Equipos incluidos en la cotización' : 'Equipment included in the quote'}</SectionTitle>
          <DataTable minWidth={850} headers={['WBS', es ? 'Equipo/partida' : 'Equipment/item', es ? 'Cantidad' : 'Quantity', es ? 'Precio unitario B/.' : 'Unit price B/.', es ? 'Importe B/.' : 'Amount B/.']} rows={budgetRows.filter(item => item.category === 'Equipment').map(item => [item.wbs, item.description, `${Number(item.quantity).toFixed(2)} ${item.unit}`, <input aria-label={`${item.description} unit price`} type="number" min="0" step="0.01" value={Number(budgetPrices[item.id] || 0)} onChange={event => setBudgetPrices(current => ({ ...current, [item.id]: Math.max(0, Number(event.target.value || 0)) }))} style={{ width: 110, minHeight: 32, border: '1px solid var(--border-default)', borderRadius: 4, background: 'var(--bg-surface)', color: 'var(--text-body)', padding: '4px 7px' }} />, item.amount.toFixed(2)])} />
        </React.Fragment>}

        {section === 'quote' && <React.Fragment>
        <SectionTitle eyebrow={es ? 'Presupuesto reactivo' : 'Reactive budget'}>{es ? 'Presupuesto de obra por WBS' : 'Construction budget by WBS'}</SectionTitle>
        <div style={{ padding: '9px 11px', marginBottom: 9, border: '1px solid var(--border-subtle)', borderRadius: 'var(--radius-sm)', background: 'var(--bg-sunken)', font: '500 10px/1.45 var(--font-sans)', color: 'var(--text-muted)' }}>{es ? 'Las cantidades provienen de la plantilla IFC y sus bases de compra. Ingrese precios vigentes sin duplicar alternativas de suministro. La mano de obra reacciona a la cuadrilla, pagos y rendimientos seleccionados; todos los precios comienzan en B/. 0.00.' : 'Quantities come from the IFC template and its purchase bases. Enter current prices without duplicating supply alternatives. Labor reacts to the selected crew, pay and productivity; all prices start at B/. 0.00.'}</div>
        <DataTable minWidth={1050} headers={['WBS', es ? 'Categoría' : 'Category', es ? 'Partida' : 'Item', es ? 'Cantidad' : 'Quantity', es ? 'Precio unitario B/.' : 'Unit price B/.', es ? 'Importe B/.' : 'Amount B/.']} rows={budgetRows.map(item => [item.wbs, item.category, item.description, `${Number(item.quantity).toFixed(Number(item.quantity) < 10 ? 3 : 2)} ${item.unit}`, <input aria-label={`${item.description} unit price`} type="number" min="0" step="0.01" value={Number(budgetPrices[item.id] || 0)} onChange={event => setBudgetPrices(current => ({ ...current, [item.id]: Math.max(0, Number(event.target.value || 0)) }))} style={{ width: 110, minHeight: 32, border: '1px solid var(--border-default)', borderRadius: 4, background: 'var(--bg-surface)', color: 'var(--text-body)', padding: '4px 7px' }} />, item.amount.toFixed(2)])} />
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(155px, 1fr))', gap: 8, marginTop: 10 }}>
          {[[es ? 'Materiales' : 'Materials', materialSubtotal], [es ? 'Equipos' : 'Equipment', equipmentSubtotal], [es ? 'Mano de obra' : 'Labor', laborCost], [es ? 'Supervisión / dirección' : 'Supervision / direction', supervisionSubtotal], [es ? 'Costo directo' : 'Direct cost', directSubtotal], [es ? 'Total presupuesto' : 'Budget total', budgetTotal]].map(([label, value]) => <div key={label} style={{ padding: 10, border: '1px solid var(--border-subtle)', borderRadius: 'var(--radius-sm)', background: 'var(--bg-sunken)' }}><div style={{ font: '600 9px/1.2 var(--font-sans)', color: 'var(--text-faint)', textTransform: 'uppercase' }}>{label}</div><div style={{ marginTop: 5, font: '700 var(--text-md)/1.2 var(--font-display)', color: 'var(--text-strong)' }}>B/. {Number(value).toFixed(2)}</div></div>)}
        </div>
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 9, marginTop: 9 }}>
          {[[es ? 'Indirectos %' : 'Overhead %', indirectPercent, setIndirectPercent], [es ? 'Imprevistos %' : 'Contingency %', contingencyPercent, setContingencyPercent], [es ? 'Impuesto %' : 'Tax %', taxPercent, setTaxPercent]].map(([label, value, setter]) => <label key={label} style={{ display: 'grid', gap: 4, minWidth: 150, font: '600 9px/1.2 var(--font-sans)', color: 'var(--text-faint)' }}>{label}<input type="number" min="0" step="0.1" value={Number(value || 0)} onChange={event => setter(Math.max(0, Number(event.target.value || 0)))} style={{ minHeight: 34, border: '1px solid var(--border-default)', borderRadius: 4, background: 'var(--bg-surface)', color: 'var(--text-body)', padding: '4px 7px' }} /></label>)}
        </div>

        <SectionTitle eyebrow={es ? 'Puertas de control' : 'Control gates'}>{es ? 'Liberaciones y entregables' : 'Releases and deliverables'}</SectionTitle>
        <DataTable minWidth={800} headers={[es ? 'Puerta' : 'Gate', es ? 'Entregable' : 'Deliverable', es ? 'Estado' : 'Status']} rows={(doc.controls || []).map((r) => [r.gate, r.deliverable, <strong style={{ color: statusColor(r.status) }}>{r.status}</strong>])} />
        </React.Fragment>}
      </Card>
    </div>;
  }

  window.IfcDocumentation = IfcDocumentation;
})();
