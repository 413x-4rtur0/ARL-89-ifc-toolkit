<?php
/**
 * Template Name: ARL-89 Request a Service
 *
 * Guided multi-step service-request form (design, blueprints, BIM,
 * inspection, appointment/cita, permits). Submits to the arl89/v1 REST API
 * (inc/service-requests.php) which stores the request and notifies the
 * owner and selected staff roles. Assign to the page with slug
 * "request-service".
 */

if ( ! defined( 'ABSPATH' ) ) {
	exit;
}

$extra_css = <<<CSS
  @media (max-width: 640px) {
    .hp-cards-2 { grid-template-columns: 1fr !important; }
  }
CSS;

arl89_render_app(
	array(
		'title'         => 'Request a service — ARL-89',
		'indexable'     => false,
		'extra_css'     => $extra_css,
		'babel_scripts' => array(
			'app/kits/icons.jsx',
			'app/service-request.jsx',
			'app/boot-service-request.jsx',
		),
	)
);
