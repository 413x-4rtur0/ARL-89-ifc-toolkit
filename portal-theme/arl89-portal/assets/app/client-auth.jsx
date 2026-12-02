/* HP-23 Client Portal — auth (sign in / create account · Google + email).
   Exposes window.ClientAuth. */
(function () {
  const { Button, Badge, Input } = window.HP23DesignSystem_129dfa;
  const Ic = window.HPIcons;
  const CT = window.CT;
  const CLIENT = window.CLIENT;
  const tr = (o, lang) => (o && typeof o === 'object' && !React.isValidElement(o) ? (o[lang] ?? o.en) : o);

  function GoogleMark({ size = 18 }) {
    return (
      <svg width={size} height={size} viewBox="0 0 24 24" style={{ flex: 'none', display: 'block' }}>
        <path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92a5.06 5.06 0 0 1-2.2 3.32v2.77h3.57c2.08-1.92 3.27-4.74 3.27-8.1z"/>
        <path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84A11 11 0 0 0 12 23z"/>
        <path fill="#FBBC05" d="M5.84 14.1a6.6 6.6 0 0 1 0-4.2V7.06H2.18a11 11 0 0 0 0 9.88l3.66-2.84z"/>
        <path fill="#EA4335" d="M12 4.75c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 1.46 14.97.5 12 .5A11 11 0 0 0 2.18 7.06l3.66 2.84C6.71 7.3 9.14 4.75 12 4.75z"/>
      </svg>
    );
  }

  function LangToggle({ lang, setLang }) {
    return (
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
    );
  }

  /* left brand / value panel */
  function BrandPanel({ lang, accent }) {
    const bullets = [
      { icon: 'TrendingUp', en: 'Track every phase in real time', es: 'Sigue cada fase en tiempo real' },
      { icon: 'PenTool', en: 'Review designs and comment on the plans', es: 'Revisa diseños y comenta los planos' },
      { icon: 'Wallet', en: 'See budgets, labor cost and invoices', es: 'Ve presupuestos, mano de obra y facturas' },
    ];
    return (
      <div style={{ background: 'var(--ink-900)', color: 'var(--text-inverse)', padding: '44px 40px', position: 'relative', overflow: 'hidden', display: 'flex', flexDirection: 'column' }}>
        <div style={{ position: 'absolute', top: 0, right: 0, width: 170, height: '100%', opacity: 0.08, background: 'repeating-linear-gradient(135deg, var(--amber-500) 0 20px, transparent 20px 40px)' }} />
        <div style={{ position: 'relative', display: 'flex', alignItems: 'center', gap: 10 }}>
          <span style={{ font: '900 18px/1 var(--font-display)', background: accent, color: 'var(--ink-900)', padding: '5px 8px', borderRadius: 'var(--radius-sm)', letterSpacing: '-0.02em' }}>HP-23</span>
          <span style={{ font: '600 var(--text-xs)/1 var(--font-mono)', letterSpacing: 'var(--tracking-caps)', textTransform: 'uppercase', color: 'var(--concrete-300)' }}>{tr(CT.portal, lang)}</span>
        </div>
        <div style={{ position: 'relative', marginTop: 40, flex: 1 }}>
          <h1 style={{ margin: 0, font: '900 var(--text-4xl)/1.02 var(--font-display)', letterSpacing: '-0.03em' }}>
            {lang === 'es' ? 'Tu obra, clara de principio a fin.' : 'Your build, clear from start to finish.'}
          </h1>
          <p style={{ margin: '14px 0 0', maxWidth: 340, font: '400 var(--text-base)/1.6 var(--font-sans)', color: 'var(--concrete-300)' }}>{tr(CT.authLead, lang)}</p>
          <div style={{ marginTop: 30, display: 'flex', flexDirection: 'column', gap: 14 }}>
            {bullets.map((b) => {
              const G = Ic[b.icon] || Ic.Box;
              return (
                <div key={b.icon} style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
                  <div style={{ width: 38, height: 38, borderRadius: 'var(--radius-sm)', flex: 'none', background: 'var(--ink-800)', border: '1px solid var(--ink-600)', color: accent, display: 'grid', placeItems: 'center' }}><G size={18} /></div>
                  <span style={{ font: '500 var(--text-sm)/1.4 var(--font-sans)', color: 'var(--concrete-200)' }}>{tr(b, lang)}</span>
                </div>
              );
            })}
          </div>
        </div>
        <div style={{ position: 'relative', marginTop: 28, paddingTop: 18, borderTop: '1px solid var(--ink-700)', display: 'flex', alignItems: 'center', gap: 8, font: '400 var(--text-2xs)/1.4 var(--font-mono)', letterSpacing: '0.06em', textTransform: 'uppercase', color: 'var(--concrete-500)' }}>
          <Ic.Shield size={14} />{tr(CT.secure, lang)}
        </div>
      </div>
    );
  }

  function Divider({ label }) {
    return (
      <div style={{ display: 'flex', alignItems: 'center', gap: 12, margin: '18px 0' }}>
        <span style={{ flex: 1, height: 1, background: 'var(--border-default)' }} />
        <span style={{ font: '500 var(--text-2xs)/1 var(--font-mono)', letterSpacing: 'var(--tracking-caps)', textTransform: 'uppercase', color: 'var(--text-faint)' }}>{label}</span>
        <span style={{ flex: 1, height: 1, background: 'var(--border-default)' }} />
      </div>
    );
  }

  function AuthForm({ lang, setLang, mode, setMode, onAuth, accent }) {
    const [show, setShow] = React.useState(false);
    const isUp = mode === 'signup';
    const submit = (e) => { e.preventDefault(); onAuth(); };
    return (
      <form onSubmit={submit} style={{ padding: '40px 44px', display: 'flex', flexDirection: 'column', height: '100%' }}>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
          <Badge tone="amber">{isUp ? tr(CT.createBtn, lang) : tr(CT.signInBtn, lang)}</Badge>
          <LangToggle lang={lang} setLang={setLang} />
        </div>
        <h2 style={{ margin: '20px 0 0', font: '800 var(--text-2xl)/1.05 var(--font-display)', letterSpacing: '-0.02em', color: 'var(--text-strong)' }}>{isUp ? tr(CT.signUpTitle, lang) : tr(CT.signInTitle, lang)}</h2>

        <div style={{ marginTop: 22 }}>
          <Button type="button" variant="outline" size="lg" fullWidth iconLeft={<GoogleMark />} onClick={onAuth}>{tr(CT.continueGoogle, lang)}</Button>
        </div>
        <Divider label={tr(CT.orEmail, lang)} />

        <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
          {isUp && <Input label={tr(CT.fullName, lang)} placeholder={lang === 'es' ? 'María Castillo' : 'María Castillo'} prefix={<Ic.User size={15} />} defaultValue={CLIENT.user.name} />}
          <Input label={tr(CT.email, lang)} type="email" placeholder="you@email.com" prefix={<Ic.Mail size={15} />} defaultValue={isUp ? '' : CLIENT.user.email} />
          <Input label={tr(CT.password, lang)} type={show ? 'text' : 'password'} placeholder="••••••••" prefix={<Ic.Lock size={15} />}
            suffix={<span onClick={() => setShow((s) => !s)} style={{ cursor: 'pointer', display: 'inline-flex', color: 'var(--text-muted)' }}>{show ? <Ic.EyeOff size={15} /> : <Ic.Eye size={15} />}</span>} />
          {isUp && <Input label={tr(CT.company, lang)} placeholder={lang === 'es' ? 'Opcional' : 'Optional'} prefix={<Ic.Briefcase size={15} />} />}
        </div>

        <div style={{ marginTop: 16, display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 12, flexWrap: 'wrap' }}>
          <label style={{ display: 'inline-flex', alignItems: 'center', gap: 9, cursor: 'pointer', font: '400 var(--text-sm)/1 var(--font-sans)', color: 'var(--text-body)' }}>
            <input type="checkbox" defaultChecked={!isUp} style={{ width: 16, height: 16, accentColor: 'var(--ink-900)' }} />
            {isUp ? tr(CT.agree, lang) : tr(CT.remember, lang)}
          </label>
          {!isUp && <a href="#" onClick={(e) => e.preventDefault()} style={{ font: '500 var(--text-sm)/1 var(--font-sans)', color: 'var(--text-link)', textDecoration: 'none' }}>{tr(CT.forgot, lang)}</a>}
        </div>

        <div style={{ marginTop: 22 }}>
          <Button variant="primary" size="lg" type="submit" fullWidth iconRight={<Ic.ArrowRight size={17} />}>{isUp ? tr(CT.createBtn, lang) : tr(CT.signInBtn, lang)}</Button>
        </div>

        <div style={{ marginTop: 'auto', paddingTop: 22, display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 12, flexWrap: 'wrap' }}>
          <span style={{ font: '400 var(--text-sm)/1 var(--font-sans)', color: 'var(--text-muted)' }}>
            {isUp ? tr(CT.haveAccount, lang) : tr(CT.noAccount, lang)}{' '}
            <a href="#" onClick={(e) => { e.preventDefault(); setMode(isUp ? 'signin' : 'signup'); }} style={{ font: '600 var(--text-sm)/1 var(--font-sans)', color: 'var(--text-link)', textDecoration: 'none' }}>{isUp ? tr(CT.signInLink, lang) : tr(CT.createOne, lang)}</a>
          </span>
          <a href={(window.ARL89_URLS&&window.ARL89_URLS.home)||"Alex Gutierrez Mora - CV.html"} style={{ textDecoration: 'none', display: 'inline-flex', alignItems: 'center', gap: 6, font: '500 var(--text-sm)/1 var(--font-sans)', color: 'var(--text-muted)' }}><Ic.ArrowLeft size={15} />{tr(CT.backHome, lang)}</a>
        </div>
      </form>
    );
  }

  function ClientAuth({ lang, setLang, onAuth, accent }) {
    const [mode, setMode] = React.useState('signin');
    return (
      <div style={{ minHeight: '100vh', display: 'grid', placeItems: 'center', padding: '32px 20px', background: 'var(--bg-page)' }}>
        <div className="hp-login-card" style={{ width: '100%', maxWidth: 900, display: 'grid', gridTemplateColumns: '1fr 1.05fr', background: 'var(--bg-surface)', border: '2px solid var(--border-strong)', borderRadius: 'var(--radius-lg)', overflow: 'hidden', boxShadow: 'var(--shadow-lg)' }}>
          <BrandPanel lang={lang} accent={accent} />
          <AuthForm lang={lang} setLang={setLang} mode={mode} setMode={setMode} onAuth={onAuth} accent={accent} />
        </div>
      </div>
    );
  }

  window.ClientAuth = ClientAuth;
})();
