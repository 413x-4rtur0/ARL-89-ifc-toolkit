<?php
/**
 * ARL-89 Portal theme — setup and helpers.
 *
 * The three pages are rendered by full-document templates (front-page.php and
 * the two page-templates) that call arl89_render_app() in inc/render-app.php.
 * We deliberately do NOT use get_header()/get_footer(): each page is a
 * standalone React app that owns the whole <html> document.
 */

if ( ! defined( 'ABSPATH' ) ) {
	exit; // No direct access.
}

require_once get_template_directory() . '/inc/render-app.php';
require_once get_template_directory() . '/inc/service-requests.php';

/**
 * Minimal theme setup. We render our own <title>, so title-tag support is left
 * off on purpose to avoid a duplicate title tag.
 */
function arl89_theme_setup() {
	add_theme_support( 'automatic-feed-links' );
	add_theme_support( 'html5', array( 'style', 'script' ) );
}
add_action( 'after_setup_theme', 'arl89_theme_setup' );

/**
 * Absolute URL for a file under the theme's assets/ directory.
 *
 * @param string $rel Path relative to assets/ (e.g. 'app/home.jsx').
 * @return string
 */
function arl89_asset( $rel ) {
	return get_template_directory_uri() . '/assets/' . ltrim( $rel, '/' );
}

/**
 * Base URL of the bundled ARL-89 design system folder.
 *
 * @return string
 */
function arl89_ds_base() {
	static $base = null;
	if ( null !== $base ) {
		return $base;
	}

	$bundles = glob( get_template_directory() . '/assets/_ds/*/_ds_bundle.js' );
	if ( ! empty( $bundles ) ) {
		$folder = basename( dirname( $bundles[0] ) );
		$base   = arl89_asset( '_ds/' . rawurlencode( $folder ) );
		return $base;
	}

	// Preserve a predictable URL when the bundle is missing. The resulting 404
	// is easier to diagnose than a PHP warning, and applying a design ZIP will
	// make discovery succeed on the next request.
	$base = arl89_asset( '_ds/design-system-missing' );
	return $base;
}

/**
 * Permalink for one of the portal pages by slug, with a sensible fallback if
 * the page does not exist yet (e.g. before setup has run).
 *
 * @param string $slug Page slug ('tools-login', 'client-portal', ...).
 * @return string
 */
function arl89_page_url( $slug ) {
	$page = get_page_by_path( $slug );
	if ( $page ) {
		return get_permalink( $page->ID );
	}
	return home_url( '/' . $slug . '/' );
}

/**
 * The runtime URL map injected into every page so the React apps can link
 * across pages through WordPress routing instead of hard-coded .html files.
 *
 * @return array
 */
function arl89_url_map() {
	return array(
		'home'           => home_url( '/' ),
		'services'       => arl89_page_url( 'services' ),
		'login'          => arl89_page_url( 'tools-login' ),
		'clientPortal'   => arl89_page_url( 'client-portal' ),
		'toolsPortal'    => arl89_page_url( 'tools-portal' ),
		'constructionPm' => arl89_page_url( 'construction-pm' ),
		'websitePreview' => arl89_page_url( 'website-preview' ),
		'requestService' => arl89_page_url( 'request-service' ),
		'adminPortal'    => arl89_page_url( 'admin-portal' ),
	);
}

/**
 * Public structured data based only on facts presented by the site.
 *
 * @param bool $include_services Include the public services catalogue.
 * @return array
 */
function arl89_public_schema( $include_services = false ) {
	$home_url   = home_url( '/' );
	$person_id  = $home_url . '#alex-gutierrez-mora';
	$schema     = array(
		'@context' => 'https://schema.org',
		'@graph'   => array(
			array(
				'@type'       => 'WebSite',
				'@id'         => $home_url . '#website',
				'url'         => $home_url,
				'name'        => 'Alex Gutiérrez Mora — Arquitectura, BIM y Construcción',
				'inLanguage'  => array( 'es', 'en' ),
			),
			array(
				'@type'      => 'ProfilePage',
				'@id'        => $home_url . '#profile',
				'url'        => $home_url,
				'name'       => 'Alex Gutiérrez Mora — Arquitecto Estructural y BIM Manager',
				'mainEntity' => array( '@id' => $person_id ),
				'inLanguage' => array( 'es', 'en' ),
			),
			array(
				'@type'       => 'Person',
				'@id'         => $person_id,
				'name'        => 'Alex Arturo Gutiérrez Mora',
				'jobTitle'    => array( 'Arquitecto Estructural', 'BIM Manager' ),
				'url'         => $home_url,
				'address'     => array(
					'@type'          => 'PostalAddress',
					'addressRegion'  => 'Chiriquí',
					'addressCountry' => 'PA',
				),
				'knowsAbout'  => array(
					'Diseño arquitectónico',
					'Diseño estructural',
					'Building Information Modeling (BIM)',
					'Virtual Design and Construction (VDC)',
					'Common Data Environments (CDE)',
					'Documentación de construcción',
					'Permisos y presupuestos de construcción',
					'GIS, topografía y nubes de puntos',
				),
			),
		),
	);

	if ( $include_services ) {
		$service_names = array(
			'Diseño arquitectónico y estructural',
			'Coordinación BIM, VDC y CDE',
			'Planos y documentación de construcción',
			'Permisos, presupuestos y licitaciones',
			'Levantamientos as-built y coordinación de obra',
			'GIS, topografía y procesamiento de nubes de puntos',
		);
		$items = array();
		foreach ( $service_names as $position => $service_name ) {
			$items[] = array(
				'@type'    => 'ListItem',
				'position' => $position + 1,
				'item'     => array(
					'@type'      => 'Service',
					'name'       => $service_name,
					'url'        => arl89_page_url( 'services' ),
					'areaServed' => array( '@type' => 'Country', 'name' => 'Panamá' ),
					'provider'   => array( '@id' => $person_id ),
				),
			);
		}
		$schema['@graph'][] = array(
			'@type'           => 'ItemList',
			'@id'             => arl89_page_url( 'services' ) . '#services',
			'name'            => 'Servicios de arquitectura, BIM y construcción',
			'itemListElement' => $items,
		);
	}

	return $schema;
}

/**
 * Internal application pages must not appear in the public WordPress sitemap.
 * Their templates also emit noindex directives as a second layer.
 */
function arl89_exclude_private_pages_from_sitemap( $args, $post_type ) {
	if ( 'page' !== $post_type ) {
		return $args;
	}

	$private_slugs = array( 'tools-login', 'client-portal', 'tools-portal', 'construction-pm', 'website-preview', 'request-service', 'admin-portal', 'client-portal-preview' );
	$private_ids   = array();
	foreach ( $private_slugs as $slug ) {
		$page = get_page_by_path( $slug );
		if ( $page ) {
			$private_ids[] = (int) $page->ID;
		}
	}
	if ( $private_ids ) {
		$args['post__not_in'] = array_values( array_unique( array_merge( isset( $args['post__not_in'] ) ? (array) $args['post__not_in'] : array(), $private_ids ) ) );
	}
	return $args;
}
add_filter( 'wp_sitemaps_posts_query_args', 'arl89_exclude_private_pages_from_sitemap', 10, 2 );
