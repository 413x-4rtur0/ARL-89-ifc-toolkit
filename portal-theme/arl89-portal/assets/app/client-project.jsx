/* HP-23 Client Portal — project detail with tabs. Exposes window.ProjectDetail. */
(function () {
  const { Button, Badge, Tag, Card, Avatar, StatBlock, ProgressBar, DataTable, Tabs, IconButton } = window.HP23DesignSystem_129dfa;
  const Ic = window.HPIcons;
  const CT = window.CT;
  const { tr, money, fmtDate, billStatus } = window.CPUtil;
  const BlueprintReview = window.BlueprintReview;

  function StatRow({ children }) {
    return <div className="hp-statrow" style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 14 }}>{children}</div>;
  }

  /* ---------------- Overview ---------------- */
  function OverviewTab({ p, lang, accent }) {
    const openInv = p.bills.filter((b) => b.status !== 'paid').length;
    const phaseStateTone = { done: 'success', active: 'amber', todo: 'ink' };
    return (
      <div style={{ display: 'flex', flexDirection: 'column', gap: 18 }}>
        <StatRow>
          <StatBlock accent label={tr(CT.overall, lang)} value={p.progress} unit="%" />
          <StatBlock label={tr(CT.spent, lang)} value={money(p.budget.spent)} caption={tr(CT.ofTotal, lang) + ' ' + money(p.budget.total)} />
          <StatBlock label={tr(CT.openInvoices, lang)} value={openInv} unit={openInv === 1 ? 'inv' : 'invs'} />
          <StatBlock label={tr(CT.dueLabel, lang)} value={fmtDate(p.due, lang)} />
        </StatRow>

        <div className="hp-two-col" style={{ display: 'grid', gridTemplateColumns: '1.4fr 1fr', gap: 18 }}>
          <Card title={tr(CT.phaseProgress, lang)} elevation="raised">
            <div style={{ display: 'flex', flexDirection: 'column', gap: 16, marginTop: 4 }}>
              {p.phases.map((ph, i) => (
                <ProgressBar key={i} label={tr(ph.name, lang)} value={ph.pct} tone={phaseStateTone[ph.state]} />
              ))}
            </div>
          </Card>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 18 }}>
            <Card title={tr(CT.specialties, lang)} elevation="raised">
              <div style={{ display: 'flex', flexDirection: 'column', gap: 13, marginTop: 4 }}>
                {p.specialties.map((s, i) => (
                  <div key={i}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 6 }}>
                      <span style={{ width: 9, height: 9, borderRadius: 2, background: s.swatch, flex: 'none' }} />
                      <span style={{ font: '500 var(--text-sm)/1 var(--font-sans)', color: 'var(--text-body)' }}>{tr(s.name, lang)}</span>
                      <span style={{ marginLeft: 'auto', font: '600 var(--text-xs)/1 var(--font-mono)', color: 'var(--text-muted)' }}>{s.pct}%</span>
                    </div>
                    <div style={{ height: 5, borderRadius: 3, background: 'var(--bg-sunken)', overflow: 'hidden' }}>
                      <div style={{ width: s.pct + '%', height: '100%', background: s.swatch }} />
                    </div>
                  </div>
                ))}
              </div>
            </Card>
          </div>
        </div>

        <Card title={tr(CT.keyDates, lang)} elevation="raised">
          <div className="hp-key-grid" style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 18, marginTop: 4 }}>
            {[
              [CT.reference, p.ref, true], [CT.area, p.area, false], [CT.started, fmtDate(p.start, lang), false], [CT.dueLabel, fmtDate(p.due, lang), false],
            ].map(([lab, val, mono], i) => (
              <div key={i}>
                <div style={{ font: '500 var(--text-2xs)/1 var(--font-mono)', letterSpacing: 'var(--tracking-caps)', textTransform: 'uppercase', color: 'var(--text-faint)' }}>{tr(lab, lang)}</div>
                <div style={{ marginTop: 6, font: (mono ? '600 var(--text-sm) var(--font-mono)' : '600 var(--text-base) var(--font-sans)'), color: 'var(--text-strong)' }}>{val}</div>
              </div>
            ))}
          </div>
          <div style={{ marginTop: 18, paddingTop: 16, borderTop: '1px solid var(--border-subtle)', display: 'flex', alignItems: 'center', gap: 12 }}>
            <Avatar name={window.CLIENT.manager.name} status="online" />
            <div>
              <div style={{ font: '500 var(--text-2xs)/1 var(--font-mono)', letterSpacing: 'var(--tracking-caps)', textTransform: 'uppercase', color: 'var(--text-faint)' }}>{tr(CT.manager, lang)}</div>
              <div style={{ marginTop: 3, font: '600 var(--text-sm)/1.2 var(--font-sans)', color: 'var(--text-strong)' }}>{window.CLIENT.manager.name}</div>
              <div style={{ font: '400 var(--text-xs)/1.2 var(--font-sans)', color: 'var(--text-muted)' }}>{tr(window.CLIENT.manager.role, lang)}</div>
            </div>
          </div>
        </Card>
      </div>
    );
  }

  /* ---------------- Design & blueprints ---------------- */
  function DesignTab({ p, lang, accent, statuses, setStatus }) {
    const designs = p.designs.map((d) => ({ ...d, status: statuses[d.id] || d.status }));
    const [sel, setSel] = React.useState(designs[0] ? designs[0].id : null);
    const current = designs.find((d) => d.id === sel) || designs[0];
    const dotTone = { pending: 'var(--amber-500)', approved: 'var(--status-success)', changes: 'var(--status-danger)' };
    return (
      <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
        <p style={{ margin: 0, font: '400 var(--text-sm)/1.5 var(--font-sans)', color: 'var(--text-muted)', maxWidth: 720 }}>{tr(CT.designLead, lang)}</p>
        <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
          {designs.map((d) => {
            const on = d.id === current.id;
            return (
              <button key={d.id} onClick={() => setSel(d.id)} style={{
                display: 'flex', alignItems: 'center', gap: 10, cursor: 'pointer', textAlign: 'left',
                padding: '10px 13px', borderRadius: 'var(--radius-md)',
                border: '1px solid ' + (on ? 'var(--border-strong)' : 'var(--border-default)'),
                background: on ? 'var(--bg-surface)' : 'var(--bg-sunken)',
                boxShadow: on ? 'var(--shadow-sm)' : 'none',
              }}>
                <span style={{ width: 30, height: 30, flex: 'none', borderRadius: 'var(--radius-sm)', background: 'var(--ink-900)', color: accent, display: 'grid', placeItems: 'center' }}><Ic.Image size={15} /></span>
                <span>
                  <span style={{ display: 'block', font: '600 var(--text-sm)/1.1 var(--font-sans)', color: 'var(--text-strong)' }}>{tr(d.title, lang)}</span>
                  <span style={{ display: 'flex', alignItems: 'center', gap: 6, marginTop: 3, font: '500 var(--text-2xs)/1 var(--font-mono)', color: 'var(--text-faint)', textTransform: 'uppercase' }}>
                    <span style={{ width: 7, height: 7, borderRadius: '50%', background: dotTone[d.status] }} />{d.version} · {tr(d.kind, lang)}
                  </span>
                </span>
              </button>
            );
          })}
        </div>
        {current && <BlueprintReview key={current.id} design={current} lang={lang} accent={accent} onStatusChange={setStatus} />}
      </div>
    );
  }

  /* ---------------- Budget & labor ---------------- */
  function BudgetTab({ p, lang, accent }) {
    const remaining = p.budget.total - p.budget.spent;
    return (
      <div style={{ display: 'flex', flexDirection: 'column', gap: 18 }}>
        <div className="hp-statrow" style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 14 }}>
          <StatBlock accent label={tr(CT.totalBudget, lang)} value={money(p.budget.total)} />
          <StatBlock label={tr(CT.spent, lang)} value={money(p.budget.spent)} caption={Math.round(p.budget.spent / p.budget.total * 100) + '% ' + tr(CT.ofTotal, lang)} />
          <StatBlock label={tr(CT.remaining, lang)} value={money(remaining)} />
        </div>
        <Card title={tr(CT.breakdown, lang)} elevation="raised">
          <div style={{ display: 'flex', flexDirection: 'column', gap: 16, marginTop: 4 }}>
            {p.budget.lines.map((l, i) => {
              const G = Ic[l.icon] || Ic.Box;
              const pct = Math.round(l.value / p.budget.total * 100);
              const isLabor = l.icon === 'HardHat';
              return (
                <div key={i} style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
                  <span style={{ width: 38, height: 38, flex: 'none', borderRadius: 'var(--radius-sm)', background: isLabor ? accent : 'var(--bg-sunken)', color: isLabor ? 'var(--ink-900)' : 'var(--text-muted)', border: isLabor ? 'none' : '1px solid var(--border-subtle)', display: 'grid', placeItems: 'center' }}><G size={18} /></span>
                  <div style={{ flex: 1, minWidth: 0 }}>
                    <div style={{ display: 'flex', alignItems: 'baseline', gap: 10 }}>
                      <span style={{ font: '600 var(--text-sm)/1 var(--font-sans)', color: 'var(--text-strong)' }}>{tr(l.label, lang)}</span>
                      <span style={{ marginLeft: 'auto', font: '700 var(--text-base)/1 var(--font-mono)', color: 'var(--text-strong)' }}>{money(l.value)}</span>
                      <span style={{ width: 42, textAlign: 'right', font: '500 var(--text-xs)/1 var(--font-mono)', color: 'var(--text-faint)' }}>{pct}%</span>
                    </div>
                    <div style={{ marginTop: 7, height: 6, borderRadius: 3, background: 'var(--bg-sunken)', overflow: 'hidden' }}>
                      <div style={{ width: Math.max(pct, 1.5) + '%', height: '100%', background: isLabor ? accent : 'var(--ink-700)' }} />
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
          <div style={{ marginTop: 16, paddingTop: 14, borderTop: '1px solid var(--border-subtle)', display: 'flex', alignItems: 'center', gap: 8, font: '400 var(--text-xs)/1.4 var(--font-mono)', color: 'var(--text-faint)', letterSpacing: '0.04em' }}>
            <Ic.Shield size={13} />{lang === 'es' ? 'Cifras del contrato actual · sujetas a órdenes de cambio aprobadas' : 'Figures from current contract · subject to approved change orders'}
          </div>
        </Card>
      </div>
    );
  }

  /* ---------------- Invoices ---------------- */
  function InvoiceTable({ bills, lang }) {
    const cols = [
      { key: 'id', header: tr(CT.invoice, lang), strong: true, width: '110px', render: (v) => <span style={{ fontFamily: 'var(--font-mono)', fontSize: 'var(--text-xs)' }}>{v}</span> },
      { key: 'concept', header: tr(CT.concept, lang), render: (v) => tr(v, lang) },
      { key: 'date', header: tr(CT.issued, lang), width: '120px', render: (v) => <span style={{ fontFamily: 'var(--font-mono)', fontSize: 'var(--text-xs)', color: 'var(--text-muted)' }}>{fmtDate(v, lang)}</span> },
      { key: 'dueDate', header: tr(CT.due, lang), width: '120px', render: (v) => <span style={{ fontFamily: 'var(--font-mono)', fontSize: 'var(--text-xs)', color: 'var(--text-muted)' }}>{fmtDate(v, lang)}</span> },
      { key: 'amount', header: tr(CT.amount, lang), align: 'right', width: '110px', render: (v) => <span style={{ fontFamily: 'var(--font-mono)', fontWeight: 600 }}>{money(v)}</span> },
      { key: 'status', header: tr(CT.status, lang), width: '120px', render: (v) => { const s = billStatus[v]; return <Badge tone={s.tone} dot>{tr(CT[s.key], lang)}</Badge>; } },
      { key: '_a', header: '', align: 'right', width: '120px', render: (_, row) => row.status === 'paid'
        ? <Button variant="ghost" size="sm" iconLeft={<Ic.Download size={14} />}>{tr(CT.download, lang)}</Button>
        : <Button variant="primary" size="sm" iconLeft={<Ic.CreditCard size={14} />}>{tr(CT.payNow, lang)}</Button> },
    ];
    return <DataTable columns={cols} rows={bills} rowKey="id" />;
  }

  function BillingTab({ p, lang }) {
    const open = p.bills.filter((b) => b.status !== 'paid');
    const openTotal = open.reduce((s, b) => s + b.amount, 0);
    return (
      <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
        {open.length > 0 && (
          <Card accent elevation="raised">
            <div style={{ display: 'flex', alignItems: 'center', gap: 16, flexWrap: 'wrap' }}>
              <div style={{ width: 44, height: 44, borderRadius: 'var(--radius-md)', background: 'var(--amber-100, #fdecc9)', color: 'var(--amber-700)', display: 'grid', placeItems: 'center', flex: 'none' }}><Ic.Wallet size={22} /></div>
              <div>
                <div style={{ font: '500 var(--text-2xs)/1 var(--font-mono)', letterSpacing: 'var(--tracking-caps)', textTransform: 'uppercase', color: 'var(--text-muted)' }}>{tr(CT.nextDue, lang)}</div>
                <div style={{ marginTop: 4, font: '800 var(--text-2xl)/1 var(--font-mono)', color: 'var(--text-strong)' }}>{money(openTotal)}</div>
              </div>
              <div style={{ flex: 1 }} />
              <Button variant="primary" size="lg" iconRight={<Ic.ArrowRight size={16} />}>{tr(CT.payNow, lang)}</Button>
            </div>
          </Card>
        )}
        <Card title={tr(CT.billingTitle, lang)} elevation="raised">
          <InvoiceTable bills={p.bills} lang={lang} />
        </Card>
      </div>
    );
  }

  /* ---------------- Documents ---------------- */
  function DocsTab({ p, lang }) {
    return (
      <Card title={tr(CT.docsTitle, lang)} elevation="raised">
        <div style={{ display: 'flex', flexDirection: 'column' }}>
          {p.documents.map((d, i) => (
            <div key={i} style={{ display: 'flex', alignItems: 'center', gap: 14, padding: '13px 4px', borderTop: i === 0 ? 'none' : '1px solid var(--border-subtle)' }}>
              <span style={{ width: 38, height: 38, flex: 'none', borderRadius: 'var(--radius-sm)', background: 'var(--bg-sunken)', border: '1px solid var(--border-subtle)', color: 'var(--text-muted)', display: 'grid', placeItems: 'center' }}><Ic.FileText size={17} /></span>
              <div style={{ flex: 1, minWidth: 0 }}>
                <div style={{ font: '600 var(--text-sm)/1.2 var(--font-sans)', color: 'var(--text-strong)' }}>{tr(d.name, lang)}</div>
                <div style={{ marginTop: 3, font: '400 var(--text-xs)/1 var(--font-mono)', color: 'var(--text-faint)' }}>{d.type} · {d.size} · {fmtDate(d.date, lang)}</div>
              </div>
              <IconButton aria-label="Download" variant="outline" size="sm"><Ic.Download size={16} /></IconButton>
            </div>
          ))}
        </div>
      </Card>
    );
  }

  /* ---------------- Activity ---------------- */
  const ACT_ICON = { design: 'PenTool', progress: 'TrendingUp', bill: 'Receipt', comment: 'MessageSquare' };
  function ActivityFeed({ items, lang }) {
    return (
      <div style={{ display: 'flex', flexDirection: 'column' }}>
        {items.map((a, i) => {
          const G = Ic[ACT_ICON[a.kind]] || Ic.Dot;
          return (
            <div key={i} style={{ display: 'flex', gap: 14, padding: '4px 0' }}>
              <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
                <span style={{ width: 32, height: 32, flex: 'none', borderRadius: '50%', background: 'var(--bg-sunken)', border: '1px solid var(--border-subtle)', color: 'var(--text-muted)', display: 'grid', placeItems: 'center' }}><G size={15} /></span>
                {i < items.length - 1 && <span style={{ width: 2, flex: 1, minHeight: 14, background: 'var(--border-subtle)', marginTop: 2 }} />}
              </div>
              <div style={{ paddingBottom: 16 }}>
                <p style={{ margin: 0, font: '500 var(--text-sm)/1.4 var(--font-sans)', color: 'var(--text-body)' }}>{tr(a.text, lang)}</p>
                <div style={{ marginTop: 3, display: 'flex', alignItems: 'center', gap: 8, font: '400 var(--text-2xs)/1 var(--font-mono)', color: 'var(--text-faint)', textTransform: 'uppercase', letterSpacing: '0.04em' }}>
                  {a.name ? a.name : 'ARL-89'} · {tr(a.when, lang)}
                </div>
              </div>
            </div>
          );
        })}
      </div>
    );
  }
  function ActivityTab({ p, lang }) {
    return <Card title={tr(CT.recentActivity, lang)} elevation="raised"><ActivityFeed items={p.activity} lang={lang} /></Card>;
  }

  /* ---------------- Detail shell ---------------- */
  function ProjectDetail({ project, lang, accent, onBack, statuses, setStatus, access }) {
    const acc = access || window.CPUtil.ACCESS_DEFAULTS;
    const p = project;
    const pendingReviews = p.designs.filter((d) => (statuses[d.id] || d.status) === 'pending').length;
    const openInv = p.bills.filter((b) => b.status !== 'paid').length;
    const allTabs = [
      { value: 'overview', accKey: 'tabOverview', label: tr(CT.tabOverview, lang) },
      { value: 'design', accKey: 'tabDesign', label: tr(CT.tabDesign, lang), count: pendingReviews || undefined },
      { value: 'budget', accKey: 'tabBudget', label: tr(CT.tabBudget, lang) },
      { value: 'billing', accKey: 'tabBilling', label: tr(CT.tabBilling, lang), count: openInv || undefined },
      { value: 'docs', accKey: 'tabDocs', label: tr(CT.tabDocs, lang) },
      { value: 'activity', accKey: 'tabActivity', label: tr(CT.tabActivity, lang) },
    ];
    const tabs = allTabs.filter((t) => acc[t.accKey] !== false);
    const [tab, setTab] = React.useState(tabs[0] ? tabs[0].value : 'overview');
    React.useEffect(() => { if (!tabs.some((t) => t.value === tab)) setTab(tabs[0] ? tabs[0].value : 'overview'); }, [tabs.map((t) => t.value).join(',')]);
    const G = Ic[p.icon] || Ic.Folder;
    return (
      <div>
        <button onClick={onBack} style={{ display: 'inline-flex', alignItems: 'center', gap: 6, border: 'none', background: 'none', cursor: 'pointer', padding: 0, marginBottom: 16, font: '500 var(--text-sm)/1 var(--font-sans)', color: 'var(--text-muted)' }}>
          <Ic.ChevronLeft size={16} />{tr(CT.yourProjects, lang)}
        </button>
        <div style={{ display: 'flex', alignItems: 'flex-start', gap: 16, flexWrap: 'wrap', marginBottom: 18 }}>
          <div style={{ width: 52, height: 52, flex: 'none', borderRadius: 'var(--radius-md)', background: 'var(--ink-900)', color: accent, display: 'grid', placeItems: 'center' }}><G size={26} /></div>
          <div style={{ flex: 1, minWidth: 240 }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 10, flexWrap: 'wrap' }}>
              <h1 style={{ margin: 0, font: '800 var(--text-2xl)/1.05 var(--font-display)', letterSpacing: '-0.02em', color: 'var(--text-strong)' }}>{tr(p.name, lang)}</h1>
              <Badge tone={p.statusTone} dot>{tr(p.status, lang)}</Badge>
            </div>
            <p style={{ margin: '6px 0 0', font: '400 var(--text-sm)/1.3 var(--font-sans)', color: 'var(--text-muted)' }}>
              {tr(p.type, lang)} · {tr(p.location, lang)} · <span style={{ fontFamily: 'var(--font-mono)' }}>{p.ref}</span>
            </p>
          </div>
          <div style={{ textAlign: 'right' }}>
            <div style={{ font: '800 var(--text-3xl)/1 var(--font-mono)', color: accent }}>{p.progress}<span style={{ fontSize: 'var(--text-lg)' }}>%</span></div>
            <div style={{ marginTop: 2, font: '500 var(--text-2xs)/1 var(--font-mono)', letterSpacing: 'var(--tracking-caps)', textTransform: 'uppercase', color: 'var(--text-faint)' }}>{tr(CT.overall, lang)}</div>
          </div>
        </div>
        <div style={{ marginBottom: 20 }}>
          <Tabs tabs={tabs} value={tab} onChange={setTab} />
        </div>
        {tab === 'overview' && <OverviewTab p={p} lang={lang} accent={accent} />}
        {tab === 'design' && <DesignTab p={p} lang={lang} accent={accent} statuses={statuses} setStatus={setStatus} />}
        {tab === 'budget' && <BudgetTab p={p} lang={lang} accent={accent} />}
        {tab === 'billing' && <BillingTab p={p} lang={lang} />}
        {tab === 'docs' && <DocsTab p={p} lang={lang} />}
        {tab === 'activity' && <ActivityTab p={p} lang={lang} />}
      </div>
    );
  }

  window.ProjectDetail = ProjectDetail;
  window.CPInvoiceTable = InvoiceTable;
  window.CPActivityFeed = ActivityFeed;
})();
