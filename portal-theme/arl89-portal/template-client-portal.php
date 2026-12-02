<?php
/**
 * Template Name: ARL-89 Client Portal
 *
 * Client-facing dashboard (auth gate, projects, blueprint review, invoices).
 * Assign this template to the page with slug "client-portal".
 */

if ( ! defined( 'ABSPATH' ) ) {
	exit;
}

$extra_css = <<<CSS
  textarea, input { font-family: var(--font-sans); }
  ::-webkit-scrollbar { width: 10px; height: 10px; }
  ::-webkit-scrollbar-thumb { background: var(--border-default); border-radius: 6px; border: 2px solid var(--bg-page); }
  @media (max-width: 1100px) {
    .hp-review-grid { grid-template-columns: 1fr !important; }
  }
  @media (max-width: 920px) {
    .hp-statrow { grid-template-columns: repeat(2, 1fr) !important; }
    .hp-two-col { grid-template-columns: 1fr !important; }
    .hp-cards-2 { grid-template-columns: 1fr !important; }
    .hp-cards-3 { grid-template-columns: repeat(2, 1fr) !important; }
    .hp-key-grid { grid-template-columns: repeat(2, 1fr) !important; }
  }
  @media (max-width: 760px) {
    .hp-login-card { grid-template-columns: 1fr !important; max-width: 460px !important; }
    .hp-sidebar { display: none !important; }
    .hp-cards-3 { grid-template-columns: 1fr !important; }
    .hp-statrow { grid-template-columns: 1fr 1fr !important; }
  }
CSS;

arl89_render_app(
	array(
		'title'         => 'Client Portal — ARL-89',
		'indexable'     => false,
		'extra_css'     => $extra_css,
		'babel_scripts' => array(
			'app/tweaks-panel.jsx',
			'app/icons.jsx',
			'app/client-icons.jsx',
			'app/client-data.jsx',
			'app/client-util.jsx',
			'app/client-auth.jsx',
			'app/client-blueprint.jsx',
			'app/client-project.jsx',
			'app/client-dashboard.jsx',
			'app/client-app.jsx',
		),
	)
);
