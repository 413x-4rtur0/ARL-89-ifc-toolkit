<?php
/**
 * Template Name: ARL-89 Client Portal (Design Preview)
 *
 * The new "Client Portal" design-canvas template from the HP-23 Design System
 * (templates/client-portal): service requests, messages, account settings.
 * Served as a preview alongside the existing /client-portal/ app — promote it
 * by assigning this template to the client-portal page when ready. Assign to
 * the page with slug "client-portal-preview".
 */

if ( ! defined( 'ABSPATH' ) ) {
	exit;
}

arl89_render_dc_template( 'client-portal', 'ClientPortal.dc.html' );
