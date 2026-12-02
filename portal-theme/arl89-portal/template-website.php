<?php
/**
 * Template Name: ARL-89 Website (Design System)
 *
 * Public marketing site from the HP-23 design system (ui_kits/website):
 * hero, services, project portfolio, CTA. Served as a preview page at
 * /website-preview/ — promote it to the front page from Settings →
 * Reading (or by pointing page_on_front at it) when ready.
 */

if ( ! defined( 'ABSPATH' ) ) {
	exit;
}

$extra_css = <<<CSS
  @media (max-width: 920px) {
    .hp-cards-2 { grid-template-columns: 1fr !important; }
    .hp-cards-3 { grid-template-columns: 1fr !important; }
  }
CSS;

arl89_render_app(
	array(
		'title'         => 'ARL-89 — We build it. We host it.',
		'indexable'     => false,
		'extra_css'     => $extra_css,
		'babel_scripts' => array(
			'app/kits/icons.jsx',
			'app/kits/website.jsx',
			'app/kits/boot-website.jsx',
		),
	)
);
