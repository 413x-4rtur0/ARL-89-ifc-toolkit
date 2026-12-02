/* HP-23 — Sign-in / Tools Portal gateway.
   Auth screen into the self-hosted stack; on sign-in reveals the four services.
   Composes design-system components. Bilingual (EN/ES). */
const { Button, Badge, Tag, Card, Input, IconButton, Switch } = window.HP23DesignSystem_129dfa;
const Ic = window.HPIcons;
const CV = window.CV;
const T = window.T;
const tr = (o, lang) => (o && typeof o === 'object' ? (o[lang] ?? o.en) : o);

// Real LAN/Tailscale hosts, same source as kits/tools-portal.jsx: injected by
// render-app.php from the arl89_hosts option that setup-wordpress-pages.sh
// keeps in sync. Falls back to whatever host served this page (e.g. a bare
// IP typed in directly) only when that option is unset.
const ACTIVE_HOST = window.location.hostname || 'localhost';
const HOSTS = window.ARL89_HOSTS || {};
const LOCAL_HOST = HOSTS.local || ACTIVE_HOST;
const LAN_IP = HOSTS.lan || ACTIVE_HOST;
const TS_IP = HOSTS.tailscale || ACTIVE_HOST;

function LangToggle({ lang, setLang, onDark }) {
  return (
    <div style={{ display: 'inline-flex', border: '1px solid ' + (onDark ? 'var(--ink-600)' : 'var(--border-default)'), borderRadius: 'var(--radius-sm)', overflow: 'hidden' }}>
      {['en', 'es'].map((l) => (
        <button key={l} onClick={() => setLang(l)} style={{
          border: 'none', cursor: 'pointer', padding: '6px 10px',
          font: '600 var(--text-2xs)/1 var(--font-mono)', letterSpacing: '0.08em', textTransform: 'uppercase',
          background: lang === l ? 'var(--amber-500)' : 'transparent',
          color: lang === l ? 'var(--ink-900)' : (onDark ? 'var(--concrete-400)' : 'var(--text-muted)'),
        }}>{l}</button>
      ))}
    </div>
  );
}

/* ---------- left brand panel ---------- */
function BrandPanel({ lang }) {
  return (
    <div style={{ background: 'var(--ink-900)', color: 'var(--text-inverse)', padding: '44px 40px', position: 'relative', overflow: 'hidden', display: 'flex', flexDirection: 'column' }}>
      <div style={{ position: 'absolute', top: 0, right: 0, width: 160, height: '100%', opacity: 0.08, background: 'repeating-linear-gradient(135deg, var(--amber-500) 0 20px, transparent 20px 40px)' }} />
      <div style={{ position: 'relative', display: 'flex', alignItems: 'center', gap: 10 }}>
        <span style={{ font: '900 18px/1 var(--font-display)', background: 'var(--amber-500)', color: 'var(--ink-900)', padding: '5px 8px', borderRadius: 'var(--radius-sm)', letterSpacing: '-0.02em' }}>ARL-89</span>
        <span style={{ font: '600 var(--text-xs)/1 var(--font-mono)', letterSpacing: 'var(--tracking-caps)', textTransform: 'uppercase', color: 'var(--concrete-300)' }}>Tools Portal</span>
      </div>
      <div style={{ position: 'relative', marginTop: 36, flex: 1 }}>
        <h1 style={{ margin: 0, font: '900 var(--text-3xl)/1.05 var(--font-display)', letterSpacing: '-0.02em' }}>{tr(T.portalHeading, lang)}</h1>
        <p style={{ margin: '12px 0 0', maxWidth: 320, font: '400 var(--text-sm)/1.6 var(--font-sans)', color: 'var(--concrete-300)' }}>{tr(T.loginIntro, lang)}</p>
        <div style={{ marginTop: 28, display: 'flex', flexDirection: 'column', gap: 10 }}>
          {CV.services.map((s) => {
            const G = Ic[s.icon] || Ic.Box;
            const pub = s.exposure === 'public';
            return (
              <div key={s.key} style={{ display: 'flex', alignItems: 'center', gap: 12, padding: '11px 12px', background: 'var(--ink-800)', border: '1px solid var(--ink-600)', borderRadius: 'var(--radius-sm)' }}>
                <div style={{ width: 34, height: 34, borderRadius: 'var(--radius-sm)', background: 'var(--ink-900)', color: 'var(--amber-500)', display: 'grid', placeItems: 'center', flex: 'none' }}><G size={17} /></div>
                <div style={{ flex: 1, minWidth: 0 }}>
                  <div style={{ display: 'flex', alignItems: 'baseline', gap: 6 }}>
                    <span style={{ font: '700 var(--text-sm)/1 var(--font-display)', color: 'var(--text-inverse)' }}>{s.name}</span>
                    <span style={{ font: '500 var(--text-2xs)/1 var(--font-mono)', color: 'var(--concrete-500)' }}>:{s.port}</span>
                  </div>
                  <div style={{ marginTop: 3, font: '400 var(--text-2xs)/1.3 var(--font-sans)', color: 'var(--concrete-400)' }}>{tr(s.desc, lang)}</div>
                </div>
                <span style={{ color: pub ? 'var(--blueprint-400)' : 'var(--concrete-500)', flex: 'none' }}>{pub ? <Ic.Globe size={15} /> : <Ic.Lock size={15} />}</span>
              </div>
            );
          })}
        </div>
      </div>
      <div style={{ position: 'relative', marginTop: 28, paddingTop: 18, borderTop: '1px solid var(--ink-700)', display: 'flex', alignItems: 'center', gap: 8, font: '400 var(--text-2xs)/1.4 var(--font-mono)', letterSpacing: '0.06em', textTransform: 'uppercase', color: 'var(--concrete-500)' }}>
        <Ic.Shield size={14} />{lang === 'es' ? 'Detrás de Tailscale · Cloudflare Tunnel' : 'Behind Tailscale · Cloudflare Tunnel'}
      </div>
    </div>
  );
}

/* ---------- entry gate: username + password, owner sets each account's reach ---------- */
function SignInForm({ lang, onSignIn, mode, setMode }) {
  const [user, setUser] = React.useState('');
  const [pass, setPass] = React.useState('');
  const [show, setShow] = React.useState(false);
  const [error, setError] = React.useState('');
  const host = mode === 'local' ? LOCAL_HOST : mode === 'lan' ? LAN_IP : TS_IP;
  const submit = (e) => {
    e.preventDefault();
    const acc = window.CPUtil.findAccount(user, pass);
    if (!acc) { setError(tr(T.invalidLogin, lang)); return; }
    setError('');
    onSignIn(acc);
  };

  return (
    <form onSubmit={submit} style={{ padding: '44px 44px', display: 'flex', flexDirection: 'column', height: '100%' }}>
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
        <Badge tone="amber">{tr(T.loginTitle, lang)}</Badge>
        <LangToggle lang={lang} setLang={(l) => onSignIn._setLang(l)} />
      </div>
      <h2 style={{ margin: '20px 0 0', font: '800 var(--text-2xl)/1.05 var(--font-display)', letterSpacing: '-0.02em', color: 'var(--text-strong)' }}>{lang === 'es' ? 'Accede a tus herramientas' : 'Access your tools'}</h2>
      <p style={{ margin: '8px 0 0', font: '400 var(--text-sm)/1.5 var(--font-sans)', color: 'var(--text-muted)' }}>{CV.profile.name}</p>

      <div style={{ marginTop: 26, display: 'flex', flexDirection: 'column', gap: 16 }}>
        <Input label={tr(T.userLabel, lang)} placeholder={(window.ARL89_DEV_ACCOUNT&&window.ARL89_DEV_ACCOUNT.username)||'owner'} value={user} onChange={(e) => setUser(e.target.value)} prefix={<Ic.User size={15} />} />
        <div>
          <Input label={tr(T.passLabel, lang)} type={show ? 'text' : 'password'} placeholder="••••••••" value={pass} onChange={(e) => setPass(e.target.value)}
            prefix={<Ic.Lock size={15} />}
            suffix={<span onClick={() => setShow((s) => !s)} style={{ cursor: 'pointer', display: 'inline-flex', color: 'var(--text-muted)' }}>{show ? <Ic.EyeOff size={15} /> : <Ic.Eye size={15} />}</span>} />
        </div>
        {error && <div style={{ display: 'flex', alignItems: 'center', gap: 8, font: '500 var(--text-xs)/1 var(--font-sans)', color: 'var(--status-danger)' }}><Ic.AlertTriangle size={14} />{error}</div>}
      </div>

      <div style={{ marginTop: 18, display: 'flex', alignItems: 'center', gap: 12, padding: '13px 15px', background: 'var(--bg-sunken)', border: '1px solid var(--border-subtle)', borderRadius: 'var(--radius-md)' }}>
        <span style={{ width: 36, height: 36, flex: 'none', borderRadius: 'var(--radius-sm)', background: 'var(--ink-900)', color: 'var(--amber-500)', display: 'grid', placeItems: 'center' }}><Ic.Shield size={18} /></span>
        <p style={{ margin: 0, font: '400 var(--text-sm)/1.45 var(--font-sans)', color: 'var(--text-body)' }}>{lang === 'es' ? 'Una sola cuenta, sin contraseñas repetidas por herramienta. Usa las credenciales de desarrollo configuradas por el propietario.' : 'One account, no repeated per-tool passwords. Use the development credentials configured by the owner.'} <code style={{ font: '600 11px/1 var(--font-mono)', background: 'var(--bg-surface)', padding: '2px 5px', borderRadius: 3 }}>{(window.ARL89_DEV_ACCOUNT&&window.ARL89_DEV_ACCOUNT.username)||'owner'}</code></p>
      </div>

      {/* access network */}
      <div style={{ marginTop: 18 }}>
        <div style={{ font: '500 var(--text-2xs)/1 var(--font-mono)', letterSpacing: 'var(--tracking-caps)', textTransform: 'uppercase', color: 'var(--text-muted)', marginBottom: 8 }}>{tr(T.accessVia, lang)}</div>
        <div style={{ display: 'flex', gap: 12, alignItems: 'center', flexWrap: 'wrap' }}>
          <div style={{ display: 'inline-flex', background: 'var(--bg-surface)', border: '1px solid var(--border-default)', borderRadius: 'var(--radius-md)', padding: 3 }}>
            {[['local', 'Wifi', 'Local'], ['lan', 'Server', 'LAN IPs'], ['tailscale', 'Globe', 'Tailscale']].map(([m, ic, label]) => {
              const G = Ic[ic]; const on = mode === m;
              return (
                <button type="button" key={m} onClick={() => setMode(m)} style={{
                  display: 'inline-flex', alignItems: 'center', gap: 7, border: 'none', cursor: 'pointer',
                  font: '600 var(--text-sm)/1 var(--font-sans)', padding: '7px 13px', borderRadius: 'var(--radius-sm)',
                  background: on ? 'var(--ink-900)' : 'transparent', color: on ? 'var(--text-inverse)' : 'var(--text-muted)',
                }}><G size={14} />{label}</button>
              );
            })}
          </div>
          <code style={{ font: '400 var(--text-xs)/1 var(--font-mono)', color: 'var(--text-muted)', padding: '8px 10px', background: 'var(--bg-sunken)', border: '1px solid var(--border-subtle)', borderRadius: 'var(--radius-sm)' }}>host = {host}</code>
        </div>
      </div>

      <div style={{ marginTop: 24 }}>
        <Button variant="primary" size="lg" type="submit" fullWidth iconRight={<Ic.ArrowRight size={17} />}>{tr(T.signInBtn, lang)}</Button>
      </div>
      <div style={{ marginTop: 16, display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 12, flexWrap: 'wrap' }}>
        <a href={(window.ARL89_URLS&&window.ARL89_URLS.home)||"Alex Gutierrez Mora — CV.html"} style={{ textDecoration: 'none', display: 'inline-flex', alignItems: 'center', gap: 6, font: '500 var(--text-sm)/1 var(--font-sans)', color: 'var(--text-link)' }}><Ic.ArrowLeft size={15} />{tr(T.backHome, lang)}</a>
        <span style={{ font: '400 var(--text-xs)/1 var(--font-sans)', color: 'var(--text-faint)' }}>{tr(T.needAccess, lang)}</span>
      </div>
    </form>
  );
}

/* ---------- access control: admin toggles what the client dashboard shows ---------- */
function AccessRow({ item, access, toggle, lang }) {
  const G = item.icon ? (Ic[item.icon] || Ic.Box) : null;
  return (
    <div style={{ display: 'flex', alignItems: 'center', gap: 12, padding: '12px 2px', borderTop: '1px solid var(--border-subtle)' }}>
      {G && <span style={{ width: 32, height: 32, borderRadius: 'var(--radius-sm)', background: 'var(--bg-sunken)', border: '1px solid var(--border-subtle)', color: 'var(--text-muted)', display: 'grid', placeItems: 'center', flex: 'none' }}><G size={15} /></span>}
      <span style={{ flex: 1, font: '600 var(--text-sm)/1 var(--font-sans)', color: 'var(--text-body)' }}>{tr(item.label, lang)}</span>
      <Switch checked={access[item.key] !== false} onChange={() => toggle(item.key)} />
    </div>
  );
}

function AccessControl({ lang }) {
  const CT = window.CT;
  const { getAccess, setAccess } = window.CPUtil;
  const [access, setAccessState] = React.useState(getAccess());
  const [saved, setSaved] = React.useState(false);
  const toggle = (key) => {
    const next = { ...access, [key]: access[key] === false ? true : false };
    setAccessState(next); setAccess(next); setSaved(true);
  };
  const sections = [
    { key: 'navProjects', icon: 'Layout', label: CT.navProjects },
    { key: 'navBilling', icon: 'Receipt', label: CT.navBilling },
    { key: 'navServices', icon: 'Server', label: CT.navServices },
    { key: 'navMessages', icon: 'Mail', label: CT.navMessages },
  ];
  const ptabs = [
    { key: 'tabOverview', label: CT.tabOverview },
    { key: 'tabDesign', label: CT.tabDesign },
    { key: 'tabBudget', label: CT.tabBudget },
    { key: 'tabBilling', label: CT.tabBilling },
    { key: 'tabDocs', label: CT.tabDocs },
    { key: 'tabActivity', label: CT.tabActivity },
  ];
  return (
    <div>
      <h2 style={{ margin: 0, font: '800 var(--text-2xl)/1.05 var(--font-display)', letterSpacing: '-0.02em', color: 'var(--text-strong)' }}>{tr(T.accessHeading, lang)}</h2>
      <p style={{ margin: '8px 0 0', maxWidth: 640, font: '400 var(--text-sm)/1.5 var(--font-sans)', color: 'var(--text-muted)' }}>{tr(T.accessLead, lang)}</p>
      <div className="hp-two-col" style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: 16, marginTop: 22 }}>
        <Card title={tr(T.dashSections, lang)} elevation="raised">
          <div>{sections.map((s) => <AccessRow key={s.key} item={s} access={access} toggle={toggle} lang={lang} />)}</div>
        </Card>
        <Card title={tr(T.projectTabsLabel, lang)} elevation="raised">
          <div>{ptabs.map((t) => <AccessRow key={t.key} item={t} access={access} toggle={toggle} lang={lang} />)}</div>
        </Card>
      </div>
      {saved ? <div style={{ marginTop: 16, display: 'inline-flex', alignItems: 'center', gap: 8, font: '500 var(--text-xs)/1 var(--font-mono)', letterSpacing: '0.04em', textTransform: 'uppercase', color: 'var(--status-success)' }}><Ic.Check size={14} />{tr(T.savedHint, lang)}</div> : null}
    </div>
  );
}

/* ---------- users & access levels: owner creates manager logins, scopes their reach ---------- */
function ToolChip({ on, label, onClick }) {
  return (
    <button type="button" onClick={onClick} style={{
      display: 'inline-flex', alignItems: 'center', gap: 6, cursor: 'pointer',
      border: '1px solid ' + (on ? 'var(--border-strong)' : 'var(--border-default)'),
      background: on ? 'var(--ink-900)' : 'var(--bg-sunken)', color: on ? 'var(--amber-500)' : 'var(--text-muted)',
      padding: '6px 11px', borderRadius: 'var(--radius-sm)', font: '600 var(--text-xs)/1 var(--font-sans)',
    }}>{on ? <Ic.Check size={13} /> : null}{label}</button>
  );
}

function UsersPanel({ lang, onAccountsChange }) {
  const { getAccounts, setAccounts } = window.CPUtil;
  const [accounts, setAccountsState] = React.useState(getAccounts());
  const [form, setForm] = React.useState({ username: '', password: '', name: '', tools: [], canManageAccess: false });
  const [error, setError] = React.useState('');

  const persist = (next) => { setAccountsState(next); setAccounts(next); onAccountsChange && onAccountsChange(next); };
  const toggleTool = (acc, key) => persist(accounts.map((a) => a === acc ? { ...a, tools: a.tools.includes(key) ? a.tools.filter((t) => t !== key) : [...a.tools, key] } : a));
  const toggleManage = (acc) => persist(accounts.map((a) => a === acc ? { ...a, canManageAccess: !a.canManageAccess } : a));
  const removeAccount = (acc) => persist(accounts.filter((a) => a !== acc));

  const addAccount = (e) => {
    e.preventDefault();
    const uname = form.username.trim();
    if (!uname || !form.password.trim()) { setError(tr(T.needUserPass, lang)); return; }
    if (accounts.some((a) => a.username.toLowerCase() === uname.toLowerCase())) { setError(tr(T.userExists, lang)); return; }
    const acc = { username: uname, password: form.password, name: form.name.trim() || uname, role: 'manager', tools: form.tools, canManageAccess: form.canManageAccess };
    persist([...accounts, acc]);
    setForm({ username: '', password: '', name: '', tools: [], canManageAccess: false }); setError('');
  };

  return (
    <div>
      <h2 style={{ margin: 0, font: '800 var(--text-2xl)/1.05 var(--font-display)', letterSpacing: '-0.02em', color: 'var(--text-strong)' }}>{tr(T.usersHeading, lang)}</h2>
      <p style={{ margin: '8px 0 0', maxWidth: 640, font: '400 var(--text-sm)/1.5 var(--font-sans)', color: 'var(--text-muted)' }}>{tr(T.usersLead, lang)}</p>

      <div style={{ display: 'flex', flexDirection: 'column', gap: 14, marginTop: 22 }}>
        {accounts.map((a) => (
          <Card key={a.username} elevation="raised">
            <div style={{ display: 'flex', alignItems: 'center', gap: 12, flexWrap: 'wrap' }}>
              <span style={{ width: 36, height: 36, flex: 'none', borderRadius: '50%', background: a.role === 'owner' ? 'var(--amber-500)' : 'var(--ink-900)', color: a.role === 'owner' ? 'var(--ink-900)' : 'var(--amber-500)', display: 'grid', placeItems: 'center', font: '700 var(--text-xs)/1 var(--font-mono)' }}>{a.name.slice(0, 2).toUpperCase()}</span>
              <div style={{ minWidth: 0 }}>
                <div style={{ font: '700 var(--text-sm)/1.1 var(--font-sans)', color: 'var(--text-strong)' }}>{a.name}</div>
                <div style={{ font: '400 var(--text-xs)/1 var(--font-mono)', color: 'var(--text-faint)' }}>@{a.username}</div>
              </div>
              <Badge tone={a.role === 'owner' ? 'amber' : 'neutral'}>{a.role === 'owner' ? tr(T.ownerRole, lang) : tr(T.managerRole, lang)}</Badge>
              <div style={{ flex: 1 }} />
              {a.role !== 'owner' && <IconButton aria-label="Remove user" variant="ghost" size="sm" onClick={() => removeAccount(a)}><Ic.X size={15} /></IconButton>}
            </div>
            {a.role !== 'owner' && (
              <div style={{ marginTop: 14, paddingTop: 14, borderTop: '1px solid var(--border-subtle)' }}>
                <div style={{ font: '500 var(--text-2xs)/1 var(--font-mono)', letterSpacing: 'var(--tracking-caps)', textTransform: 'uppercase', color: 'var(--text-faint)', marginBottom: 8 }}>{tr(T.allowedTools, lang)}</div>
                <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
                  {CV.services.map((s) => <ToolChip key={s.key} label={s.name} on={a.tools.includes(s.key)} onClick={() => toggleTool(a, s.key)} />)}
                </div>
                <label style={{ display: 'inline-flex', alignItems: 'center', gap: 9, marginTop: 14, cursor: 'pointer', font: '400 var(--text-sm)/1 var(--font-sans)', color: 'var(--text-body)' }}>
                  <Switch checked={!!a.canManageAccess} onChange={() => toggleManage(a)} />
                  {tr(T.canManageAccessLabel, lang)}
                </label>
              </div>
            )}
          </Card>
        ))}
      </div>

      <div style={{ marginTop: 18 }}>
        <Card title={tr(T.addUser, lang)} elevation="raised">
          <form onSubmit={addAccount} style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
            <div className="hp-two-col" style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: 14 }}>
              <Input label={lang === 'es' ? 'Nombre' : 'Name'} value={form.name} onChange={(e) => setForm((f) => ({ ...f, name: e.target.value }))} prefix={<Ic.User size={15} />} />
              <Input label={tr(T.userLabel, lang)} value={form.username} onChange={(e) => setForm((f) => ({ ...f, username: e.target.value }))} prefix={<Ic.User size={15} />} />
            </div>
            <Input label={tr(T.passLabel, lang)} value={form.password} onChange={(e) => setForm((f) => ({ ...f, password: e.target.value }))} prefix={<Ic.Lock size={15} />} />
            <div>
              <div style={{ font: '500 var(--text-2xs)/1 var(--font-mono)', letterSpacing: 'var(--tracking-caps)', textTransform: 'uppercase', color: 'var(--text-faint)', marginBottom: 8 }}>{tr(T.allowedTools, lang)}</div>
              <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
                {CV.services.map((s) => <ToolChip key={s.key} label={s.name} on={form.tools.includes(s.key)} onClick={() => setForm((f) => ({ ...f, tools: f.tools.includes(s.key) ? f.tools.filter((t) => t !== s.key) : [...f.tools, s.key] }))} />)}
              </div>
            </div>
            <label style={{ display: 'inline-flex', alignItems: 'center', gap: 9, cursor: 'pointer', font: '400 var(--text-sm)/1 var(--font-sans)', color: 'var(--text-body)' }}>
              <Switch checked={form.canManageAccess} onChange={() => setForm((f) => ({ ...f, canManageAccess: !f.canManageAccess }))} />
              {tr(T.canManageAccessLabel, lang)}
            </label>
            {error && <div style={{ display: 'flex', alignItems: 'center', gap: 8, font: '500 var(--text-xs)/1 var(--font-sans)', color: 'var(--status-danger)' }}><Ic.AlertTriangle size={14} />{error}</div>}
            <div><Button variant="primary" size="md" type="submit" iconLeft={<Ic.Plus size={15} />}>{tr(T.addUser, lang)}</Button></div>
          </form>
        </Card>
      </div>
    </div>
  );
}

/* ---------- signed-in portal ---------- */
function PortalView({ lang, account, onSignOut, mode, setMode }) {
  const [copied, setCopied] = React.useState(null);
  const [panel, setPanel] = React.useState('tools');
  const [accounts, setAccounts] = React.useState(window.CPUtil.getAccounts());
  const host = mode === 'local' ? LOCAL_HOST : mode === 'lan' ? LAN_IP : TS_IP;
  const myTools = CV.services.filter((s) => account.tools.includes(s.key));
  const upCount = myTools.length;
  const copy = (key, url) => {
    try { navigator.clipboard && navigator.clipboard.writeText(url); } catch (e) {}
    setCopied(key); setTimeout(() => setCopied(null), 1200);
  };
  const tabs = [['tools', 'Server', T.tabTools]];
  if (account.canManageAccess) tabs.push(['access', 'Layout', T.tabAccess]);
  if (account.role === 'owner') tabs.push(['users', 'Users', T.tabUsers]);
  return (
    <div style={{ minHeight: '100vh', background: 'var(--bg-page)' }}>
      <header style={{ display: 'flex', alignItems: 'center', gap: 16, padding: '0 28px', height: 60, background: 'var(--ink-900)', color: 'var(--text-inverse)', borderBottom: '3px solid var(--amber-500)' }}>
        <span style={{ font: '900 18px/1 var(--font-display)', background: 'var(--amber-500)', color: 'var(--ink-900)', padding: '5px 8px', borderRadius: 'var(--radius-sm)' }}>ARL-89</span>
        <span style={{ font: '600 var(--text-xs)/1 var(--font-mono)', letterSpacing: 'var(--tracking-caps)', textTransform: 'uppercase', color: 'var(--concrete-300)' }}>{tr(T.portalHeading, lang)}</span>
        <div style={{ display: 'inline-flex', background: 'var(--ink-800)', border: '1px solid var(--ink-600)', borderRadius: 'var(--radius-md)', padding: 3, marginLeft: 10 }}>
          {tabs.map(([k, ic, label]) => {
            const G = Ic[ic] || Ic.Box; const on = panel === k;
            return (
              <button key={k} onClick={() => setPanel(k)} style={{ display: 'inline-flex', alignItems: 'center', gap: 7, border: 'none', cursor: 'pointer', font: '600 var(--text-sm)/1 var(--font-sans)', padding: '7px 13px', borderRadius: 'var(--radius-sm)', background: on ? 'var(--amber-500)' : 'transparent', color: on ? 'var(--ink-900)' : 'var(--concrete-300)' }}><G size={14} />{tr(label, lang)}</button>
            );
          })}
        </div>
        <div style={{ flex: 1 }} />
        <span style={{ display: 'inline-flex', alignItems: 'center', gap: 7, font: '400 var(--text-xs)/1 var(--font-mono)', color: 'var(--concrete-400)' }}><Ic.Server size={15} />{upCount}/{CV.services.length} {tr(T.servicesUp, lang)}</span>
        <span style={{ display: 'inline-flex', alignItems: 'center', gap: 8, font: '500 var(--text-xs)/1 var(--font-sans)', color: 'var(--concrete-300)' }}>
          <span style={{ width: 26, height: 26, borderRadius: '50%', background: 'var(--amber-500)', color: 'var(--ink-900)', display: 'grid', placeItems: 'center', font: '700 var(--text-2xs)/1 var(--font-mono)' }}>{account.name.slice(0, 2).toUpperCase()}</span>
          {account.name}
          <Badge tone={account.role === 'owner' ? 'amber' : 'neutral'}>{account.role === 'owner' ? tr(T.ownerRole, lang) : tr(T.managerRole, lang)}</Badge>
        </span>
        <Button variant="outline" size="sm" onClick={onSignOut} style={{ color: '#fff', borderColor: 'var(--concrete-500)' }}>{tr(T.signOut, lang)}</Button>
      </header>
      <main style={{ maxWidth: 920, margin: '0 auto', padding: '32px 28px 56px' }}>
        {panel === 'access' ? <AccessControl lang={lang} /> : panel === 'users' ? <UsersPanel lang={lang} onAccountsChange={setAccounts} /> : (<React.Fragment>
        <div style={{ display: 'flex', alignItems: 'flex-end', justifyContent: 'space-between', gap: 16, flexWrap: 'wrap', marginBottom: 22 }}>
          <div>
            <div style={{ display: 'inline-flex', alignItems: 'center', gap: 8, font: '500 var(--text-xs)/1 var(--font-mono)', letterSpacing: '0.06em', textTransform: 'uppercase', color: 'var(--status-success)' }}><Ic.Check size={14} />{tr(T.welcome, lang)}</div>
            <h1 style={{ margin: '10px 0 0', font: '800 var(--text-3xl)/1.05 var(--font-display)', letterSpacing: '-0.02em', color: 'var(--text-strong)' }}>{tr(T.portalHeading, lang)}</h1>
          </div>
          <div style={{ display: 'inline-flex', background: 'var(--bg-surface)', border: '1px solid var(--border-default)', borderRadius: 'var(--radius-md)', padding: 3 }}>
            {[['local', 'Wifi', 'Local'], ['lan', 'Server', 'LAN IPs'], ['tailscale', 'Globe', 'Tailscale']].map(([m, ic, label]) => {
              const G = Ic[ic]; const on = mode === m;
              return (
                <button key={m} onClick={() => setMode(m)} style={{ display: 'inline-flex', alignItems: 'center', gap: 7, border: 'none', cursor: 'pointer', font: '600 var(--text-sm)/1 var(--font-sans)', padding: '8px 14px', borderRadius: 'var(--radius-sm)', background: on ? 'var(--ink-900)' : 'transparent', color: on ? 'var(--text-inverse)' : 'var(--text-muted)' }}><G size={15} />{label}</button>
              );
            })}
          </div>
        </div>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: 14 }} className="hp-portal-grid">
          {myTools.map((s) => {
            const G = Ic[s.icon] || Ic.Box;
            const url = `http://${host}:${s.port}`;
            const pub = s.exposure === 'public';
            return (
              <Card key={s.key} elevation="raised" interactive>
                <div style={{ display: 'flex', gap: 14, alignItems: 'flex-start' }}>
                  <div style={{ width: 44, height: 44, borderRadius: 'var(--radius-md)', flex: 'none', display: 'grid', placeItems: 'center', background: 'var(--ink-900)', color: 'var(--amber-500)' }}><G size={22} /></div>
                  <div style={{ flex: 1, minWidth: 0 }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                      <h3 style={{ margin: 0, font: '700 var(--text-md)/1.1 var(--font-display)', color: 'var(--text-strong)' }}>{s.name}</h3>
                      <span style={{ font: '500 var(--text-2xs)/1 var(--font-mono)', color: 'var(--text-faint)' }}>:{s.port}</span>
                    </div>
                    <p style={{ margin: '3px 0 0', font: '400 var(--text-sm)/1.4 var(--font-sans)', color: 'var(--text-muted)' }}>{tr(s.desc, lang)}</p>
                  </div>
                  <Badge tone={pub ? 'info' : 'neutral'} dot>{pub ? tr(T.public, lang) : tr(T.private, lang)}</Badge>
                </div>
                <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginTop: 14, padding: '8px 10px', background: 'var(--bg-sunken)', borderRadius: 'var(--radius-sm)', border: '1px solid var(--border-subtle)' }}>
                  <span style={{ width: 7, height: 7, borderRadius: '50%', flex: 'none', background: 'var(--status-success)' }} />
                  <code style={{ flex: 1, font: '400 var(--text-xs)/1 var(--font-mono)', color: 'var(--text-body)', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{url}</code>
                  <IconButton aria-label="Copy URL" variant="ghost" size="sm" onClick={() => copy(s.key, url)}>{copied === s.key ? <Ic.Check size={15} /> : <Ic.Copy size={15} />}</IconButton>
                </div>
                <div style={{ display: 'flex', justifyContent: 'flex-end', marginTop: 12 }}>
                  <a href={url} target="_blank" rel="noopener noreferrer" style={{ textDecoration: 'none' }}><Button variant="outline" size="sm" iconRight={<Ic.ExternalLink size={14} />}>{tr(T.open, lang)}</Button></a>
                </div>
              </Card>
            );
          })}
        </div>
        {myTools.length === 0 && (
          <p style={{ margin: '10px 0 0', font: '400 var(--text-sm)/1.5 var(--font-sans)', color: 'var(--text-faint)' }}>{lang === 'es' ? 'Tu cuenta no tiene herramientas asignadas todavía. Pide al propietario que te dé acceso.' : 'Your account has no tools assigned yet. Ask the owner to grant access.'}</p>
        )}
        <div style={{ marginTop: 18 }}>
          <Card accent elevation="raised">
            <div style={{ display: 'flex', gap: 14, alignItems: 'flex-start' }}>
              <div style={{ color: 'var(--amber-600)', marginTop: 2 }}><Ic.Shield size={22} /></div>
              <div>
                <h3 style={{ margin: 0, font: '700 var(--text-md)/1.2 var(--font-display)', color: 'var(--text-strong)' }}>{lang === 'es' ? 'Acceso seguro' : 'Secure access'}</h3>
                <p style={{ margin: '6px 0 0', maxWidth: 600, font: '400 var(--text-sm)/1.5 var(--font-sans)', color: 'var(--text-muted)' }}>{lang === 'es' ? 'WordPress se publica mediante Cloudflare Tunnel. Redmine, Kanboard y Dolibarr permanecen privados a través de Tailscale.' : 'WordPress is published through Cloudflare Tunnel. Redmine, Kanboard and Dolibarr stay private over Tailscale.'}</p>
                <div style={{ display: 'flex', gap: 8, marginTop: 12, flexWrap: 'wrap' }}>
                  <Tag swatch="var(--blueprint-500)">Cloudflare Tunnel</Tag>
                  <Tag swatch="var(--ink-700)">Tailscale</Tag>
                  <Tag swatch="var(--status-warning)">Cloudflare Access</Tag>
                </div>
              </div>
            </div>
          </Card>
        </div>
        </React.Fragment>)}
      </main>
    </div>
  );
}

function App() {
  const [lang, setLangState] = React.useState(() => localStorage.getItem('hp23_lang') || 'en');
  const setLang = (l) => { setLangState(l); try { localStorage.setItem('hp23_lang', l); } catch (e) {} };
  const [account, setAccount] = React.useState(() => {
    const uname = window.CPUtil.getSession();
    if (!uname) return null;
    return window.CPUtil.getAccounts().find((a) => a.username === uname) || null;
  });
  const [mode, setMode] = React.useState('local');

  const signIn = (acc) => { setAccount(acc); window.CPUtil.setSession(acc.username); };
  signIn._setLang = setLang;
  const signOut = () => { setAccount(null); window.CPUtil.setSession(null); };

  if (account) return <PortalView lang={lang} account={account} onSignOut={signOut} mode={mode} setMode={setMode} />;

  return (
    <div style={{ minHeight: '100vh', display: 'grid', placeItems: 'center', padding: '32px 20px', background: 'var(--bg-page)' }}>
      <div className="hp-login-card" style={{ width: '100%', maxWidth: 880, display: 'grid', gridTemplateColumns: '1fr 1fr', background: 'var(--bg-surface)', border: '2px solid var(--border-strong)', borderRadius: 'var(--radius-lg)', overflow: 'hidden', boxShadow: 'var(--shadow-lg)' }}>
        <BrandPanel lang={lang} />
        <SignInForm lang={lang} onSignIn={signIn} mode={mode} setMode={setMode} />
      </div>
    </div>
  );
}

ReactDOM.createRoot(document.getElementById('root')).render(<App />);
