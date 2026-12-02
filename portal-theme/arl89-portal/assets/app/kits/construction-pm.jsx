/* Construction PM — ARL-89 project dashboard.
   Redmine/Kanboard-style site management: RFIs, issues, punch list, schedule.
   Composes design-system components from window.HP23DesignSystem_129dfa. */
const { Card, Badge, Button, IconButton, Tag, Tabs, DataTable, StatBlock, ProgressBar, Avatar, Input } = window.HP23DesignSystem_129dfa;
const Ic = window.ARLIcons;

const NAV = [
  ['overview', 'Activity', 'Overview'],
  ['rfis', 'FileText', 'RFIs'],
  ['board', 'Layout', 'Site board'],
  ['schedule', 'Calendar', 'Schedule'],
  ['crew', 'Users', 'Crew'],
  ['invoices', 'Receipt', 'Invoices'],
];

const RFIS = [
  { id: 'RFI-0231', subj: 'East elevation rebar spacing', trade: 'Structural', status: 'Open', assignee: 'M. Ruiz', due: 'Jun 26', cost: '$4,200' },
  { id: 'RFI-0230', subj: 'Slab pour sequence — grid C–F', trade: 'Concrete', status: 'Review', assignee: 'L. Diaz', due: 'Jun 27', cost: '$0' },
  { id: 'RFI-0229', subj: 'HVAC chase routing conflict L2', trade: 'Mechanical', status: 'Open', assignee: 'A. Khan', due: 'Jun 28', cost: '$1,850' },
  { id: 'RFI-0228', subj: 'Curtain wall anchor embed depth', trade: 'Facade', status: 'Closed', assignee: 'M. Ruiz', due: 'Jun 20', cost: '$0' },
  { id: 'RFI-0227', subj: 'Fire-rated door schedule mismatch', trade: 'Architectural', status: 'Open', assignee: 'S. Park', due: 'Jun 30', cost: '$620' },
];
const STATUS_TONE = { Open: 'warning', Review: 'info', Closed: 'success' };

const BOARD = [
  { col: 'Backlog', tone: 'var(--concrete-400)', items: [
    { t: 'Punch — level 2 drywall finish', tag: 'Drywall', p: 'low' },
    { t: 'Order glazing units batch 3', tag: 'Procurement', p: 'med' },
  ]},
  { col: 'In progress', tone: 'var(--amber-500)', items: [
    { t: 'East elevation rebar tie-off', tag: 'Structural', p: 'high' },
    { t: 'MEP rough-in coordination L1', tag: 'Mechanical', p: 'med' },
    { t: 'Site safety walkdown', tag: 'Safety', p: 'high' },
  ]},
  { col: 'Review', tone: 'var(--blueprint-500)', items: [
    { t: 'Slab pour sequence sign-off', tag: 'Concrete', p: 'high' },
  ]},
  { col: 'Done', tone: 'var(--status-success)', items: [
    { t: 'Foundation waterproofing', tag: 'Concrete', p: 'med' },
    { t: 'Tower crane inspection', tag: 'Safety', p: 'high' },
  ]},
];
const P_TONE = { high: 'danger', med: 'warning', low: 'neutral' };

function SidebarItem({ icon, label, active, onClick }) {
  const G = Ic[icon];
  return (
    <button onClick={onClick} style={{
      display: 'flex', alignItems: 'center', gap: 11, width: '100%', border: 'none', cursor: 'pointer',
      textAlign: 'left', padding: '9px 12px', borderRadius: 'var(--radius-sm)',
      font: '500 var(--text-sm)/1 var(--font-sans)',
      background: active ? 'var(--ink-700)' : 'transparent',
      color: active ? 'var(--text-inverse)' : 'var(--concrete-400)',
      borderLeft: active ? '3px solid var(--amber-500)' : '3px solid transparent',
    }}>
      <G size={17} />{label}
    </button>
  );
}

function Overview() {
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 18 }}>
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 14 }}>
        <StatBlock label="Open RFIs" value="12" trend="down" delta="-3" caption="vs last wk" accent />
        <StatBlock label="Budget used" value="68" unit="%" trend="up" delta="+4%" caption="$2.4M of $3.5M" />
        <StatBlock label="Days to handover" value="42" trend="flat" caption="On schedule" />
        <StatBlock label="Open punch items" value="14" trend="down" delta="-6" caption="east elevation" />
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '1.6fr 1fr', gap: 18 }}>
        <Card title="Recent RFIs" elevation="raised"
          actions={<Button size="sm" variant="outline" iconLeft={<Ic.Plus size={15} />}>New RFI</Button>}>
          <DataTable
            columns={[
              { key: 'id', header: 'RFI', strong: true, width: '92px' },
              { key: 'subj', header: 'Subject' },
              { key: 'status', header: 'Status', width: '96px', render: (v) => <Badge tone={STATUS_TONE[v]} dot>{v}</Badge> },
              { key: 'cost', header: 'Cost', align: 'right', width: '78px' },
            ]}
            rows={RFIS.slice(0, 4)} />
        </Card>

        <Card title="Phase progress" elevation="raised">
          <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
            <ProgressBar label="01 — Foundations" value={100} tone="success" />
            <ProgressBar label="02 — Framing" value={68} />
            <ProgressBar label="03 — Envelope" value={24} tone="ink" />
            <ProgressBar label="Budget burn" value={92} tone="danger" />
          </div>
        </Card>
      </div>
    </div>
  );
}

function RFITable() {
  return (
    <Card elevation="raised" title="RFI log"
      actions={<div style={{ display: 'flex', gap: 8 }}>
        <Button size="sm" variant="ghost" iconLeft={<Ic.Filter size={15} />}>Filter</Button>
        <Button size="sm" variant="primary" iconLeft={<Ic.Plus size={15} />}>New RFI</Button>
      </div>}>
      <DataTable
        columns={[
          { key: 'id', header: 'RFI', strong: true, width: '96px' },
          { key: 'subj', header: 'Subject' },
          { key: 'trade', header: 'Trade', render: (v) => <Tag swatch="var(--blueprint-500)">{v}</Tag> },
          { key: 'status', header: 'Status', render: (v) => <Badge tone={STATUS_TONE[v]} dot>{v}</Badge> },
          { key: 'assignee', header: 'Assignee' },
          { key: 'due', header: 'Due' },
          { key: 'cost', header: 'Cost impact', align: 'right' },
        ]}
        rows={RFIS} />
    </Card>
  );
}

function Board() {
  return (
    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 14, alignItems: 'start' }}>
      {BOARD.map(col => (
        <div key={col.col} style={{ background: 'var(--bg-sunken)', borderRadius: 'var(--radius-md)', border: '1px solid var(--border-subtle)', padding: 12 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 12 }}>
            <span style={{ width: 9, height: 9, borderRadius: 2, background: col.tone, flex: 'none' }} />
            <span style={{ font: '600 var(--text-xs)/1 var(--font-mono)', letterSpacing: 'var(--tracking-caps)', textTransform: 'uppercase', color: 'var(--text-body)' }}>{col.col}</span>
            <span style={{ marginLeft: 'auto', font: '500 var(--text-2xs)/1 var(--font-mono)', color: 'var(--text-faint)' }}>{col.items.length}</span>
          </div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
            {col.items.map((it, i) => (
              <div key={i} style={{ background: 'var(--bg-surface)', border: '1px solid var(--border-subtle)', borderRadius: 'var(--radius-sm)', padding: 11, boxShadow: 'var(--shadow-xs)' }}>
                <p style={{ margin: 0, font: '500 var(--text-sm)/1.35 var(--font-sans)', color: 'var(--text-strong)' }}>{it.t}</p>
                <div style={{ display: 'flex', alignItems: 'center', gap: 6, marginTop: 9 }}>
                  <Badge tone={P_TONE[it.p]} dot>{it.p}</Badge>
                  <Tag>{it.tag}</Tag>
                </div>
              </div>
            ))}
          </div>
        </div>
      ))}
    </div>
  );
}

function Placeholder({ label }) {
  return (
    <Card elevation="raised">
      <div style={{ padding: '40px 0', textAlign: 'center', color: 'var(--text-faint)' }}>
        <Ic.Box size={30} style={{ margin: '0 auto 10px' }} />
        <p style={{ margin: 0, font: '500 var(--text-sm)/1 var(--font-mono)', letterSpacing: 'var(--tracking-caps)', textTransform: 'uppercase' }}>{label} — not in source repo</p>
      </div>
    </Card>
  );
}

function ConstructionPM() {
  const [nav, setNav] = React.useState('overview');
  const tabFor = nav;
  return (
    <div style={{ display: 'flex', minHeight: '100vh', background: 'var(--bg-page)' }}>
      {/* Sidebar */}
      <aside style={{ width: 220, flex: 'none', background: 'var(--ink-900)', padding: '18px 12px', display: 'flex', flexDirection: 'column', gap: 4 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 9, padding: '4px 8px 16px' }}>
          <span style={{ font: '900 16px/1 var(--font-display)', background: 'var(--amber-500)', color: 'var(--ink-900)', padding: '4px 7px', borderRadius: 'var(--radius-sm)' }}>ARL-89</span>
          <span style={{ font: '600 var(--text-2xs)/1.2 var(--font-mono)', letterSpacing: 'var(--tracking-caps)', textTransform: 'uppercase', color: 'var(--concrete-500)' }}>Construction<br />PM</span>
        </div>
        {NAV.map(([k, ic, label]) => (
          <SidebarItem key={k} icon={ic} label={label} active={nav === k} onClick={() => setNav(k)} />
        ))}
        <div style={{ marginTop: 'auto', padding: '12px 8px 0', borderTop: '1px solid var(--ink-600)', display: 'flex', alignItems: 'center', gap: 9 }}>
          <Avatar name="Marta Ruiz" status="online" size="sm" />
          <div>
            <div style={{ font: '600 var(--text-xs)/1.2 var(--font-sans)', color: 'var(--text-inverse)' }}>Marta Ruiz</div>
            <div style={{ font: '400 var(--text-2xs)/1.2 var(--font-mono)', color: 'var(--concrete-500)' }}>Site lead</div>
          </div>
        </div>
      </aside>

      {/* Main */}
      <div style={{ flex: 1, minWidth: 0, display: 'flex', flexDirection: 'column' }}>
        <header style={{ display: 'flex', alignItems: 'center', gap: 16, padding: '0 26px', height: 60, background: 'var(--bg-surface)', borderBottom: '1px solid var(--border-default)' }}>
          <div>
            <div style={{ font: '400 var(--text-2xs)/1 var(--font-mono)', letterSpacing: 'var(--tracking-caps)', textTransform: 'uppercase', color: 'var(--text-faint)' }}>Project</div>
            <h1 style={{ margin: '2px 0 0', font: '700 var(--text-lg)/1 var(--font-display)', color: 'var(--text-strong)' }}>Riverside Mixed-Use · Block C</h1>
          </div>
          <div style={{ flex: 1 }} />
          <Badge tone="success" dot>On schedule</Badge>
          <IconButton aria-label="Search" variant="outline"><Ic.Search size={17} /></IconButton>
          <IconButton aria-label="Add" variant="primary"><Ic.Plus size={17} /></IconButton>
        </header>

        <div style={{ padding: 26, flex: 1 }}>
          <div style={{ marginBottom: 18 }}>
            <Tabs value={tabFor} onChange={setNav} tabs={[
              { value: 'overview', label: 'Overview' },
              { value: 'rfis', label: 'RFIs', count: 12 },
              { value: 'board', label: 'Site board', count: 8 },
              { value: 'schedule', label: 'Schedule' },
            ]} />
          </div>
          {nav === 'overview' && <Overview />}
          {nav === 'rfis' && <RFITable />}
          {nav === 'board' && <Board />}
          {nav === 'schedule' && <Placeholder label="Gantt schedule" />}
          {(nav === 'crew' || nav === 'invoices') && <Placeholder label={nav === 'crew' ? 'Crew directory' : 'Invoices (Dolibarr)'} />}
        </div>
      </div>
    </div>
  );
}

window.ConstructionPM = ConstructionPM;
