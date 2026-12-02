/* ARL-89 IFC Toolkit — standalone browser-local mock of the arl89/v1 REST API.
   Intercepts fetch() for window.ARL89_REST ('/mock-api') and serves the IFC
   subset from seed.json + config/capac-labor.json + localStorage. No WordPress.
   Non-mock URLs (CDN libs, static files) pass through to the original fetch. */
(function () {
  const BASE = window.ARL89_REST || '/mock-api';
  const origFetch = window.fetch.bind(window);
  const SEED_IFC = '../seed-ifc/foundation-3x3-reinforced.ifc';
  const LS_UPLOADS = 'arl89_standalone_uploads_v1';
  const LS_SCENARIO = 'arl89_standalone_scenario_v1';

  let seed = null, labor = { roles: [], rates: [], productivity: [] };
  const uploads = new Map(); // id -> { item, bytes }
  let nextId = 100;

  function loadUploadMeta() {
    try {
      const meta = JSON.parse(localStorage.getItem(LS_UPLOADS) || '[]');
      meta.forEach(m => { if (m && m.id && !uploads.has(m.id)) uploads.set(m.id, { item: m, bytes: null }); nextId = Math.max(nextId, m.id + 1); });
    } catch (e) {}
  }
  function saveUploadMeta() {
    try { localStorage.setItem(LS_UPLOADS, JSON.stringify([...uploads.values()].map(u => u.item))); } catch (e) {}
  }

  const ready = Promise.all([
    origFetch('seed.json').then(r => r.json()),
    origFetch('../config/capac-labor.json').then(r => r.json()).catch(() => ({})),
  ]).then(([s, l]) => {
    seed = s;
    labor = { roles: l.roles || [], rates: l.rates || [], productivity: l.productivity || [] };
    loadUploadMeta();
  }).catch(err => { console.error('[mock-api] init failed', err); });

  const json = (obj, status = 200) => new Response(JSON.stringify(obj), { status, headers: { 'Content-Type': 'application/json' } });
  const allItems = () => [seed, ...[...uploads.values()].map(u => u.item)].filter(Boolean);
  const findItem = (id) => allItems().find(x => Number(x.id) === Number(id)) || null;

  async function getBytes(id) {
    if (Number(id) === Number(seed.id)) {
      const r = await origFetch(SEED_IFC);
      if (!r.ok) throw new Error('Seed IFC not found (' + r.status + ')');
      return r.arrayBuffer();
    }
    const u = uploads.get(Number(id));
    if (u && u.bytes) return u.bytes;
    throw new Error('IFC bytes unavailable for id ' + id + ' (re-upload in this session)');
  }

  function scenarioKey(id) { return LS_SCENARIO + ':' + id; }

  window.fetch = async function (url, opts = {}) {
    const u = String(url);
    if (!u.startsWith(BASE)) return origFetch(url, opts);
    await ready;
    const path = u.slice(BASE.length).split('?')[0];
    const query = new URLSearchParams(u.split('?')[1] || '');
    const method = (opts.method || 'GET').toUpperCase();
    let body = null;
    if (opts.body && typeof opts.body === 'string') { try { body = JSON.parse(opts.body); } catch (e) {} }

    try {
      // staff session (standalone auto-account)
      if (path === '/staff-session') return json({ account: { username: 'standalone', displayName: 'Standalone', tools: ['ifcvisor'], canManageAccess: true } });
      if (path === '/staff-login') return json({ token: 'standalone-token', account: { username: 'standalone', tools: ['ifcvisor'], canManageAccess: true } });

      // IFC projects
      if (path === '/ifc-projects' && method === 'GET') return json({ items: allItems() });
      if (path === '/ifc-projects' && method === 'POST') {
        const form = opts.body; // FormData
        const file = form && form.get ? form.get('file') : null;
        if (!file) return json({ message: 'No file' }, 400);
        const bytes = await file.arrayBuffer();
        const id = nextId++;
        const item = {
          id, project: (form.get('project') || 'Unfiled'), title: (form.get('title') || file.name),
          description: 'Uploaded locally (standalone browser session).', name: file.name, size: file.size,
          details: {}, elements: [], materials: [], concreteOptions: [], premix: {}, rebarOptions: [],
          earthwork: [], masonryOptions: [], sources: [], documentation: {}, modelManifest: {}, seed: false,
          time: new Date().toISOString(),
        };
        uploads.set(id, { item, bytes });
        saveUploadMeta();
        return json({ ok: true, item }, 201);
      }
      let m = path.match(/^\/ifc-projects\/(\d+)\/file$/);
      if (m) { const buf = await getBytes(m[1]); return new Response(buf, { headers: { 'Content-Type': 'application/octet-stream' } }); }
      m = path.match(/^\/ifc-projects\/(\d+)\/scenario$/);
      if (m) {
        if (method === 'PUT') { try { localStorage.setItem(scenarioKey(m[1]), JSON.stringify(body || {})); } catch (e) {} return json({ ok: true }); }
        let s = {}; try { s = JSON.parse(localStorage.getItem(scenarioKey(m[1])) || '{}'); } catch (e) {}
        return json({ scenario: s });
      }
      m = path.match(/^\/ifc-projects\/(\d+)\/reprocess$/);
      if (m) {
        const item = findItem(m[1]);
        const manifest = (item && item.modelManifest) || {};
        return json({ ok: true, parsed: true, sha256: manifest.ifcSha256 || '', manifestVersion: manifest.version || null, byteIdentical: true, notice: 'Standalone: client-side web-ifc projection; server IfcOpenShell reprocess requires the Python backend.' });
      }
      m = path.match(/^\/ifc-projects\/(\d+)$/);
      if (m) {
        const item = findItem(m[1]);
        if (!item) return json({ message: 'Not found' }, 404);
        if (method === 'PUT') { Object.assign(item, body || {}); saveUploadMeta(); return json({ ok: true, item }); }
        if (method === 'DELETE') { uploads.delete(Number(m[1])); saveUploadMeta(); return json({ ok: true }); }
        return json({ item });
      }

      // labor DB
      if (path === '/labor-roles' && method === 'GET') return json({ items: labor.roles });
      if (path === '/labor-rates' && method === 'GET') return json({ items: labor.rates });
      if (path === '/labor-productivity' && method === 'GET') return json({ items: labor.productivity });
      m = path.match(/^\/labor-roles\/([^/]+)\/reset$/);
      if (m) return json({ items: labor.roles });
      m = path.match(/^\/labor-roles\/([^/]+)$/);
      if (m && method === 'PUT') {
        const key = decodeURIComponent(m[1]);
        const role = labor.roles.find(r => r.role_key === key) || { role_key: key };
        const updated = { ...role, ...(body || {}) };
        return json({ item: updated });
      }
      if (path === '/labor-productivity' && method === 'PUT') return json({ ok: true });

      return json({ message: 'Standalone mock: endpoint not implemented: ' + method + ' ' + path }, 404);
    } catch (err) {
      return json({ message: err.message || String(err) }, 500);
    }
  };
})();
