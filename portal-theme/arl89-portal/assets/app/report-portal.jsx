/* HP-23 Tools Portal — Reports engine UI + letterhead PDF export.
   Exposes window.ReportsPortal ({ lang, accent }).
   Fills any control document from report-data.jsx and prints a clean
   letterhead PDF (per-report) or a combined client summary. Bilingual. */
(function () {
  const { Button, Badge, Card, Input, Select } = window.HP23DesignSystem_129dfa;
  const Ic = window.HPIcons;
  const { config, listas, types } = window.REPORTS;
  const RT = window.RT;
  const tr = (o, lang) => (o && typeof o === 'object' && !React.isValidElement(o) ? (o[lang] ?? o.en) : o);
  const money = (n) => config.currency + ' ' + (Number(n) || 0).toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
  const num = (v) => Number(String(v).replace(/[^0-9.\-]/g, '')) || 0;

  /* auto id like R-042 */
  const autoId = (prefix) => prefix + '-' + String(Math.floor(Math.random() * 900) + 100);

  /* ---------------- form field ---------------- */
  function FieldInput({ field, value, onChange, lang }) {
    const label = tr(field.label, lang);
    if (field.type === 'select') {
      const opts = (listas[field.list] || []).map((o) => ({ value: o, label: o }));
      return <Select label={label} value={value || ''} onChange={(e) => onChange(e.target.value)}
        options={[{ value: '', label: '—' }, ...opts]} />;
    }
    if (field.type === 'textarea') {
      return (
        <label style={{ display: 'block' }}>
          <span style={{ display: 'block', marginBottom: 6, font: '600 var(--text-xs)/1 var(--font-sans)', color: 'var(--text-body)' }}>{label}</span>
          <textarea value={value || ''} onChange={(e) => onChange(e.target.value)} rows={3}
            style={{ width: '100%', resize: 'vertical', border: '1px solid var(--border-default)', borderRadius: 'var(--radius-sm)', padding: '9px 11px', font: '400 var(--text-sm)/1.45 var(--font-sans)', color: 'var(--text-body)', background: 'var(--bg-surface)' }} />
        </label>
      );
    }
    const type = field.type === 'date' ? 'date' : (field.type === 'number' || field.type === 'money' || field.type === 'percent') ? 'text' : 'text';
    const prefix = field.type === 'money' ? <span style={{ font: '600 var(--text-xs) var(--font-mono)' }}>{config.currency}</span> : null;
    const suffix = field.type === 'percent' ? <span style={{ font: '600 var(--text-xs) var(--font-mono)' }}>%</span> : null;
    return <Input label={label} type={type} value={value || ''} onChange={(e) => onChange(e.target.value)}
      prefix={prefix} suffix={suffix} placeholder={field.auto ? (lang === 'es' ? 'auto' : 'auto') : ''} />;
  }

  const colSpan = (c) => (c === 4 ? 'span 4' : c === 6 ? 'span 6' : 'span 12');

  /* ---------------- presupuesto line editor ---------------- */
  function LineEditor({ type, lines, setLines, lang }) {
    const set = (i, k, v) => setLines(lines.map((ln, idx) => idx === i ? { ...ln, [k]: v } : ln));
    const add = () => setLines([...lines, {}]);
    const remove = (i) => setLines(lines.filter((_, idx) => idx !== i));
    return (
      <div style={{ marginTop: 8 }}>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
          {lines.map((ln, i) => {
            const lineTotal = num(ln.cantidad) * num(ln.precio);
            return (
              <div key={i} style={{ display: 'grid', gridTemplateColumns: '1fr 2fr 0.8fr 0.7fr 1fr 1fr auto', gap: 6, alignItems: 'center' }}>
                {type.lineCols.map((c) => c.computed
                  ? <div key={c.key} style={{ font: '600 var(--text-xs)/1 var(--font-mono)', color: 'var(--text-strong)', textAlign: 'right', padding: '0 4px' }}>{money(lineTotal)}</div>
                  : <input key={c.key} value={ln[c.key] || ''} onChange={(e) => set(i, c.key, e.target.value)} placeholder={tr(c.label, lang)}
                      style={{ width: '100%', border: '1px solid var(--border-default)', borderRadius: 'var(--radius-sm)', padding: '7px 8px', font: '400 var(--text-xs)/1.2 ' + (c.type === 'money' || c.type === 'number' ? 'var(--font-mono)' : 'var(--font-sans)'), color: 'var(--text-body)', background: 'var(--bg-surface)' }} />
                )}
                <button onClick={() => remove(i)} title={tr(RT.removeLine, lang)} style={{ border: 'none', background: 'transparent', cursor: 'pointer', color: 'var(--text-faint)', display: 'grid', placeItems: 'center' }}><Ic.X size={15} /></button>
              </div>
            );
          })}
        </div>
        <div style={{ marginTop: 10 }}>
          <Button variant="outline" size="sm" iconLeft={<Ic.Plus size={14} />} onClick={add}>{tr(RT.addLine, lang)}</Button>
        </div>
      </div>
    );
  }

  /* ---------------- letterhead print document ---------------- */
  function Letterhead({ lang, children, docTitle, docId, docDate }) {
    return (
      <div className="hp-doc">
        <div className="hp-doc-head">
          <div className="hp-doc-brand">
            <span className="hp-doc-mark">ARL-89</span>
            <div>
              <div className="hp-doc-name">{config.company}</div>
              <div className="hp-doc-tag">{tr(config.tagline, lang)}</div>
            </div>
          </div>
          <div className="hp-doc-contact">
            <div>{RT.licenseLine[lang] || RT.licenseLine.en} {config.license}</div>
            <div>{config.email} · {config.phone}</div>
            <div>{tr(config.address, lang)}</div>
          </div>
        </div>
        <div className="hp-doc-titlebar">
          <div className="hp-doc-title">{docTitle}</div>
          <div className="hp-doc-meta">
            {docId ? <span><b>ID</b> {docId}</span> : null}
            <span><b>{tr(RT.docDate, lang)}</b> {docDate || '—'}</span>
          </div>
        </div>
        {children}
        <div className="hp-doc-foot">
          <span>{tr(RT.generated, lang)}</span>
          <span>{config.system}</span>
        </div>
      </div>
    );
  }

  function FieldRows({ type, values, lang }) {
    const rows = type.fields.filter((f) => f.type !== 'textarea');
    const areas = type.fields.filter((f) => f.type === 'textarea');
    const fmt = (f) => {
      const v = values[f.key];
      if (!v) return '—';
      if (f.type === 'money') return money(v);
      if (f.type === 'percent') return v + ' %';
      return v;
    };
    return (
      <div>
        <div className="hp-doc-grid">
          {rows.map((f) => (
            <div key={f.key} className="hp-doc-cell">
              <div className="hp-doc-lbl">{tr(f.label, lang)}</div>
              <div className="hp-doc-val">{fmt(f)}</div>
            </div>
          ))}
        </div>
        {areas.map((f) => (
          <div key={f.key} className="hp-doc-area">
            <div className="hp-doc-lbl">{tr(f.label, lang)}</div>
            <div className="hp-doc-para">{values[f.key] || '—'}</div>
          </div>
        ))}
      </div>
    );
  }

  function BudgetDoc({ type, values, lines, lang }) {
    const sub = lines.reduce((s, ln) => s + num(ln.cantidad) * num(ln.precio), 0);
    const itbms = sub * 0.07;
    return (
      <div>
        <div className="hp-doc-grid">
          {type.fields.map((f) => (
            <div key={f.key} className="hp-doc-cell">
              <div className="hp-doc-lbl">{tr(f.label, lang)}</div>
              <div className="hp-doc-val">{values[f.key] || '—'}</div>
            </div>
          ))}
        </div>
        <table className="hp-doc-table">
          <thead><tr>{type.lineCols.map((c) => <th key={c.key} style={{ width: c.w, textAlign: c.type === 'money' || c.type === 'number' ? 'right' : 'left' }}>{tr(c.label, lang)}</th>)}</tr></thead>
          <tbody>
            {lines.map((ln, i) => (
              <tr key={i}>
                {type.lineCols.map((c) => {
                  const isNum = c.type === 'money' || c.type === 'number';
                  const val = c.computed ? money(num(ln.cantidad) * num(ln.precio)) : (c.type === 'money' ? money(ln[c.key]) : (ln[c.key] || '—'));
                  return <td key={c.key} style={{ textAlign: isNum ? 'right' : 'left', fontFamily: isNum ? 'var(--font-mono)' : 'inherit' }}>{val}</td>;
                })}
              </tr>
            ))}
          </tbody>
        </table>
        <div className="hp-doc-totals">
          <div><span>{tr(RT.subtotal, lang)}</span><b>{money(sub)}</b></div>
          <div><span>{tr(RT.itbms, lang)}</span><b>{money(itbms)}</b></div>
          <div className="hp-doc-grand"><span>{tr(RT.grandTotal, lang)}</span><b>{money(sub + itbms)}</b></div>
        </div>
      </div>
    );
  }

  function SignBlock({ lang, dual }) {
    return (
      <div className="hp-doc-sign">
        <div><div className="hp-doc-sigline" /><span>{tr(RT.preparedBy, lang)} · {config.company}</span></div>
        {dual ? <div><div className="hp-doc-sigline" /><span>{tr(RT.received, lang)}</span></div> : null}
      </div>
    );
  }

  /* combined client summary: weekly + dashboard KPIs */
  function SummaryDoc({ values, lang }) {
    const kpi = [
      { l: { en: 'Physical progress', es: 'Avance físico' }, v: (values.avanceFisico || '0') + ' %' },
      { l: { en: 'Collections (week)', es: 'Cobros semana' }, v: money(values.cobrosSemana) },
      { l: { en: 'Spend (week)', es: 'Gastos semana' }, v: money(values.gastosSemana) },
      { l: { en: 'Balance to collect', es: 'Saldo por cobrar' }, v: money(values.saldoCobrar) },
    ];
    const blocks = [
      ['trabajos', { en: 'Work executed', es: 'Trabajos ejecutados' }],
      ['pendientes', { en: 'Pending', es: 'Pendientes' }],
      ['riesgos', { en: 'Risks / blockers', es: 'Riesgos / Bloqueos' }],
      ['decisiones', { en: 'Decisions / agreements', es: 'Decisiones / Acuerdos' }],
      ['proxima', { en: 'Next week', es: 'Próxima semana' }],
    ];
    return (
      <div>
        <div className="hp-doc-grid">
          <div className="hp-doc-cell"><div className="hp-doc-lbl">{lang === 'es' ? 'Proyecto' : 'Project'}</div><div className="hp-doc-val">{values.idProyecto || '—'}</div></div>
          <div className="hp-doc-cell"><div className="hp-doc-lbl">{lang === 'es' ? 'Semana' : 'Week'}</div><div className="hp-doc-val">{(values.semanaInicio || '—') + '  →  ' + (values.semanaFin || '—')}</div></div>
        </div>
        <div className="hp-doc-kpis">
          {kpi.map((k, i) => <div key={i} className="hp-doc-kpi"><div className="hp-doc-kpi-v">{k.v}</div><div className="hp-doc-kpi-l">{tr(k.l, lang)}</div></div>)}
        </div>
        {blocks.map(([key, lbl]) => (
          <div key={key} className="hp-doc-area">
            <div className="hp-doc-lbl">{tr(lbl, lang)}</div>
            <div className="hp-doc-para">{values[key] || '—'}</div>
          </div>
        ))}
      </div>
    );
  }

  function PrintRoot({ printKind, lang }) {
    if (!printKind) return null;
    const { type, values, lines, mode } = printKind;
    const today = new Date().toISOString().slice(0, 10);
    const docId = values._id || '';
    const docDate = values.fecha || values.semanaFin || today;
    if (mode === 'summary') {
      return ReactDOM.createPortal(
        <div id="hp-print-root">
          <Letterhead lang={lang} docTitle={tr(RT.summary, lang)} docId={docId} docDate={docDate}>
            <SummaryDoc values={values} lang={lang} />
            <SignBlock lang={lang} dual />
          </Letterhead>
        </div>, document.body);
    }
    return ReactDOM.createPortal(
      <div id="hp-print-root">
        <Letterhead lang={lang} docTitle={tr(type.doc, lang)} docId={docId} docDate={docDate}>
          {type.hasLines ? <BudgetDoc type={type} values={values} lines={lines} lang={lang} /> : <FieldRows type={type} values={values} lang={lang} />}
          <SignBlock lang={lang} dual={type.key === 'recibo-cliente' || type.key === 'acta-entrega' || type.key === 'pago-trabajador'} />
        </Letterhead>
      </div>, document.body);
  }

  /* ---------------- main portal ---------------- */
  function ReportsPortal({ lang, accent }) {
    const [activeKey, setActiveKey] = React.useState(types[0].key);
    const [store, setStore] = React.useState({}); // per-report values
    const [lineStore, setLineStore] = React.useState({}); // per-report lines
    const [printKind, setPrintKind] = React.useState(null);

    const type = types.find((t) => t.key === activeKey);
    const values = store[activeKey] || {};
    const lines = lineStore[activeKey] || [{}, {}];
    const setVal = (k, v) => setStore((s) => ({ ...s, [activeKey]: { ...(s[activeKey] || {}), [k]: v } }));
    const setLines = (ls) => setLineStore((s) => ({ ...s, [activeKey]: ls }));
    const clear = () => { setStore((s) => ({ ...s, [activeKey]: {} })); setLineStore((s) => ({ ...s, [activeKey]: [{}, {}] })); };

    React.useEffect(() => {
      if (printKind) {
        const id = requestAnimationFrame(() => { window.print(); setPrintKind(null); });
        return () => cancelAnimationFrame(id);
      }
    }, [printKind]);

    const doPrint = (mode) => {
      const v = { ...values };
      if (!v._id) v._id = autoId(type.idPrefix || 'DOC');
      setStore((s) => ({ ...s, [activeKey]: v }));
      setPrintKind({ type, values: v, lines, mode: mode || 'report' });
    };

    const weekly = types.find((t) => t.key === 'reporte-semanal');
    const canSummary = activeKey === 'reporte-semanal';

    return (
      <div>
        <div style={{ display: 'flex', alignItems: 'flex-end', justifyContent: 'space-between', gap: 16, flexWrap: 'wrap', marginBottom: 20 }}>
          <div>
            <div style={{ display: 'inline-flex', alignItems: 'center', gap: 8, font: '500 var(--text-xs)/1 var(--font-mono)', letterSpacing: '0.06em', textTransform: 'uppercase', color: 'var(--text-muted)' }}><Ic.FileText size={14} />{config.system}</div>
            <h2 style={{ margin: '8px 0 0', font: '800 var(--text-2xl)/1.05 var(--font-display)', letterSpacing: '-0.02em', color: 'var(--text-strong)' }}>{tr(RT.reportsTitle, lang)}</h2>
            <p style={{ margin: '6px 0 0', maxWidth: 560, font: '400 var(--text-sm)/1.5 var(--font-sans)', color: 'var(--text-muted)' }}>{tr(RT.reportsLead, lang)}</p>
          </div>
        </div>

        <div className="hp-reports-grid" style={{ display: 'grid', gridTemplateColumns: '260px minmax(0,1fr)', gap: 18, alignItems: 'start' }}>
          {/* left: report list */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: 6, position: 'sticky', top: 78 }}>
            <div style={{ font: '500 var(--text-2xs)/1 var(--font-mono)', letterSpacing: 'var(--tracking-caps)', textTransform: 'uppercase', color: 'var(--text-faint)', padding: '0 4px 6px' }}>{tr(RT.pickReport, lang)}</div>
            {types.map((t) => {
              const G = Ic[t.icon] || Ic.FileText;
              const on = t.key === activeKey;
              return (
                <button key={t.key} onClick={() => setActiveKey(t.key)} style={{
                  display: 'flex', alignItems: 'center', gap: 11, textAlign: 'left', cursor: 'pointer', width: '100%',
                  border: '1px solid ' + (on ? 'var(--ink-900)' : 'var(--border-subtle)'),
                  background: on ? 'var(--ink-900)' : 'var(--bg-surface)', color: on ? 'var(--text-inverse)' : 'var(--text-body)',
                  padding: '10px 12px', borderRadius: 'var(--radius-sm)', font: '600 var(--text-sm)/1.2 var(--font-sans)',
                }}>
                  <G size={17} style={{ color: on ? accent : 'var(--text-muted)', flex: 'none' }} />
                  <span style={{ flex: 1, minWidth: 0 }}>{tr(t.name, lang)}</span>
                  {t.recommended ? <Ic.Sparkles size={14} style={{ color: accent, flex: 'none' }} /> : null}
                </button>
              );
            })}
          </div>

          {/* right: form */}
          <div style={{ minWidth: 0 }}>
            <Card elevation="raised">
              <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', gap: 14, flexWrap: 'wrap', paddingBottom: 16, marginBottom: 18, borderBottom: '1px solid var(--border-subtle)' }}>
                <div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                    <h3 style={{ margin: 0, font: '700 var(--text-lg)/1.1 var(--font-display)', color: 'var(--text-strong)' }}>{tr(type.name, lang)}</h3>
                    {type.recommended
                      ? <Badge tone="amber" dot>{tr(RT.recommended, lang)}</Badge>
                      : <Badge tone="neutral">{tr(RT.adminOnly, lang)}</Badge>}
                  </div>
                  <p style={{ margin: '5px 0 0', font: '400 var(--text-sm)/1.4 var(--font-sans)', color: 'var(--text-muted)', maxWidth: 480 }}>{tr(type.blurb, lang)}</p>
                </div>
                <Button variant="ghost" size="sm" iconLeft={<Ic.X size={14} />} onClick={clear}>{tr(RT.clear, lang)}</Button>
              </div>

              {type.hasLines ? (
                <div>
                  <div style={{ display: 'grid', gridTemplateColumns: 'repeat(12, 1fr)', gap: 12 }}>
                    {type.fields.map((fld) => <div key={fld.key} style={{ gridColumn: colSpan(fld.col || 6) }}><FieldInput field={fld} value={values[fld.key]} onChange={(v) => setVal(fld.key, v)} lang={lang} /></div>)}
                  </div>
                  <LineEditor type={type} lines={lines} setLines={setLines} lang={lang} />
                </div>
              ) : (
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(12, 1fr)', gap: 12 }}>
                  {type.fields.map((fld) => <div key={fld.key} style={{ gridColumn: colSpan(fld.type === 'textarea' ? 12 : (fld.col || 12)) }}><FieldInput field={fld} value={values[fld.key]} onChange={(v) => setVal(fld.key, v)} lang={lang} /></div>)}
                </div>
              )}

              <div style={{ display: 'flex', gap: 10, marginTop: 20, flexWrap: 'wrap' }}>
                <Button variant="primary" size="md" iconLeft={<Ic.Download size={16} />} onClick={() => doPrint('report')}>{tr(RT.downloadPdf, lang)}</Button>
                {canSummary ? <Button variant="secondary" size="md" iconLeft={<Ic.Sparkles size={16} />} onClick={() => doPrint('summary')}>{tr(RT.buildSummary, lang)}</Button> : null}
              </div>
            </Card>

            {/* client summary callout */}
            <Card accent elevation="raised" style={{ marginTop: 16 }}>
              <div style={{ display: 'flex', gap: 14, alignItems: 'flex-start' }}>
                <div style={{ width: 42, height: 42, flex: 'none', borderRadius: 'var(--radius-md)', background: 'var(--amber-500)', color: 'var(--ink-900)', display: 'grid', placeItems: 'center' }}><Ic.Sparkles size={21} /></div>
                <div style={{ flex: 1 }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                    <h3 style={{ margin: 0, font: '700 var(--text-md)/1.15 var(--font-display)', color: 'var(--text-strong)' }}>{tr(RT.summary, lang)}</h3>
                    <Badge tone="info" dot>{tr(RT.forClient, lang)}</Badge>
                  </div>
                  <p style={{ margin: '6px 0 12px', font: '400 var(--text-sm)/1.5 var(--font-sans)', color: 'var(--text-muted)', maxWidth: 560 }}>{tr(RT.summaryDesc, lang)}</p>
                  <Button variant="outline" size="sm" iconLeft={<Ic.FileText size={14} />} onClick={() => { setActiveKey('reporte-semanal'); setTimeout(() => doPrint('summary'), 0); }}>{tr(RT.buildSummary, lang)}</Button>
                </div>
              </div>
            </Card>
          </div>
        </div>

        <PrintRoot printKind={printKind} lang={lang} />
      </div>
    );
  }

  window.ReportsPortal = ReportsPortal;
})();
