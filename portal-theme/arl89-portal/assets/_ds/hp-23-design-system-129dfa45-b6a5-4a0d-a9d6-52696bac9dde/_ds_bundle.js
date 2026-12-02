/* @ds-bundle: {"format":3,"namespace":"HP23DesignSystem_129dfa","components":[{"name":"Avatar","sourcePath":"components/core/Avatar.jsx"},{"name":"Badge","sourcePath":"components/core/Badge.jsx"},{"name":"Button","sourcePath":"components/core/Button.jsx"},{"name":"Card","sourcePath":"components/core/Card.jsx"},{"name":"IconButton","sourcePath":"components/core/IconButton.jsx"},{"name":"Tag","sourcePath":"components/core/Tag.jsx"},{"name":"DataTable","sourcePath":"components/data/DataTable.jsx"},{"name":"ProgressBar","sourcePath":"components/data/ProgressBar.jsx"},{"name":"StatBlock","sourcePath":"components/data/StatBlock.jsx"},{"name":"Checkbox","sourcePath":"components/forms/Checkbox.jsx"},{"name":"Input","sourcePath":"components/forms/Input.jsx"},{"name":"Select","sourcePath":"components/forms/Select.jsx"},{"name":"Switch","sourcePath":"components/forms/Switch.jsx"},{"name":"Tabs","sourcePath":"components/navigation/Tabs.jsx"}],"sourceHashes":{"components/core/Avatar.jsx":"67d76e8dd5d1","components/core/Badge.jsx":"76aeafde4747","components/core/Button.jsx":"5529f5eaed4b","components/core/Card.jsx":"ac87d3c42733","components/core/IconButton.jsx":"84e7d3175600","components/core/Tag.jsx":"f6a5d03fdbe6","components/data/DataTable.jsx":"8237ccfdd7e5","components/data/ProgressBar.jsx":"4a3383100421","components/data/StatBlock.jsx":"2fa8d7f88967","components/forms/Checkbox.jsx":"8bcf6db8aee2","components/forms/Input.jsx":"c7ce7b5ef24f","components/forms/Select.jsx":"08d5b21371f6","components/forms/Switch.jsx":"6a88277b4599","components/navigation/Tabs.jsx":"5afa4c9f870e","ui_kits/construction-pm/ConstructionPM.jsx":"7af7d3dde658","ui_kits/shared/icons.jsx":"16a837905b47","ui_kits/tools-portal/ToolsPortal.jsx":"8d46c7ab7f57","ui_kits/website/Website.jsx":"7faeb0ef6faf"},"inlinedExternals":[],"unexposedExports":[]} */

(() => {

const __ds_ns = (window.HP23DesignSystem_129dfa = window.HP23DesignSystem_129dfa || {});

const __ds_scope = {};

(__ds_ns.__errors = __ds_ns.__errors || []);

// components/core/Avatar.jsx
try { (() => {
function _extends() { return _extends = Object.assign ? Object.assign.bind() : function (n) { for (var e = 1; e < arguments.length; e++) { var t = arguments[e]; for (var r in t) ({}).hasOwnProperty.call(t, r) && (n[r] = t[r]); } return n; }, _extends.apply(null, arguments); }
if (typeof document !== 'undefined' && !document.getElementById('hp-avatar-css')) {
  const el = document.createElement('style');
  el.id = 'hp-avatar-css';
  el.textContent = `
  .hp-avatar{display:inline-flex;align-items:center;justify-content:center;flex:none;
    font-family:var(--font-display);font-weight:700;color:var(--ink-900);
    background:var(--amber-300);border-radius:var(--radius-sm);overflow:hidden;
    text-transform:uppercase;letter-spacing:.02em;position:relative;user-select:none}
  .hp-avatar--round{border-radius:999px}
  .hp-avatar img{width:100%;height:100%;object-fit:cover;display:block}
  .hp-avatar__status{position:absolute;right:-2px;bottom:-2px;width:30%;height:30%;
    min-width:7px;min-height:7px;border-radius:999px;border:2px solid var(--bg-surface)}
  `;
  document.head.appendChild(el);
}
const SIZES = {
  xs: 22,
  sm: 28,
  md: 36,
  lg: 48,
  xl: 64
};
const STATUS = {
  online: 'var(--status-success)',
  busy: 'var(--status-danger)',
  away: 'var(--status-warning)',
  offline: 'var(--status-neutral)'
};
function initials(name) {
  if (!name) return '';
  const p = name.trim().split(/\s+/);
  return ((p[0]?.[0] || '') + (p[1]?.[0] || '')).toUpperCase();
}

/** Person/crew avatar — image or initials, optional status dot. */
function Avatar({
  name = '',
  src = null,
  size = 'md',
  shape = 'square',
  status = null,
  className = '',
  style = {},
  ...rest
}) {
  const px = SIZES[size] || SIZES.md;
  const cls = ['hp-avatar', shape === 'round' ? 'hp-avatar--round' : '', className].filter(Boolean).join(' ');
  return /*#__PURE__*/React.createElement("span", _extends({
    className: cls,
    style: {
      width: px,
      height: px,
      fontSize: Math.round(px * 0.42),
      ...style
    },
    title: name || undefined
  }, rest), src ? /*#__PURE__*/React.createElement("img", {
    src: src,
    alt: name
  }) : initials(name), status ? /*#__PURE__*/React.createElement("span", {
    className: "hp-avatar__status",
    style: {
      background: STATUS[status]
    }
  }) : null);
}
Object.assign(__ds_scope, { Avatar });
})(); } catch (e) { __ds_ns.__errors.push({ path: "components/core/Avatar.jsx", error: String((e && e.message) || e) }); }

// components/core/Badge.jsx
try { (() => {
function _extends() { return _extends = Object.assign ? Object.assign.bind() : function (n) { for (var e = 1; e < arguments.length; e++) { var t = arguments[e]; for (var r in t) ({}).hasOwnProperty.call(t, r) && (n[r] = t[r]); } return n; }, _extends.apply(null, arguments); }
if (typeof document !== 'undefined' && !document.getElementById('hp-badge-css')) {
  const el = document.createElement('style');
  el.id = 'hp-badge-css';
  el.textContent = `
  .hp-badge{display:inline-flex;align-items:center;gap:5px;
    font-family:var(--font-mono);font-weight:500;font-size:11px;
    letter-spacing:.12em;text-transform:uppercase;line-height:1;
    padding:4px 8px;border-radius:var(--radius-xs);border:1px solid transparent;white-space:nowrap}
  .hp-badge__dot{width:6px;height:6px;border-radius:999px;background:currentColor;flex:none}
  .hp-badge--solid{background:var(--ink-900);color:#fff}
  .hp-badge--amber{background:var(--amber-500);color:var(--ink-900)}
  .hp-badge--success{background:rgba(47,158,91,.12);color:var(--green-600)}
  .hp-badge--warning{background:rgba(245,163,0,.16);color:var(--amber-800)}
  .hp-badge--danger{background:rgba(214,59,38,.12);color:var(--red-600)}
  .hp-badge--info{background:rgba(45,108,223,.12);color:var(--blueprint-600)}
  .hp-badge--neutral{background:var(--concrete-100);color:var(--concrete-600)}
  .hp-badge--outline{background:transparent;color:var(--text-body);border-color:var(--border-default)}
  `;
  document.head.appendChild(el);
}

/**
 * Status / category badge in the brand's uppercase-mono voice.
 * `dot` prepends a status dot; tone maps to semantic colors.
 */
function Badge({
  tone = 'neutral',
  dot = false,
  className = '',
  children,
  ...rest
}) {
  const cls = ['hp-badge', `hp-badge--${tone}`, className].filter(Boolean).join(' ');
  return /*#__PURE__*/React.createElement("span", _extends({
    className: cls
  }, rest), dot ? /*#__PURE__*/React.createElement("span", {
    className: "hp-badge__dot"
  }) : null, children);
}
Object.assign(__ds_scope, { Badge });
})(); } catch (e) { __ds_ns.__errors.push({ path: "components/core/Badge.jsx", error: String((e && e.message) || e) }); }

// components/core/Button.jsx
try { (() => {
function _extends() { return _extends = Object.assign ? Object.assign.bind() : function (n) { for (var e = 1; e < arguments.length; e++) { var t = arguments[e]; for (var r in t) ({}).hasOwnProperty.call(t, r) && (n[r] = t[r]); } return n; }, _extends.apply(null, arguments); }
/* Inject component CSS once at module load (real hover/active/focus states). */
if (typeof document !== 'undefined' && !document.getElementById('hp-button-css')) {
  const el = document.createElement('style');
  el.id = 'hp-button-css';
  el.textContent = `
  .hp-btn{display:inline-flex;align-items:center;justify-content:center;gap:8px;
    font-family:var(--font-sans);font-weight:600;line-height:1;letter-spacing:.01em;
    border:1px solid transparent;border-radius:var(--radius-sm);cursor:pointer;
    white-space:nowrap;user-select:none;text-decoration:none;
    transition:background var(--duration-fast) var(--ease-standard),
      border-color var(--duration-fast) var(--ease-standard),
      transform var(--duration-instant) var(--ease-standard);}
  .hp-btn:focus-visible{outline:none;box-shadow:var(--shadow-focus)}
  .hp-btn:active{transform:translateY(1px)}
  .hp-btn[disabled]{opacity:.45;cursor:not-allowed;transform:none}
  .hp-btn--sm{height:30px;padding:0 12px;font-size:13px}
  .hp-btn--md{height:38px;padding:0 16px;font-size:14px}
  .hp-btn--lg{height:46px;padding:0 22px;font-size:15px}
  .hp-btn--full{width:100%}
  .hp-btn--primary{background:var(--brand-primary);color:var(--text-on-amber)}
  .hp-btn--primary:hover:not([disabled]){background:var(--brand-primary-hover)}
  .hp-btn--primary:active:not([disabled]){background:var(--brand-primary-press)}
  .hp-btn--secondary{background:var(--ink-900);color:#fff}
  .hp-btn--secondary:hover:not([disabled]){background:var(--ink-700)}
  .hp-btn--outline{background:transparent;color:var(--text-strong);border-color:var(--border-default)}
  .hp-btn--outline:hover:not([disabled]){background:var(--surface-muted);border-color:var(--ink-900)}
  .hp-btn--ghost{background:transparent;color:var(--text-strong)}
  .hp-btn--ghost:hover:not([disabled]){background:var(--surface-muted)}
  .hp-btn--danger{background:var(--status-danger);color:#fff}
  .hp-btn--danger:hover:not([disabled]){background:var(--red-600)}
  .hp-btn__icon{display:inline-flex;width:1em;height:1em}
  .hp-btn__icon svg{width:100%;height:100%;display:block}
  `;
  document.head.appendChild(el);
}

/**
 * HP-23 Button — primary action control.
 */
function Button({
  variant = 'primary',
  size = 'md',
  type = 'button',
  disabled = false,
  fullWidth = false,
  iconLeft = null,
  iconRight = null,
  className = '',
  children,
  ...rest
}) {
  const cls = ['hp-btn', `hp-btn--${size}`, `hp-btn--${variant}`, fullWidth ? 'hp-btn--full' : '', className].filter(Boolean).join(' ');
  return /*#__PURE__*/React.createElement("button", _extends({
    type: type,
    className: cls,
    disabled: disabled
  }, rest), iconLeft ? /*#__PURE__*/React.createElement("span", {
    className: "hp-btn__icon"
  }, iconLeft) : null, children, iconRight ? /*#__PURE__*/React.createElement("span", {
    className: "hp-btn__icon"
  }, iconRight) : null);
}
Object.assign(__ds_scope, { Button });
})(); } catch (e) { __ds_ns.__errors.push({ path: "components/core/Button.jsx", error: String((e && e.message) || e) }); }

// components/core/Card.jsx
try { (() => {
function _extends() { return _extends = Object.assign ? Object.assign.bind() : function (n) { for (var e = 1; e < arguments.length; e++) { var t = arguments[e]; for (var r in t) ({}).hasOwnProperty.call(t, r) && (n[r] = t[r]); } return n; }, _extends.apply(null, arguments); }
if (typeof document !== 'undefined' && !document.getElementById('hp-card-css')) {
  const el = document.createElement('style');
  el.id = 'hp-card-css';
  el.textContent = `
  .hp-card{background:var(--surface-card);border:1px solid var(--border-subtle);
    border-radius:var(--radius-md);overflow:hidden;display:flex;flex-direction:column}
  .hp-card--raised{box-shadow:var(--shadow-sm);border-color:transparent}
  .hp-card--flat{box-shadow:none}
  .hp-card--interactive{cursor:pointer;transition:box-shadow var(--duration-base) var(--ease-standard),transform var(--duration-base) var(--ease-standard),border-color var(--duration-base) var(--ease-standard)}
  .hp-card--interactive:hover{box-shadow:var(--shadow-md);border-color:var(--border-default);transform:translateY(-2px)}
  .hp-card--accent{border-top:3px solid var(--brand-primary)}
  .hp-card__head{display:flex;align-items:center;justify-content:space-between;gap:12px;
    padding:14px 16px;border-bottom:1px solid var(--border-subtle)}
  .hp-card__title{font-family:var(--font-display);font-weight:700;font-size:16px;
    color:var(--text-strong);letter-spacing:-.01em;margin:0}
  .hp-card__body{padding:16px}
  .hp-card__foot{padding:12px 16px;border-top:1px solid var(--border-subtle);background:var(--surface-muted)}
  `;
  document.head.appendChild(el);
}

/**
 * Surface container. Optional `title`/`actions` header, body, and `footer`.
 * `accent` adds the amber top rule; `interactive` lifts on hover.
 */
function Card({
  title = null,
  actions = null,
  footer = null,
  elevation = 'bordered',
  accent = false,
  interactive = false,
  bodyClassName = '',
  className = '',
  children,
  ...rest
}) {
  const cls = ['hp-card', elevation === 'raised' ? 'hp-card--raised' : '', elevation === 'flat' ? 'hp-card--flat' : '', accent ? 'hp-card--accent' : '', interactive ? 'hp-card--interactive' : '', className].filter(Boolean).join(' ');
  const hasHead = title != null || actions != null;
  return /*#__PURE__*/React.createElement("div", _extends({
    className: cls
  }, rest), hasHead ? /*#__PURE__*/React.createElement("div", {
    className: "hp-card__head"
  }, typeof title === 'string' ? /*#__PURE__*/React.createElement("h3", {
    className: "hp-card__title"
  }, title) : title, actions ? /*#__PURE__*/React.createElement("div", {
    style: {
      display: 'flex',
      gap: 8,
      alignItems: 'center'
    }
  }, actions) : null) : null, /*#__PURE__*/React.createElement("div", {
    className: ['hp-card__body', bodyClassName].filter(Boolean).join(' ')
  }, children), footer ? /*#__PURE__*/React.createElement("div", {
    className: "hp-card__foot"
  }, footer) : null);
}
Object.assign(__ds_scope, { Card });
})(); } catch (e) { __ds_ns.__errors.push({ path: "components/core/Card.jsx", error: String((e && e.message) || e) }); }

// components/core/IconButton.jsx
try { (() => {
function _extends() { return _extends = Object.assign ? Object.assign.bind() : function (n) { for (var e = 1; e < arguments.length; e++) { var t = arguments[e]; for (var r in t) ({}).hasOwnProperty.call(t, r) && (n[r] = t[r]); } return n; }, _extends.apply(null, arguments); }
if (typeof document !== 'undefined' && !document.getElementById('hp-iconbutton-css')) {
  const el = document.createElement('style');
  el.id = 'hp-iconbutton-css';
  el.textContent = `
  .hp-iconbtn{display:inline-flex;align-items:center;justify-content:center;
    border:1px solid transparent;border-radius:var(--radius-sm);cursor:pointer;
    color:var(--text-body);background:transparent;padding:0;
    transition:background var(--duration-fast) var(--ease-standard),
      color var(--duration-fast) var(--ease-standard),
      border-color var(--duration-fast) var(--ease-standard),
      transform var(--duration-instant) var(--ease-standard);}
  .hp-iconbtn:focus-visible{outline:none;box-shadow:var(--shadow-focus)}
  .hp-iconbtn:active{transform:translateY(1px)}
  .hp-iconbtn[disabled]{opacity:.4;cursor:not-allowed;transform:none}
  .hp-iconbtn svg{width:1.15em;height:1.15em;display:block}
  .hp-iconbtn--sm{width:30px;height:30px;font-size:14px}
  .hp-iconbtn--md{width:38px;height:38px;font-size:16px}
  .hp-iconbtn--lg{width:46px;height:46px;font-size:18px}
  .hp-iconbtn--ghost:hover:not([disabled]){background:var(--surface-muted);color:var(--text-strong)}
  .hp-iconbtn--outline{border-color:var(--border-default)}
  .hp-iconbtn--outline:hover:not([disabled]){background:var(--surface-muted);border-color:var(--ink-900);color:var(--text-strong)}
  .hp-iconbtn--solid{background:var(--ink-900);color:#fff}
  .hp-iconbtn--solid:hover:not([disabled]){background:var(--ink-700)}
  .hp-iconbtn--primary{background:var(--brand-primary);color:var(--text-on-amber)}
  .hp-iconbtn--primary:hover:not([disabled]){background:var(--brand-primary-hover)}
  `;
  document.head.appendChild(el);
}

/** Square icon-only button. Always pass `aria-label`. */
function IconButton({
  variant = 'ghost',
  size = 'md',
  type = 'button',
  disabled = false,
  className = '',
  children,
  ...rest
}) {
  const cls = ['hp-iconbtn', `hp-iconbtn--${size}`, `hp-iconbtn--${variant}`, className].filter(Boolean).join(' ');
  return /*#__PURE__*/React.createElement("button", _extends({
    type: type,
    className: cls,
    disabled: disabled
  }, rest), children);
}
Object.assign(__ds_scope, { IconButton });
})(); } catch (e) { __ds_ns.__errors.push({ path: "components/core/IconButton.jsx", error: String((e && e.message) || e) }); }

// components/core/Tag.jsx
try { (() => {
function _extends() { return _extends = Object.assign ? Object.assign.bind() : function (n) { for (var e = 1; e < arguments.length; e++) { var t = arguments[e]; for (var r in t) ({}).hasOwnProperty.call(t, r) && (n[r] = t[r]); } return n; }, _extends.apply(null, arguments); }
if (typeof document !== 'undefined' && !document.getElementById('hp-tag-css')) {
  const el = document.createElement('style');
  el.id = 'hp-tag-css';
  el.textContent = `
  .hp-tag{display:inline-flex;align-items:center;gap:6px;font-family:var(--font-sans);
    font-size:13px;font-weight:500;color:var(--text-body);background:var(--surface-muted);
    border:1px solid var(--border-subtle);border-radius:var(--radius-sm);
    padding:4px 10px;line-height:1.3;white-space:nowrap}
  .hp-tag--clickable{cursor:pointer;transition:background var(--duration-fast) var(--ease-standard),border-color var(--duration-fast) var(--ease-standard)}
  .hp-tag--clickable:hover{background:var(--concrete-100);border-color:var(--border-default)}
  .hp-tag--active{background:var(--ink-900);color:#fff;border-color:var(--ink-900)}
  .hp-tag__x{display:inline-flex;align-items:center;justify-content:center;
    width:16px;height:16px;border-radius:var(--radius-xs);cursor:pointer;color:inherit;
    opacity:.6;margin-right:-3px}
  .hp-tag__x:hover{opacity:1;background:rgba(0,0,0,.08)}
  .hp-tag__swatch{width:8px;height:8px;border-radius:2px;flex:none}
  `;
  document.head.appendChild(el);
}

/** Filter / label chip. Optional color swatch, active state, and remove button. */
function Tag({
  active = false,
  swatch = null,
  onRemove = null,
  onClick = null,
  className = '',
  children,
  ...rest
}) {
  const cls = ['hp-tag', onClick ? 'hp-tag--clickable' : '', active ? 'hp-tag--active' : '', className].filter(Boolean).join(' ');
  return /*#__PURE__*/React.createElement("span", _extends({
    className: cls,
    onClick: onClick
  }, rest), swatch ? /*#__PURE__*/React.createElement("span", {
    className: "hp-tag__swatch",
    style: {
      background: swatch
    }
  }) : null, children, onRemove ? /*#__PURE__*/React.createElement("span", {
    className: "hp-tag__x",
    role: "button",
    "aria-label": "Remove",
    onClick: e => {
      e.stopPropagation();
      onRemove(e);
    }
  }, /*#__PURE__*/React.createElement("svg", {
    viewBox: "0 0 24 24",
    width: "12",
    height: "12",
    fill: "none",
    stroke: "currentColor",
    strokeWidth: "2.5",
    strokeLinecap: "round"
  }, /*#__PURE__*/React.createElement("path", {
    d: "M6 6l12 12M18 6L6 18"
  }))) : null);
}
Object.assign(__ds_scope, { Tag });
})(); } catch (e) { __ds_ns.__errors.push({ path: "components/core/Tag.jsx", error: String((e && e.message) || e) }); }

// components/data/DataTable.jsx
try { (() => {
function _extends() { return _extends = Object.assign ? Object.assign.bind() : function (n) { for (var e = 1; e < arguments.length; e++) { var t = arguments[e]; for (var r in t) ({}).hasOwnProperty.call(t, r) && (n[r] = t[r]); } return n; }, _extends.apply(null, arguments); }
if (typeof document !== 'undefined' && !document.getElementById('hp-table-css')) {
  const el = document.createElement('style');
  el.id = 'hp-table-css';
  el.textContent = `
  .hp-table-wrap{width:100%;overflow-x:auto;border:1px solid var(--border-subtle);border-radius:var(--radius-md);background:var(--surface-card)}
  .hp-table{width:100%;border-collapse:collapse;font-family:var(--font-sans);font-size:14px}
  .hp-table thead th{font-family:var(--font-mono);font-size:11px;font-weight:500;
    letter-spacing:.1em;text-transform:uppercase;color:var(--text-muted);text-align:left;
    padding:11px 16px;border-bottom:1px solid var(--border-default);background:var(--surface-muted);white-space:nowrap}
  .hp-table tbody td{padding:12px 16px;border-bottom:1px solid var(--border-subtle);color:var(--text-body);vertical-align:middle}
  .hp-table tbody tr:last-child td{border-bottom:none}
  .hp-table--hover tbody tr{transition:background var(--duration-fast) var(--ease-standard);cursor:pointer}
  .hp-table--hover tbody tr:hover{background:var(--surface-muted)}
  .hp-table__num{font-family:var(--font-mono);font-variant-numeric:tabular-nums;text-align:right}
  .hp-table__strong{color:var(--text-strong);font-weight:600}
  `;
  document.head.appendChild(el);
}

/**
 * Lightweight data table. `columns` = [{key,header,align,render,strong}].
 * `rows` = array of objects keyed by column.key.
 */
function DataTable({
  columns = [],
  rows = [],
  hover = true,
  onRowClick = null,
  rowKey = null,
  className = '',
  ...rest
}) {
  return /*#__PURE__*/React.createElement("div", _extends({
    className: ['hp-table-wrap', className].filter(Boolean).join(' ')
  }, rest), /*#__PURE__*/React.createElement("table", {
    className: ['hp-table', hover ? 'hp-table--hover' : ''].filter(Boolean).join(' ')
  }, /*#__PURE__*/React.createElement("thead", null, /*#__PURE__*/React.createElement("tr", null, columns.map(c => /*#__PURE__*/React.createElement("th", {
    key: c.key,
    style: {
      textAlign: c.align === 'right' ? 'right' : 'left',
      width: c.width
    }
  }, c.header)))), /*#__PURE__*/React.createElement("tbody", null, rows.map((row, i) => /*#__PURE__*/React.createElement("tr", {
    key: rowKey ? row[rowKey] : i,
    onClick: onRowClick ? () => onRowClick(row, i) : undefined
  }, columns.map(c => {
    const content = c.render ? c.render(row[c.key], row) : row[c.key];
    const cls = [c.align === 'right' ? 'hp-table__num' : '', c.strong ? 'hp-table__strong' : ''].filter(Boolean).join(' ');
    return /*#__PURE__*/React.createElement("td", {
      key: c.key,
      className: cls || undefined
    }, content);
  }))))));
}
Object.assign(__ds_scope, { DataTable });
})(); } catch (e) { __ds_ns.__errors.push({ path: "components/data/DataTable.jsx", error: String((e && e.message) || e) }); }

// components/data/ProgressBar.jsx
try { (() => {
function _extends() { return _extends = Object.assign ? Object.assign.bind() : function (n) { for (var e = 1; e < arguments.length; e++) { var t = arguments[e]; for (var r in t) ({}).hasOwnProperty.call(t, r) && (n[r] = t[r]); } return n; }, _extends.apply(null, arguments); }
if (typeof document !== 'undefined' && !document.getElementById('hp-progress-css')) {
  const el = document.createElement('style');
  el.id = 'hp-progress-css';
  el.textContent = `
  .hp-progress{display:flex;flex-direction:column;gap:6px;width:100%}
  .hp-progress__top{display:flex;align-items:baseline;justify-content:space-between;gap:8px}
  .hp-progress__label{font-family:var(--font-mono);font-size:11px;font-weight:500;
    letter-spacing:.1em;text-transform:uppercase;color:var(--text-muted)}
  .hp-progress__pct{font-family:var(--font-mono);font-size:12px;font-weight:600;color:var(--text-strong)}
  .hp-progress__track{height:8px;border-radius:var(--radius-pill);background:var(--concrete-200);overflow:hidden}
  .hp-progress__track--sm{height:5px}
  .hp-progress__track--lg{height:12px}
  .hp-progress__fill{height:100%;border-radius:var(--radius-pill);
    transition:width var(--duration-slow) var(--ease-out)}
  `;
  document.head.appendChild(el);
}
const TONES = {
  amber: 'var(--brand-primary)',
  ink: 'var(--ink-900)',
  success: 'var(--status-success)',
  danger: 'var(--status-danger)',
  info: 'var(--blueprint-500)'
};

/** Labeled progress bar with optional percent readout. */
function ProgressBar({
  value = 0,
  max = 100,
  label = null,
  showValue = true,
  tone = 'amber',
  size = 'md',
  className = '',
  ...rest
}) {
  const pct = Math.max(0, Math.min(100, value / max * 100));
  return /*#__PURE__*/React.createElement("div", _extends({
    className: ['hp-progress', className].filter(Boolean).join(' ')
  }, rest), label || showValue ? /*#__PURE__*/React.createElement("div", {
    className: "hp-progress__top"
  }, label ? /*#__PURE__*/React.createElement("span", {
    className: "hp-progress__label"
  }, label) : /*#__PURE__*/React.createElement("span", null), showValue ? /*#__PURE__*/React.createElement("span", {
    className: "hp-progress__pct"
  }, Math.round(pct), "%") : null) : null, /*#__PURE__*/React.createElement("div", {
    className: `hp-progress__track hp-progress__track--${size}`,
    role: "progressbar",
    "aria-valuenow": value,
    "aria-valuemax": max
  }, /*#__PURE__*/React.createElement("div", {
    className: "hp-progress__fill",
    style: {
      width: `${pct}%`,
      background: TONES[tone] || TONES.amber
    }
  })));
}
Object.assign(__ds_scope, { ProgressBar });
})(); } catch (e) { __ds_ns.__errors.push({ path: "components/data/ProgressBar.jsx", error: String((e && e.message) || e) }); }

// components/data/StatBlock.jsx
try { (() => {
function _extends() { return _extends = Object.assign ? Object.assign.bind() : function (n) { for (var e = 1; e < arguments.length; e++) { var t = arguments[e]; for (var r in t) ({}).hasOwnProperty.call(t, r) && (n[r] = t[r]); } return n; }, _extends.apply(null, arguments); }
if (typeof document !== 'undefined' && !document.getElementById('hp-statblock-css')) {
  const el = document.createElement('style');
  el.id = 'hp-statblock-css';
  el.textContent = `
  .hp-stat{display:flex;flex-direction:column;gap:6px;padding:16px;
    background:var(--surface-card);border:1px solid var(--border-subtle);border-radius:var(--radius-md)}
  .hp-stat--accent{border-left:3px solid var(--brand-primary)}
  .hp-stat__label{font-family:var(--font-mono);font-size:11px;font-weight:500;
    letter-spacing:.12em;text-transform:uppercase;color:var(--text-muted)}
  .hp-stat__value{font-family:var(--font-display);font-weight:800;font-size:32px;
    line-height:1;letter-spacing:-.02em;color:var(--text-strong);display:flex;align-items:baseline;gap:6px}
  .hp-stat__unit{font-size:15px;font-weight:600;color:var(--text-muted);letter-spacing:0}
  .hp-stat__foot{display:flex;align-items:center;gap:6px;font-family:var(--font-sans);font-size:12px;color:var(--text-muted)}
  .hp-stat__delta{display:inline-flex;align-items:center;gap:3px;font-family:var(--font-mono);font-weight:600;font-size:12px}
  .hp-stat__delta--up{color:var(--green-600)}
  .hp-stat__delta--down{color:var(--red-600)}
  .hp-stat__delta--flat{color:var(--text-muted)}
  .hp-stat__delta svg{width:13px;height:13px}
  `;
  document.head.appendChild(el);
}
const ARROWS = {
  up: /*#__PURE__*/React.createElement("path", {
    d: "M12 19V5M5 12l7-7 7 7"
  }),
  down: /*#__PURE__*/React.createElement("path", {
    d: "M12 5v14M5 12l7 7 7-7"
  }),
  flat: /*#__PURE__*/React.createElement("path", {
    d: "M5 12h14"
  })
};

/** KPI metric block: mono label, big display value, optional delta. */
function StatBlock({
  label,
  value,
  unit = null,
  delta = null,
  trend = 'flat',
  caption = null,
  accent = false,
  className = '',
  ...rest
}) {
  const cls = ['hp-stat', accent ? 'hp-stat--accent' : '', className].filter(Boolean).join(' ');
  return /*#__PURE__*/React.createElement("div", _extends({
    className: cls
  }, rest), /*#__PURE__*/React.createElement("span", {
    className: "hp-stat__label"
  }, label), /*#__PURE__*/React.createElement("span", {
    className: "hp-stat__value"
  }, value, unit ? /*#__PURE__*/React.createElement("span", {
    className: "hp-stat__unit"
  }, unit) : null), delta != null || caption ? /*#__PURE__*/React.createElement("span", {
    className: "hp-stat__foot"
  }, delta != null ? /*#__PURE__*/React.createElement("span", {
    className: `hp-stat__delta hp-stat__delta--${trend}`
  }, /*#__PURE__*/React.createElement("svg", {
    viewBox: "0 0 24 24",
    fill: "none",
    stroke: "currentColor",
    strokeWidth: "2.4",
    strokeLinecap: "round",
    strokeLinejoin: "round"
  }, ARROWS[trend]), delta) : null, caption ? /*#__PURE__*/React.createElement("span", null, caption) : null) : null);
}
Object.assign(__ds_scope, { StatBlock });
})(); } catch (e) { __ds_ns.__errors.push({ path: "components/data/StatBlock.jsx", error: String((e && e.message) || e) }); }

// components/forms/Checkbox.jsx
try { (() => {
function _extends() { return _extends = Object.assign ? Object.assign.bind() : function (n) { for (var e = 1; e < arguments.length; e++) { var t = arguments[e]; for (var r in t) ({}).hasOwnProperty.call(t, r) && (n[r] = t[r]); } return n; }, _extends.apply(null, arguments); }
if (typeof document !== 'undefined' && !document.getElementById('hp-checkbox-css')) {
  const el = document.createElement('style');
  el.id = 'hp-checkbox-css';
  el.textContent = `
  .hp-check{display:inline-flex;align-items:flex-start;gap:10px;cursor:pointer;
    font-family:var(--font-sans);font-size:14px;color:var(--text-body);user-select:none}
  .hp-check--disabled{opacity:.5;cursor:not-allowed}
  .hp-check__box{flex:none;width:18px;height:18px;margin-top:1px;border-radius:var(--radius-xs);
    border:1.5px solid var(--border-default);background:var(--bg-surface);
    display:inline-flex;align-items:center;justify-content:center;color:#fff;
    transition:background var(--duration-fast) var(--ease-standard),border-color var(--duration-fast) var(--ease-standard)}
  .hp-check input{position:absolute;opacity:0;width:0;height:0}
  .hp-check input:checked + .hp-check__box{background:var(--ink-900);border-color:var(--ink-900)}
  .hp-check input:focus-visible + .hp-check__box{box-shadow:var(--shadow-focus)}
  .hp-check__box svg{width:13px;height:13px;opacity:0;transition:opacity var(--duration-fast)}
  .hp-check input:checked + .hp-check__box svg{opacity:1}
  .hp-check__txt{line-height:1.4}
  .hp-check__sub{display:block;font-size:12px;color:var(--text-muted);margin-top:1px}
  `;
  document.head.appendChild(el);
}

/** Checkbox with optional label and sublabel. */
function Checkbox({
  label = null,
  sublabel = null,
  disabled = false,
  className = '',
  ...rest
}) {
  const cls = ['hp-check', disabled ? 'hp-check--disabled' : '', className].filter(Boolean).join(' ');
  return /*#__PURE__*/React.createElement("label", {
    className: cls
  }, /*#__PURE__*/React.createElement("input", _extends({
    type: "checkbox",
    disabled: disabled
  }, rest)), /*#__PURE__*/React.createElement("span", {
    className: "hp-check__box"
  }, /*#__PURE__*/React.createElement("svg", {
    viewBox: "0 0 24 24",
    fill: "none",
    stroke: "currentColor",
    strokeWidth: "3.5",
    strokeLinecap: "round",
    strokeLinejoin: "round"
  }, /*#__PURE__*/React.createElement("path", {
    d: "M5 12l5 5L19 7"
  }))), label ? /*#__PURE__*/React.createElement("span", {
    className: "hp-check__txt"
  }, label, sublabel ? /*#__PURE__*/React.createElement("span", {
    className: "hp-check__sub"
  }, sublabel) : null) : null);
}
Object.assign(__ds_scope, { Checkbox });
})(); } catch (e) { __ds_ns.__errors.push({ path: "components/forms/Checkbox.jsx", error: String((e && e.message) || e) }); }

// components/forms/Input.jsx
try { (() => {
function _extends() { return _extends = Object.assign ? Object.assign.bind() : function (n) { for (var e = 1; e < arguments.length; e++) { var t = arguments[e]; for (var r in t) ({}).hasOwnProperty.call(t, r) && (n[r] = t[r]); } return n; }, _extends.apply(null, arguments); }
if (typeof document !== 'undefined' && !document.getElementById('hp-field-css')) {
  const el = document.createElement('style');
  el.id = 'hp-field-css';
  el.textContent = `
  .hp-field{display:flex;flex-direction:column;gap:6px}
  .hp-field__label{font-family:var(--font-mono);font-size:11px;font-weight:500;
    letter-spacing:.1em;text-transform:uppercase;color:var(--text-muted)}
  .hp-field__req{color:var(--status-danger);margin-left:2px}
  .hp-field__hint{font-family:var(--font-sans);font-size:12px;color:var(--text-muted)}
  .hp-field__hint--error{color:var(--status-danger)}
  .hp-input{display:flex;align-items:center;gap:8px;background:var(--bg-surface);
    border:1px solid var(--border-default);border-radius:var(--radius-sm);
    padding:0 12px;height:38px;
    transition:border-color var(--duration-fast) var(--ease-standard),box-shadow var(--duration-fast) var(--ease-standard)}
  .hp-input:focus-within{border-color:var(--blueprint-500);box-shadow:var(--shadow-focus)}
  .hp-input--error{border-color:var(--status-danger)}
  .hp-input--error:focus-within{box-shadow:0 0 0 3px rgba(214,59,38,.25)}
  .hp-input--disabled{background:var(--surface-muted);opacity:.7;cursor:not-allowed}
  .hp-input__el{flex:1;border:none;outline:none;background:transparent;
    font-family:var(--font-sans);font-size:14px;color:var(--text-strong);width:100%;min-width:0;padding:0}
  .hp-input__el::placeholder{color:var(--text-faint)}
  .hp-input__affix{display:inline-flex;align-items:center;color:var(--text-muted);font-size:13px;font-family:var(--font-mono)}
  .hp-input__affix svg{width:16px;height:16px}
  `;
  document.head.appendChild(el);
}

/** Labeled text input with optional prefix/suffix, hint and error. */
function Input({
  label = null,
  hint = null,
  error = null,
  required = false,
  prefix = null,
  suffix = null,
  disabled = false,
  id,
  className = '',
  ...rest
}) {
  const fieldId = id || (label ? `hp-${String(label).toLowerCase().replace(/\s+/g, '-')}` : undefined);
  const boxCls = ['hp-input', error ? 'hp-input--error' : '', disabled ? 'hp-input--disabled' : ''].filter(Boolean).join(' ');
  return /*#__PURE__*/React.createElement("div", {
    className: ['hp-field', className].filter(Boolean).join(' ')
  }, label ? /*#__PURE__*/React.createElement("label", {
    className: "hp-field__label",
    htmlFor: fieldId
  }, label, required ? /*#__PURE__*/React.createElement("span", {
    className: "hp-field__req"
  }, "*") : null) : null, /*#__PURE__*/React.createElement("div", {
    className: boxCls
  }, prefix ? /*#__PURE__*/React.createElement("span", {
    className: "hp-input__affix"
  }, prefix) : null, /*#__PURE__*/React.createElement("input", _extends({
    id: fieldId,
    className: "hp-input__el",
    disabled: disabled,
    "aria-invalid": !!error
  }, rest)), suffix ? /*#__PURE__*/React.createElement("span", {
    className: "hp-input__affix"
  }, suffix) : null), error ? /*#__PURE__*/React.createElement("span", {
    className: "hp-field__hint hp-field__hint--error"
  }, error) : hint ? /*#__PURE__*/React.createElement("span", {
    className: "hp-field__hint"
  }, hint) : null);
}
Object.assign(__ds_scope, { Input });
})(); } catch (e) { __ds_ns.__errors.push({ path: "components/forms/Input.jsx", error: String((e && e.message) || e) }); }

// components/forms/Select.jsx
try { (() => {
function _extends() { return _extends = Object.assign ? Object.assign.bind() : function (n) { for (var e = 1; e < arguments.length; e++) { var t = arguments[e]; for (var r in t) ({}).hasOwnProperty.call(t, r) && (n[r] = t[r]); } return n; }, _extends.apply(null, arguments); }
if (typeof document !== 'undefined' && !document.getElementById('hp-select-css')) {
  const el = document.createElement('style');
  el.id = 'hp-select-css';
  el.textContent = `
  .hp-select-wrap{position:relative;display:flex;align-items:center}
  .hp-select{appearance:none;-webkit-appearance:none;width:100%;height:38px;
    font-family:var(--font-sans);font-size:14px;color:var(--text-strong);
    background:var(--bg-surface);border:1px solid var(--border-default);
    border-radius:var(--radius-sm);padding:0 34px 0 12px;cursor:pointer;outline:none;
    transition:border-color var(--duration-fast) var(--ease-standard),box-shadow var(--duration-fast) var(--ease-standard)}
  .hp-select:focus{border-color:var(--blueprint-500);box-shadow:var(--shadow-focus)}
  .hp-select:disabled{background:var(--surface-muted);opacity:.7;cursor:not-allowed}
  .hp-select-wrap__chev{position:absolute;right:11px;pointer-events:none;color:var(--text-muted);display:flex}
  `;
  document.head.appendChild(el);
}

/** Native select styled to the system. Pass `options` or `children`. */
function Select({
  label = null,
  hint = null,
  error = null,
  options = null,
  placeholder = null,
  id,
  className = '',
  children,
  ...rest
}) {
  const fieldId = id || (label ? `hp-sel-${String(label).toLowerCase().replace(/\s+/g, '-')}` : undefined);
  return /*#__PURE__*/React.createElement("div", {
    className: ['hp-field', className].filter(Boolean).join(' ')
  }, label ? /*#__PURE__*/React.createElement("label", {
    className: "hp-field__label",
    htmlFor: fieldId
  }, label) : null, /*#__PURE__*/React.createElement("div", {
    className: "hp-select-wrap"
  }, /*#__PURE__*/React.createElement("select", _extends({
    id: fieldId,
    className: "hp-select"
  }, rest), placeholder ? /*#__PURE__*/React.createElement("option", {
    value: "",
    disabled: true
  }, placeholder) : null, options ? options.map(o => {
    const val = typeof o === 'string' ? o : o.value;
    const lbl = typeof o === 'string' ? o : o.label;
    return /*#__PURE__*/React.createElement("option", {
      key: val,
      value: val
    }, lbl);
  }) : children), /*#__PURE__*/React.createElement("span", {
    className: "hp-select-wrap__chev"
  }, /*#__PURE__*/React.createElement("svg", {
    viewBox: "0 0 24 24",
    width: "16",
    height: "16",
    fill: "none",
    stroke: "currentColor",
    strokeWidth: "2.2",
    strokeLinecap: "round",
    strokeLinejoin: "round"
  }, /*#__PURE__*/React.createElement("path", {
    d: "M6 9l6 6 6-6"
  })))), error ? /*#__PURE__*/React.createElement("span", {
    className: "hp-field__hint hp-field__hint--error"
  }, error) : hint ? /*#__PURE__*/React.createElement("span", {
    className: "hp-field__hint"
  }, hint) : null);
}
Object.assign(__ds_scope, { Select });
})(); } catch (e) { __ds_ns.__errors.push({ path: "components/forms/Select.jsx", error: String((e && e.message) || e) }); }

// components/forms/Switch.jsx
try { (() => {
function _extends() { return _extends = Object.assign ? Object.assign.bind() : function (n) { for (var e = 1; e < arguments.length; e++) { var t = arguments[e]; for (var r in t) ({}).hasOwnProperty.call(t, r) && (n[r] = t[r]); } return n; }, _extends.apply(null, arguments); }
if (typeof document !== 'undefined' && !document.getElementById('hp-switch-css')) {
  const el = document.createElement('style');
  el.id = 'hp-switch-css';
  el.textContent = `
  .hp-switch{display:inline-flex;align-items:center;gap:10px;cursor:pointer;
    font-family:var(--font-sans);font-size:14px;color:var(--text-body);user-select:none}
  .hp-switch--disabled{opacity:.5;cursor:not-allowed}
  .hp-switch__track{flex:none;position:relative;width:38px;height:22px;border-radius:999px;
    background:var(--concrete-300);transition:background var(--duration-base) var(--ease-standard)}
  .hp-switch__knob{position:absolute;top:2px;left:2px;width:18px;height:18px;border-radius:999px;
    background:#fff;box-shadow:var(--shadow-sm);transition:transform var(--duration-base) var(--ease-out)}
  .hp-switch input{position:absolute;opacity:0;width:0;height:0}
  .hp-switch input:checked + .hp-switch__track{background:var(--brand-primary)}
  .hp-switch input:checked + .hp-switch__track .hp-switch__knob{transform:translateX(16px)}
  .hp-switch input:focus-visible + .hp-switch__track{box-shadow:var(--shadow-focus)}
  `;
  document.head.appendChild(el);
}

/** On/off switch. Amber when on. */
function Switch({
  label = null,
  disabled = false,
  className = '',
  ...rest
}) {
  const cls = ['hp-switch', disabled ? 'hp-switch--disabled' : '', className].filter(Boolean).join(' ');
  return /*#__PURE__*/React.createElement("label", {
    className: cls
  }, /*#__PURE__*/React.createElement("input", _extends({
    type: "checkbox",
    role: "switch",
    disabled: disabled
  }, rest)), /*#__PURE__*/React.createElement("span", {
    className: "hp-switch__track"
  }, /*#__PURE__*/React.createElement("span", {
    className: "hp-switch__knob"
  })), label ? /*#__PURE__*/React.createElement("span", null, label) : null);
}
Object.assign(__ds_scope, { Switch });
})(); } catch (e) { __ds_ns.__errors.push({ path: "components/forms/Switch.jsx", error: String((e && e.message) || e) }); }

// components/navigation/Tabs.jsx
try { (() => {
function _extends() { return _extends = Object.assign ? Object.assign.bind() : function (n) { for (var e = 1; e < arguments.length; e++) { var t = arguments[e]; for (var r in t) ({}).hasOwnProperty.call(t, r) && (n[r] = t[r]); } return n; }, _extends.apply(null, arguments); }
if (typeof document !== 'undefined' && !document.getElementById('hp-tabs-css')) {
  const el = document.createElement('style');
  el.id = 'hp-tabs-css';
  el.textContent = `
  .hp-tabs{display:flex;gap:2px;border-bottom:1px solid var(--border-default);position:relative}
  .hp-tab{appearance:none;background:transparent;border:none;cursor:pointer;
    font-family:var(--font-sans);font-size:14px;font-weight:600;color:var(--text-muted);
    padding:10px 14px;position:relative;display:inline-flex;align-items:center;gap:7px;
    border-bottom:2px solid transparent;margin-bottom:-1px;
    transition:color var(--duration-fast) var(--ease-standard),border-color var(--duration-fast) var(--ease-standard)}
  .hp-tab:hover{color:var(--text-strong)}
  .hp-tab--active{color:var(--text-strong);border-bottom-color:var(--brand-primary)}
  .hp-tab:focus-visible{outline:none;color:var(--text-strong)}
  .hp-tab__count{font-family:var(--font-mono);font-size:11px;font-weight:600;
    background:var(--concrete-100);color:var(--text-muted);padding:1px 6px;border-radius:var(--radius-pill)}
  .hp-tab--active .hp-tab__count{background:var(--ink-900);color:#fff}
  `;
  document.head.appendChild(el);
}

/**
 * Underline tab bar. `tabs` = [{value,label,count}]. Controlled via `value`/`onChange`.
 */
function Tabs({
  tabs = [],
  value,
  onChange = () => {},
  className = '',
  ...rest
}) {
  return /*#__PURE__*/React.createElement("div", _extends({
    className: ['hp-tabs', className].filter(Boolean).join(' '),
    role: "tablist"
  }, rest), tabs.map(t => {
    const active = t.value === value;
    return /*#__PURE__*/React.createElement("button", {
      key: t.value,
      role: "tab",
      "aria-selected": active,
      className: ['hp-tab', active ? 'hp-tab--active' : ''].filter(Boolean).join(' '),
      onClick: () => onChange(t.value)
    }, t.label, t.count != null ? /*#__PURE__*/React.createElement("span", {
      className: "hp-tab__count"
    }, t.count) : null);
  }));
}
Object.assign(__ds_scope, { Tabs });
})(); } catch (e) { __ds_ns.__errors.push({ path: "components/navigation/Tabs.jsx", error: String((e && e.message) || e) }); }

// ui_kits/construction-pm/ConstructionPM.jsx
try { (() => {
/* Construction PM — HP-23 project dashboard.
   Redmine/Kanboard-style site management: RFIs, issues, punch list, schedule.
   Composes design-system components from window.HP23DesignSystem_129dfa. */
const {
  Card,
  Badge,
  Button,
  IconButton,
  Tag,
  Tabs,
  DataTable,
  StatBlock,
  ProgressBar,
  Avatar,
  Input
} = window.HP23DesignSystem_129dfa;
const Ic = window.HPIcons;
const NAV = [['overview', 'Activity', 'Overview'], ['rfis', 'FileText', 'RFIs'], ['board', 'Layout', 'Site board'], ['schedule', 'Calendar', 'Schedule'], ['crew', 'Users', 'Crew'], ['invoices', 'Receipt', 'Invoices']];
const RFIS = [{
  id: 'RFI-0231',
  subj: 'East elevation rebar spacing',
  trade: 'Structural',
  status: 'Open',
  assignee: 'M. Ruiz',
  due: 'Jun 26',
  cost: '$4,200'
}, {
  id: 'RFI-0230',
  subj: 'Slab pour sequence — grid C–F',
  trade: 'Concrete',
  status: 'Review',
  assignee: 'L. Diaz',
  due: 'Jun 27',
  cost: '$0'
}, {
  id: 'RFI-0229',
  subj: 'HVAC chase routing conflict L2',
  trade: 'Mechanical',
  status: 'Open',
  assignee: 'A. Khan',
  due: 'Jun 28',
  cost: '$1,850'
}, {
  id: 'RFI-0228',
  subj: 'Curtain wall anchor embed depth',
  trade: 'Facade',
  status: 'Closed',
  assignee: 'M. Ruiz',
  due: 'Jun 20',
  cost: '$0'
}, {
  id: 'RFI-0227',
  subj: 'Fire-rated door schedule mismatch',
  trade: 'Architectural',
  status: 'Open',
  assignee: 'S. Park',
  due: 'Jun 30',
  cost: '$620'
}];
const STATUS_TONE = {
  Open: 'warning',
  Review: 'info',
  Closed: 'success'
};
const BOARD = [{
  col: 'Backlog',
  tone: 'var(--concrete-400)',
  items: [{
    t: 'Punch — level 2 drywall finish',
    tag: 'Drywall',
    p: 'low'
  }, {
    t: 'Order glazing units batch 3',
    tag: 'Procurement',
    p: 'med'
  }]
}, {
  col: 'In progress',
  tone: 'var(--amber-500)',
  items: [{
    t: 'East elevation rebar tie-off',
    tag: 'Structural',
    p: 'high'
  }, {
    t: 'MEP rough-in coordination L1',
    tag: 'Mechanical',
    p: 'med'
  }, {
    t: 'Site safety walkdown',
    tag: 'Safety',
    p: 'high'
  }]
}, {
  col: 'Review',
  tone: 'var(--blueprint-500)',
  items: [{
    t: 'Slab pour sequence sign-off',
    tag: 'Concrete',
    p: 'high'
  }]
}, {
  col: 'Done',
  tone: 'var(--status-success)',
  items: [{
    t: 'Foundation waterproofing',
    tag: 'Concrete',
    p: 'med'
  }, {
    t: 'Tower crane inspection',
    tag: 'Safety',
    p: 'high'
  }]
}];
const P_TONE = {
  high: 'danger',
  med: 'warning',
  low: 'neutral'
};
function SidebarItem({
  icon,
  label,
  active,
  onClick
}) {
  const G = Ic[icon];
  return /*#__PURE__*/React.createElement("button", {
    onClick: onClick,
    style: {
      display: 'flex',
      alignItems: 'center',
      gap: 11,
      width: '100%',
      border: 'none',
      cursor: 'pointer',
      textAlign: 'left',
      padding: '9px 12px',
      borderRadius: 'var(--radius-sm)',
      font: '500 var(--text-sm)/1 var(--font-sans)',
      background: active ? 'var(--ink-700)' : 'transparent',
      color: active ? 'var(--text-inverse)' : 'var(--concrete-400)',
      borderLeft: active ? '3px solid var(--amber-500)' : '3px solid transparent'
    }
  }, /*#__PURE__*/React.createElement(G, {
    size: 17
  }), label);
}
function Overview() {
  return /*#__PURE__*/React.createElement("div", {
    style: {
      display: 'flex',
      flexDirection: 'column',
      gap: 18
    }
  }, /*#__PURE__*/React.createElement("div", {
    style: {
      display: 'grid',
      gridTemplateColumns: 'repeat(4, 1fr)',
      gap: 14
    }
  }, /*#__PURE__*/React.createElement(StatBlock, {
    label: "Open RFIs",
    value: "12",
    trend: "down",
    delta: "-3",
    caption: "vs last wk",
    accent: true
  }), /*#__PURE__*/React.createElement(StatBlock, {
    label: "Budget used",
    value: "68",
    unit: "%",
    trend: "up",
    delta: "+4%",
    caption: "$2.4M of $3.5M"
  }), /*#__PURE__*/React.createElement(StatBlock, {
    label: "Days to handover",
    value: "42",
    trend: "flat",
    caption: "On schedule"
  }), /*#__PURE__*/React.createElement(StatBlock, {
    label: "Open punch items",
    value: "14",
    trend: "down",
    delta: "-6",
    caption: "east elevation"
  })), /*#__PURE__*/React.createElement("div", {
    style: {
      display: 'grid',
      gridTemplateColumns: '1.6fr 1fr',
      gap: 18
    }
  }, /*#__PURE__*/React.createElement(Card, {
    title: "Recent RFIs",
    elevation: "raised",
    actions: /*#__PURE__*/React.createElement(Button, {
      size: "sm",
      variant: "outline",
      iconLeft: /*#__PURE__*/React.createElement(Ic.Plus, {
        size: 15
      })
    }, "New RFI")
  }, /*#__PURE__*/React.createElement(DataTable, {
    columns: [{
      key: 'id',
      header: 'RFI',
      strong: true,
      width: '92px'
    }, {
      key: 'subj',
      header: 'Subject'
    }, {
      key: 'status',
      header: 'Status',
      width: '96px',
      render: v => /*#__PURE__*/React.createElement(Badge, {
        tone: STATUS_TONE[v],
        dot: true
      }, v)
    }, {
      key: 'cost',
      header: 'Cost',
      align: 'right',
      width: '78px'
    }],
    rows: RFIS.slice(0, 4)
  })), /*#__PURE__*/React.createElement(Card, {
    title: "Phase progress",
    elevation: "raised"
  }, /*#__PURE__*/React.createElement("div", {
    style: {
      display: 'flex',
      flexDirection: 'column',
      gap: 16
    }
  }, /*#__PURE__*/React.createElement(ProgressBar, {
    label: "01 \u2014 Foundations",
    value: 100,
    tone: "success"
  }), /*#__PURE__*/React.createElement(ProgressBar, {
    label: "02 \u2014 Framing",
    value: 68
  }), /*#__PURE__*/React.createElement(ProgressBar, {
    label: "03 \u2014 Envelope",
    value: 24,
    tone: "ink"
  }), /*#__PURE__*/React.createElement(ProgressBar, {
    label: "Budget burn",
    value: 92,
    tone: "danger"
  })))));
}
function RFITable() {
  return /*#__PURE__*/React.createElement(Card, {
    elevation: "raised",
    title: "RFI log",
    actions: /*#__PURE__*/React.createElement("div", {
      style: {
        display: 'flex',
        gap: 8
      }
    }, /*#__PURE__*/React.createElement(Button, {
      size: "sm",
      variant: "ghost",
      iconLeft: /*#__PURE__*/React.createElement(Ic.Filter, {
        size: 15
      })
    }, "Filter"), /*#__PURE__*/React.createElement(Button, {
      size: "sm",
      variant: "primary",
      iconLeft: /*#__PURE__*/React.createElement(Ic.Plus, {
        size: 15
      })
    }, "New RFI"))
  }, /*#__PURE__*/React.createElement(DataTable, {
    columns: [{
      key: 'id',
      header: 'RFI',
      strong: true,
      width: '96px'
    }, {
      key: 'subj',
      header: 'Subject'
    }, {
      key: 'trade',
      header: 'Trade',
      render: v => /*#__PURE__*/React.createElement(Tag, {
        swatch: "var(--blueprint-500)"
      }, v)
    }, {
      key: 'status',
      header: 'Status',
      render: v => /*#__PURE__*/React.createElement(Badge, {
        tone: STATUS_TONE[v],
        dot: true
      }, v)
    }, {
      key: 'assignee',
      header: 'Assignee'
    }, {
      key: 'due',
      header: 'Due'
    }, {
      key: 'cost',
      header: 'Cost impact',
      align: 'right'
    }],
    rows: RFIS
  }));
}
function Board() {
  return /*#__PURE__*/React.createElement("div", {
    style: {
      display: 'grid',
      gridTemplateColumns: 'repeat(4, 1fr)',
      gap: 14,
      alignItems: 'start'
    }
  }, BOARD.map(col => /*#__PURE__*/React.createElement("div", {
    key: col.col,
    style: {
      background: 'var(--bg-sunken)',
      borderRadius: 'var(--radius-md)',
      border: '1px solid var(--border-subtle)',
      padding: 12
    }
  }, /*#__PURE__*/React.createElement("div", {
    style: {
      display: 'flex',
      alignItems: 'center',
      gap: 8,
      marginBottom: 12
    }
  }, /*#__PURE__*/React.createElement("span", {
    style: {
      width: 9,
      height: 9,
      borderRadius: 2,
      background: col.tone,
      flex: 'none'
    }
  }), /*#__PURE__*/React.createElement("span", {
    style: {
      font: '600 var(--text-xs)/1 var(--font-mono)',
      letterSpacing: 'var(--tracking-caps)',
      textTransform: 'uppercase',
      color: 'var(--text-body)'
    }
  }, col.col), /*#__PURE__*/React.createElement("span", {
    style: {
      marginLeft: 'auto',
      font: '500 var(--text-2xs)/1 var(--font-mono)',
      color: 'var(--text-faint)'
    }
  }, col.items.length)), /*#__PURE__*/React.createElement("div", {
    style: {
      display: 'flex',
      flexDirection: 'column',
      gap: 10
    }
  }, col.items.map((it, i) => /*#__PURE__*/React.createElement("div", {
    key: i,
    style: {
      background: 'var(--bg-surface)',
      border: '1px solid var(--border-subtle)',
      borderRadius: 'var(--radius-sm)',
      padding: 11,
      boxShadow: 'var(--shadow-xs)'
    }
  }, /*#__PURE__*/React.createElement("p", {
    style: {
      margin: 0,
      font: '500 var(--text-sm)/1.35 var(--font-sans)',
      color: 'var(--text-strong)'
    }
  }, it.t), /*#__PURE__*/React.createElement("div", {
    style: {
      display: 'flex',
      alignItems: 'center',
      gap: 6,
      marginTop: 9
    }
  }, /*#__PURE__*/React.createElement(Badge, {
    tone: P_TONE[it.p],
    dot: true
  }, it.p), /*#__PURE__*/React.createElement(Tag, null, it.tag))))))));
}
function Placeholder({
  label
}) {
  return /*#__PURE__*/React.createElement(Card, {
    elevation: "raised"
  }, /*#__PURE__*/React.createElement("div", {
    style: {
      padding: '40px 0',
      textAlign: 'center',
      color: 'var(--text-faint)'
    }
  }, /*#__PURE__*/React.createElement(Ic.Box, {
    size: 30,
    style: {
      margin: '0 auto 10px'
    }
  }), /*#__PURE__*/React.createElement("p", {
    style: {
      margin: 0,
      font: '500 var(--text-sm)/1 var(--font-mono)',
      letterSpacing: 'var(--tracking-caps)',
      textTransform: 'uppercase'
    }
  }, label, " \u2014 not in source repo")));
}
function ConstructionPM() {
  const [nav, setNav] = React.useState('overview');
  const tabFor = nav;
  return /*#__PURE__*/React.createElement("div", {
    style: {
      display: 'flex',
      minHeight: '100vh',
      background: 'var(--bg-page)'
    }
  }, /*#__PURE__*/React.createElement("aside", {
    style: {
      width: 220,
      flex: 'none',
      background: 'var(--ink-900)',
      padding: '18px 12px',
      display: 'flex',
      flexDirection: 'column',
      gap: 4
    }
  }, /*#__PURE__*/React.createElement("div", {
    style: {
      display: 'flex',
      alignItems: 'center',
      gap: 9,
      padding: '4px 8px 16px'
    }
  }, /*#__PURE__*/React.createElement("span", {
    style: {
      font: '900 16px/1 var(--font-display)',
      background: 'var(--amber-500)',
      color: 'var(--ink-900)',
      padding: '4px 7px',
      borderRadius: 'var(--radius-sm)'
    }
  }, "HP-23"), /*#__PURE__*/React.createElement("span", {
    style: {
      font: '600 var(--text-2xs)/1.2 var(--font-mono)',
      letterSpacing: 'var(--tracking-caps)',
      textTransform: 'uppercase',
      color: 'var(--concrete-500)'
    }
  }, "Construction", /*#__PURE__*/React.createElement("br", null), "PM")), NAV.map(([k, ic, label]) => /*#__PURE__*/React.createElement(SidebarItem, {
    key: k,
    icon: ic,
    label: label,
    active: nav === k,
    onClick: () => setNav(k)
  })), /*#__PURE__*/React.createElement("div", {
    style: {
      marginTop: 'auto',
      padding: '12px 8px 0',
      borderTop: '1px solid var(--ink-600)',
      display: 'flex',
      alignItems: 'center',
      gap: 9
    }
  }, /*#__PURE__*/React.createElement(Avatar, {
    name: "Marta Ruiz",
    status: "online",
    size: "sm"
  }), /*#__PURE__*/React.createElement("div", null, /*#__PURE__*/React.createElement("div", {
    style: {
      font: '600 var(--text-xs)/1.2 var(--font-sans)',
      color: 'var(--text-inverse)'
    }
  }, "Marta Ruiz"), /*#__PURE__*/React.createElement("div", {
    style: {
      font: '400 var(--text-2xs)/1.2 var(--font-mono)',
      color: 'var(--concrete-500)'
    }
  }, "Site lead")))), /*#__PURE__*/React.createElement("div", {
    style: {
      flex: 1,
      minWidth: 0,
      display: 'flex',
      flexDirection: 'column'
    }
  }, /*#__PURE__*/React.createElement("header", {
    style: {
      display: 'flex',
      alignItems: 'center',
      gap: 16,
      padding: '0 26px',
      height: 60,
      background: 'var(--bg-surface)',
      borderBottom: '1px solid var(--border-default)'
    }
  }, /*#__PURE__*/React.createElement("div", null, /*#__PURE__*/React.createElement("div", {
    style: {
      font: '400 var(--text-2xs)/1 var(--font-mono)',
      letterSpacing: 'var(--tracking-caps)',
      textTransform: 'uppercase',
      color: 'var(--text-faint)'
    }
  }, "Project"), /*#__PURE__*/React.createElement("h1", {
    style: {
      margin: '2px 0 0',
      font: '700 var(--text-lg)/1 var(--font-display)',
      color: 'var(--text-strong)'
    }
  }, "Riverside Mixed-Use \xB7 Block C")), /*#__PURE__*/React.createElement("div", {
    style: {
      flex: 1
    }
  }), /*#__PURE__*/React.createElement(Badge, {
    tone: "success",
    dot: true
  }, "On schedule"), /*#__PURE__*/React.createElement(IconButton, {
    "aria-label": "Search",
    variant: "outline"
  }, /*#__PURE__*/React.createElement(Ic.Search, {
    size: 17
  })), /*#__PURE__*/React.createElement(IconButton, {
    "aria-label": "Add",
    variant: "primary"
  }, /*#__PURE__*/React.createElement(Ic.Plus, {
    size: 17
  }))), /*#__PURE__*/React.createElement("div", {
    style: {
      padding: 26,
      flex: 1
    }
  }, /*#__PURE__*/React.createElement("div", {
    style: {
      marginBottom: 18
    }
  }, /*#__PURE__*/React.createElement(Tabs, {
    value: tabFor,
    onChange: setNav,
    tabs: [{
      value: 'overview',
      label: 'Overview'
    }, {
      value: 'rfis',
      label: 'RFIs',
      count: 12
    }, {
      value: 'board',
      label: 'Site board',
      count: 8
    }, {
      value: 'schedule',
      label: 'Schedule'
    }]
  })), nav === 'overview' && /*#__PURE__*/React.createElement(Overview, null), nav === 'rfis' && /*#__PURE__*/React.createElement(RFITable, null), nav === 'board' && /*#__PURE__*/React.createElement(Board, null), nav === 'schedule' && /*#__PURE__*/React.createElement(Placeholder, {
    label: "Gantt schedule"
  }), (nav === 'crew' || nav === 'invoices') && /*#__PURE__*/React.createElement(Placeholder, {
    label: nav === 'crew' ? 'Crew directory' : 'Invoices (Dolibarr)'
  }))));
}
window.ConstructionPM = ConstructionPM;
})(); } catch (e) { __ds_ns.__errors.push({ path: "ui_kits/construction-pm/ConstructionPM.jsx", error: String((e && e.message) || e) }); }

// ui_kits/shared/icons.jsx
try { (() => {
function _extends() { return _extends = Object.assign ? Object.assign.bind() : function (n) { for (var e = 1; e < arguments.length; e++) { var t = arguments[e]; for (var r in t) ({}).hasOwnProperty.call(t, r) && (n[r] = t[r]); } return n; }, _extends.apply(null, arguments); }
/* HP-23 UI Kit — shared icon set.
   Lucide-style stroke icons (24px grid, 2px stroke, round caps/joins).
   Lucide is the documented icon system for HP-23; these are the subset the kits use.
   Exposed on window so each kit's screens can use them. */
(function () {
  function Icon(props) {
    const {
      children,
      size = 20,
      stroke = 2,
      style,
      ...rest
    } = props;
    return /*#__PURE__*/React.createElement("svg", _extends({
      width: size,
      height: size,
      viewBox: "0 0 24 24",
      fill: "none",
      stroke: "currentColor",
      strokeWidth: stroke,
      strokeLinecap: "round",
      strokeLinejoin: "round",
      style: {
        flex: 'none',
        display: 'block',
        ...style
      }
    }, rest), children);
  }
  const I = paths => p => /*#__PURE__*/React.createElement(Icon, p, paths);
  const icons = {
    Hammer: I(/*#__PURE__*/React.createElement(React.Fragment, null, /*#__PURE__*/React.createElement("path", {
      d: "M15 12l-8.5 8.5a2.12 2.12 0 0 1-3-3L12 9"
    }), /*#__PURE__*/React.createElement("path", {
      d: "M17.64 15 22 10.64"
    }), /*#__PURE__*/React.createElement("path", {
      d: "m20.91 11.7-1.25-1.25c-.6-.6-.93-1.4-.93-2.25v-.86L16.01 4.6a5.56 5.56 0 0 0-3.94-1.64H9l.92.82A6.18 6.18 0 0 1 12 8.4v1.56l2 2h.86c.85 0 1.65.34 2.25.93l1.25 1.25"
    }))),
    HardHat: I(/*#__PURE__*/React.createElement(React.Fragment, null, /*#__PURE__*/React.createElement("path", {
      d: "M2 18a1 1 0 0 0 1 1h18a1 1 0 0 0 1-1v-2a1 1 0 0 0-1-1H3a1 1 0 0 0-1 1z"
    }), /*#__PURE__*/React.createElement("path", {
      d: "M10 10V5a1 1 0 0 1 1-1h2a1 1 0 0 1 1 1v5"
    }), /*#__PURE__*/React.createElement("path", {
      d: "M4 15v-3a6 6 0 0 1 6-6"
    }), /*#__PURE__*/React.createElement("path", {
      d: "M14 6a6 6 0 0 1 6 6v3"
    }))),
    Globe: I(/*#__PURE__*/React.createElement(React.Fragment, null, /*#__PURE__*/React.createElement("circle", {
      cx: "12",
      cy: "12",
      r: "9"
    }), /*#__PURE__*/React.createElement("path", {
      d: "M3 12h18"
    }), /*#__PURE__*/React.createElement("path", {
      d: "M12 3a14 14 0 0 1 0 18 14 14 0 0 1 0-18"
    }))),
    Server: I(/*#__PURE__*/React.createElement(React.Fragment, null, /*#__PURE__*/React.createElement("rect", {
      x: "3",
      y: "4",
      width: "18",
      height: "7",
      rx: "1.5"
    }), /*#__PURE__*/React.createElement("rect", {
      x: "3",
      y: "13",
      width: "18",
      height: "7",
      rx: "1.5"
    }), /*#__PURE__*/React.createElement("path", {
      d: "M7 7.5h.01M7 16.5h.01"
    }))),
    Layout: I(/*#__PURE__*/React.createElement(React.Fragment, null, /*#__PURE__*/React.createElement("rect", {
      x: "3",
      y: "3",
      width: "18",
      height: "18",
      rx: "2"
    }), /*#__PURE__*/React.createElement("path", {
      d: "M3 9h18M9 21V9"
    }))),
    Receipt: I(/*#__PURE__*/React.createElement(React.Fragment, null, /*#__PURE__*/React.createElement("path", {
      d: "M4 2v20l2-1.5L8 22l2-1.5L12 22l2-1.5L16 22l2-1.5L20 22V2l-2 1.5L16 2l-2 1.5L12 2l-2 1.5L8 2 6 3.5 4 2Z"
    }), /*#__PURE__*/React.createElement("path", {
      d: "M8 7h8M8 11h8M8 15h5"
    }))),
    Activity: I(/*#__PURE__*/React.createElement("path", {
      d: "M22 12h-4l-3 9L9 3l-3 9H2"
    })),
    Shield: I(/*#__PURE__*/React.createElement(React.Fragment, null, /*#__PURE__*/React.createElement("path", {
      d: "M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10"
    }), /*#__PURE__*/React.createElement("path", {
      d: "m9 12 2 2 4-4"
    }))),
    Lock: I(/*#__PURE__*/React.createElement(React.Fragment, null, /*#__PURE__*/React.createElement("rect", {
      x: "3",
      y: "11",
      width: "18",
      height: "11",
      rx: "2"
    }), /*#__PURE__*/React.createElement("path", {
      d: "M7 11V7a5 5 0 0 1 10 0v4"
    }))),
    Wifi: I(/*#__PURE__*/React.createElement(React.Fragment, null, /*#__PURE__*/React.createElement("path", {
      d: "M5 13a10 10 0 0 1 14 0"
    }), /*#__PURE__*/React.createElement("path", {
      d: "M8.5 16.5a5 5 0 0 1 7 0"
    }), /*#__PURE__*/React.createElement("path", {
      d: "M2 8.82a15 15 0 0 1 20 0"
    }), /*#__PURE__*/React.createElement("path", {
      d: "M12 20h.01"
    }))),
    ArrowRight: I(/*#__PURE__*/React.createElement(React.Fragment, null, /*#__PURE__*/React.createElement("path", {
      d: "M5 12h14"
    }), /*#__PURE__*/React.createElement("path", {
      d: "m12 5 7 7-7 7"
    }))),
    ExternalLink: I(/*#__PURE__*/React.createElement(React.Fragment, null, /*#__PURE__*/React.createElement("path", {
      d: "M15 3h6v6"
    }), /*#__PURE__*/React.createElement("path", {
      d: "M10 14 21 3"
    }), /*#__PURE__*/React.createElement("path", {
      d: "M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6"
    }))),
    Copy: I(/*#__PURE__*/React.createElement(React.Fragment, null, /*#__PURE__*/React.createElement("rect", {
      x: "9",
      y: "9",
      width: "13",
      height: "13",
      rx: "2"
    }), /*#__PURE__*/React.createElement("path", {
      d: "M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"
    }))),
    Search: I(/*#__PURE__*/React.createElement(React.Fragment, null, /*#__PURE__*/React.createElement("circle", {
      cx: "11",
      cy: "11",
      r: "7"
    }), /*#__PURE__*/React.createElement("path", {
      d: "m21 21-4.3-4.3"
    }))),
    Filter: I(/*#__PURE__*/React.createElement("path", {
      d: "M22 3H2l8 9.46V19l4 2v-8.54L22 3z"
    })),
    Plus: I(/*#__PURE__*/React.createElement(React.Fragment, null, /*#__PURE__*/React.createElement("path", {
      d: "M12 5v14M5 12h14"
    }))),
    Check: I(/*#__PURE__*/React.createElement("path", {
      d: "M20 6 9 17l-5-5"
    })),
    Clock: I(/*#__PURE__*/React.createElement(React.Fragment, null, /*#__PURE__*/React.createElement("circle", {
      cx: "12",
      cy: "12",
      r: "9"
    }), /*#__PURE__*/React.createElement("path", {
      d: "M12 7v5l3 2"
    }))),
    AlertTriangle: I(/*#__PURE__*/React.createElement(React.Fragment, null, /*#__PURE__*/React.createElement("path", {
      d: "M10.29 3.86 1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0Z"
    }), /*#__PURE__*/React.createElement("path", {
      d: "M12 9v4M12 17h.01"
    }))),
    Calendar: I(/*#__PURE__*/React.createElement(React.Fragment, null, /*#__PURE__*/React.createElement("rect", {
      x: "3",
      y: "4",
      width: "18",
      height: "18",
      rx: "2"
    }), /*#__PURE__*/React.createElement("path", {
      d: "M16 2v4M8 2v4M3 10h18"
    }))),
    Users: I(/*#__PURE__*/React.createElement(React.Fragment, null, /*#__PURE__*/React.createElement("path", {
      d: "M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"
    }), /*#__PURE__*/React.createElement("circle", {
      cx: "9",
      cy: "7",
      r: "4"
    }), /*#__PURE__*/React.createElement("path", {
      d: "M22 21v-2a4 4 0 0 0-3-3.87"
    }), /*#__PURE__*/React.createElement("path", {
      d: "M16 3.13a4 4 0 0 1 0 7.75"
    }))),
    FileText: I(/*#__PURE__*/React.createElement(React.Fragment, null, /*#__PURE__*/React.createElement("path", {
      d: "M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"
    }), /*#__PURE__*/React.createElement("path", {
      d: "M14 2v6h6M8 13h8M8 17h8M8 9h2"
    }))),
    Menu: I(/*#__PURE__*/React.createElement(React.Fragment, null, /*#__PURE__*/React.createElement("path", {
      d: "M3 6h18M3 12h18M3 18h18"
    }))),
    Mail: I(/*#__PURE__*/React.createElement(React.Fragment, null, /*#__PURE__*/React.createElement("rect", {
      x: "2",
      y: "4",
      width: "20",
      height: "16",
      rx: "2"
    }), /*#__PURE__*/React.createElement("path", {
      d: "m2 6 10 7L22 6"
    }))),
    MapPin: I(/*#__PURE__*/React.createElement(React.Fragment, null, /*#__PURE__*/React.createElement("path", {
      d: "M20 10c0 6-8 12-8 12s-8-6-8-12a8 8 0 0 1 16 0Z"
    }), /*#__PURE__*/React.createElement("circle", {
      cx: "12",
      cy: "10",
      r: "3"
    }))),
    Github: I(/*#__PURE__*/React.createElement("path", {
      d: "M9 19c-5 1.5-5-2.5-7-3m14 6v-3.87a3.37 3.37 0 0 0-.94-2.61c3.14-.35 6.44-1.54 6.44-7A5.44 5.44 0 0 0 20 4.77 5.07 5.07 0 0 0 19.91 1S18.73.65 16 2.48a13.38 13.38 0 0 0-7 0C6.27.65 5.09 1 5.09 1A5.07 5.07 0 0 0 5 4.77a5.44 5.44 0 0 0-1.5 3.78c0 5.42 3.3 6.61 6.44 7A3.37 3.37 0 0 0 9 18.13V22"
    })),
    Box: I(/*#__PURE__*/React.createElement(React.Fragment, null, /*#__PURE__*/React.createElement("path", {
      d: "M21 8 12 3 3 8v8l9 5 9-5V8Z"
    }), /*#__PURE__*/React.createElement("path", {
      d: "m3 8 9 5 9-5M12 13v8"
    })))
  };
  window.HPIcons = icons;
})();
})(); } catch (e) { __ds_ns.__errors.push({ path: "ui_kits/shared/icons.jsx", error: String((e && e.message) || e) }); }

// ui_kits/tools-portal/ToolsPortal.jsx
try { (() => {
/* Tools Portal — HP-23 unified self-hosted access dashboard.
   Recreation of the WordPress "Tools Portal" page generated by
   scripts/update-tools-portal.sh, elevated to the HP-23 brand.
   Composes design-system components from window.HP23DesignSystem_129dfa. */
const {
  Card,
  Badge,
  Button,
  IconButton,
  Tag,
  Input,
  Switch,
  StatBlock
} = window.HP23DesignSystem_129dfa;
const Ic = window.HPIcons;
const LAN_IP = '192.168.10.20';
const TS_IP = '100.84.23.10';
const SERVICES = [{
  key: 'wordpress',
  name: 'WordPress',
  port: 8095,
  icon: 'Globe',
  desc: 'Website / CV / project portal',
  exposure: 'public',
  up: true,
  meta: 'Published via Cloudflare Tunnel'
}, {
  key: 'redmine',
  name: 'Redmine',
  port: 8050,
  icon: 'HardHat',
  desc: 'Construction PM · RFI · Gantt · wiki',
  exposure: 'private',
  up: true,
  meta: 'Tailnet only'
}, {
  key: 'kanboard',
  name: 'Kanboard',
  port: 8060,
  icon: 'Layout',
  desc: 'Visual site board · punch list',
  exposure: 'private',
  up: true,
  meta: 'Tailnet only'
}, {
  key: 'dolibarr',
  name: 'Dolibarr',
  port: 8070,
  icon: 'Receipt',
  desc: 'ERP · CRM · quotes · invoices',
  exposure: 'private',
  up: false,
  meta: 'Restarting'
}];
function ServiceTile({
  svc,
  host,
  onCopy,
  copied
}) {
  const Glyph = Ic[svc.icon];
  const url = `http://${host}:${svc.port}`;
  return /*#__PURE__*/React.createElement(Card, {
    elevation: "raised",
    interactive: true
  }, /*#__PURE__*/React.createElement("div", {
    style: {
      display: 'flex',
      gap: 14,
      alignItems: 'flex-start'
    }
  }, /*#__PURE__*/React.createElement("div", {
    style: {
      width: 44,
      height: 44,
      borderRadius: 'var(--radius-md)',
      flex: 'none',
      display: 'grid',
      placeItems: 'center',
      background: svc.up ? 'var(--ink-900)' : 'var(--concrete-200)',
      color: svc.up ? 'var(--amber-500)' : 'var(--concrete-500)'
    }
  }, /*#__PURE__*/React.createElement(Glyph, {
    size: 22
  })), /*#__PURE__*/React.createElement("div", {
    style: {
      flex: 1,
      minWidth: 0
    }
  }, /*#__PURE__*/React.createElement("div", {
    style: {
      display: 'flex',
      alignItems: 'center',
      gap: 8
    }
  }, /*#__PURE__*/React.createElement("h3", {
    style: {
      margin: 0,
      font: '700 var(--text-md)/1.1 var(--font-display)',
      color: 'var(--text-strong)'
    }
  }, svc.name), /*#__PURE__*/React.createElement("span", {
    style: {
      font: '500 var(--text-2xs)/1 var(--font-mono)',
      color: 'var(--text-faint)'
    }
  }, ":", svc.port)), /*#__PURE__*/React.createElement("p", {
    style: {
      margin: '3px 0 0',
      font: '400 var(--text-sm)/1.4 var(--font-sans)',
      color: 'var(--text-muted)'
    }
  }, svc.desc)), /*#__PURE__*/React.createElement(Badge, {
    tone: svc.exposure === 'public' ? 'info' : 'neutral',
    dot: true
  }, svc.exposure === 'public' ? 'Public' : 'Private')), /*#__PURE__*/React.createElement("div", {
    style: {
      display: 'flex',
      alignItems: 'center',
      gap: 8,
      marginTop: 14,
      padding: '8px 10px',
      background: 'var(--bg-sunken)',
      borderRadius: 'var(--radius-sm)',
      border: '1px solid var(--border-subtle)'
    }
  }, /*#__PURE__*/React.createElement("span", {
    style: {
      width: 7,
      height: 7,
      borderRadius: '50%',
      flex: 'none',
      background: svc.up ? 'var(--status-success)' : 'var(--status-warning)'
    }
  }), /*#__PURE__*/React.createElement("code", {
    style: {
      flex: 1,
      font: '400 var(--text-xs)/1 var(--font-mono)',
      color: 'var(--text-body)',
      overflow: 'hidden',
      textOverflow: 'ellipsis',
      whiteSpace: 'nowrap'
    }
  }, url), /*#__PURE__*/React.createElement(IconButton, {
    "aria-label": "Copy URL",
    variant: "ghost",
    size: "sm",
    onClick: () => onCopy(svc.key, url)
  }, copied === svc.key ? /*#__PURE__*/React.createElement(Ic.Check, {
    size: 15
  }) : /*#__PURE__*/React.createElement(Ic.Copy, {
    size: 15
  }))), /*#__PURE__*/React.createElement("div", {
    style: {
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'space-between',
      marginTop: 12
    }
  }, /*#__PURE__*/React.createElement("span", {
    style: {
      font: '400 var(--text-2xs)/1 var(--font-mono)',
      letterSpacing: 'var(--tracking-caps)',
      textTransform: 'uppercase',
      color: 'var(--text-faint)'
    }
  }, svc.meta), /*#__PURE__*/React.createElement(Button, {
    variant: svc.up ? 'outline' : 'ghost',
    size: "sm",
    disabled: !svc.up,
    iconRight: /*#__PURE__*/React.createElement(Ic.ArrowRight, {
      size: 15
    })
  }, "Open")));
}
function ToolsPortal() {
  const [mode, setMode] = React.useState('lan'); // lan | tailscale
  const [q, setQ] = React.useState('');
  const [copied, setCopied] = React.useState(null);
  const host = mode === 'lan' ? LAN_IP : TS_IP;
  const copy = (key, url) => {
    try {
      navigator.clipboard && navigator.clipboard.writeText(url);
    } catch (e) {}
    setCopied(key);
    setTimeout(() => setCopied(null), 1200);
  };
  const list = SERVICES.filter(s => !q || (s.name + ' ' + s.desc).toLowerCase().includes(q.toLowerCase()));
  const upCount = SERVICES.filter(s => s.up).length;
  return /*#__PURE__*/React.createElement("div", {
    style: {
      minHeight: '100vh',
      background: 'var(--bg-page)'
    }
  }, /*#__PURE__*/React.createElement("header", {
    style: {
      display: 'flex',
      alignItems: 'center',
      gap: 16,
      padding: '0 28px',
      height: 60,
      background: 'var(--ink-900)',
      color: 'var(--text-inverse)',
      borderBottom: '3px solid var(--amber-500)'
    }
  }, /*#__PURE__*/React.createElement("div", {
    style: {
      display: 'flex',
      alignItems: 'center',
      gap: 10
    }
  }, /*#__PURE__*/React.createElement("span", {
    style: {
      font: '900 18px/1 var(--font-display)',
      letterSpacing: '-0.02em',
      background: 'var(--amber-500)',
      color: 'var(--ink-900)',
      padding: '5px 8px',
      borderRadius: 'var(--radius-sm)'
    }
  }, "HP-23"), /*#__PURE__*/React.createElement("span", {
    style: {
      font: '600 var(--text-sm)/1 var(--font-mono)',
      letterSpacing: 'var(--tracking-caps)',
      textTransform: 'uppercase',
      color: 'var(--concrete-300)'
    }
  }, "Tools Portal")), /*#__PURE__*/React.createElement("div", {
    style: {
      flex: 1
    }
  }), /*#__PURE__*/React.createElement("div", {
    style: {
      display: 'flex',
      alignItems: 'center',
      gap: 8,
      font: '400 var(--text-xs)/1 var(--font-mono)',
      color: 'var(--concrete-400)'
    }
  }, /*#__PURE__*/React.createElement(Ic.Server, {
    size: 15
  }), " ", upCount, "/", SERVICES.length, " services up")), /*#__PURE__*/React.createElement("main", {
    style: {
      maxWidth: 880,
      margin: '0 auto',
      padding: '32px 28px 56px'
    }
  }, /*#__PURE__*/React.createElement("div", {
    style: {
      marginBottom: 24
    }
  }, /*#__PURE__*/React.createElement("h1", {
    style: {
      margin: 0,
      font: '800 var(--text-3xl)/1.05 var(--font-display)',
      letterSpacing: '-0.02em',
      color: 'var(--text-strong)'
    }
  }, "Tools Portal"), /*#__PURE__*/React.createElement("p", {
    style: {
      margin: '8px 0 0',
      maxWidth: 560,
      font: '400 var(--text-base)/1.5 var(--font-sans)',
      color: 'var(--text-muted)'
    }
  }, "Unified access to HP-23 local tools. Use ", /*#__PURE__*/React.createElement("strong", {
    style: {
      color: 'var(--text-body)'
    }
  }, "LAN"), " inside the network; switch to ", /*#__PURE__*/React.createElement("strong", {
    style: {
      color: 'var(--text-body)'
    }
  }, "Tailscale"), " from outside when your device is on the tailnet.")), /*#__PURE__*/React.createElement("div", {
    style: {
      display: 'flex',
      gap: 12,
      alignItems: 'center',
      marginBottom: 22,
      flexWrap: 'wrap'
    }
  }, /*#__PURE__*/React.createElement("div", {
    style: {
      display: 'inline-flex',
      background: 'var(--bg-surface)',
      border: '1px solid var(--border-default)',
      borderRadius: 'var(--radius-md)',
      padding: 3
    }
  }, [['lan', 'Wifi', 'LAN'], ['tailscale', 'Globe', 'Tailscale']].map(([m, ic, label]) => {
    const G = Ic[ic];
    const on = mode === m;
    return /*#__PURE__*/React.createElement("button", {
      key: m,
      onClick: () => setMode(m),
      style: {
        display: 'inline-flex',
        alignItems: 'center',
        gap: 7,
        border: 'none',
        cursor: 'pointer',
        font: '600 var(--text-sm)/1 var(--font-sans)',
        padding: '8px 14px',
        borderRadius: 'var(--radius-sm)',
        background: on ? 'var(--ink-900)' : 'transparent',
        color: on ? 'var(--text-inverse)' : 'var(--text-muted)'
      }
    }, /*#__PURE__*/React.createElement(G, {
      size: 15
    }), label);
  })), /*#__PURE__*/React.createElement("code", {
    style: {
      font: '400 var(--text-xs)/1 var(--font-mono)',
      color: 'var(--text-muted)',
      padding: '8px 10px',
      background: 'var(--bg-sunken)',
      border: '1px solid var(--border-subtle)',
      borderRadius: 'var(--radius-sm)'
    }
  }, "host = ", host), /*#__PURE__*/React.createElement("div", {
    style: {
      flex: 1,
      minWidth: 180
    }
  }, /*#__PURE__*/React.createElement(Input, {
    placeholder: "Search services\u2026",
    value: q,
    onChange: e => setQ(e.target.value),
    prefix: /*#__PURE__*/React.createElement(Ic.Search, {
      size: 15
    })
  }))), /*#__PURE__*/React.createElement("div", {
    style: {
      display: 'grid',
      gridTemplateColumns: 'repeat(2, 1fr)',
      gap: 14
    }
  }, list.map(s => /*#__PURE__*/React.createElement(ServiceTile, {
    key: s.key,
    svc: s,
    host: host,
    onCopy: copy,
    copied: copied
  }))), /*#__PURE__*/React.createElement("div", {
    style: {
      marginTop: 24
    }
  }, /*#__PURE__*/React.createElement(Card, {
    accent: true,
    elevation: "raised"
  }, /*#__PURE__*/React.createElement("div", {
    style: {
      display: 'flex',
      gap: 14,
      alignItems: 'flex-start'
    }
  }, /*#__PURE__*/React.createElement("div", {
    style: {
      color: 'var(--amber-600)',
      marginTop: 2
    }
  }, /*#__PURE__*/React.createElement(Ic.Shield, {
    size: 22
  })), /*#__PURE__*/React.createElement("div", null, /*#__PURE__*/React.createElement("h3", {
    style: {
      margin: 0,
      font: '700 var(--text-md)/1.2 var(--font-display)',
      color: 'var(--text-strong)'
    }
  }, "Security recommendation"), /*#__PURE__*/React.createElement("p", {
    style: {
      margin: '6px 0 0',
      font: '400 var(--text-sm)/1.5 var(--font-sans)',
      color: 'var(--text-muted)',
      maxWidth: 620
    }
  }, "Expose ", /*#__PURE__*/React.createElement("strong", {
    style: {
      color: 'var(--text-body)'
    }
  }, "WordPress"), " publicly through Cloudflare Tunnel. Keep Redmine, Kanboard, Dolibarr and SSH private through Tailscale \u2014 or protect them with Cloudflare Access if you publish them."), /*#__PURE__*/React.createElement("div", {
    style: {
      display: 'flex',
      gap: 8,
      marginTop: 12,
      flexWrap: 'wrap'
    }
  }, /*#__PURE__*/React.createElement(Tag, {
    swatch: "var(--blueprint-500)"
  }, "Cloudflare Tunnel"), /*#__PURE__*/React.createElement(Tag, {
    swatch: "var(--ink-700)"
  }, "Tailscale"), /*#__PURE__*/React.createElement(Tag, {
    swatch: "var(--status-warning)"
  }, "Cloudflare Access"))))))));
}
window.ToolsPortal = ToolsPortal;
})(); } catch (e) { __ds_ns.__errors.push({ path: "ui_kits/tools-portal/ToolsPortal.jsx", error: String((e && e.message) || e) }); }

// ui_kits/website/Website.jsx
try { (() => {
/* Public Website — HP-23 WordPress site (website / CV / project portal).
   A construction & self-hosting portfolio site, on brand.
   Composes design-system components from window.HP23DesignSystem_129dfa. */
const {
  Button,
  Badge,
  Tag,
  Card,
  Input,
  IconButton,
  StatBlock
} = window.HP23DesignSystem_129dfa;
const Ic = window.HPIcons;
const PROJECTS = [{
  name: 'Riverside Mixed-Use',
  meta: 'Block C · 2024–26',
  tags: ['Structural', 'MEP'],
  status: 'On site'
}, {
  name: 'Cerro Verde Logistics',
  meta: 'Warehouse · 2023',
  tags: ['Tilt-up', 'Concrete'],
  status: 'Delivered'
}, {
  name: 'Casa Pacífica',
  meta: 'Residential · 2023',
  tags: ['Custom', 'Timber'],
  status: 'Delivered'
}, {
  name: 'HP-23 Self-Host Stack',
  meta: 'Infra · ongoing',
  tags: ['Docker', 'Tailscale'],
  status: 'Live'
}];
const SERVICES = [{
  icon: 'HardHat',
  t: 'Construction management',
  d: 'RFIs, submittals, scheduling and punch lists tracked end to end on a self-hosted Redmine + Kanboard stack.'
}, {
  icon: 'Box',
  t: 'Design–build delivery',
  d: 'Single point of accountability from concept through closeout, with transparent budgets in Dolibarr.'
}, {
  icon: 'Server',
  t: 'Self-hosted operations',
  d: 'Every tool runs on-prem behind Tailscale — your project data never leaves the tailnet.'
}];
function Nav() {
  return /*#__PURE__*/React.createElement("header", {
    style: {
      position: 'sticky',
      top: 0,
      zIndex: 50,
      display: 'flex',
      alignItems: 'center',
      gap: 18,
      padding: '0 32px',
      height: 64,
      background: 'rgba(18,20,23,0.92)',
      backdropFilter: 'blur(8px)',
      borderBottom: '3px solid var(--amber-500)'
    }
  }, /*#__PURE__*/React.createElement("span", {
    style: {
      font: '900 18px/1 var(--font-display)',
      background: 'var(--amber-500)',
      color: 'var(--ink-900)',
      padding: '5px 8px',
      borderRadius: 'var(--radius-sm)'
    }
  }, "HP-23"), /*#__PURE__*/React.createElement("nav", {
    style: {
      display: 'flex',
      gap: 22,
      marginLeft: 12
    }
  }, ['Work', 'Services', 'About', 'Contact'].map(x => /*#__PURE__*/React.createElement("a", {
    key: x,
    href: "#",
    style: {
      font: '500 var(--text-sm)/1 var(--font-sans)',
      color: 'var(--concrete-300)',
      textDecoration: 'none'
    }
  }, x))), /*#__PURE__*/React.createElement("div", {
    style: {
      flex: 1
    }
  }), /*#__PURE__*/React.createElement(Button, {
    variant: "primary",
    size: "sm",
    iconRight: /*#__PURE__*/React.createElement(Ic.ArrowRight, {
      size: 15
    })
  }, "Start a project"));
}
function Hero() {
  return /*#__PURE__*/React.createElement("section", {
    style: {
      background: 'var(--ink-900)',
      color: 'var(--text-inverse)',
      padding: '72px 32px 64px',
      position: 'relative',
      overflow: 'hidden'
    }
  }, /*#__PURE__*/React.createElement("div", {
    style: {
      position: 'absolute',
      top: 0,
      right: 0,
      width: 220,
      height: '100%',
      opacity: 0.08,
      background: 'repeating-linear-gradient(135deg, var(--amber-500) 0 22px, transparent 22px 44px)'
    }
  }), /*#__PURE__*/React.createElement("div", {
    style: {
      maxWidth: 860,
      margin: '0 auto',
      position: 'relative'
    }
  }, /*#__PURE__*/React.createElement(Badge, {
    tone: "amber"
  }, "Design\u2013build \xB7 self-hosted"), /*#__PURE__*/React.createElement("h1", {
    style: {
      margin: '18px 0 0',
      font: '900 var(--text-6xl)/0.98 var(--font-display)',
      letterSpacing: '-0.03em'
    }
  }, "We build it.", /*#__PURE__*/React.createElement("br", null), "We host it.", /*#__PURE__*/React.createElement("br", null), /*#__PURE__*/React.createElement("span", {
    style: {
      color: 'var(--amber-500)'
    }
  }, "We own the outcome.")), /*#__PURE__*/React.createElement("p", {
    style: {
      margin: '22px 0 0',
      maxWidth: 540,
      font: '400 var(--text-lg)/1.5 var(--font-sans)',
      color: 'var(--concrete-300)'
    }
  }, "HP-23 is a construction shop that runs its own software. From rebar to RFIs, every project is managed on infrastructure we control."), /*#__PURE__*/React.createElement("div", {
    style: {
      display: 'flex',
      gap: 12,
      marginTop: 28
    }
  }, /*#__PURE__*/React.createElement(Button, {
    variant: "primary",
    size: "lg",
    iconRight: /*#__PURE__*/React.createElement(Ic.ArrowRight, {
      size: 18
    })
  }, "See the work"), /*#__PURE__*/React.createElement(Button, {
    variant: "outline",
    size: "lg"
  }, "Tools Portal")), /*#__PURE__*/React.createElement("div", {
    style: {
      display: 'flex',
      gap: 40,
      marginTop: 48
    }
  }, [['12', 'projects delivered'], ['4', 'self-hosted tools'], ['100%', 'on-prem data']].map(([v, l]) => /*#__PURE__*/React.createElement("div", {
    key: l
  }, /*#__PURE__*/React.createElement("div", {
    style: {
      font: '800 var(--text-3xl)/1 var(--font-display)',
      color: 'var(--amber-500)'
    }
  }, v), /*#__PURE__*/React.createElement("div", {
    style: {
      marginTop: 4,
      font: '400 var(--text-2xs)/1.3 var(--font-mono)',
      letterSpacing: 'var(--tracking-caps)',
      textTransform: 'uppercase',
      color: 'var(--concrete-400)'
    }
  }, l))))));
}
function Services() {
  return /*#__PURE__*/React.createElement("section", {
    style: {
      maxWidth: 1040,
      margin: '0 auto',
      padding: '64px 32px 24px'
    }
  }, /*#__PURE__*/React.createElement("div", {
    style: {
      font: '400 var(--text-xs)/1 var(--font-mono)',
      letterSpacing: 'var(--tracking-caps)',
      textTransform: 'uppercase',
      color: 'var(--text-muted)'
    }
  }, "What we do"), /*#__PURE__*/React.createElement("h2", {
    style: {
      margin: '8px 0 28px',
      font: '800 var(--text-3xl)/1.05 var(--font-display)',
      letterSpacing: '-0.02em',
      color: 'var(--text-strong)'
    }
  }, "End to end, under one roof"), /*#__PURE__*/React.createElement("div", {
    style: {
      display: 'grid',
      gridTemplateColumns: 'repeat(3, 1fr)',
      gap: 16
    }
  }, SERVICES.map(s => {
    const G = Ic[s.icon];
    return /*#__PURE__*/React.createElement(Card, {
      key: s.t,
      elevation: "raised",
      interactive: true
    }, /*#__PURE__*/React.createElement("div", {
      style: {
        width: 44,
        height: 44,
        borderRadius: 'var(--radius-md)',
        background: 'var(--ink-900)',
        color: 'var(--amber-500)',
        display: 'grid',
        placeItems: 'center',
        marginBottom: 14
      }
    }, /*#__PURE__*/React.createElement(G, {
      size: 22
    })), /*#__PURE__*/React.createElement("h3", {
      style: {
        margin: 0,
        font: '700 var(--text-md)/1.2 var(--font-display)',
        color: 'var(--text-strong)'
      }
    }, s.t), /*#__PURE__*/React.createElement("p", {
      style: {
        margin: '8px 0 0',
        font: '400 var(--text-sm)/1.5 var(--font-sans)',
        color: 'var(--text-muted)'
      }
    }, s.d));
  })));
}
function Work() {
  return /*#__PURE__*/React.createElement("section", {
    style: {
      maxWidth: 1040,
      margin: '0 auto',
      padding: '40px 32px 24px'
    }
  }, /*#__PURE__*/React.createElement("div", {
    style: {
      display: 'flex',
      alignItems: 'flex-end',
      justifyContent: 'space-between',
      marginBottom: 24
    }
  }, /*#__PURE__*/React.createElement("div", null, /*#__PURE__*/React.createElement("div", {
    style: {
      font: '400 var(--text-xs)/1 var(--font-mono)',
      letterSpacing: 'var(--tracking-caps)',
      textTransform: 'uppercase',
      color: 'var(--text-muted)'
    }
  }, "Selected work"), /*#__PURE__*/React.createElement("h2", {
    style: {
      margin: '8px 0 0',
      font: '800 var(--text-3xl)/1.05 var(--font-display)',
      letterSpacing: '-0.02em',
      color: 'var(--text-strong)'
    }
  }, "Project portfolio")), /*#__PURE__*/React.createElement(Button, {
    variant: "ghost",
    size: "sm",
    iconRight: /*#__PURE__*/React.createElement(Ic.ArrowRight, {
      size: 15
    })
  }, "All projects")), /*#__PURE__*/React.createElement("div", {
    style: {
      display: 'grid',
      gridTemplateColumns: 'repeat(2, 1fr)',
      gap: 16
    }
  }, PROJECTS.map(p => /*#__PURE__*/React.createElement(Card, {
    key: p.name,
    elevation: "raised",
    interactive: true,
    accent: true
  }, /*#__PURE__*/React.createElement("div", {
    style: {
      height: 120,
      margin: '-2px -2px 14px',
      borderRadius: 'var(--radius-sm) var(--radius-sm) 0 0',
      background: 'linear-gradient(135deg, var(--ink-800), var(--ink-600))',
      position: 'relative',
      overflow: 'hidden',
      display: 'grid',
      placeItems: 'center'
    }
  }, /*#__PURE__*/React.createElement("div", {
    style: {
      position: 'absolute',
      inset: 0,
      opacity: 0.1,
      background: 'repeating-linear-gradient(135deg, var(--amber-500) 0 14px, transparent 14px 28px)'
    }
  }), /*#__PURE__*/React.createElement(Ic.HardHat, {
    size: 40,
    style: {
      color: 'var(--concrete-500)'
    }
  })), /*#__PURE__*/React.createElement("div", {
    style: {
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'space-between'
    }
  }, /*#__PURE__*/React.createElement("h3", {
    style: {
      margin: 0,
      font: '700 var(--text-md)/1.2 var(--font-display)',
      color: 'var(--text-strong)'
    }
  }, p.name), /*#__PURE__*/React.createElement(Badge, {
    tone: p.status === 'Delivered' ? 'success' : p.status === 'Live' ? 'info' : 'amber',
    dot: true
  }, p.status)), /*#__PURE__*/React.createElement("p", {
    style: {
      margin: '4px 0 12px',
      font: '400 var(--text-xs)/1 var(--font-mono)',
      color: 'var(--text-muted)'
    }
  }, p.meta), /*#__PURE__*/React.createElement("div", {
    style: {
      display: 'flex',
      gap: 7
    }
  }, p.tags.map(t => /*#__PURE__*/React.createElement(Tag, {
    key: t
  }, t)))))));
}
function CTA() {
  return /*#__PURE__*/React.createElement("section", {
    style: {
      maxWidth: 1040,
      margin: '40px auto 0',
      padding: '0 32px'
    }
  }, /*#__PURE__*/React.createElement("div", {
    style: {
      background: 'var(--amber-500)',
      borderRadius: 'var(--radius-lg)',
      padding: '40px 36px',
      display: 'flex',
      alignItems: 'center',
      gap: 24,
      flexWrap: 'wrap'
    }
  }, /*#__PURE__*/React.createElement("div", {
    style: {
      flex: 1,
      minWidth: 280
    }
  }, /*#__PURE__*/React.createElement("h2", {
    style: {
      margin: 0,
      font: '800 var(--text-2xl)/1.1 var(--font-display)',
      letterSpacing: '-0.02em',
      color: 'var(--ink-900)'
    }
  }, "Have a build in mind?"), /*#__PURE__*/React.createElement("p", {
    style: {
      margin: '8px 0 0',
      font: '400 var(--text-base)/1.5 var(--font-sans)',
      color: 'var(--ink-700)'
    }
  }, "Tell us about the site, the scope and the timeline. We'll get back within two working days.")), /*#__PURE__*/React.createElement("div", {
    style: {
      display: 'flex',
      gap: 10,
      alignItems: 'flex-end'
    }
  }, /*#__PURE__*/React.createElement("div", {
    style: {
      width: 220
    }
  }, /*#__PURE__*/React.createElement(Input, {
    label: "Email",
    placeholder: "you@company.com",
    prefix: /*#__PURE__*/React.createElement(Ic.Mail, {
      size: 15
    })
  })), /*#__PURE__*/React.createElement(Button, {
    variant: "secondary",
    size: "lg"
  }, "Request a quote"))));
}
function Footer() {
  return /*#__PURE__*/React.createElement("footer", {
    style: {
      marginTop: 56,
      background: 'var(--ink-900)',
      color: 'var(--concrete-400)',
      padding: '40px 32px'
    }
  }, /*#__PURE__*/React.createElement("div", {
    style: {
      maxWidth: 1040,
      margin: '0 auto',
      display: 'flex',
      alignItems: 'center',
      gap: 16,
      flexWrap: 'wrap'
    }
  }, /*#__PURE__*/React.createElement("span", {
    style: {
      font: '900 16px/1 var(--font-display)',
      background: 'var(--amber-500)',
      color: 'var(--ink-900)',
      padding: '4px 7px',
      borderRadius: 'var(--radius-sm)'
    }
  }, "HP-23"), /*#__PURE__*/React.createElement("span", {
    style: {
      font: '400 var(--text-xs)/1 var(--font-mono)'
    }
  }, "Built & hosted in-house \xB7 ", new Date().getFullYear()), /*#__PURE__*/React.createElement("div", {
    style: {
      flex: 1
    }
  }), /*#__PURE__*/React.createElement("div", {
    style: {
      display: 'flex',
      gap: 8
    }
  }, /*#__PURE__*/React.createElement(IconButton, {
    "aria-label": "GitHub",
    variant: "outline"
  }, /*#__PURE__*/React.createElement(Ic.Github, {
    size: 17
  })), /*#__PURE__*/React.createElement(IconButton, {
    "aria-label": "Email",
    variant: "outline"
  }, /*#__PURE__*/React.createElement(Ic.Mail, {
    size: 17
  })), /*#__PURE__*/React.createElement(IconButton, {
    "aria-label": "Location",
    variant: "outline"
  }, /*#__PURE__*/React.createElement(Ic.MapPin, {
    size: 17
  })))));
}
function Website() {
  return /*#__PURE__*/React.createElement("div", {
    style: {
      background: 'var(--bg-page)'
    }
  }, /*#__PURE__*/React.createElement(Nav, null), /*#__PURE__*/React.createElement(Hero, null), /*#__PURE__*/React.createElement(Services, null), /*#__PURE__*/React.createElement(Work, null), /*#__PURE__*/React.createElement(CTA, null), /*#__PURE__*/React.createElement(Footer, null));
}
window.Website = Website;
})(); } catch (e) { __ds_ns.__errors.push({ path: "ui_kits/website/Website.jsx", error: String((e && e.message) || e) }); }

__ds_ns.Avatar = __ds_scope.Avatar;

__ds_ns.Badge = __ds_scope.Badge;

__ds_ns.Button = __ds_scope.Button;

__ds_ns.Card = __ds_scope.Card;

__ds_ns.IconButton = __ds_scope.IconButton;

__ds_ns.Tag = __ds_scope.Tag;

__ds_ns.DataTable = __ds_scope.DataTable;

__ds_ns.ProgressBar = __ds_scope.ProgressBar;

__ds_ns.StatBlock = __ds_scope.StatBlock;

__ds_ns.Checkbox = __ds_scope.Checkbox;

__ds_ns.Input = __ds_scope.Input;

__ds_ns.Select = __ds_scope.Select;

__ds_ns.Switch = __ds_scope.Switch;

__ds_ns.Tabs = __ds_scope.Tabs;

})();
