<?php
/**
 * Plugin Name: ARL-89 Dynamic Host
 * Description: Makes WordPress home/siteurl follow the host each request comes in
 *   on, so the same site works unchanged over LAN, Tailscale and a public domain
 *   without re-saving the Site Address. Mirrors the old static homepage, which
 *   resolved tool links from window.location.hostname.
 * Author: ARL-89
 * Version: 1.0.0
 *
 * Drop-in (must-use) plugin: lives in wp-content/mu-plugins and loads
 * automatically. Remove the file if you prefer a single fixed canonical domain.
 */

if ( ! defined( 'ABSPATH' ) ) {
	exit;
}

/**
 * Scheme + host for the current request, or null when there is no usable Host
 * header (e.g. WP-CLI / cron), in which case the stored option is used.
 *
 * @return string|null
 */
function arl89_current_base_url() {
	if ( empty( $_SERVER['HTTP_HOST'] ) ) {
		return null;
	}
	$host = wp_unslash( $_SERVER['HTTP_HOST'] );

	// Allow only host[:port] made of safe characters (blocks Host-header tricks).
	if ( ! preg_match( '/^[A-Za-z0-9.\-]+(:[0-9]+)?$/', $host ) ) {
		return null;
	}

	$https = ( ! empty( $_SERVER['HTTPS'] ) && 'off' !== strtolower( $_SERVER['HTTPS'] ) )
		|| ( ! empty( $_SERVER['HTTP_X_FORWARDED_PROTO'] ) && 'https' === strtolower( $_SERVER['HTTP_X_FORWARDED_PROTO'] ) );

	return ( $https ? 'https' : 'http' ) . '://' . $host;
}

// Behind a TLS-terminating proxy (Cloudflare Tunnel), tell WordPress the request
// is HTTPS so generated URLs, cookies and is_ssl() behave correctly.
if ( ! empty( $_SERVER['HTTP_X_FORWARDED_PROTO'] ) && 'https' === strtolower( $_SERVER['HTTP_X_FORWARDED_PROTO'] ) ) {
	$_SERVER['HTTPS'] = 'on';
}

// Override the stored home/siteurl for URL generation (permalinks, asset URLs,
// and the window.ARL89_URLS map the React apps use for cross-page links).
foreach ( array( 'pre_option_home', 'pre_option_siteurl' ) as $arl89_filter ) {
	add_filter(
		$arl89_filter,
		function ( $value ) {
			$base = arl89_current_base_url();
			return ( null !== $base ) ? $base : $value;
		}
	);
}
unset( $arl89_filter );

/**
 * Rebase an already-generated local WordPress URL onto the current request
 * origin while preserving its path, query string and fragment.
 *
 * WordPress defines WP_CONTENT_URL before must-use plugins are loaded. That
 * constant can therefore retain an old LAN address even though home/siteurl
 * are filtered above. Theme and plugin asset helpers inherit the stale origin
 * unless their final URLs are rebased here.
 *
 * @param string $url Generated WordPress URL.
 * @return string
 */
function arl89_rebase_local_url( $url ) {
	$base = arl89_current_base_url();
	if ( null === $base || empty( $url ) ) {
		return $url;
	}

	$parts = wp_parse_url( $url );
	if ( false === $parts || empty( $parts['path'] ) ) {
		return $url;
	}

	$rebased = untrailingslashit( $base ) . '/' . ltrim( $parts['path'], '/' );
	if ( isset( $parts['query'] ) ) {
		$rebased .= '?' . $parts['query'];
	}
	if ( isset( $parts['fragment'] ) ) {
		$rebased .= '#' . $parts['fragment'];
	}

	return $rebased;
}

// Rebase content and theme/plugin URLs whose constants were initialized before
// this must-use plugin loaded. This keeps assets working over LAN hostnames,
// LAN IPs, Tailscale MagicDNS/IPs and HTTPS reverse proxies.
foreach (
	array(
		'content_url',
		'plugins_url',
		'theme_root_uri',
		'template_directory_uri',
		'stylesheet_directory_uri',
	) as $arl89_url_filter
) {
	add_filter( $arl89_url_filter, 'arl89_rebase_local_url' );
}
unset( $arl89_url_filter );
