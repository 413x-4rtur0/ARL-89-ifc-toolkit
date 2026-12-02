/* Public Website — ARL-89 WordPress site (website / CV / project portal).
   A construction & self-hosting portfolio site, on brand.
   Composes design-system components from window.HP23DesignSystem_129dfa.
   The "Tools Portal" hero button links through window.ARL89_URLS when the
   page runs inside WordPress (injected by render-app.php). */
const { Button, Badge, Tag, Card, Input, IconButton, StatBlock } = window.HP23DesignSystem_129dfa;
const Ic = window.ARLIcons;

const URLS = window.ARL89_URLS || {};

const PROJECTS = [
  { name: 'Riverside Mixed-Use', meta: 'Block C · 2024–26', tags: ['Structural', 'MEP'], status: 'On site' },
  { name: 'Cerro Verde Logistics', meta: 'Warehouse · 2023', tags: ['Tilt-up', 'Concrete'], status: 'Delivered' },
  { name: 'Casa Pacífica', meta: 'Residential · 2023', tags: ['Custom', 'Timber'], status: 'Delivered' },
  { name: 'ARL-89 Self-Host Stack', meta: 'Infra · ongoing', tags: ['Docker', 'Tailscale'], status: 'Live' },
];
const SERVICES = [
  { icon: 'HardHat', t: 'Construction management', d: 'RFIs, submittals, scheduling and punch lists tracked end to end on a self-hosted Redmine + Kanboard stack.' },
  { icon: 'Box', t: 'Design–build delivery', d: 'Single point of accountability from concept through closeout, with transparent budgets in Dolibarr.' },
  { icon: 'Server', t: 'Self-hosted operations', d: 'Every tool runs on-prem behind Tailscale — your project data never leaves the tailnet.' },
];

function Nav() {
  return (
    <header style={{ position: 'sticky', top: 0, zIndex: 50, display: 'flex', alignItems: 'center', gap: 18, padding: '0 32px', height: 64, background: 'rgba(18,20,23,0.92)', backdropFilter: 'blur(8px)', borderBottom: '3px solid var(--amber-500)' }}>
      <span style={{ font: '900 18px/1 var(--font-display)', background: 'var(--amber-500)', color: 'var(--ink-900)', padding: '5px 8px', borderRadius: 'var(--radius-sm)' }}>ARL-89</span>
      <nav style={{ display: 'flex', gap: 22, marginLeft: 12 }}>
        {['Work', 'Services', 'About', 'Contact'].map(x => (
          <a key={x} href="#" style={{ font: '500 var(--text-sm)/1 var(--font-sans)', color: 'var(--concrete-300)', textDecoration: 'none' }}>{x}</a>
        ))}
      </nav>
      <div style={{ flex: 1 }} />
      <Button variant="primary" size="sm" iconRight={<Ic.ArrowRight size={15} />}>Start a project</Button>
    </header>
  );
}

function Hero() {
  return (
    <section style={{ background: 'var(--ink-900)', color: 'var(--text-inverse)', padding: '72px 32px 64px', position: 'relative', overflow: 'hidden' }}>
      {/* hazard stripe accent */}
      <div style={{ position: 'absolute', top: 0, right: 0, width: 220, height: '100%', opacity: 0.08,
        background: 'repeating-linear-gradient(135deg, var(--amber-500) 0 22px, transparent 22px 44px)' }} />
      <div style={{ maxWidth: 860, margin: '0 auto', position: 'relative' }}>
        <Badge tone="amber">Design–build · self-hosted</Badge>
        <h1 style={{ margin: '18px 0 0', font: '900 var(--text-6xl)/0.98 var(--font-display)', letterSpacing: '-0.03em' }}>
          We build it.<br />We host it.<br /><span style={{ color: 'var(--amber-500)' }}>We own the outcome.</span>
        </h1>
        <p style={{ margin: '22px 0 0', maxWidth: 540, font: '400 var(--text-lg)/1.5 var(--font-sans)', color: 'var(--concrete-300)' }}>
          ARL-89 is a construction shop that runs its own software. From rebar to RFIs, every project is managed on infrastructure we control.
        </p>
        <div style={{ display: 'flex', gap: 12, marginTop: 28 }}>
          <Button variant="primary" size="lg" iconRight={<Ic.ArrowRight size={18} />}>See the work</Button>
          <Button variant="outline" size="lg"
            onClick={() => { if (URLS.toolsPortal) window.location.href = URLS.toolsPortal; }}>Tools Portal</Button>
        </div>
        <div style={{ display: 'flex', gap: 40, marginTop: 48 }}>
          {[['12', 'projects delivered'], ['4', 'self-hosted tools'], ['100%', 'on-prem data']].map(([v, l]) => (
            <div key={l}>
              <div style={{ font: '800 var(--text-3xl)/1 var(--font-display)', color: 'var(--amber-500)' }}>{v}</div>
              <div style={{ marginTop: 4, font: '400 var(--text-2xs)/1.3 var(--font-mono)', letterSpacing: 'var(--tracking-caps)', textTransform: 'uppercase', color: 'var(--concrete-400)' }}>{l}</div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

function Services() {
  return (
    <section style={{ maxWidth: 1040, margin: '0 auto', padding: '64px 32px 24px' }}>
      <div style={{ font: '400 var(--text-xs)/1 var(--font-mono)', letterSpacing: 'var(--tracking-caps)', textTransform: 'uppercase', color: 'var(--text-muted)' }}>What we do</div>
      <h2 style={{ margin: '8px 0 28px', font: '800 var(--text-3xl)/1.05 var(--font-display)', letterSpacing: '-0.02em', color: 'var(--text-strong)' }}>End to end, under one roof</h2>
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 16 }} className="hp-cards-3">
        {SERVICES.map(s => {
          const G = Ic[s.icon];
          return (
            <Card key={s.t} elevation="raised" interactive>
              <div style={{ width: 44, height: 44, borderRadius: 'var(--radius-md)', background: 'var(--ink-900)', color: 'var(--amber-500)', display: 'grid', placeItems: 'center', marginBottom: 14 }}><G size={22} /></div>
              <h3 style={{ margin: 0, font: '700 var(--text-md)/1.2 var(--font-display)', color: 'var(--text-strong)' }}>{s.t}</h3>
              <p style={{ margin: '8px 0 0', font: '400 var(--text-sm)/1.5 var(--font-sans)', color: 'var(--text-muted)' }}>{s.d}</p>
            </Card>
          );
        })}
      </div>
    </section>
  );
}

function Work() {
  return (
    <section style={{ maxWidth: 1040, margin: '0 auto', padding: '40px 32px 24px' }}>
      <div style={{ display: 'flex', alignItems: 'flex-end', justifyContent: 'space-between', marginBottom: 24 }}>
        <div>
          <div style={{ font: '400 var(--text-xs)/1 var(--font-mono)', letterSpacing: 'var(--tracking-caps)', textTransform: 'uppercase', color: 'var(--text-muted)' }}>Selected work</div>
          <h2 style={{ margin: '8px 0 0', font: '800 var(--text-3xl)/1.05 var(--font-display)', letterSpacing: '-0.02em', color: 'var(--text-strong)' }}>Project portfolio</h2>
        </div>
        <Button variant="ghost" size="sm" iconRight={<Ic.ArrowRight size={15} />}>All projects</Button>
      </div>
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: 16 }} className="hp-cards-2">
        {PROJECTS.map(p => (
          <Card key={p.name} elevation="raised" interactive accent>
            <div style={{ height: 120, margin: '-2px -2px 14px', borderRadius: 'var(--radius-sm) var(--radius-sm) 0 0',
              background: 'linear-gradient(135deg, var(--ink-800), var(--ink-600))', position: 'relative', overflow: 'hidden',
              display: 'grid', placeItems: 'center' }}>
              <div style={{ position: 'absolute', inset: 0, opacity: 0.1, background: 'repeating-linear-gradient(135deg, var(--amber-500) 0 14px, transparent 14px 28px)' }} />
              <Ic.HardHat size={40} style={{ color: 'var(--concrete-500)' }} />
            </div>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
              <h3 style={{ margin: 0, font: '700 var(--text-md)/1.2 var(--font-display)', color: 'var(--text-strong)' }}>{p.name}</h3>
              <Badge tone={p.status === 'Delivered' ? 'success' : p.status === 'Live' ? 'info' : 'amber'} dot>{p.status}</Badge>
            </div>
            <p style={{ margin: '4px 0 12px', font: '400 var(--text-xs)/1 var(--font-mono)', color: 'var(--text-muted)' }}>{p.meta}</p>
            <div style={{ display: 'flex', gap: 7 }}>{p.tags.map(t => <Tag key={t}>{t}</Tag>)}</div>
          </Card>
        ))}
      </div>
    </section>
  );
}

function CTA() {
  return (
    <section style={{ maxWidth: 1040, margin: '40px auto 0', padding: '0 32px' }}>
      <div style={{ background: 'var(--amber-500)', borderRadius: 'var(--radius-lg)', padding: '40px 36px', display: 'flex', alignItems: 'center', gap: 24, flexWrap: 'wrap' }}>
        <div style={{ flex: 1, minWidth: 280 }}>
          <h2 style={{ margin: 0, font: '800 var(--text-2xl)/1.1 var(--font-display)', letterSpacing: '-0.02em', color: 'var(--ink-900)' }}>Have a build in mind?</h2>
          <p style={{ margin: '8px 0 0', font: '400 var(--text-base)/1.5 var(--font-sans)', color: 'var(--ink-700)' }}>Tell us about the site, the scope and the timeline. We'll get back within two working days.</p>
        </div>
        <div style={{ display: 'flex', gap: 10, alignItems: 'flex-end' }}>
          <div style={{ width: 220 }}><Input label="Email" placeholder="you@company.com" prefix={<Ic.Mail size={15} />} /></div>
          <Button variant="secondary" size="lg">Request a quote</Button>
        </div>
      </div>
    </section>
  );
}

function Footer() {
  return (
    <footer style={{ marginTop: 56, background: 'var(--ink-900)', color: 'var(--concrete-400)', padding: '40px 32px' }}>
      <div style={{ maxWidth: 1040, margin: '0 auto', display: 'flex', alignItems: 'center', gap: 16, flexWrap: 'wrap' }}>
        <span style={{ font: '900 16px/1 var(--font-display)', background: 'var(--amber-500)', color: 'var(--ink-900)', padding: '4px 7px', borderRadius: 'var(--radius-sm)' }}>ARL-89</span>
        <span style={{ font: '400 var(--text-xs)/1 var(--font-mono)' }}>Built &amp; hosted in-house · {new Date().getFullYear()}</span>
        <div style={{ flex: 1 }} />
        <div style={{ display: 'flex', gap: 8 }}>
          <IconButton aria-label="GitHub" variant="outline"><Ic.Github size={17} /></IconButton>
          <IconButton aria-label="Email" variant="outline"><Ic.Mail size={17} /></IconButton>
          <IconButton aria-label="Location" variant="outline"><Ic.MapPin size={17} /></IconButton>
        </div>
      </div>
    </footer>
  );
}

function Website() {
  return (
    <div style={{ background: 'var(--bg-page)' }}>
      <Nav /><Hero /><Services /><Work /><CTA /><Footer />
    </div>
  );
}

window.Website = Website;
