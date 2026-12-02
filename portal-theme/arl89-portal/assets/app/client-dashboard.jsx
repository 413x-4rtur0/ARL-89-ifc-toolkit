/* HP-23 Client Portal — dashboard shell + list / billing / services / messages.
   Exposes window.ClientDashboard. */
(function () {
  const { Button, Badge, Tag, Card, Avatar, StatBlock, ProgressBar, Input, IconButton } = window.HP23DesignSystem_129dfa;
  const Ic = window.HPIcons;
  const CT = window.CT;
  const CLIENT = window.CLIENT;
  const { tr, money, fmtDate, billStatus, getAccess } = window.CPUtil;
  const ProjectDetail = window.ProjectDetail;

  const NAV = [
    { key: 'projects', navKey: 'navProjects', icon: 'Grid', label: CT.navProjects },
    { key: 'billing', navKey: 'navBilling', icon: 'CreditCard', label: CT.navBilling },
    { key: 'services', navKey: 'navServices', icon: 'Layers', label: CT.navServices },
    { key: 'messages', navKey: 'navMessages', icon: 'MessageSquare', label: CT.navMessages },
  ];

  function Sidebar({ lang, view, setView, onSignOut, accent, badges, nav }) {
    return (
      <aside className="hp-sidebar" style={{ width: 232, flex: 'none', background: 'var(--ink-900)', color: 'var(--concrete-300)', display: 'flex', flexDirection: 'column', position: 'sticky', top: 0, height: '100vh' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 10, padding: '20px 20px 18px' }}>
          <span style={{ font: '900 17px/1 var(--font-display)', background: accent, color: 'var(--ink-900)', padding: '5px 8px', borderRadius: 'var(--radius-sm)', letterSpacing: '-0.02em' }}>ARL-89</span>
          <span style={{ font: '600 var(--text-2xs)/1.2 var(--font-mono)', letterSpacing: 'var(--tracking-caps)', textTransform: 'uppercase', color: 'var(--concrete-400)' }}>{tr(CT.portal, lang)}</span>
        </div>
        <nav style={{ display: 'flex', flexDirection: 'column', gap: 2, padding: '8px 12px', flex: 1 }}>
          {nav.map((n) => {
            const G = Ic[n.icon] || Ic.Box;
            const on = view === n.key || (view === 'project' && n.key === 'projects');
            const b = badges[n.key];
            return (
              <button key={n.key} onClick={() => setView(n.key)} style={{
                display: 'flex', alignItems: 'center', gap: 12, cursor: 'pointer', textAlign: 'left',
                border: 'none', borderLeft: '3px solid ' + (on ? accent : 'transparent'),
                background: on ? 'var(--ink-800)' : 'transparent', color: on ? 'var(--text-inverse)' : 'var(--concrete-300)',
                padding: '11px 13px', borderRadius: '0 var(--radius-sm) var(--radius-sm) 0',
                font: '600 var(--text-sm)/1 var(--font-sans)',
              }}>
                <G size={18} style={{ color: on ? accent : 'var(--concrete-400)' }} />
                {tr(n.label, lang)}
                {b ? <span style={{ marginLeft: 'auto', minWidth: 20, height: 20, padding: '0 6px', borderRadius: 999, background: accent, color: 'var(--ink-900)', font: '700 var(--text-2xs)/20px var(--font-mono)', textAlign: 'center' }}>{b}</span> : null}
              </button>
            );
          })}
        </nav>
        <div style={{ padding: 12, borderTop: '1px solid var(--ink-700)' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 10, padding: '8px 8px 10px' }}>
            <Avatar name={CLIENT.user.name} status="online" />
            <div style={{ minWidth: 0, flex: 1 }}>
              <div style={{ font: '600 var(--text-sm)/1.1 var(--font-sans)', color: 'var(--text-inverse)', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{CLIENT.user.name}</div>
              <div style={{ font: '400 var(--text-2xs)/1.2 var(--font-mono)', color: 'var(--concrete-500)', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{CLIENT.user.email}</div>
            </div>
          </div>
          <button onClick={onSignOut} style={{ display: 'flex', alignItems: 'center', gap: 10, width: '100%', cursor: 'pointer', border: '1px solid var(--ink-600)', background: 'transparent', color: 'var(--concrete-300)', padding: '9px 12px', borderRadius: 'var(--radius-sm)', font: '600 var(--text-sm)/1 var(--font-sans)' }}>
            <Ic.LogOut size={16} />{tr(CT.signOut, lang)}
          </button>
        </div>
      </aside>
    );
  }

  function LangToggle({ lang, setLang }) {
    return (
      <div style={{ display: 'inline-flex', border: '1px solid var(--border-default)', borderRadius: 'var(--radius-sm)', overflow: 'hidden' }}>
        {['en', 'es'].map((l) => (
          <button key={l} onClick={() => setLang(l)} style={{
            border: 'none', cursor: 'pointer', padding: '6px 10px',
            font: '600 var(--text-2xs)/1 var(--font-mono)', letterSpacing: '0.08em', textTransform: 'uppercase',
            background: lang === l ? 'var(--amber-500)' : 'transparent',
            color: lang === l ? 'var(--ink-900)' : 'var(--text-muted)',
          }}>{l}</button>
        ))}
      </div>
    );
  }

  function Topbar({ lang, setLang, notifCount }) {
    return (
      <header style={{ position: 'sticky', top: 0, zIndex: 20, display: 'flex', alignItems: 'center', gap: 14, padding: '0 28px', height: 60, background: 'rgba(255,255,255,0.92)', backdropFilter: 'blur(8px)', borderBottom: '1px solid var(--border-default)' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 8, font: '500 var(--text-xs)/1 var(--font-mono)', letterSpacing: '0.04em', textTransform: 'uppercase', color: 'var(--text-faint)' }}>
          <Ic.Shield size={14} />{lang === 'es' ? 'Sesión segura' : 'Secure session'}
        </div>
        <div style={{ flex: 1 }} />
        <LangToggle lang={lang} setLang={setLang} />
        <div style={{ position: 'relative' }}>
          <IconButton aria-label="Notifications" variant="ghost"><Ic.Bell size={18} /></IconButton>
          {notifCount ? <span style={{ position: 'absolute', top: 4, right: 4, minWidth: 16, height: 16, padding: '0 4px', borderRadius: 999, background: 'var(--status-danger)', color: '#fff', font: '700 9px/16px var(--font-mono)', textAlign: 'center' }}>{notifCount}</span> : null}
        </div>
        <Avatar name={CLIENT.user.name} status="online" />
      </header>
    );
  }

  function PageHead({ title, lead, right }) {
    return (
      <div style={{ display: 'flex', alignItems: 'flex-end', justifyContent: 'space-between', gap: 16, flexWrap: 'wrap', marginBottom: 22 }}>
        <div>
          <h1 style={{ margin: 0, font: '800 var(--text-3xl)/1.04 var(--font-display)', letterSpacing: '-0.02em', color: 'var(--text-strong)' }}>{title}</h1>
          {lead && <p style={{ margin: '8px 0 0', font: '400 var(--text-base)/1.5 var(--font-sans)', color: 'var(--text-muted)', maxWidth: 620 }}>{lead}</p>}
        </div>
        {right}
      </div>
    );
  }

  /* ---------------- Projects list ---------------- */
  function ProjectCard({ p, lang, accent, onOpen }) {
    const G = Ic[p.icon] || Ic.Folder;
    const openInv = p.bills.filter((b) => b.status !== 'paid').length;
    return (
      <Card elevation="raised" interactive>
        <div style={{ display: 'flex', alignItems: 'flex-start', gap: 14 }}>
          <div style={{ width: 46, height: 46, flex: 'none', borderRadius: 'var(--radius-md)', background: 'var(--ink-900)', color: accent, display: 'grid', placeItems: 'center' }}><G size={23} /></div>
          <div style={{ flex: 1, minWidth: 0 }}>
            <h3 style={{ margin: 0, font: '700 var(--text-md)/1.15 var(--font-display)', color: 'var(--text-strong)' }}>{tr(p.name, lang)}</h3>
            <p style={{ margin: '3px 0 0', font: '400 var(--text-sm)/1.3 var(--font-sans)', color: 'var(--text-muted)' }}>{tr(p.type, lang)}</p>
          </div>
          <Badge tone={p.statusTone} dot>{tr(p.status, lang)}</Badge>
        </div>
        <div style={{ marginTop: 16 }}>
          <div style={{ display: 'flex', alignItems: 'baseline', justifyContent: 'space-between', marginBottom: 7 }}>
            <span style={{ font: '500 var(--text-2xs)/1 var(--font-mono)', letterSpacing: 'var(--tracking-caps)', textTransform: 'uppercase', color: 'var(--text-faint)' }}>{tr(p.phaseLabel, lang)}</span>
            <span style={{ font: '700 var(--text-sm)/1 var(--font-mono)', color: 'var(--text-strong)' }}>{p.progress}%</span>
          </div>
          <div style={{ height: 7, borderRadius: 4, background: 'var(--bg-sunken)', overflow: 'hidden' }}>
            <div style={{ width: p.progress + '%', height: '100%', background: accent }} />
          </div>
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: 16, marginTop: 16, paddingTop: 14, borderTop: '1px solid var(--border-subtle)' }}>
          <span style={{ display: 'inline-flex', alignItems: 'center', gap: 6, font: '400 var(--text-xs)/1 var(--font-sans)', color: 'var(--text-muted)' }}><Ic.Calendar size={14} />{fmtDate(p.due, lang)}</span>
          {openInv > 0 && <span style={{ display: 'inline-flex', alignItems: 'center', gap: 6, font: '400 var(--text-xs)/1 var(--font-sans)', color: 'var(--text-muted)' }}><Ic.CreditCard size={14} />{openInv} {tr(CT.openInvoices, lang).toLowerCase()}</span>}
          <div style={{ flex: 1 }} />
          <Button variant="outline" size="sm" iconRight={<Ic.ArrowRight size={14} />} onClick={onOpen}>{tr(CT.openProject, lang)}</Button>
        </div>
      </Card>
    );
  }

  function ProjectsView({ lang, accent, statuses, openProject }) {
    const projects = CLIENT.projects;
    const active = projects.filter((p) => p.progress < 100).length;
    const pendingReviews = projects.reduce((s, p) => s + p.designs.filter((d) => (statuses[d.id] || d.status) === 'pending').length, 0);
    const openInv = projects.reduce((s, p) => s + p.bills.filter((b) => b.status !== 'paid').length, 0);
    const nextDue = projects.flatMap((p) => p.bills).filter((b) => b.status !== 'paid').reduce((s, b) => s + b.amount, 0);
    return (
      <div>
        <PageHead title={tr(CT.yourProjects, lang)} lead={tr(CT.projectsLead, lang)} />
        <div className="hp-statrow" style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 14, marginBottom: 22 }}>
          <StatBlock accent label={tr(CT.activeProjects, lang)} value={active} />
          <StatBlock label={tr(CT.pendingReviews, lang)} value={pendingReviews} />
          <StatBlock label={tr(CT.openInvoices, lang)} value={openInv} />
          <StatBlock label={tr(CT.nextDue, lang)} value={money(nextDue)} />
        </div>
        <div className="hp-cards-2" style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: 16 }}>
          {projects.map((p) => <ProjectCard key={p.id} p={p} lang={lang} accent={accent} onOpen={() => openProject(p.id)} />)}
        </div>
      </div>
    );
  }

  /* ---------------- Billing (all projects) ---------------- */
  function BillingView({ lang, accent, openProject }) {
    const rows = CLIENT.projects.flatMap((p) => p.bills.map((b) => ({ ...b, project: p.name, projectId: p.id })));
    rows.sort((a, b) => (a.status === 'paid') - (b.status === 'paid') || new Date(b.dueDate) - new Date(a.dueDate));
    const outstanding = rows.filter((r) => r.status !== 'paid').reduce((s, r) => s + r.amount, 0);
    const overdue = rows.filter((r) => r.status === 'overdue').reduce((s, r) => s + r.amount, 0);
    const paid = rows.filter((r) => r.status === 'paid').reduce((s, r) => s + r.amount, 0);
    const InvoiceTable = window.CPInvoiceTable;
    const cols = [
      { key: 'id', header: tr(CT.invoice, lang), strong: true, width: '100px', render: (v) => <span style={{ fontFamily: 'var(--font-mono)', fontSize: 'var(--text-xs)' }}>{v}</span> },
      { key: 'project', header: tr(CT.navProjects, lang), width: '150px', render: (v) => <span style={{ font: '600 var(--text-xs) var(--font-sans)' }}>{tr(v, lang)}</span> },
      { key: 'concept', header: tr(CT.concept, lang), render: (v) => tr(v, lang) },
      { key: 'dueDate', header: tr(CT.due, lang), width: '110px', render: (v) => <span style={{ fontFamily: 'var(--font-mono)', fontSize: 'var(--text-xs)', color: 'var(--text-muted)' }}>{fmtDate(v, lang)}</span> },
      { key: 'amount', header: tr(CT.amount, lang), align: 'right', width: '100px', render: (v) => <span style={{ fontFamily: 'var(--font-mono)', fontWeight: 600 }}>{money(v)}</span> },
      { key: 'status', header: tr(CT.status, lang), width: '110px', render: (v) => { const s = billStatus[v]; return <Badge tone={s.tone} dot>{tr(CT[s.key], lang)}</Badge>; } },
      { key: '_a', header: '', align: 'right', width: '110px', render: (_, row) => row.status === 'paid'
        ? <Button variant="ghost" size="sm" iconLeft={<Ic.Download size={14} />}>{tr(CT.download, lang)}</Button>
        : <Button variant="primary" size="sm" iconLeft={<Ic.CreditCard size={14} />}>{tr(CT.payNow, lang)}</Button> },
    ];
    const { DataTable } = window.HP23DesignSystem_129dfa;
    return (
      <div>
        <PageHead title={tr(CT.billingTitle, lang)} lead={lang === 'es' ? 'Todas las facturas de tus proyectos en un solo lugar.' : 'Every invoice across your projects in one place.'} />
        <div className="hp-statrow" style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 14, marginBottom: 22 }}>
          <StatBlock accent label={lang === 'es' ? 'Saldo pendiente' : 'Outstanding'} value={money(outstanding)} />
          <StatBlock label={tr(CT.overdue, lang)} value={money(overdue)} trend={overdue ? 'up' : 'flat'} />
          <StatBlock label={tr(CT.paid, lang)} value={money(paid)} />
        </div>
        <Card title={tr(CT.allInvoices, lang)} elevation="raised">
          <DataTable columns={cols} rows={rows} rowKey="id" />
        </Card>
      </div>
    );
  }

  /* ---------------- Services ---------------- */
  function ServicesView({ lang, accent }) {
    const [requested, setRequested] = React.useState({});
    const stateBadge = {
      active: { tone: 'success', key: CT.active },
      available: { tone: 'neutral', key: CT.available },
    };
    return (
      <div>
        <PageHead title={tr(CT.servicesTitle, lang)} lead={tr(CT.servicesLead, lang)} />
        <div className="hp-cards-3" style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 16 }}>
          {CLIENT.services.map((s) => {
            const G = Ic[s.icon] || Ic.Box;
            const isLink = s.state === 'link';
            const isActive = s.state === 'active';
            const sb = stateBadge[s.state];
            const req = requested[s.key];
            return (
              <Card key={s.key} elevation="raised" accent={isActive} interactive={isLink}>
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 14 }}>
                  <div style={{ width: 44, height: 44, borderRadius: 'var(--radius-md)', background: isActive ? accent : 'var(--ink-900)', color: isActive ? 'var(--ink-900)' : accent, display: 'grid', placeItems: 'center' }}><G size={22} /></div>
                  {sb ? <Badge tone={sb.tone} dot>{tr(sb.key, lang)}</Badge> : null}
                </div>
                <h3 style={{ margin: 0, font: '700 var(--text-md)/1.15 var(--font-display)', color: 'var(--text-strong)' }}>{tr(s.name, lang)}</h3>
                <p style={{ margin: '6px 0 16px', font: '400 var(--text-sm)/1.5 var(--font-sans)', color: 'var(--text-muted)' }}>{tr(s.desc, lang)}</p>
                {isLink && <a href={s.href} style={{ textDecoration: 'none' }}><Button variant="outline" size="sm" fullWidth iconRight={<Ic.ArrowUpRight size={14} />}>{tr(CT.viewCv, lang)}</Button></a>}
                {isActive && <div style={{ display: 'inline-flex', alignItems: 'center', gap: 7, font: '500 var(--text-sm)/1 var(--font-sans)', color: 'var(--status-success)' }}><Ic.CheckCircle size={16} />{lang === 'es' ? 'En tu cuenta' : 'On your account'}</div>}
                {s.state === 'available' && (req
                  ? <div style={{ display: 'inline-flex', alignItems: 'center', gap: 7, font: '500 var(--text-sm)/1.3 var(--font-sans)', color: 'var(--text-muted)' }}><Ic.CheckCircle size={16} style={{ color: 'var(--status-success)' }} />{tr(CT.requested, lang)}</div>
                  : <Button variant="secondary" size="sm" fullWidth iconLeft={<Ic.Plus size={15} />} onClick={() => setRequested((r) => ({ ...r, [s.key]: true }))}>{tr(CT.requestService, lang)}</Button>
                )}
              </Card>
            );
          })}
        </div>
      </div>
    );
  }

  /* ---------------- Messages ---------------- */
  function MessagesView({ lang, accent }) {
    const seed = [
      { from: 'AG', name: 'Alex Gutiérrez', you: false, when: '09:14', text: { en: 'Morning! Framing plan v3 is up for your review whenever you have a minute.', es: '¡Buenos días! El plano de estructura v3 ya está para tu revisión cuando puedas.' } },
      { from: 'MC', name: 'María', you: true, when: '09:40', text: { en: 'Great — looking now. The column at the kitchen corner worries me a bit.', es: 'Genial — lo veo ahora. La columna en la esquina de la cocina me preocupa un poco.' } },
      { from: 'AG', name: 'Alex Gutiérrez', you: false, when: '09:52', text: { en: 'Noted on the plan. I can shift it 40 cm — I left a pin there with the detail.', es: 'Anotado en el plano. Puedo moverla 40 cm — dejé un pin ahí con el detalle.' } },
    ];
    const [msgs, setMsgs] = React.useState(seed);
    const [val, setVal] = React.useState('');
    const send = (e) => {
      e.preventDefault();
      if (!val.trim()) return;
      setMsgs((m) => [...m, { from: 'MC', name: 'María', you: true, when: lang === 'es' ? 'ahora' : 'now', text: val.trim() }]);
      setVal('');
    };
    return (
      <div>
        <PageHead title={tr(CT.messagesTitle, lang)} lead={tr(CT.messagesLead, lang)} />
        <Card elevation="raised">
          <div style={{ display: 'flex', alignItems: 'center', gap: 12, paddingBottom: 14, marginBottom: 6, borderBottom: '1px solid var(--border-subtle)' }}>
            <Avatar name={CLIENT.manager.name} status="online" />
            <div>
              <div style={{ font: '700 var(--text-sm)/1.1 var(--font-display)', color: 'var(--text-strong)' }}>{CLIENT.manager.name}</div>
              <div style={{ font: '400 var(--text-xs)/1.2 var(--font-sans)', color: 'var(--text-muted)' }}>{tr(CLIENT.manager.role, lang)}</div>
            </div>
            <span style={{ marginLeft: 'auto', display: 'inline-flex', alignItems: 'center', gap: 6, font: '500 var(--text-2xs)/1 var(--font-mono)', textTransform: 'uppercase', color: 'var(--status-success)' }}><span style={{ width: 7, height: 7, borderRadius: '50%', background: 'var(--status-success)' }} />{lang === 'es' ? 'En línea' : 'Online'}</span>
          </div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 12, padding: '14px 2px', maxHeight: 380, overflowY: 'auto' }}>
            {msgs.map((m, i) => (
              <div key={i} style={{ display: 'flex', justifyContent: m.you ? 'flex-end' : 'flex-start' }}>
                <div style={{ maxWidth: '72%' }}>
                  <div style={{
                    padding: '10px 13px', borderRadius: m.you ? '10px 10px 2px 10px' : '10px 10px 10px 2px',
                    background: m.you ? 'var(--ink-900)' : 'var(--bg-sunken)', color: m.you ? 'var(--text-inverse)' : 'var(--text-body)',
                    border: m.you ? 'none' : '1px solid var(--border-subtle)',
                    font: '400 var(--text-sm)/1.45 var(--font-sans)',
                  }}>{tr(m.text, lang)}</div>
                  <div style={{ marginTop: 4, textAlign: m.you ? 'right' : 'left', font: '400 var(--text-2xs)/1 var(--font-mono)', color: 'var(--text-faint)' }}>{m.you ? (lang === 'es' ? 'Tú' : 'You') : m.name} · {m.when}</div>
                </div>
              </div>
            ))}
          </div>
          <form onSubmit={send} style={{ display: 'flex', gap: 10, paddingTop: 14, borderTop: '1px solid var(--border-subtle)' }}>
            <input value={val} onChange={(e) => setVal(e.target.value)} placeholder={tr(CT.typeMessage, lang)}
              style={{ flex: 1, border: '1px solid var(--border-default)', borderRadius: 'var(--radius-sm)', padding: '10px 13px', font: '400 var(--text-sm)/1.2 var(--font-sans)', color: 'var(--text-body)', background: 'var(--bg-surface)' }} />
            <Button variant="primary" size="md" type="submit" iconRight={<Ic.Send size={15} />}>{tr(CT.post, lang)}</Button>
          </form>
        </Card>
      </div>
    );
  }

  /* ---------------- Dashboard wrapper ---------------- */
  function ClientDashboard({ lang, setLang, accent, density, onSignOut }) {
    const access = getAccess();
    const nav = NAV.filter((n) => access[n.navKey] !== false);
    const firstKey = nav[0] ? nav[0].key : 'projects';
    const [view, setViewState] = React.useState(firstKey);
    const [projectId, setProjectId] = React.useState(null);
    const [statuses, setStatuses] = React.useState({});
    const setStatus = (id, s) => setStatuses((m) => ({ ...m, [id]: s }));

    React.useEffect(() => { if (view !== 'project' && !nav.some((n) => n.key === view)) setViewState(firstKey); }, [nav.map((n) => n.key).join(',')]);

    const setView = setViewState;
    const openProject = (id) => { setProjectId(id); setView('project'); window.scrollTo(0, 0); };
    const goView = (v) => { setView(v); if (v !== 'project') setProjectId(null); };

    const project = CLIENT.projects.find((p) => p.id === projectId);
    const pendingReviews = CLIENT.projects.reduce((s, p) => s + p.designs.filter((d) => (statuses[d.id] || d.status) === 'pending').length, 0);
    const openInv = CLIENT.projects.reduce((s, p) => s + p.bills.filter((b) => b.status !== 'paid').length, 0);
    const overdue = CLIENT.projects.reduce((s, p) => s + p.bills.filter((b) => b.status === 'overdue').length, 0);
    const badges = { projects: pendingReviews || null, billing: openInv || null };

    const pad = density === 'compact' ? '24px 28px 56px' : density === 'comfy' ? '40px 44px 80px' : '32px 36px 64px';

    return (
      <div style={{ display: 'flex', minHeight: '100vh', background: 'var(--bg-page)' }}>
        <Sidebar lang={lang} view={view} setView={goView} onSignOut={onSignOut} accent={accent} badges={badges} nav={nav} />
        <div style={{ flex: 1, minWidth: 0, display: 'flex', flexDirection: 'column' }}>
          <Topbar lang={lang} setLang={setLang} notifCount={pendingReviews + overdue} />
          <main style={{ flex: 1, padding: pad, maxWidth: 1180, width: '100%', margin: '0 auto' }}>
            {view === 'projects' && access.navProjects !== false && <ProjectsView lang={lang} accent={accent} statuses={statuses} openProject={openProject} />}
            {view === 'project' && project && <ProjectDetail project={project} lang={lang} accent={accent} onBack={() => goView(firstKey)} statuses={statuses} setStatus={setStatus} access={access} />}
            {view === 'billing' && access.navBilling !== false && <BillingView lang={lang} accent={accent} openProject={openProject} />}
            {view === 'services' && access.navServices !== false && <ServicesView lang={lang} accent={accent} />}
            {view === 'messages' && access.navMessages !== false && <MessagesView lang={lang} accent={accent} />}
          </main>
        </div>
      </div>
    );
  }

  window.ClientDashboard = ClientDashboard;
})();
