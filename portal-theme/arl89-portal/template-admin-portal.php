<?php
/**
 * Template Name: ARL-89 Admin Portal (Design)
 *
 * The "Admin Portal" design-canvas template from the HP-23 Design System
 * (templates/admin-portal): client requests, messages inbox, account &
 * tools-login settings. Currently the design prototype with sample data —
 * wiring it to the arl89/v1 service-request API is the next step. Assign to
 * the page with slug "admin-portal".
 */

if ( ! defined( 'ABSPATH' ) ) {
	exit;
}

arl89_render_dc_template( 'admin-portal', 'AdminPortal.dc.html' );
