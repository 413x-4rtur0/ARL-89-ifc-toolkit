<?php
/**
 * Template Name: ARL-89 Public Content
 *
 * WordPress-native public page. Its body is edited with the block editor and
 * rendered as HTML, so search engines and non-JavaScript clients can read it.
 */

if ( ! defined( 'ABSPATH' ) ) {
	exit;
}

$excerpt     = trim( (string) get_post_field( 'post_excerpt', get_queried_object_id() ) );
$description = $excerpt ? $excerpt : 'Servicios de arquitectura, diseño estructural, BIM, VDC y documentación de construcción en Panamá.';

arl89_render_app(
	array(
		'title'          => get_the_title() . ' — Alex Gutiérrez Mora',
		'description'    => $description,
		'editor_content' => true,
		'indexable'      => true,
		'schema'         => arl89_public_schema( is_page( 'services' ) ),
	)
);
