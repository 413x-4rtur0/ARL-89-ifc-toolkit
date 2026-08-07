/* ARL-89 Portal — shared IFC/BIM 3D model viewer, used by both the client
   portal (assets/app/client-project.jsx) and the staff console
   (assets/app/admin-projects.jsx). The actual three.js/web-ifc scene is
   built by the vanilla ES module bridge (assets/ifc-bridge.js, loaded via
   <script type="module"> + import map in inc/render-app.php — three.js has
   been ESM-only since 2024, so it can't be a classic Babel-transpiled
   script like this one). This component just owns the container div and
   the loading/error states; window.IfcBridge does the rendering. */
(function () {
  function IfcViewer({ loadArrayBuffer, lang, height, viewMode, fitSignal, showAxes, onGeometry, onSelect, selectedExpressID }) {
    const frameRef = React.useRef(null);
    const containerRef = React.useRef(null);
    const [error, setError] = React.useState('');
    const [loading, setLoading] = React.useState(true);
    const [fullscreen, setFullscreen] = React.useState(false);
    const [sectionEnabled, setSectionEnabled] = React.useState(false);
    const [sectionAxis, setSectionAxis] = React.useState('x');
    const [sectionPosition, setSectionPosition] = React.useState(50);
    const [sectionFlip, setSectionFlip] = React.useState(false);
    const [modelBounds, setModelBounds] = React.useState(null);

    React.useEffect(() => {
      let cancelled = false;
      setLoading(true);
      setError('');
      loadArrayBuffer()
        .then(async (buf) => {
          if (cancelled || !containerRef.current) return;
          if (!window.IfcBridge) throw new Error(lang === 'es' ? 'El visor 3D no cargó.' : '3D viewer failed to load.');
          let ifcSha256 = '';
          if (window.crypto && window.crypto.subtle) {
            const digest = await window.crypto.subtle.digest('SHA-256', buf.slice(0));
            ifcSha256 = Array.from(new Uint8Array(digest)).map(value => value.toString(16).padStart(2, '0')).join('');
          }
          const mountTarget = containerRef.current;
          const geometry = await window.IfcBridge.mount(mountTarget, buf, {
            mode: viewMode || 'materials',
            axes: !!showAxes,
            onSelect: (item) => { if (!cancelled && onSelect) onSelect(item); },
          });
          if (cancelled) {
            window.IfcBridge.unmount(mountTarget);
            return;
          }
          if (selectedExpressID && window.IfcBridge.setSelection) {
            window.IfcBridge.setSelection(mountTarget, selectedExpressID);
          }
          setModelBounds(geometry.bounds || null);
          if (onGeometry) onGeometry({ ...geometry, ifcSha256 });
        })
        .then(() => { if (!cancelled) setLoading(false); })
        .catch((err) => { if (!cancelled) { setError((err && err.message) || String(err)); setLoading(false); } });
      return () => {
        cancelled = true;
        if (containerRef.current && window.IfcBridge) window.IfcBridge.unmount(containerRef.current);
      };
    }, []); // eslint-disable-line react-hooks/exhaustive-deps

    React.useEffect(() => {
      if (containerRef.current && window.IfcBridge) window.IfcBridge.setViewMode(containerRef.current, viewMode || 'materials');
    }, [viewMode]);

    React.useEffect(() => {
      if (fitSignal && containerRef.current && window.IfcBridge) window.IfcBridge.fit(containerRef.current);
    }, [fitSignal]);

    React.useEffect(() => {
      if (containerRef.current && window.IfcBridge) window.IfcBridge.setAxesVisible(containerRef.current, !!showAxes);
    }, [showAxes]);

    React.useEffect(() => {
      if (containerRef.current && window.IfcBridge && window.IfcBridge.setSelection) {
        window.IfcBridge.setSelection(containerRef.current, selectedExpressID || 0);
      }
    }, [selectedExpressID]);

    React.useEffect(() => {
      if (containerRef.current && window.IfcBridge && window.IfcBridge.setSection) {
        window.IfcBridge.setSection(containerRef.current, { enabled: sectionEnabled, axis: sectionAxis, position: sectionPosition, flip: sectionFlip });
      }
    }, [sectionEnabled, sectionAxis, sectionPosition, sectionFlip]);

    React.useEffect(() => {
      const update = () => setFullscreen(document.fullscreenElement === frameRef.current || document.webkitFullscreenElement === frameRef.current);
      document.addEventListener('fullscreenchange', update);
      document.addEventListener('webkitfullscreenchange', update);
      return () => {
        document.removeEventListener('fullscreenchange', update);
        document.removeEventListener('webkitfullscreenchange', update);
      };
    }, []);

    const toggleFullscreen = () => {
      const frame = frameRef.current;
      if (!frame) return;
      if (document.fullscreenElement || document.webkitFullscreenElement) {
        const exit = document.exitFullscreen || document.webkitExitFullscreen;
        if (exit) exit.call(document);
      } else {
        const enter = frame.requestFullscreen || frame.webkitRequestFullscreen;
        if (enter) enter.call(frame);
      }
    };

    const sectionIndex = sectionAxis === 'x' ? 0 : sectionAxis === 'y' ? 1 : 2;
    const sectionCoordinate = modelBounds
      ? Number(modelBounds.min[sectionIndex]) + (Number(modelBounds.max[sectionIndex]) - Number(modelBounds.min[sectionIndex])) * sectionPosition / 100
      : 0;

    return (
      <div ref={frameRef} style={{ position: 'relative', width: '100%', height: fullscreen ? '100vh' : (height || 420), borderRadius: fullscreen ? 0 : 'var(--radius-sm)', border: fullscreen ? 'none' : '1px solid var(--border-subtle)', background: 'var(--bg-sunken)', overflow: 'hidden' }}>
        <div ref={containerRef} style={{ width: '100%', height: '100%' }} />
        <button type="button" aria-pressed={sectionEnabled} onClick={() => setSectionEnabled(value => !value)} style={{ position: 'absolute', top: 10, left: 10, minHeight: 34, padding: '7px 10px', border: '1px solid rgba(32,40,48,.25)', borderRadius: 5, background: sectionEnabled ? '#202830' : 'rgba(255,255,255,.92)', color: sectionEnabled ? '#fff' : '#202830', font: '700 11px/1 var(--font-sans)', cursor: 'pointer' }}>{lang === 'es' ? `Corte 3D: ${sectionEnabled ? 'activo' : 'inactivo'}` : `3D section: ${sectionEnabled ? 'on' : 'off'}`}</button>
        {sectionEnabled && <div style={{ position: 'absolute', top: 52, left: 10, width: 'min(360px, calc(100% - 20px))', display: 'grid', gridTemplateColumns: '84px minmax(120px, 1fr) auto', gap: 8, alignItems: 'end', padding: 10, border: '1px solid rgba(32,40,48,.25)', borderRadius: 5, background: 'rgba(255,255,255,.94)', color: '#202830', font: '600 10px/1.25 var(--font-sans)' }}>
          <label style={{ display: 'grid', gap: 4 }}>{lang === 'es' ? 'Eje del corte' : 'Cut axis'}<select aria-label={lang === 'es' ? 'Eje del corte' : 'Cut axis'} value={sectionAxis} onChange={event => setSectionAxis(event.target.value)} style={{ minHeight: 32, border: '1px solid #8b949e', borderRadius: 4, background: '#fff', color: '#202830' }}><option value="x">X</option><option value="y">Y {lang === 'es' ? '(horizontal)' : '(horizontal)'}</option><option value="z">Z {lang === 'es' ? '(vertical / cielo)' : '(vertical / sky)'}</option></select></label>
          <label style={{ display: 'grid', gap: 4 }}>{lang === 'es' ? 'Posición' : 'Position'}: {sectionCoordinate.toFixed(2)} m<input aria-label={lang === 'es' ? 'Posición del plano de corte' : 'Section plane position'} type="range" min="0" max="100" step="1" value={sectionPosition} onChange={event => setSectionPosition(Number(event.target.value))} /></label>
          <button type="button" aria-pressed={sectionFlip} onClick={() => setSectionFlip(value => !value)} style={{ minHeight: 32, padding: '6px 8px', border: '1px solid #8b949e', borderRadius: 4, background: sectionFlip ? '#202830' : '#fff', color: sectionFlip ? '#fff' : '#202830', font: '700 10px/1 var(--font-sans)', cursor: 'pointer' }}>{lang === 'es' ? 'Invertir' : 'Flip'}</button>
        </div>}
        <button type="button" onClick={toggleFullscreen} style={{ position: 'absolute', top: 10, right: 10, minHeight: 34, padding: '7px 10px', border: '1px solid rgba(32,40,48,.25)', borderRadius: 5, background: 'rgba(255,255,255,.92)', color: '#202830', font: '700 11px/1 var(--font-sans)', cursor: 'pointer' }}>{fullscreen ? (lang === 'es' ? 'Salir de pantalla completa' : 'Exit full screen') : (lang === 'es' ? 'Pantalla completa' : 'Full screen')}</button>
        {!loading && !error && <div role="status" style={{ position: 'absolute', right: 10, bottom: 10, maxWidth: 'min(330px, calc(100% - 20px))', padding: '5px 8px', borderRadius: 'var(--radius-sm)', background: 'rgba(255,255,255,0.88)', border: '1px solid var(--border-subtle)', font: '600 10px/1.3 var(--font-sans)', color: 'var(--text-body)', pointerEvents: 'none' }}>{selectedExpressID ? (lang === 'es' ? `Elemento IFC #${selectedExpressID} seleccionado` : `IFC element #${selectedExpressID} selected`) : (lang === 'es' ? 'Haz clic en un elemento para seleccionarlo' : 'Click an element to select it')}</div>}
        {showAxes && !error && <div style={{ position: 'absolute', left: 10, bottom: 10, display: 'flex', flexWrap: 'wrap', gap: 8, padding: '5px 8px', borderRadius: 'var(--radius-sm)', background: 'rgba(255,255,255,0.88)', border: '1px solid var(--border-subtle)', font: '700 10px/1 var(--font-mono)', color: 'var(--text-body)', pointerEvents: 'none' }}><span style={{ color: '#ef2929' }}>X {lang === 'es' ? 'horizontal' : 'horizontal'}</span><span style={{ color: '#2ca02c' }}>Y {lang === 'es' ? 'horizontal' : 'horizontal'}</span><span style={{ color: '#2458d3' }}>Z ↑ {lang === 'es' ? 'cielo' : 'sky'}</span><span>{lang === 'es' ? 'NSN = plano X–Y · Z=0.00 m' : 'NSN = X–Y plane · Z=0.00 m'}</span></div>}
        {loading && !error && (
          <div style={{ position: 'absolute', inset: 0, display: 'grid', placeItems: 'center', font: '500 var(--text-sm)/1 var(--font-sans)', color: 'var(--text-faint)' }}>
            {lang === 'es' ? 'Cargando modelo 3D…' : 'Loading 3D model…'}
          </div>
        )}
        {error && (
          <div style={{ position: 'absolute', inset: 0, display: 'grid', placeItems: 'center', padding: 20, textAlign: 'center', font: '500 var(--text-sm)/1.4 var(--font-sans)', color: 'var(--status-danger)' }}>
            {error}
          </div>
        )}
      </div>
    );
  }
  window.IfcViewer = IfcViewer;
})();
