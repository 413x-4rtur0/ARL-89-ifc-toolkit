<?php
/**
 * Template Name: ARL-89 Tools Login
 *
 * Owner sign-in gateway into the self-hosted stack (login.jsx). Assign this
 * template to the page with slug "tools-login".
 */

if ( ! defined( 'ABSPATH' ) ) {
	exit;
}

$extra_css = <<<CSS
  @media (max-width: 760px) {
    .hp-login-card { grid-template-columns: 1fr !important; max-width: 460px !important; }
    .hp-portal-grid { grid-template-columns: 1fr !important; }
  }
CSS;

arl89_render_app(
	array(
		'title'         => 'Sign in — ARL-89 Tools Portal',
		'indexable'     => false,
		'dev_account'   => true,
		'extra_css'     => $extra_css,
		'babel_scripts' => array(
			'app/icons.jsx',
			'app/client-icons.jsx',
			'app/data.jsx',
			'app/client-data.jsx',
			'app/client-util.jsx',
			'app/report-data.jsx',
			'app/report-portal.jsx',
			'app/login.jsx',
		),
	)
);
