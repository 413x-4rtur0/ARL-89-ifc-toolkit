/* HP-23 Client Portal — blueprint / design review surface with pinned comments.
   Exposes window.BlueprintReview. */
(function () {
  const { Button, Badge, Avatar } = window.HP23DesignSystem_129dfa;
  const Ic = window.HPIcons;
  const CT = window.CT;
  const tr = (o, lang) => (o && typeof o === 'object' && !React.isValidElement(o) ? (o[lang] ?? o.en) : o);

  /* a generic architectural floor-plan drawing rendered as a blueprint */
  function PlanDrawing() {
    const line = '#8fb3e6';
    const faint = 'rgba(143,179,230,0.35)';
    return (
      <svg viewBox="0 0 200 130" preserveAspectRatio="xMidYMid meet" style={{ position: 'absolute', inset: 0, width: '100%', height: '100%' }}>
        <defs>
          <pattern id="bpgrid" width="10" height="10" patternUnits="userSpaceOnUse">
            <path d="M10 0H0V10" fill="none" stroke="rgba(143,179,230,0.12)" strokeWidth="0.4" />
          </pattern>
        </defs>
        <rect x="0" y="0" width="200" height="130" fill="url(#bpgrid)" />
        {/* outer walls */}
        <rect x="22" y="18" width="156" height="94" fill="none" stroke={line} strokeWidth="1.6" />
        <rect x="24.5" y="20.5" width="151" height="89" fill="none" stroke={faint} strokeWidth="0.6" />
        {/* interior partitions */}
        <path d="M92 18 V70 M92 70 H178 M92 70 V112 M130 70 V112 M22 70 H64 M64 70 V18" fill="none" stroke={line} strokeWidth="1.1" />
        {/* door swings */}
        <path d="M64 60 A10 10 0 0 1 74 70" fill="none" stroke={faint} strokeWidth="0.8" />
        <path d="M92 84 A10 10 0 0 0 102 94" fill="none" stroke={faint} strokeWidth="0.8" />
        <path d="M150 70 A9 9 0 0 1 159 79" fill="none" stroke={faint} strokeWidth="0.8" />
        {/* fixtures */}
        <rect x="100" y="96" width="22" height="10" fill="none" stroke={faint} strokeWidth="0.7" />
        <circle cx="160" cy="92" r="6" fill="none" stroke={faint} strokeWidth="0.7" />
        <rect x="30" y="24" width="28" height="16" fill="none" stroke={faint} strokeWidth="0.7" />
        {/* dimension lines */}
        <path d="M22 124 H178 M22 121 V127 M178 121 V127" fill="none" stroke={faint} strokeWidth="0.6" />
        <path d="M186 18 V112 M183 18 H189 M183 112 H189" fill="none" stroke={faint} strokeWidth="0.6" />
        {/* north arrow */}
        <g transform="translate(168,30)">
          <circle r="7" fill="none" stroke={faint} strokeWidth="0.7" />
          <path d="M0 -6 L2.5 2 L0 0 L-2.5 2 Z" fill={line} />
        </g>
        {/* labels */}
        <text x="40" y="56" fill={faint} fontSize="5" fontFamily="monospace" letterSpacing="0.5">SALA</text>
        <text x="128" y="46" fill={faint} fontSize="5" fontFamily="monospace" letterSpacing="0.5">RECÁMARA</text>
        <text x="104" y="90" fill={faint} fontSize="5" fontFamily="monospace" letterSpacing="0.5">COCINA</text>
        <text x="146" y="104" fill={faint} fontSize="5" fontFamily="monospace" letterSpacing="0.5">BAÑO</text>
        <text x="24" y="14" fill={faint} fontSize="4.5" fontFamily="monospace" letterSpacing="1">A-101 · PLANTA BAJA</text>
        <text x="135" y="124" fill={faint} fontSize="4.5" fontFamily="monospace" letterSpacing="1">12.40 m</text>
      </svg>
    );
  }

  function Pin({ n, c, selected, accent, onClick }) {
    const resolved = c.resolved;
    const bg = resolved ? 'var(--status-success)' : accent;
    return (
      <button onClick={(e) => { e.stopPropagation(); onClick(); }}
        style={{
          position: 'absolute', left: c.x + '%', top: c.y + '%', transform: 'translate(-50%,-100%)',
          width: 26, height: 26, border: 'none', cursor: 'pointer', padding: 0,
          borderRadius: '50% 50% 50% 2px', background: bg, color: 'var(--ink-900)',
          display: 'grid', placeItems: 'center', font: '700 12px/1 var(--font-mono)',
          boxShadow: selected ? '0 0 0 3px rgba(245,163,0,0.4), var(--shadow-md)' : 'var(--shadow-sm)',
          outline: selected ? '2px solid #fff' : 'none', zIndex: selected ? 5 : 3,
          transition: 'transform 120ms var(--ease-standard)',
        }}>
        {n}
      </button>
    );
  }

  function BlueprintReview({ design, lang, accent, onStatusChange }) {
    const [comments, setComments] = React.useState(design.comments || []);
    const [status, setStatus] = React.useState(design.status);
    const [selected, setSelected] = React.useState(null);
    const [adding, setAdding] = React.useState(false);
    const [draft, setDraft] = React.useState(null); // {x,y}
    const [text, setText] = React.useState('');
    const canvasRef = React.useRef(null);

    React.useEffect(() => {
      setComments(design.comments || []); setStatus(design.status); setSelected(null); setDraft(null); setAdding(false);
    }, [design.id]);

    const statusMeta = {
      pending: { tone: 'amber', label: CT.statusPending },
      approved: { tone: 'success', label: CT.statusApproved },
      changes: { tone: 'danger', label: CT.statusChanges },
    }[status] || { tone: 'neutral', label: CT.statusPending };

    const setStat = (s) => { setStatus(s); onStatusChange && onStatusChange(design.id, s); };

    const onCanvasClick = (e) => {
      if (!adding) return;
      const r = canvasRef.current.getBoundingClientRect();
      const x = Math.round(((e.clientX - r.left) / r.width) * 100);
      const y = Math.round(((e.clientY - r.top) / r.height) * 100);
      setDraft({ x, y }); setAdding(false); setSelected(null); setText('');
    };

    const postDraft = () => {
      if (!text.trim() || !draft) return;
      const c = { id: 'u' + Date.now(), x: draft.x, y: draft.y, author: 'MC', name: 'María Castillo', resolved: false, text: text.trim(), you: true };
      setComments((cs) => [...cs, c]); setDraft(null); setText(''); setSelected(c.id);
    };

    const allPins = draft ? [...comments, { id: '__draft', x: draft.x, y: draft.y, draft: true }] : comments;

    return (
      <div className="hp-review-grid" style={{ display: 'grid', gridTemplateColumns: 'minmax(0,1.6fr) 320px', gap: 16, alignItems: 'start' }}>
        {/* canvas */}
        <div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 10, flexWrap: 'wrap' }}>
            <h3 style={{ margin: 0, font: '700 var(--text-md)/1.15 var(--font-display)', color: 'var(--text-strong)' }}>{tr(design.title, lang)}</h3>
            <Badge tone="neutral">{tr(design.kind, lang)} · {design.version}</Badge>
            <Badge tone={statusMeta.tone} dot>{tr(statusMeta.label, lang)}</Badge>
          </div>
          <div ref={canvasRef} onClick={onCanvasClick}
            style={{
              position: 'relative', width: '100%', aspectRatio: '200 / 130',
              background: 'radial-gradient(circle at 30% 20%, #16335c, #0c1d33 70%)',
              border: '2px solid var(--border-strong)', borderRadius: 'var(--radius-md)', overflow: 'hidden',
              cursor: adding ? 'crosshair' : 'default',
            }}>
            <PlanDrawing />
            {/* hazard corner */}
            <div style={{ position: 'absolute', top: 0, left: 0, width: 90, height: 6, background: 'repeating-linear-gradient(-45deg, var(--amber-500) 0 10px, var(--ink-900) 10px 20px)' }} />
            {allPins.map((c, i) => c.draft ? (
              <div key="d" style={{ position: 'absolute', left: c.x + '%', top: c.y + '%', transform: 'translate(-50%,-100%)', width: 26, height: 26, borderRadius: '50% 50% 50% 2px', background: '#fff', border: '2px dashed ' + accent, zIndex: 6 }} />
            ) : (
              <Pin key={c.id} n={comments.indexOf(c) + 1} c={c} accent={accent} selected={selected === c.id} onClick={() => { setSelected(c.id); setDraft(null); }} />
            ))}
            {adding && (
              <div style={{ position: 'absolute', left: 0, right: 0, bottom: 0, padding: '8px 12px', background: 'rgba(18,20,23,0.85)', color: '#fff', font: '500 var(--text-xs)/1.3 var(--font-mono)', letterSpacing: '0.04em', textAlign: 'center' }}>
                {tr(CT.clickToPin, lang)}
              </div>
            )}
          </div>
          <div style={{ display: 'flex', gap: 10, marginTop: 12, flexWrap: 'wrap' }}>
            <Button variant={status === 'approved' ? 'secondary' : 'primary'} size="md" iconLeft={<Ic.CheckCircle size={16} />} onClick={() => setStat('approved')}>{tr(CT.approve, lang)}</Button>
            <Button variant="outline" size="md" iconLeft={<Ic.AlertTriangle size={16} />} onClick={() => setStat('changes')}>{tr(CT.requestChanges, lang)}</Button>
            <div style={{ flex: 1 }} />
            <Button variant={adding ? 'secondary' : 'ghost'} size="md" iconLeft={<Ic.Plus size={16} />} onClick={() => { setAdding((a) => !a); setDraft(null); }}>{tr(CT.addComment, lang)}</Button>
          </div>
        </div>

        {/* comments panel */}
        <div style={{ background: 'var(--bg-surface)', border: '1px solid var(--border-default)', borderRadius: 'var(--radius-md)', overflow: 'hidden', display: 'flex', flexDirection: 'column', maxHeight: 560 }}>
          <div style={{ padding: '14px 16px', borderBottom: '1px solid var(--border-subtle)', display: 'flex', alignItems: 'center', gap: 8 }}>
            <Ic.MessageSquare size={16} style={{ color: 'var(--text-muted)' }} />
            <span style={{ font: '600 var(--text-sm)/1 var(--font-display)', color: 'var(--text-strong)' }}>{tr(CT.comments, lang)}</span>
            <span style={{ font: '600 var(--text-2xs)/1 var(--font-mono)', color: 'var(--text-faint)', marginLeft: 'auto' }}>{comments.length}</span>
          </div>

          <div style={{ flex: 1, overflowY: 'auto', padding: comments.length ? '8px' : '20px 16px' }}>
            {!comments.length && !draft && (
              <p style={{ margin: 0, font: '400 var(--text-sm)/1.5 var(--font-sans)', color: 'var(--text-faint)', textAlign: 'center' }}>{tr(CT.noComments, lang)}</p>
            )}
            {comments.map((c, i) => {
              const sel = selected === c.id;
              return (
                <div key={c.id} onClick={() => setSelected(c.id)}
                  style={{ display: 'flex', gap: 10, padding: '11px 10px', borderRadius: 'var(--radius-sm)', cursor: 'pointer', background: sel ? 'var(--bg-sunken)' : 'transparent', border: '1px solid ' + (sel ? 'var(--border-default)' : 'transparent') }}>
                  <div style={{ width: 22, height: 22, flex: 'none', borderRadius: '50% 50% 50% 2px', background: c.resolved ? 'var(--status-success)' : accent, color: 'var(--ink-900)', display: 'grid', placeItems: 'center', font: '700 11px/1 var(--font-mono)' }}>{i + 1}</div>
                  <div style={{ minWidth: 0, flex: 1 }}>
                    <div style={{ display: 'flex', alignItems: 'baseline', gap: 6 }}>
                      <span style={{ font: '600 var(--text-sm)/1 var(--font-sans)', color: 'var(--text-strong)' }}>{c.you ? (lang === 'es' ? 'Tú' : 'You') : c.name}</span>
                      {c.author && <span style={{ font: '500 var(--text-2xs)/1 var(--font-mono)', color: 'var(--text-faint)', textTransform: 'uppercase' }}>{c.author === 'AG' ? (lang === 'es' ? 'Arquitecto' : 'Architect') : (lang === 'es' ? 'Cliente' : 'Client')}</span>}
                    </div>
                    <p style={{ margin: '4px 0 0', font: '400 var(--text-sm)/1.45 var(--font-sans)', color: 'var(--text-body)' }}>{tr(c.text, lang)}</p>
                  </div>
                </div>
              );
            })}
          </div>

          {/* composer */}
          {draft ? (
            <div style={{ padding: 12, borderTop: '1px solid var(--border-subtle)', background: 'var(--bg-sunken)' }}>
              <textarea autoFocus value={text} onChange={(e) => setText(e.target.value)} placeholder={tr(CT.addComment, lang)} rows={2}
                style={{ width: '100%', resize: 'none', border: '1px solid var(--border-default)', borderRadius: 'var(--radius-sm)', padding: '8px 10px', font: '400 var(--text-sm)/1.4 var(--font-sans)', color: 'var(--text-body)', background: 'var(--bg-surface)', boxSizing: 'border-box' }} />
              <div style={{ display: 'flex', gap: 8, marginTop: 8 }}>
                <Button variant="primary" size="sm" iconRight={<Ic.Send size={14} />} onClick={postDraft}>{tr(CT.post, lang)}</Button>
                <Button variant="ghost" size="sm" onClick={() => { setDraft(null); setText(''); }}>{tr(CT.cancel, lang)}</Button>
              </div>
            </div>
          ) : (
            <div style={{ padding: 12, borderTop: '1px solid var(--border-subtle)' }}>
              <Button variant="outline" size="sm" fullWidth iconLeft={<Ic.Plus size={15} />} onClick={() => { setAdding(true); }}>{tr(CT.addComment, lang)}</Button>
            </div>
          )}
        </div>
      </div>
    );
  }

  window.BlueprintReview = BlueprintReview;
})();
