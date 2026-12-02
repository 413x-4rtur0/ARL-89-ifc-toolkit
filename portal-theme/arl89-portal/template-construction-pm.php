<?php
/**
 * Template Name: ARL-89 Construction PM
 *
 * Construction project-management dashboard from the HP-23 design system
 * (ui_kits/construction-pm): RFIs, site board, schedule. Assign this
 * template to the page with slug "construction-pm".
 */

if ( ! defined( 'ABSPATH' ) ) {
	exit;
}

$extra_css = <<<CSS
  @media (max-width: 920px) {
    .hp-sidebar { display: none !important; }
  }
CSS;

arl89_render_app(
	array(
		'title'         => 'Construction PM — ARL-89',
		'indexable'     => false,
		'extra_css'     => $extra_css,
		'babel_scripts' => array(
			'app/kits/icons.jsx',
			'app/kits/construction-pm.jsx',
			'app/kits/boot-construction-pm.jsx',
		),
	)
);
