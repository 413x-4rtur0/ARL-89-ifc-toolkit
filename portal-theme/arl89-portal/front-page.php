<?php
/**
 * Front page — Alex Gutiérrez Mora CV / Home.
 *
 * Used automatically by WordPress for the site front page. Renders home.jsx
 * (with its data, icons and tweaks-panel dependencies) plus the image-slot web
 * component used by the headshot.
 */

if ( ! defined( 'ABSPATH' ) ) {
	exit;
}

$extra_css = <<<CSS
  .hp-navlinks a:hover { color: var(--amber-500) !important; }
  .hp-headshot { width: 240px; height: 280px; display: block; border: 1px solid var(--border-default); }
  @media (max-width: 940px) {
    .hp-hero-grid { grid-template-columns: 1fr !important; }
    .hp-headshot { width: 200px; height: 230px; }
    .hp-comp-grid { grid-template-columns: repeat(2, 1fr) !important; }
    .hp-two-col { grid-template-columns: 1fr !important; }
    .hp-job-grid { grid-template-columns: 1fr !important; gap: 12px !important; }
    .hp-cta-grid { grid-template-columns: 1fr !important; }
    .hp-navlinks { display: none !important; }
  }
  @media (max-width: 560px) {
    .hp-comp-grid { grid-template-columns: 1fr !important; }
  }
CSS;

arl89_render_app(
	array(
		'title'         => 'Alex Gutiérrez Mora — Structural Architect & BIM Manager',
		'description'   => 'Arquitecto estructural y BIM Manager en Chiriquí, Panamá: diseño arquitectónico y estructural, coordinación BIM/VDC y documentación de construcción.',
		'editor_content' => true,
		'indexable'     => true,
		'schema'        => arl89_public_schema( true ),
		'extra_css'     => $extra_css,
		'head_scripts'  => array( 'image-slot.js' ),
		'babel_scripts' => array(
			'app/tweaks-panel.jsx',
			'app/icons.jsx',
			'app/data.jsx',
			'app/home.jsx',
		),
	)
);
