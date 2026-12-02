/* HP-23 — Alex Gutiérrez Mora · Home / CV page.
   Composes design-system components from window.HP23DesignSystem_129dfa.
   Bilingual (EN/ES), tweakable. Content from window.CV / window.T. */
const { Button, Badge, Tag, Card, Input, IconButton, StatBlock } = window.HP23DesignSystem_129dfa;
const Ic = window.HPIcons;
const CV = window.CV;
const T = window.T;

const tr = (o, lang) => (o && typeof o === 'object' ? (o[lang] ?? o.en) : o);

/* ---------- shared bits ---------- */
function Eyebrow({ children, accent }) {
  return (
    <div style={{ display: 'flex', alignItems: 'center', gap: 10, font: '500 var(--text-xs)/1 var(--font-mono)', letterSpacing: 'var(--tracking-caps)', textTransform: 'uppercase', color: 'var(--text-muted)' }}>
      <span style={{ width: 22, height: 2, background: accent || 'var(--amber-500)' }} />
      {children}
    </div>
  );
}

function SectionHead({ label, title, accent, right }) {
  return (
    <div style={{ display: 'flex', alignItems: 'flex-end', justifyContent: 'space-between', gap: 20, marginBottom: 'var(--sec-gap)', flexWrap: 'wrap' }}>
      <div>
        <Eyebrow accent={accent}>{label}</Eyebrow>
        <h2 style={{ margin: '12px 0 0', font: '800 var(--text-3xl)/1.04 var(--font-display)', letterSpacing: '-0.02em', color: 'var(--text-strong)' }}>{title}</h2>
      </div>
      {right}
    </div>
  );
}

/* ---------- nav ---------- */
function Nav({ lang, setLang, accent }) {
  const navItems = [
    ['about', T.nav.about], ['experience', T.nav.experience],
    ['work', T.nav.work], ['tools', T.nav.tools], ['contact', T.nav.contact],
  ];
  return (
    <header style={{ position: 'sticky', top: 0, zIndex: 50, display: 'flex', alignItems: 'center', gap: 18, padding: '0 var(--page-pad)', height: 64, background: 'rgba(18,20,23,0.92)', backdropFilter: 'blur(8px)', borderBottom: '3px solid var(--amber-500)' }}>
      <a href="#top" style={{ display: 'flex', alignItems: 'center', gap: 10, textDecoration: 'none' }}>
        <span style={{ font: '900 18px/1 var(--font-display)', background: 'var(--amber-500)', color: 'var(--ink-900)', padding: '5px 8px', borderRadius: 'var(--radius-sm)', letterSpacing: '-0.02em' }}>ARL-89</span>
        <span style={{ font: '600 var(--text-xs)/1 var(--font-mono)', letterSpacing: 'var(--tracking-caps)', textTransform: 'uppercase', color: 'var(--concrete-300)' }}>A. Gutiérrez Mora</span>
      </a>
      <nav style={{ display: 'flex', gap: 20, marginLeft: 18 }} className="hp-navlinks">
        {navItems.map(([id, label]) => (
          <a key={id} href={'#' + id} style={{ font: '500 var(--text-sm)/1 var(--font-sans)', color: 'var(--concrete-300)', textDecoration: 'none' }}>{tr(label, lang)}</a>
        ))}
      </nav>
      <div style={{ flex: 1 }} />
      <div style={{ display: 'inline-flex', border: '1px solid var(--ink-600)', borderRadius: 'var(--radius-sm)', overflow: 'hidden' }}>
        {['en', 'es'].map((l) => (
          <button key={l} onClick={() => setLang(l)} style={{
            border: 'none', cursor: 'pointer', padding: '6px 10px',
            font: '600 var(--text-2xs)/1 var(--font-mono)', letterSpacing: '0.08em', textTransform: 'uppercase',
            background: lang === l ? 'var(--amber-500)' : 'transparent',
            color: lang === l ? 'var(--ink-900)' : 'var(--concrete-400)',
          }}>{l}</button>
        ))}
      </div>
      <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
        <a href={(window.ARL89_URLS&&window.ARL89_URLS.clientPortal)||"Client Portal.html"} style={{ textDecoration: 'none' }}>
          <Button variant="outline" size="sm" iconLeft={<Ic.User size={15} />} style={{ color: '#fff', borderColor: 'var(--concrete-500)' }}>{tr(T.clientArea, lang)}</Button>
        </a>
        <a href={(window.ARL89_URLS&&window.ARL89_URLS.login)||"Login.html"} style={{ textDecoration: 'none' }}>
          <Button variant="primary" size="sm" iconLeft={<Ic.Server size={15} />}>{tr(T.myTools, lang)}</Button>
        </a>
      </div>
    </header>
  );
}

/* ---------- hero ---------- */
function Hero({ lang, dark, accent }) {
  const p = CV.profile;
  const onInk = dark;
  const bg = dark ? 'var(--ink-900)' : 'var(--bg-surface)';
  const textMain = dark ? 'var(--text-inverse)' : 'var(--text-strong)';
  const textSub = dark ? 'var(--concrete-300)' : 'var(--text-muted)';
  const metaCol = dark ? 'var(--concrete-400)' : 'var(--text-faint)';
  return (
    <section id="about" style={{ background: bg, color: textMain, padding: '64px var(--page-pad) 56px', position: 'relative', overflow: 'hidden', borderBottom: dark ? 'none' : '1px solid var(--border-subtle)' }}>
      <div style={{ position: 'absolute', top: 0, right: 0, width: 200, height: '100%', opacity: dark ? 0.08 : 0.06, background: 'repeating-linear-gradient(135deg, var(--amber-500) 0 22px, transparent 22px 44px)' }} />
      <div style={{ maxWidth: 'var(--content-max)', margin: '0 auto', position: 'relative', display: 'grid', gridTemplateColumns: 'minmax(0,1fr) 240px', gap: 48, alignItems: 'center' }} className="hp-hero-grid">
        <div>
          <Badge tone="amber">{tr(p.title, lang)}</Badge>
          <h1 style={{ margin: '18px 0 0', font: '900 var(--text-5xl)/0.98 var(--font-display)', letterSpacing: '-0.03em', color: textMain }}>
            {p.name}
          </h1>
          <p style={{ margin: '14px 0 0', font: '500 var(--text-lg)/1.3 var(--font-sans)', color: accent }}>{tr(p.tagline, lang)}</p>
          <p style={{ margin: '20px 0 0', maxWidth: 600, font: '400 var(--text-base)/1.6 var(--font-sans)', color: textSub }}>{tr(p.summary, lang)}</p>
          <div style={{ display: 'flex', gap: 12, marginTop: 28, flexWrap: 'wrap' }}>
            <a href="#work" style={{ textDecoration: 'none' }}><Button variant="primary" size="lg" iconRight={<Ic.ArrowRight size={18} />}>{tr(T.viewWork, lang)}</Button></a>
            <a href={(window.ARL89_URLS&&window.ARL89_URLS.clientPortal)||"Client Portal.html"} style={{ textDecoration: 'none' }}><Button variant={dark ? 'outline' : 'secondary'} size="lg" iconLeft={<Ic.User size={17} />} style={dark ? { color: '#fff', borderColor: 'var(--concrete-500)' } : undefined}>{tr(T.clientArea, lang)}</Button></a>
            <a href={(window.ARL89_URLS&&window.ARL89_URLS.login)||"Login.html"} style={{ textDecoration: 'none' }}><Button variant="ghost" size="lg" iconLeft={<Ic.Server size={17} />} style={dark ? { color: 'var(--concrete-300)' } : undefined}>{tr(T.myTools, lang)}</Button></a>
          </div>
          <div style={{ display: 'flex', gap: 18, marginTop: 28, flexWrap: 'wrap', alignItems: 'center', font: '400 var(--text-sm)/1 var(--font-sans)', color: textSub }}>
            <span style={{ display: 'inline-flex', alignItems: 'center', gap: 7 }}><Ic.MapPin size={15} style={{ color: accent }} />{tr(p.location, lang)}</span>
            <span style={{ display: 'inline-flex', alignItems: 'center', gap: 7 }}><Ic.Languages size={15} style={{ color: accent }} />{tr(p.langs, lang)}</span>
          </div>
        </div>
        <div>
          <image-slot id="headshot" class="hp-headshot" shape="rounded" radius="6"
            placeholder={lang === 'es' ? 'Suelta tu foto' : 'Drop your headshot'}></image-slot>
          <div style={{ marginTop: 12, padding: '10px 12px', background: dark ? 'var(--ink-800)' : 'var(--bg-sunken)', border: '1px solid ' + (dark ? 'var(--ink-600)' : 'var(--border-subtle)'), borderRadius: 'var(--radius-sm)' }}>
            <div style={{ font: '500 var(--text-2xs)/1 var(--font-mono)', letterSpacing: 'var(--tracking-caps)', textTransform: 'uppercase', color: metaCol }}>{tr(T.licenseLabel, lang)}</div>
            <div style={{ marginTop: 5, font: '600 var(--text-sm)/1 var(--font-mono)', color: textMain }}>No. {p.license}</div>
          </div>
        </div>
      </div>
      {/* stats strip */}
      <div style={{ maxWidth: 'var(--content-max)', margin: '44px auto 0', position: 'relative', display: 'flex', gap: 40, flexWrap: 'wrap', paddingTop: 28, borderTop: '1px solid ' + (dark ? 'var(--ink-700)' : 'var(--border-subtle)') }}>
        {CV.stats.map((s) => (
          <div key={tr(s.label, lang)}>
            <div style={{ font: (s.mono ? '600 var(--text-lg)' : '800 var(--text-3xl)') + '/1 ' + (s.mono ? 'var(--font-mono)' : 'var(--font-display)'), color: accent }}>{s.value}</div>
            <div style={{ marginTop: 6, font: '400 var(--text-2xs)/1.3 var(--font-mono)', letterSpacing: 'var(--tracking-caps)', textTransform: 'uppercase', color: metaCol }}>{tr(s.label, lang)}</div>
          </div>
        ))}
      </div>
    </section>
  );
}

/* ---------- competencies ---------- */
function Competencies({ lang, accent }) {
  return (
    <section style={{ maxWidth: 'var(--content-max)', margin: '0 auto', padding: 'var(--block-pad) var(--page-pad) 0' }}>
      <SectionHead label={tr(T.compLabel, lang)} title={tr(T.compTitle, lang)} accent={accent} />
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 14 }} className="hp-comp-grid">
        {CV.competencies.map((c) => {
          const G = Ic[c.icon] || Ic.Box;
          return (
            <Card key={tr(c, lang)} elevation="raised">
              <div style={{ width: 40, height: 40, borderRadius: 'var(--radius-md)', background: 'var(--ink-900)', color: 'var(--amber-500)', display: 'grid', placeItems: 'center', marginBottom: 12 }}><G size={20} /></div>
              <p style={{ margin: 0, font: '500 var(--text-sm)/1.45 var(--font-sans)', color: 'var(--text-body)' }}>{tr(c, lang)}</p>
            </Card>
          );
        })}
      </div>
    </section>
  );
}

/* ---------- experience ---------- */
function Experience({ lang, accent }) {
  return (
    <section id="experience" style={{ maxWidth: 'var(--content-max)', margin: '0 auto', padding: 'var(--block-pad) var(--page-pad) 0' }}>
      <SectionHead label={tr(T.expLabel, lang)} title={tr(T.expTitle, lang)} accent={accent} />
      <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
        {CV.experience.map((job) => (
          <Card key={job.company} elevation="raised" accent={job.current}>
            <div style={{ display: 'grid', gridTemplateColumns: '180px minmax(0,1fr)', gap: 24 }} className="hp-job-grid">
              <div>
                <div style={{ display: 'inline-flex', alignItems: 'center', gap: 7, font: '600 var(--text-xs)/1 var(--font-mono)', letterSpacing: '0.06em', color: job.current ? 'var(--amber-700)' : 'var(--text-muted)' }}>
                  <Ic.Calendar size={14} />{job.dates}
                </div>
                <h3 style={{ margin: '10px 0 0', font: '800 var(--text-md)/1.15 var(--font-display)', color: 'var(--text-strong)' }}>{job.company}</h3>
                <div style={{ marginTop: 6, font: '400 var(--text-xs)/1.3 var(--font-sans)', color: 'var(--text-muted)', display: 'inline-flex', gap: 6 }}>
                  <Ic.MapPin size={13} style={{ marginTop: 1, flex: 'none' }} />{tr(job.location, lang)}
                </div>
              </div>
              <div>
                <div style={{ font: '600 var(--text-sm)/1.3 var(--font-sans)', color: 'var(--text-body)', paddingBottom: 12, marginBottom: 12, borderBottom: '1px solid var(--border-subtle)' }}>{tr(job.role, lang)}</div>
                <ul style={{ margin: 0, padding: 0, listStyle: 'none', display: 'flex', flexDirection: 'column', gap: 9 }}>
                  {job.bullets.map((b, i) => (
                    <li key={i} style={{ display: 'flex', gap: 10, font: '400 var(--text-sm)/1.5 var(--font-sans)', color: 'var(--text-body)' }}>
                      <span style={{ flex: 'none', width: 6, height: 6, marginTop: 7, borderRadius: 1, background: accent, transform: 'rotate(45deg)' }} />
                      <span>{tr(b, lang)}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          </Card>
        ))}
      </div>
    </section>
  );
}

/* ---------- education + certs ---------- */
function EduCerts({ lang, accent }) {
  return (
    <section style={{ maxWidth: 'var(--content-max)', margin: '0 auto', padding: 'var(--block-pad) var(--page-pad) 0' }}>
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 40 }} className="hp-two-col">
        <div>
          <SectionHead label={tr(T.eduLabel, lang)} title={<span style={{ display: 'inline-flex', alignItems: 'center', gap: 12 }}><Ic.GraduationCap size={28} style={{ color: accent }} />{lang === 'es' ? 'Formación' : 'Education'}</span>} accent={accent} />
          <div style={{ display: 'flex', flexDirection: 'column', gap: 0 }}>
            {CV.education.map((e, i) => (
              <div key={i} style={{ padding: '16px 0', borderTop: i === 0 ? 'none' : '1px solid var(--border-subtle)' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', gap: 14, alignItems: 'baseline' }}>
                  <h3 style={{ margin: 0, font: '700 var(--text-base)/1.3 var(--font-display)', color: 'var(--text-strong)' }}>{tr(e.degree, lang)}</h3>
                  <span style={{ flex: 'none', font: '500 var(--text-xs)/1 var(--font-mono)', color: 'var(--text-muted)' }}>{e.years}</span>
                </div>
                <div style={{ marginTop: 5, font: '400 var(--text-sm)/1.3 var(--font-sans)', color: 'var(--text-muted)' }}>{e.school}</div>
              </div>
            ))}
          </div>
        </div>
        <div>
          <SectionHead label={tr(T.certLabel, lang)} title={<span style={{ display: 'inline-flex', alignItems: 'center', gap: 12 }}><Ic.Award size={28} style={{ color: accent }} />{lang === 'es' ? 'Certificaciones' : 'Certifications'}</span>} accent={accent} />
          <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
            {CV.certs.map((c, i) => (
              <div key={i} style={{ display: 'flex', gap: 12, padding: '14px 16px', background: 'var(--bg-surface)', border: '1px solid var(--border-subtle)', borderRadius: 'var(--radius-sm)' }}>
                <Ic.Check size={18} style={{ flex: 'none', color: 'var(--status-success)', marginTop: 1 }} />
                <span style={{ font: '500 var(--text-sm)/1.45 var(--font-sans)', color: 'var(--text-body)' }}>{tr(c, lang)}</span>
              </div>
            ))}
          </div>
          <div style={{ marginTop: 18 }}>
            <Eyebrow accent={accent}>{tr(T.membersLabel, lang)}</Eyebrow>
            <div style={{ display: 'flex', gap: 8, marginTop: 12, flexWrap: 'wrap' }}>
              {CV.memberships.map((m, i) => <Tag key={i} swatch="var(--blueprint-500)">{tr(m, lang)}</Tag>)}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

/* ---------- tools ---------- */
function ToolsStack({ lang, accent }) {
  return (
    <section id="tools" style={{ maxWidth: 'var(--content-max)', margin: '0 auto', padding: 'var(--block-pad) var(--page-pad) 0' }}>
      <SectionHead label={tr(T.toolsLabel, lang)} title={tr(T.toolsTitle, lang)} accent={accent} />
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: 14 }} className="hp-two-col">
        {CV.toolGroups.map((g) => (
          <Card key={tr(g.label, lang)} elevation="raised">
            <Eyebrow accent={accent}>{tr(g.label, lang)}</Eyebrow>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8, marginTop: 14 }}>
              {g.items.map((it) => (
                <span key={it} style={{ font: '500 var(--text-sm)/1 var(--font-sans)', color: 'var(--text-body)', padding: '7px 11px', background: 'var(--bg-sunken)', border: '1px solid var(--border-subtle)', borderRadius: 'var(--radius-sm)' }}>{it}</span>
              ))}
            </div>
          </Card>
        ))}
      </div>
    </section>
  );
}

/* ---------- portfolio ---------- */
function Portfolio({ lang, accent }) {
  return (
    <section id="work" style={{ maxWidth: 'var(--content-max)', margin: '0 auto', padding: 'var(--block-pad) var(--page-pad) 0' }}>
      <SectionHead label={tr(T.workLabel, lang)} title={tr(T.workTitle, lang)} accent={accent} />
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 16 }} className="hp-comp-grid">
        {CV.portfolio.map((p) => {
          const G = Ic[p.icon] || Ic.Box;
          return (
            <Card key={p.name} elevation="raised" interactive>
              <div style={{ height: 130, margin: '-2px -2px 14px', borderRadius: 'var(--radius-sm) var(--radius-sm) 0 0', background: 'linear-gradient(135deg, var(--ink-800), var(--ink-600))', position: 'relative', overflow: 'hidden', display: 'grid', placeItems: 'center' }}>
                <div style={{ position: 'absolute', inset: 0, opacity: 0.1, background: 'repeating-linear-gradient(135deg, var(--amber-500) 0 14px, transparent 14px 28px)' }} />
                <G size={40} style={{ color: 'var(--concrete-400)' }} />
                <span style={{ position: 'absolute', top: 10, left: 10 }}><Badge tone="amber">{tr(p.tag, lang)}</Badge></span>
              </div>
              <h3 style={{ margin: 0, font: '700 var(--text-md)/1.2 var(--font-display)', color: 'var(--text-strong)' }}>{p.name}</h3>
              <p style={{ margin: '5px 0 0', font: '400 var(--text-xs)/1 var(--font-mono)', color: 'var(--text-muted)' }}>{p.location}</p>
              <p style={{ margin: '10px 0 0', font: '400 var(--text-sm)/1.4 var(--font-sans)', color: 'var(--text-body)' }}>{tr(p.type, lang)}</p>
            </Card>
          );
        })}
      </div>
    </section>
  );
}

/* ---------- self-hosted portal teaser ---------- */
function PortalStrip({ lang, accent }) {
  return (
    <section id="access" style={{ maxWidth: 'var(--content-max)', margin: 'var(--block-pad) auto 0', padding: '0 var(--page-pad)' }}>
      <div style={{ background: 'var(--ink-900)', borderRadius: 'var(--radius-lg)', padding: '36px 32px', position: 'relative', overflow: 'hidden' }}>
        <div style={{ position: 'absolute', top: 0, right: 0, width: 180, height: '100%', opacity: 0.08, background: 'repeating-linear-gradient(135deg, var(--amber-500) 0 20px, transparent 20px 40px)' }} />
        <div style={{ position: 'relative', marginBottom: 24 }}>
          <Eyebrow accent="var(--amber-500)">{tr(T.accessLabel, lang)}</Eyebrow>
          <h2 style={{ margin: '12px 0 0', font: '800 var(--text-2xl)/1.05 var(--font-display)', letterSpacing: '-0.02em', color: 'var(--text-inverse)' }}>{tr(T.accessTitle, lang)}</h2>
        </div>
        {/* two doors */}
        <div style={{ position: 'relative', display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 14, marginBottom: 16 }} className="hp-two-col">
          {/* client area */}
          <div style={{ background: 'var(--ink-800)', border: '1px solid var(--ink-600)', borderTop: '3px solid var(--amber-500)', borderRadius: 'var(--radius-md)', padding: 22, display: 'flex', flexDirection: 'column' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 12 }}>
              <div style={{ width: 42, height: 42, flex: 'none', borderRadius: 'var(--radius-md)', background: 'var(--amber-500)', color: 'var(--ink-900)', display: 'grid', placeItems: 'center' }}><Ic.User size={21} /></div>
              <div>
                <div style={{ font: '500 var(--text-2xs)/1 var(--font-mono)', letterSpacing: 'var(--tracking-caps)', textTransform: 'uppercase', color: 'var(--concrete-400)' }}>{lang === 'es' ? 'Para clientes' : 'For clients'}</div>
                <h3 style={{ margin: '4px 0 0', font: '700 var(--text-md)/1.1 var(--font-display)', color: 'var(--text-inverse)' }}>{tr(T.clientArea, lang)}</h3>
              </div>
            </div>
            <p style={{ margin: '0 0 18px', flex: 1, font: '400 var(--text-sm)/1.5 var(--font-sans)', color: 'var(--concrete-300)' }}>{tr(T.clientAreaIntro, lang)}</p>
            <a href={(window.ARL89_URLS&&window.ARL89_URLS.clientPortal)||"Client Portal.html"} style={{ textDecoration: 'none' }}><Button variant="primary" size="md" fullWidth iconRight={<Ic.ArrowRight size={16} />}>{tr(T.enterClient, lang)}</Button></a>
          </div>
          {/* my tools */}
          <div style={{ background: 'var(--ink-800)', border: '1px solid var(--ink-600)', borderTop: '3px solid var(--blueprint-500)', borderRadius: 'var(--radius-md)', padding: 22, display: 'flex', flexDirection: 'column' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 12 }}>
              <div style={{ width: 42, height: 42, flex: 'none', borderRadius: 'var(--radius-md)', background: 'var(--ink-900)', color: 'var(--blueprint-400)', display: 'grid', placeItems: 'center' }}><Ic.Server size={21} /></div>
              <div>
                <div style={{ font: '500 var(--text-2xs)/1 var(--font-mono)', letterSpacing: 'var(--tracking-caps)', textTransform: 'uppercase', color: 'var(--concrete-400)' }}>{lang === 'es' ? 'Para mí' : 'For me'}</div>
                <h3 style={{ margin: '4px 0 0', font: '700 var(--text-md)/1.1 var(--font-display)', color: 'var(--text-inverse)' }}>{tr(T.myTools, lang)}</h3>
              </div>
            </div>
            <p style={{ margin: '0 0 18px', flex: 1, font: '400 var(--text-sm)/1.5 var(--font-sans)', color: 'var(--concrete-300)' }}>{tr(T.toolsAccessIntro, lang)}</p>
            <div style={{ display: 'flex', gap: 8, marginBottom: 16, flexWrap: 'wrap' }}>
              {CV.services.map((s) => {
                const G = Ic[s.icon] || Ic.Box;
                return <span key={s.key} title={s.name} style={{ display: 'inline-flex', alignItems: 'center', gap: 6, padding: '5px 9px', background: 'var(--ink-900)', border: '1px solid var(--ink-600)', borderRadius: 'var(--radius-sm)', font: '500 var(--text-2xs)/1 var(--font-mono)', color: 'var(--concrete-300)' }}><G size={13} />{s.name}</span>;
              })}
            </div>
            <a href={(window.ARL89_URLS&&window.ARL89_URLS.login)||"Login.html"} style={{ textDecoration: 'none' }}><Button variant="outline" size="md" fullWidth iconRight={<Ic.ArrowRight size={16} />} style={{ color: '#fff', borderColor: 'var(--concrete-500)' }}>{tr(T.openPortal, lang)}</Button></a>
          </div>
        </div>
      </div>
    </section>
  );
}

/* ---------- contact CTA ---------- */
function Contact({ lang, accent }) {
  const p = CV.profile;
  return (
    <section id="contact" style={{ maxWidth: 'var(--content-max)', margin: 'var(--block-pad) auto 0', padding: '0 var(--page-pad)' }}>
      <div style={{ background: 'var(--amber-500)', borderRadius: 'var(--radius-lg)', padding: '40px 36px', display: 'grid', gridTemplateColumns: '1fr auto', gap: 28, alignItems: 'center' }} className="hp-cta-grid">
        <div>
          <h2 style={{ margin: 0, font: '900 var(--text-3xl)/1.05 var(--font-display)', letterSpacing: '-0.02em', color: 'var(--ink-900)' }}>{tr(T.ctaTitle, lang)}</h2>
          <p style={{ margin: '10px 0 0', maxWidth: 520, font: '400 var(--text-base)/1.5 var(--font-sans)', color: 'var(--ink-700)' }}>{tr(T.ctaBody, lang)}</p>
          <div style={{ display: 'flex', gap: 18, marginTop: 18, flexWrap: 'wrap', font: '500 var(--text-sm)/1 var(--font-mono)', color: 'var(--ink-800)' }}>
            <span style={{ display: 'inline-flex', alignItems: 'center', gap: 7 }}><Ic.Phone size={15} />{p.phone}</span>
            <span style={{ display: 'inline-flex', alignItems: 'center', gap: 7 }}><Ic.Linkedin size={15} />{p.linkedin}</span>
          </div>
        </div>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 10, minWidth: 220 }}>
          <a href={'mailto:' + p.email} style={{ textDecoration: 'none' }}><Button variant="secondary" size="lg" iconLeft={<Ic.Mail size={17} />} style={{ width: '100%' }}>{tr(T.emailMe, lang)}</Button></a>
          <a href={'tel:' + p.phone.replace(/[^0-9+]/g, '')} style={{ textDecoration: 'none' }}><Button variant="outline" size="lg" iconLeft={<Ic.Phone size={16} />} style={{ width: '100%', background: 'transparent', borderColor: 'var(--ink-900)', color: 'var(--ink-900)' }}>{tr(T.callMe, lang)}</Button></a>
        </div>
      </div>
    </section>
  );
}

/* ---------- footer ---------- */
function Footer({ lang }) {
  const p = CV.profile;
  return (
    <footer style={{ marginTop: 'var(--block-pad)', background: 'var(--ink-900)', color: 'var(--concrete-400)', padding: '36px var(--page-pad)' }}>
      <div style={{ maxWidth: 'var(--content-max)', margin: '0 auto', display: 'flex', alignItems: 'center', gap: 16, flexWrap: 'wrap' }}>
        <span style={{ font: '900 16px/1 var(--font-display)', background: 'var(--amber-500)', color: 'var(--ink-900)', padding: '4px 7px', borderRadius: 'var(--radius-sm)' }}>ARL-89</span>
        <span style={{ font: '400 var(--text-xs)/1.5 var(--font-mono)' }}>{p.name} · {tr(T.footerNote, lang)} · {new Date().getFullYear()}</span>
        <div style={{ flex: 1 }} />
        <div style={{ display: 'flex', gap: 8 }}>
          <a href={'mailto:' + p.email}><IconButton aria-label="Email" variant="outline"><Ic.Mail size={17} /></IconButton></a>
          <a href={p.linkedinUrl} target="_blank" rel="noopener noreferrer"><IconButton aria-label="LinkedIn" variant="outline"><Ic.Linkedin size={17} /></IconButton></a>
          <a href={(window.ARL89_URLS&&window.ARL89_URLS.login)||"Login.html"}><IconButton aria-label="Tools Portal" variant="outline"><Ic.Server size={17} /></IconButton></a>
        </div>
      </div>
    </footer>
  );
}

/* ---------- tweaks ---------- */
const { useTweaks, TweaksPanel, TweakSection, TweakRadio, TweakSlider, TweakColor } = window;

const HOME_DEFAULTS = /*EDITMODE-BEGIN*/{
  "heroTheme": "dark",
  "accent": "#F5A300",
  "density": "regular",
  "fontScale": 100
}/*EDITMODE-END*/;

function App() {
  const [t, setTweak] = useTweaks(HOME_DEFAULTS);
  const [lang, setLangState] = React.useState(() => localStorage.getItem('hp23_lang') || 'en');
  const setLang = (l) => { setLangState(l); try { localStorage.setItem('hp23_lang', l); } catch (e) {} };

  const dark = t.heroTheme === 'dark';
  const accent = t.accent;
  const dens = t.density === 'compact' ? { sec: 18, block: 48 } : t.density === 'comfy' ? { sec: 32, block: 88 } : { sec: 24, block: 68 };

  const rootVars = {
    '--page-pad': '32px',
    '--content-max': '1080px',
    '--sec-gap': dens.sec + 'px',
    '--block-pad': dens.block + 'px',
    fontSize: t.fontScale + '%',
    background: 'var(--bg-page)',
  };

  return (
    <div id="top" style={rootVars}>
      <Nav lang={lang} setLang={setLang} accent={accent} />
      <Hero lang={lang} dark={dark} accent={accent} />
      <Competencies lang={lang} accent={accent} />
      <Experience lang={lang} accent={accent} />
      <EduCerts lang={lang} accent={accent} />
      <ToolsStack lang={lang} accent={accent} />
      <Portfolio lang={lang} accent={accent} />
      <PortalStrip lang={lang} accent={accent} />
      <Contact lang={lang} accent={accent} />
      <Footer lang={lang} />

      <TweaksPanel>
        <TweakSection label={lang === 'es' ? 'Apariencia' : 'Appearance'} />
        <TweakRadio label={lang === 'es' ? 'Tema del encabezado' : 'Hero theme'} value={t.heroTheme}
          options={[{ value: 'dark', label: lang === 'es' ? 'Oscuro' : 'Dark' }, { value: 'light', label: lang === 'es' ? 'Claro' : 'Light' }]}
          onChange={(v) => setTweak('heroTheme', v)} />
        <TweakColor label={lang === 'es' ? 'Acento' : 'Accent'} value={t.accent}
          options={['#F5A300', '#2D6CDF', '#FFE000', '#2F9E5B']}
          onChange={(v) => setTweak('accent', v)} />
        <TweakSection label={lang === 'es' ? 'Disposición' : 'Layout'} />
        <TweakRadio label={lang === 'es' ? 'Densidad' : 'Density'} value={t.density}
          options={['compact', 'regular', 'comfy']}
          onChange={(v) => setTweak('density', v)} />
        <TweakSlider label={lang === 'es' ? 'Escala de texto' : 'Text scale'} value={t.fontScale} min={90} max={115} step={5} unit="%"
          onChange={(v) => setTweak('fontScale', v)} />
      </TweaksPanel>
    </div>
  );
}

ReactDOM.createRoot(document.getElementById('root')).render(<App />);
