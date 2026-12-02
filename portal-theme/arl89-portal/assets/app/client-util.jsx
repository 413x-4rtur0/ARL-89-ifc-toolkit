/* HP-23 Client Portal — shared helpers on window.CPUtil */
(function () {
  const tr = (o, lang) => (o && typeof o === 'object' && !React.isValidElement(o) ? (o[lang] ?? o.en) : o);
  const money = (n) => '$' + Math.round(n).toLocaleString('en-US');
  const fmtDate = (iso, lang) => {
    try {
      const d = new Date(iso + 'T00:00:00');
      return d.toLocaleDateString(lang === 'es' ? 'es-PA' : 'en-US', { day: '2-digit', month: 'short', year: 'numeric' });
    } catch (e) { return iso; }
  };
  const billStatus = {
    paid: { tone: 'success', key: 'paid' },
    due: { tone: 'amber', key: 'pendingPay' },
    overdue: { tone: 'danger', key: 'overdue' },
  };

  /* ---- unified admin -> client dashboard visibility control ----
     One admin login (Tools Portal) toggles which sections/tabs the
     client sees in their portal. Persisted to localStorage so it
     survives across the two pages. */
  const ACCESS_KEY = 'hp23_dash_access';
  const ACCESS_DEFAULTS = {
    navProjects: true, navBilling: true, navServices: true, navMessages: true,
    tabOverview: true, tabDesign: true, tabBudget: true, tabBilling: true, tabDocs: true, tabActivity: true,
  };
  const getAccess = () => {
    try {
      const raw = JSON.parse(localStorage.getItem(ACCESS_KEY) || '{}');
      return { ...ACCESS_DEFAULTS, ...raw };
    } catch (e) { return { ...ACCESS_DEFAULTS }; }
  };
  const setAccess = (next) => {
    try { localStorage.setItem(ACCESS_KEY, JSON.stringify(next)); } catch (e) {}
  };

  /* ---- multi-level admin accounts: owner + managers, each scoped to tools/panels ----
     Owner creates manager logins and picks which self-hosted tools and admin panels
     each one can reach. Persisted to localStorage; session tracks who is signed in. */
  const ACCOUNTS_KEY = 'hp23_accounts_v2';
  const SESSION_KEY = 'hp23_session_user';
  const DEV_ACCOUNT = window.ARL89_DEV_ACCOUNT || {};
  const DEFAULT_ACCOUNTS = [
    { username: DEV_ACCOUNT.username || 'owner', password: DEV_ACCOUNT.password || '', name: 'Alex Gutiérrez', role: 'owner', tools: ['wordpress', 'redmine', 'kanboard', 'dolibarr'], canManageAccess: true },
  ];
  const getAccounts = () => {
    try {
      const raw = JSON.parse(localStorage.getItem(ACCOUNTS_KEY) || 'null');
      if (Array.isArray(raw) && raw.length) return raw;
    } catch (e) {}
    return DEFAULT_ACCOUNTS.slice();
  };
  const setAccounts = (list) => { try { localStorage.setItem(ACCOUNTS_KEY, JSON.stringify(list)); } catch (e) {} };
  const findAccount = (username, password) => getAccounts().find((a) => a.username.toLowerCase() === (username || '').trim().toLowerCase() && a.password === password);
  const getSession = () => { try { return localStorage.getItem(SESSION_KEY) || null; } catch (e) { return null; } };
  const setSession = (username) => { try { username ? localStorage.setItem(SESSION_KEY, username) : localStorage.removeItem(SESSION_KEY); } catch (e) {} };

  window.CPUtil = { tr, money, fmtDate, billStatus, ACCESS_KEY, ACCESS_DEFAULTS, getAccess, setAccess, ACCOUNTS_KEY, DEFAULT_ACCOUNTS, getAccounts, setAccounts, findAccount, getSession, setSession };
})();
