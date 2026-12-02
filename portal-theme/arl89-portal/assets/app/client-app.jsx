/* HP-23 Client Portal — app shell: auth gate + tweaks. */
const { useTweaks, TweaksPanel, TweakSection, TweakRadio, TweakSlider, TweakColor } = window;
const ClientAuth = window.ClientAuth;
const ClientDashboard = window.ClientDashboard;

const CP_DEFAULTS = /*EDITMODE-BEGIN*/{
  "accent": "#F5A300",
  "density": "regular",
  "fontScale": 100
}/*EDITMODE-END*/;

function App() {
  const [t, setTweak] = useTweaks(CP_DEFAULTS);
  const [lang, setLangState] = React.useState(() => localStorage.getItem('hp23_lang') || 'en');
  const setLang = (l) => { setLangState(l); try { localStorage.setItem('hp23_lang', l); } catch (e) {} };
  const [authed, setAuthedState] = React.useState(() => {
    try { return localStorage.getItem('hp23_client_authed') === '1'; } catch (e) { return false; }
  });
  const setAuthed = (v) => { setAuthedState(v); try { localStorage.setItem('hp23_client_authed', v ? '1' : '0'); } catch (e) {} };

  const accent = t.accent;
  const rootVars = {
    '--accent': accent,
    fontSize: t.fontScale + '%',
    background: 'var(--bg-page)',
    minHeight: '100vh',
  };

  return (
    <div style={rootVars}>
      {authed
        ? <ClientDashboard lang={lang} setLang={setLang} accent={accent} density={t.density} onSignOut={() => setAuthed(false)} />
        : <ClientAuth lang={lang} setLang={setLang} accent={accent} onAuth={() => { setAuthed(true); window.scrollTo(0, 0); }} />}

      <TweaksPanel>
        <TweakSection label={lang === 'es' ? 'Apariencia' : 'Appearance'} />
        <TweakColor label={lang === 'es' ? 'Acento' : 'Accent'} value={t.accent}
          options={['#F5A300', '#2D6CDF', '#2F9E5B', '#D63B26']}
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
