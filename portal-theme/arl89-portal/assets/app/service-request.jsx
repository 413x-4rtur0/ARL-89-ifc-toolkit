/* Request a service — guided multi-step form for clients.
   Steps: service type → project details → timeline & budget → contact →
   review & submit. Posts to the arl89/v1 REST API (inc/service-requests.php),
   which notifies the owner and the selected staff roles.
   Composes design-system components from window.HP23DesignSystem_129dfa. */
const { Card, Badge, Button, IconButton, Tag, Input, Select } = window.HP23DesignSystem_129dfa;
const Ic = window.ARLIcons;
const URLS = window.ARL89_URLS || {};
const REST = window.ARL89_REST || '/wp-json/arl89/v1';

/* Service catalogue: mirrors arl89_sr_types() (window.ARL89_SERVICE_TYPES),
   plus per-type icon and helper copy for the picker cards. */
const TYPE_META = {
  design:      { icon: 'Hammer',       hint: 'Architectural or structural design for a new build or remodel.' },
  blueprints:  { icon: 'FileText',     hint: 'Construction drawings, details and documentation for permits or site.' },
  bim:         { icon: 'Box',          hint: 'BIM/VDC modelling, clash review and common data environment setup.' },
  inspection:  { icon: 'Search',       hint: 'Site inspection or as-built survey — tell us where and when.' },
  appointment: { icon: 'Calendar',     hint: 'Book a consultation (una cita) to talk through your project.' },
  permits:     { icon: 'Shield',       hint: 'Permit paperwork, budgets and bid documents.' },
  other:       { icon: 'Menu',         hint: 'Anything else — describe it and we will route it.' },
};
const TYPES = Object.entries(window.ARL89_SERVICE_TYPES || {}).map(([key, label]) => ({
  key, label, ...(TYPE_META[key] || { icon: 'Menu', hint: '' }),
}));

const NEEDS_DATE = { inspection: true, appointment: true };

const TIMELINES = ['As soon as possible', 'Within 1 month', '1–3 months', '3+ months', 'Just exploring'];
const BUDGETS = ['Under $1,000', '$1,000 – $5,000', '$5,000 – $20,000', 'Over $20,000', 'Not sure yet'];

const STEPS = ['Service', 'Details', 'Timeline', 'Contact', 'Review'];

function StepHeader({ step }) {
  return (
    <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 24, flexWrap: 'wrap' }}>
      {STEPS.map((label, i) => (
        <React.Fragment key={label}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 7 }}>
            <span style={{
              width: 24, height: 24, borderRadius: '50%', display: 'grid', placeItems: 'center', flex: 'none',
              font: '600 12px/1 var(--font-mono)',
              background: i < step ? 'var(--status-success)' : i === step ? 'var(--amber-500)' : 'var(--concrete-200)',
              color: i <= step ? 'var(--ink-900)' : 'var(--concrete-500)',
            }}>{i < step ? '✓' : i + 1}</span>
            <span style={{
              font: i === step ? '600 var(--text-sm)/1 var(--font-sans)' : '400 var(--text-sm)/1 var(--font-sans)',
              color: i === step ? 'var(--text-strong)' : 'var(--text-faint)',
            }}>{label}</span>
          </div>
          {i < STEPS.length - 1 && <span style={{ width: 18, height: 1, background: 'var(--border-default)' }} />}
        </React.Fragment>
      ))}
    </div>
  );
}

function Field({ label, required, children }) {
  return (
    <label style={{ display: 'block' }}>
      <span style={{ display: 'block', marginBottom: 6, font: '600 var(--text-xs)/1 var(--font-sans)', color: 'var(--text-body)' }}>
        {label}{required && <span style={{ color: 'var(--status-danger)' }}> *</span>}
      </span>
      {children}
    </label>
  );
}

function input(style) {
  return {
    width: '100%', padding: '10px 12px', boxSizing: 'border-box',
    font: '400 var(--text-sm)/1.4 var(--font-sans)', color: 'var(--text-body)',
    background: 'var(--bg-surface)', border: '1px solid var(--border-default)',
    borderRadius: 'var(--radius-sm)', outline: 'none', ...style,
  };
}

function ServiceRequest() {
  const [step, setStep] = React.useState(0);
  const [form, setForm] = React.useState({
    type: '', subject: '', details: '', location: '', preferred_date: '',
    timeline: '', budget: '', name: '', email: '', phone: '', website: '',
  });
  const [sending, setSending] = React.useState(false);
  const [result, setResult] = React.useState(null);
  const [error, setError] = React.useState('');

  const set = (k) => (e) => setForm((f) => ({ ...f, [k]: e && e.target ? e.target.value : e }));
  const typeLabel = (TYPES.find((t) => t.key === form.type) || {}).label || form.type;

  const canNext = () => {
    if (step === 0) return !!form.type;
    if (step === 1) return form.subject.trim().length > 2;
    if (step === 3) return form.name.trim() && /.+@.+\..+/.test(form.email);
    return true;
  };

  const submit = async () => {
    setSending(true); setError('');
    try {
      const res = await fetch(REST + '/service-requests', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(form),
      });
      const data = await res.json();
      if (!res.ok || !data.ok) throw new Error((data && data.message) || 'Submission failed.');
      setResult(data);
    } catch (e) {
      setError(e.message || 'Submission failed — please try again.');
    } finally {
      setSending(false);
    }
  };

  if (result) {
    return (
      <Card elevation="raised" accent>
        <div style={{ textAlign: 'center', padding: '28px 12px' }}>
          <div style={{ width: 56, height: 56, margin: '0 auto 16px', borderRadius: '50%', display: 'grid', placeItems: 'center', background: 'var(--status-success)', color: '#fff' }}>
            <Ic.Check size={30} />
          </div>
          <h2 style={{ margin: 0, font: '800 var(--text-2xl)/1.1 var(--font-display)', color: 'var(--text-strong)' }}>Request received</h2>
          <p style={{ margin: '10px auto 0', maxWidth: 460, font: '400 var(--text-base)/1.5 var(--font-sans)', color: 'var(--text-muted)' }}>
            Your reference is <strong style={{ fontFamily: 'var(--font-mono)', color: 'var(--text-body)' }}>{result.reference}</strong>.
            We have notified the team and will get back to you at <strong>{form.email}</strong> within two working days.
          </p>
          <div style={{ marginTop: 20, display: 'flex', gap: 10, justifyContent: 'center' }}>
            {URLS.home && <Button variant="outline" onClick={() => { window.location.href = URLS.home; }}>Back to site</Button>}
            {URLS.clientPortal && <Button variant="primary" onClick={() => { window.location.href = URLS.clientPortal; }}>Client Portal</Button>}
          </div>
        </div>
      </Card>
    );
  }

  return (
    <Card elevation="raised">
      <StepHeader step={step} />

      {step === 0 && (
        <div>
          <h2 style={{ margin: '0 0 4px', font: '700 var(--text-lg)/1.2 var(--font-display)', color: 'var(--text-strong)' }}>What do you need?</h2>
          <p style={{ margin: '0 0 18px', font: '400 var(--text-sm)/1.5 var(--font-sans)', color: 'var(--text-muted)' }}>Pick the service that fits best — you can explain the details in the next step.</p>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: 12 }} className="hp-cards-2">
            {TYPES.map((t) => {
              const G = Ic[t.icon] || Ic.Menu;
              const on = form.type === t.key;
              return (
                <button key={t.key} onClick={() => setForm((f) => ({ ...f, type: t.key }))} style={{
                  display: 'flex', gap: 12, alignItems: 'flex-start', textAlign: 'left', cursor: 'pointer',
                  padding: 14, borderRadius: 'var(--radius-md)',
                  border: on ? '2px solid var(--amber-500)' : '1px solid var(--border-default)',
                  background: on ? 'var(--bg-sunken)' : 'var(--bg-surface)',
                }}>
                  <span style={{ width: 38, height: 38, flex: 'none', borderRadius: 'var(--radius-sm)', display: 'grid', placeItems: 'center', background: 'var(--ink-900)', color: 'var(--amber-500)' }}>
                    <G size={19} />
                  </span>
                  <span>
                    <span style={{ display: 'block', font: '600 var(--text-sm)/1.25 var(--font-sans)', color: 'var(--text-strong)' }}>{t.label}</span>
                    <span style={{ display: 'block', marginTop: 3, font: '400 var(--text-xs)/1.4 var(--font-sans)', color: 'var(--text-muted)' }}>{t.hint}</span>
                  </span>
                </button>
              );
            })}
          </div>
        </div>
      )}

      {step === 1 && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
          <h2 style={{ margin: 0, font: '700 var(--text-lg)/1.2 var(--font-display)', color: 'var(--text-strong)' }}>Tell us about the project</h2>
          <Field label="Subject / short summary" required>
            <input style={input()} value={form.subject} onChange={set('subject')} placeholder="e.g. Structural blueprints for a two-storey house" />
          </Field>
          <Field label="Details">
            <textarea style={input({ minHeight: 110, resize: 'vertical' })} value={form.details} onChange={set('details')} placeholder="Scope, size, current state, anything that helps us prepare." />
          </Field>
          <Field label="Project location">
            <input style={input()} value={form.location} onChange={set('location')} placeholder="City / district (e.g. David, Chiriquí)" />
          </Field>
          {NEEDS_DATE[form.type] && (
            <Field label={form.type === 'appointment' ? 'Preferred date & time for the appointment (cita)' : 'Preferred date for the inspection'}>
              <input style={input()} type="datetime-local" value={form.preferred_date} onChange={set('preferred_date')} />
            </Field>
          )}
        </div>
      )}

      {step === 2 && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
          <h2 style={{ margin: 0, font: '700 var(--text-lg)/1.2 var(--font-display)', color: 'var(--text-strong)' }}>Timeline & budget</h2>
          <Field label="When do you need it?">
            <select style={input()} value={form.timeline} onChange={set('timeline')}>
              <option value="">Select…</option>
              {TIMELINES.map((t) => <option key={t} value={t}>{t}</option>)}
            </select>
          </Field>
          <Field label="Approximate budget (optional)">
            <select style={input()} value={form.budget} onChange={set('budget')}>
              <option value="">Select…</option>
              {BUDGETS.map((b) => <option key={b} value={b}>{b}</option>)}
            </select>
          </Field>
        </div>
      )}

      {step === 3 && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
          <h2 style={{ margin: 0, font: '700 var(--text-lg)/1.2 var(--font-display)', color: 'var(--text-strong)' }}>How do we reach you?</h2>
          <Field label="Your name" required>
            <input style={input()} value={form.name} onChange={set('name')} autoComplete="name" />
          </Field>
          <Field label="Email" required>
            <input style={input()} type="email" value={form.email} onChange={set('email')} autoComplete="email" />
          </Field>
          <Field label="Phone / WhatsApp (optional)">
            <input style={input()} value={form.phone} onChange={set('phone')} autoComplete="tel" />
          </Field>
          {/* Honeypot — humans never see or fill this. */}
          <input style={{ position: 'absolute', left: -9999, opacity: 0 }} tabIndex={-1} autoComplete="off"
            value={form.website} onChange={set('website')} placeholder="website" aria-hidden="true" />
        </div>
      )}

      {step === 4 && (
        <div>
          <h2 style={{ margin: '0 0 14px', font: '700 var(--text-lg)/1.2 var(--font-display)', color: 'var(--text-strong)' }}>Review & send</h2>
          <div style={{ display: 'grid', gridTemplateColumns: 'auto 1fr', gap: '8px 18px', font: '400 var(--text-sm)/1.5 var(--font-sans)', color: 'var(--text-body)' }}>
            <strong>Service</strong><span>{typeLabel}</span>
            <strong>Subject</strong><span>{form.subject}</span>
            {form.details && <><strong>Details</strong><span style={{ whiteSpace: 'pre-wrap' }}>{form.details}</span></>}
            {form.location && <><strong>Location</strong><span>{form.location}</span></>}
            {form.preferred_date && <><strong>Preferred date</strong><span>{form.preferred_date.replace('T', ' ')}</span></>}
            {form.timeline && <><strong>Timeline</strong><span>{form.timeline}</span></>}
            {form.budget && <><strong>Budget</strong><span>{form.budget}</span></>}
            <strong>Contact</strong><span>{form.name} · {form.email}{form.phone ? ' · ' + form.phone : ''}</span>
          </div>
          {error && (
            <p style={{ marginTop: 14, padding: '10px 12px', borderRadius: 'var(--radius-sm)', background: 'var(--bg-sunken)', border: '1px solid var(--status-danger)', color: 'var(--status-danger)', font: '500 var(--text-sm)/1.4 var(--font-sans)' }}>
              {error}
            </p>
          )}
        </div>
      )}

      <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: 26, paddingTop: 16, borderTop: '1px solid var(--border-subtle)' }}>
        <Button variant="ghost" disabled={step === 0 || sending} onClick={() => setStep((s) => Math.max(0, s - 1))}>Back</Button>
        {step < STEPS.length - 1
          ? <Button variant="primary" disabled={!canNext()} iconRight={<Ic.ArrowRight size={16} />} onClick={() => setStep((s) => s + 1)}>Continue</Button>
          : <Button variant="primary" disabled={sending} iconRight={<Ic.Check size={16} />} onClick={submit}>{sending ? 'Sending…' : 'Send request'}</Button>}
      </div>
    </Card>
  );
}

function ServiceRequestPage() {
  return (
    <div style={{ minHeight: '100vh', background: 'var(--bg-page)' }}>
      <header style={{ display: 'flex', alignItems: 'center', gap: 12, padding: '0 28px', height: 60, background: 'var(--ink-900)', color: 'var(--text-inverse)', borderBottom: '3px solid var(--amber-500)' }}>
        <span style={{ font: '900 18px/1 var(--font-display)', background: 'var(--amber-500)', color: 'var(--ink-900)', padding: '5px 8px', borderRadius: 'var(--radius-sm)' }}>ARL-89</span>
        <span style={{ font: '600 var(--text-sm)/1 var(--font-mono)', letterSpacing: 'var(--tracking-caps)', textTransform: 'uppercase', color: 'var(--concrete-300)' }}>Request a service</span>
        <div style={{ flex: 1 }} />
        {URLS.home && <a href={URLS.home} style={{ font: '500 var(--text-sm)/1 var(--font-sans)', color: 'var(--concrete-300)', textDecoration: 'none' }}>Back to site</a>}
      </header>
      <main style={{ maxWidth: 760, margin: '0 auto', padding: '36px 24px 64px' }}>
        <div style={{ marginBottom: 22 }}>
          <h1 style={{ margin: 0, font: '800 var(--text-3xl)/1.05 var(--font-display)', letterSpacing: '-0.02em', color: 'var(--text-strong)' }}>Request a service</h1>
          <p style={{ margin: '8px 0 0', maxWidth: 560, font: '400 var(--text-base)/1.5 var(--font-sans)', color: 'var(--text-muted)' }}>
            Design, blueprints, BIM, inspections or an appointment — answer a few guided questions and the team is notified immediately.
          </p>
        </div>
        <ServiceRequest />
      </main>
    </div>
  );
}

window.ServiceRequestPage = ServiceRequestPage;
