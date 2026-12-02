<?php
/**
 * Fallback template.
 *
 * The portal only ships three real views (front page + two page templates).
 * Anything else (a stray blog URL, search, 404) lands here: send visitors to
 * the CV front page rather than showing an empty themed page.
 */

if ( ! defined( 'ABSPATH' ) ) {
	exit;
}

wp_safe_redirect( home_url( '/' ) );
exit;
