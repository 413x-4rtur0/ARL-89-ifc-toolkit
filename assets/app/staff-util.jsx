/* HP-23 Tools Portal — staff (owner/manager) helpers on window.StaffUtil.
   Real, server-persisted replacement for the design prototype's
   localStorage-only accounts/access demo (see inc/portal-accounts.php). */
(function () {
  const REST_BASE = window.ARL89_REST || '/wp-json/arl89/v1';
  const TOKEN_KEY = 'arl89_staff_token';

  const getToken = () => { try { return localStorage.getItem(TOKEN_KEY) || ''; } catch (e) { return ''; } };
  const setToken = (t) => { try { t ? localStorage.setItem(TOKEN_KEY, t) : localStorage.removeItem(TOKEN_KEY); } catch (e) {} };

  async function api(path, opts) {
    opts = opts || {};
    const headers = Object.assign({ 'Content-Type': 'application/json' }, opts.headers || {});
    const token = getToken();
    if (token) headers.Authorization = 'Bearer ' + token;
    const res = await fetch(REST_BASE + path, {
      method: opts.method || 'GET',
      headers,
      body: opts.body ? JSON.stringify(opts.body) : undefined,
    });
    const data = await res.json().catch(() => ({}));
    if (!res.ok) throw new Error(data.message || ('Request failed (' + res.status + ')'));
    return data;
  }

  /* ---- staff session ---- */
  const staffLogin = (username, password) => api('/staff-login', { method: 'POST', body: { username, password } })
    .then((d) => { setToken(d.token); return d.account; });
  const staffRestoreSession = () => getToken() ? api('/staff-session').then((d) => d.account).catch(() => { setToken(''); return null; }) : Promise.resolve(null);
  const staffSignOut = () => setToken('');
  const updateStaffProfile = (profile) => api('/staff-profile', { method: 'POST', body: profile }).then((d) => d.account);

  /* ---- manager accounts (owner / canManageAccess) ---- */
  const staffListAccounts = () => api('/staff-accounts').then((d) => d.accounts);
  const staffCreateAccount = (acc) => api('/staff-accounts', { method: 'POST', body: acc }).then((d) => d.accounts);
  const staffDeleteAccount = (username) => api('/staff-accounts/' + encodeURIComponent(username), { method: 'DELETE' }).then((d) => d.accounts);

  /* ---- clients: accounts + per-client visibility (the "admin console") ---- */
  const listClients = () => api('/clients').then((d) => d.clients);
  const createClient = (c) => api('/clients', { method: 'POST', body: c }).then((d) => d.client);
  const setClientAccess = (id, access) => api('/clients/' + id + '/access', { method: 'POST', body: { access } }).then((d) => d.access);
  const setClientMeta = (id, meta) => api('/clients/' + id + '/meta', { method: 'POST', body: meta });
  const resetClientPassword = (id, password) => api('/clients/' + id + '/reset-password', { method: 'POST', body: { password } });
  const deleteClient = (id) => api('/clients/' + id, { method: 'DELETE' });

  /* ---- messages (staff side: list threads, read/send per client) ---- */
  const staffListThreads = () => api('/messages/threads').then((d) => d.threads);
  const staffListMessages = (clientId) => api('/messages?client_id=' + clientId).then((d) => d.items);
  const staffSendMessage = (clientId, text) => api('/messages', { method: 'POST', body: { client_id: clientId, text } }).then((d) => d.item);

  /* ---- service requests: real "adjust" actions on client requests ---- */
  const listServiceRequests = () => api('/service-requests').then((d) => d);
  const setRequestNote = (id, note) => api('/service-requests/' + id + '/note', { method: 'POST', body: { note } });
  const setRequestStatus = (id, status) => api('/service-requests/' + id + '/status', { method: 'POST', body: { status } });

  /* ---- design pin comments: moderation queue + replies ---- */
  const listClientComments = (clientId) => api('/clients/' + clientId + '/comments').then((d) => d.items);
  const moderateComment = (clientId, commentId, status) =>
    api('/clients/' + clientId + '/comments/' + commentId + '/moderate', { method: 'POST', body: { status } });
  const replyToComment = (clientId, commentId, text) =>
    api('/clients/' + clientId + '/comments/' + commentId + '/reply', { method: 'POST', body: { text } }).then((d) => d.item);

  /* ---- files staff shares with a client (blueprints, reports, documents) ---- */
  const listClientFiles = (clientId) => api('/clients/' + clientId + '/files').then((d) => d.items);
  const uploadClientFile = async (clientId, file, title, category, projectId) => {
    const form = new FormData();
    form.append('file', file);
    form.append('title', title || file.name);
    form.append('category', category || 'other');
    if (projectId) form.append('projectId', projectId);
    const token = getToken();
    const res = await fetch(REST_BASE + '/clients/' + clientId + '/files', {
      method: 'POST',
      headers: token ? { Authorization: 'Bearer ' + token } : {},
      body: form,
    });
    const data = await res.json().catch(() => ({}));
    if (!res.ok) throw new Error(data.message || ('Upload failed (' + res.status + ')'));
    return data.item;
  };
  const deleteClientFile = (clientId, fileId) => api('/clients/' + clientId + '/files/' + fileId, { method: 'DELETE' });
  const downloadClientFile = async (fileId, filename) => {
    const res = await fetch(REST_BASE + '/files/' + fileId + '/download', {
      headers: { Authorization: 'Bearer ' + getToken() },
    });
    if (!res.ok) throw new Error('Download failed (' + res.status + ')');
    const blob = await res.blob();
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url; a.download = filename || 'file';
    document.body.appendChild(a); a.click(); a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 4000);
  };
  // Same protected endpoint as downloadClientFile, just handed back as an
  // object URL instead of triggering a save-as — for inline <img> previews
  // in the project photo gallery (same technique loadBitacoraImage uses).
  const loadFileImage = async (fileId) => {
    const res = await fetch(REST_BASE + '/files/' + fileId + '/download', {
      headers: { Authorization: 'Bearer ' + getToken() },
    });
    if (!res.ok) throw new Error('Could not load image (' + res.status + ')');
    return URL.createObjectURL(await res.blob());
  };
  // Same protected endpoint again, this time handed back as a raw
  // ArrayBuffer — for feeding an IFC file straight into the web-ifc parser
  // (assets/ifc-bridge.js), which needs bytes, not an object URL.
  const loadFileArrayBuffer = async (fileId) => {
    const res = await fetch(REST_BASE + '/files/' + fileId + '/download', {
      headers: { Authorization: 'Bearer ' + getToken() },
    });
    if (!res.ok) throw new Error('Could not load file (' + res.status + ')');
    return res.arrayBuffer();
  };

  /* ---- client projects: progress, phases, budget, invoices, designs ---- */
  const listClientProjects = (clientId) => api('/clients/' + clientId + '/projects').then((d) => d.items);
  const createProject = (clientId, project) => api('/clients/' + clientId + '/projects', { method: 'POST', body: project }).then((d) => d.item);

  /* ---- RFIs / RFAs (staff side): create and, for RFIs, answer/close ---- */
  const listProjectRfis = (clientId, projectId) => api('/clients/' + clientId + '/projects/' + projectId + '/rfis').then((d) => d.items);
  const createProjectRfi = (clientId, projectId, rfi) => api('/clients/' + clientId + '/projects/' + projectId + '/rfis', { method: 'POST', body: rfi }).then((d) => d.item);
  const updateRfi = (rfiId, patch) => api('/rfis/' + rfiId, { method: 'POST', body: patch }).then((d) => d.item);
  const listProjectRfas = (clientId, projectId) => api('/clients/' + clientId + '/projects/' + projectId + '/rfas').then((d) => d.items);
  const createProjectRfa = (clientId, projectId, rfa) => api('/clients/' + clientId + '/projects/' + projectId + '/rfas', { method: 'POST', body: rfa }).then((d) => d.item);
  const updateProject = (clientId, projectId, project) => api('/clients/' + clientId + '/projects/' + projectId, { method: 'POST', body: project }).then((d) => d.item);
  const deleteProject = (clientId, projectId) => api('/clients/' + clientId + '/projects/' + projectId, { method: 'DELETE' });
  const importProjectSchedule = async (clientId, projectId, file) => {
    const form = new FormData();
    form.append('file', file);
    const token = getToken();
    const res = await fetch(REST_BASE + '/clients/' + clientId + '/projects/' + projectId + '/import-schedule', {
      method: 'POST',
      headers: token ? { Authorization: 'Bearer ' + token } : {},
      body: form,
    });
    const data = await res.json().catch(() => ({}));
    if (!res.ok) throw new Error(data.message || ('Import failed (' + res.status + ')'));
    return data.item;
  };

  /* ---- project bitácora: WhatsApp screenshots + notes for change/adjustment orders ---- */
  const listBitacora = (clientId, projectId) => api('/clients/' + clientId + '/projects/' + projectId + '/bitacora').then((d) => d.items);
  const addBitacoraEntry = async (clientId, projectId, { image, note, type }) => {
    const form = new FormData();
    if (image) form.append('image', image);
    form.append('note', note || '');
    form.append('type', type || 'note');
    const token = getToken();
    const res = await fetch(REST_BASE + '/clients/' + clientId + '/projects/' + projectId + '/bitacora', {
      method: 'POST',
      headers: token ? { Authorization: 'Bearer ' + token } : {},
      body: form,
    });
    const data = await res.json().catch(() => ({}));
    if (!res.ok) throw new Error(data.message || ('Save failed (' + res.status + ')'));
    return data.item;
  };
  const deleteBitacoraEntry = (clientId, projectId, entryId) =>
    api('/clients/' + clientId + '/projects/' + projectId + '/bitacora/' + entryId, { method: 'DELETE' });
  // <img src> can't send an Authorization header, so fetch the (protected)
  // image as a blob and hand back an object URL to assign as the src instead.
  const loadBitacoraImage = async (entryId) => {
    const res = await fetch(REST_BASE + '/bitacora/' + entryId + '/image', {
      headers: { Authorization: 'Bearer ' + getToken() },
    });
    if (!res.ok) throw new Error('Could not load image (' + res.status + ')');
    return URL.createObjectURL(await res.blob());
  };

  /* ---- catalog service activation per client (arch/bim/web/social/app) ---- */
  const listClientServices = (clientId) => api('/clients/' + clientId + '/services').then((d) => d.services);
  const setClientServices = (clientId, services) => api('/clients/' + clientId + '/services', { method: 'POST', body: { services } }).then((d) => d.services);

  /* ---- notification bell: unread client messages + unread service
     requests, reusing the same unread flags those two systems already
     track (inc/portal-notifications.php) ---- */
  const loadNotificationsSummary = () => api('/notifications-summary');
  const loadNotificationsFeed = () => api('/notifications-feed').then((d) => d.items);

  /* ---- admin console Dashboard: cross-client aggregates ---- */
  const loadAdminSummary = () => api('/admin-summary');

  /* ---- IFC Visor: protected project library + model bytes ---- */
  const listIfcProjects = () => api('/ifc-projects').then((d) => d.items);
  const uploadIfcProject = async (file, project, title) => {
    const form = new FormData();
    form.append('file', file);
    form.append('project', project || 'Unfiled');
    form.append('title', title || file.name);
    const token = getToken();
    const res = await fetch(REST_BASE + '/ifc-projects', {
      method: 'POST',
      headers: token ? { Authorization: 'Bearer ' + token } : {},
      body: form,
    });
    const data = await res.json().catch(() => ({}));
    if (!res.ok) throw new Error(data.message || ('Upload failed (' + res.status + ')'));
    return data.item;
  };
  const loadIfcArrayBuffer = async (id) => {
    const res = await fetch(REST_BASE + '/ifc-projects/' + id + '/file', {
      headers: { Authorization: 'Bearer ' + getToken() },
    });
    if (!res.ok) throw new Error('Could not load IFC (' + res.status + ')');
    return res.arrayBuffer();
  };
  const downloadIfcFile = async (id, filename) => {
    const res = await fetch(REST_BASE + '/ifc-projects/' + id + '/file', {
      headers: { Authorization: 'Bearer ' + getToken() },
    });
    if (!res.ok) throw new Error('Could not download IFC (' + res.status + ')');
    const url = URL.createObjectURL(await res.blob());
    const a = document.createElement('a');
    a.href = url; a.download = filename || 'model.ifc';
    document.body.appendChild(a); a.click(); a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 4000);
  };

  window.StaffUtil = {
    staffLogin, staffRestoreSession, staffSignOut, updateStaffProfile,
    staffListAccounts, staffCreateAccount, staffDeleteAccount,
    listClients, createClient, setClientAccess, setClientMeta, resetClientPassword, deleteClient,
    staffListThreads, staffListMessages, staffSendMessage,
    listServiceRequests, setRequestNote, setRequestStatus,
    listClientComments, moderateComment, replyToComment,
    listClientFiles, uploadClientFile, deleteClientFile, downloadClientFile, loadFileImage, loadFileArrayBuffer,
    listClientProjects, createProject, updateProject, deleteProject, importProjectSchedule,
    listProjectRfis, createProjectRfi, updateRfi, listProjectRfas, createProjectRfa,
    listClientServices, setClientServices,
    listBitacora, addBitacoraEntry, deleteBitacoraEntry, loadBitacoraImage,
    loadNotificationsSummary, loadNotificationsFeed,
    loadAdminSummary,
    listIfcProjects, uploadIfcProject, loadIfcArrayBuffer, downloadIfcFile,
  };
})();
