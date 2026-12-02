<?php
/**
 * ARL-89 service requests.
 *
 * Clients submit a guided request (design, blueprints, BIM, inspection,
 * appointment/cita, permits, …) from the /request-service/ page. Each request
 * is stored as a private custom post and surfaced to the owner and selected
 * user roles through an admin-bar counter, a dashboard widget and a
 * best-effort email.
 *
 * REST API (namespace arl89/v1):
 *   POST /service-requests            public submit (rate-limited, honeypot)
 *   GET  /service-requests            latest requests + unread count (staff)
 *   POST /service-requests/<id>/read  mark one request read (staff)
 */

if ( ! defined( 'ABSPATH' ) ) {
	exit;
}

const ARL89_SR_CPT = 'arl89_service_req';

/**
 * Service types offered on the request form. Single source of truth shared
 * with the front-end via window.ARL89_SERVICE_TYPES.
 */
function arl89_sr_types() {
	return array(
		'design'      => 'Architectural & structural design · Diseño',
		'blueprints'  => 'Blueprints & construction documents · Planos',
		'bim'         => 'BIM / VDC coordination',
		'inspection'  => 'Site inspection / as-built survey · Inspección',
		'appointment' => 'Appointment / consultation · Cita',
		'permits'     => 'Permits, budgets & bids · Permisos y presupuestos',
		'other'       => 'Other / Otro',
	);
}

/**
 * Roles whose users are notified (and may view the notification area) in
 * addition to administrators. Filterable so the owner can widen or narrow it.
 */
function arl89_sr_notify_roles() {
	$roles = get_option( 'arl89_sr_notify_roles', array( 'administrator', 'editor' ) );
	return (array) apply_filters( 'arl89_sr_notify_roles', $roles );
}

/**
 * Can the current user see service-request notifications?
 */
function arl89_sr_user_can_view( $user = null ) {
	$user = $user instanceof WP_User ? $user : wp_get_current_user();
	if ( ! $user || 0 === $user->ID ) {
		return false;
	}
	if ( user_can( $user, 'manage_options' ) ) {
		return true; // Owner/admins always see requests.
	}
	return (bool) array_intersect( arl89_sr_notify_roles(), (array) $user->roles );
}

/**
 * Register the private CPT that stores requests.
 */
function arl89_sr_register_cpt() {
	register_post_type(
		ARL89_SR_CPT,
		array(
			'labels'       => array(
				'name'          => 'Service Requests',
				'singular_name' => 'Service Request',
				'menu_name'     => 'Service Requests',
			),
			'public'       => false,
			'show_ui'      => true,
			'show_in_rest' => false,
			'menu_icon'    => 'dashicons-bell',
			'supports'     => array( 'title', 'editor' ),
			'map_meta_cap' => true,
		)
	);
}
add_action( 'init', 'arl89_sr_register_cpt' );

/**
 * Unread request count for the notification badge.
 */
function arl89_sr_unread_count() {
	$q = new WP_Query(
		array(
			'post_type'      => ARL89_SR_CPT,
			'post_status'    => 'private',
			'meta_key'       => '_arl89_sr_unread',
			'meta_value'     => '1',
			'fields'         => 'ids',
			'posts_per_page' => 100,
			'no_found_rows'  => true,
		)
	);
	return count( $q->posts );
}

// ---------------------------------------------------------------------------
// REST API
// ---------------------------------------------------------------------------

function arl89_sr_register_routes() {
	register_rest_route(
		'arl89/v1',
		'/service-requests',
		array(
			array(
				'methods'             => 'POST',
				'callback'            => 'arl89_sr_rest_create',
				'permission_callback' => '__return_true', // Public form; abuse is limited below.
			),
			array(
				'methods'             => 'GET',
				'callback'            => 'arl89_sr_rest_list',
				'permission_callback' => 'arl89_sr_user_can_view',
			),
		)
	);
	register_rest_route(
		'arl89/v1',
		'/service-requests/(?P<id>\d+)/read',
		array(
			'methods'             => 'POST',
			'callback'            => 'arl89_sr_rest_mark_read',
			'permission_callback' => 'arl89_sr_user_can_view',
		)
	);
}
add_action( 'rest_api_init', 'arl89_sr_register_routes' );

/**
 * Public submit. Honeypot + per-IP rate limit, then store and notify.
 */
function arl89_sr_rest_create( WP_REST_Request $req ) {
	// Honeypot: real clients leave "website" empty.
	if ( '' !== trim( (string) $req->get_param( 'website' ) ) ) {
		return new WP_REST_Response( array( 'ok' => true ), 200 ); // Pretend success to bots.
	}

	// Rate limit: 5 submissions per IP per hour.
	$ip  = isset( $_SERVER['REMOTE_ADDR'] ) ? sanitize_text_field( wp_unslash( $_SERVER['REMOTE_ADDR'] ) ) : 'unknown';
	$key = 'arl89_sr_rl_' . md5( $ip );
	$hits = (int) get_transient( $key );
	if ( $hits >= 5 ) {
		return new WP_Error( 'arl89_sr_rate_limited', 'Too many requests. Please try again later.', array( 'status' => 429 ) );
	}
	set_transient( $key, $hits + 1, HOUR_IN_SECONDS );

	$types = arl89_sr_types();
	$type  = sanitize_key( (string) $req->get_param( 'type' ) );
	if ( ! isset( $types[ $type ] ) ) {
		return new WP_Error( 'arl89_sr_bad_type', 'Unknown service type.', array( 'status' => 400 ) );
	}

	$name    = sanitize_text_field( wp_unslash( (string) $req->get_param( 'name' ) ) );
	$email   = sanitize_email( (string) $req->get_param( 'email' ) );
	$subject = sanitize_text_field( wp_unslash( (string) $req->get_param( 'subject' ) ) );
	$details = sanitize_textarea_field( wp_unslash( (string) $req->get_param( 'details' ) ) );

	if ( '' === $name || ! is_email( $email ) || '' === $subject ) {
		return new WP_Error( 'arl89_sr_missing', 'Name, a valid email and a subject are required.', array( 'status' => 400 ) );
	}

	$meta = array(
		'_arl89_sr_type'           => $type,
		'_arl89_sr_name'           => $name,
		'_arl89_sr_email'          => $email,
		'_arl89_sr_phone'          => sanitize_text_field( wp_unslash( (string) $req->get_param( 'phone' ) ) ),
		'_arl89_sr_location'       => sanitize_text_field( wp_unslash( (string) $req->get_param( 'location' ) ) ),
		'_arl89_sr_timeline'       => sanitize_text_field( wp_unslash( (string) $req->get_param( 'timeline' ) ) ),
		'_arl89_sr_budget'         => sanitize_text_field( wp_unslash( (string) $req->get_param( 'budget' ) ) ),
		'_arl89_sr_preferred_date' => sanitize_text_field( wp_unslash( (string) $req->get_param( 'preferred_date' ) ) ),
		'_arl89_sr_unread'         => '1',
	);

	$post_id = wp_insert_post(
		array(
			'post_type'    => ARL89_SR_CPT,
			'post_status'  => 'private',
			'post_title'   => sprintf( '[%s] %s — %s', $type, $subject, $name ),
			'post_content' => $details,
			'meta_input'   => $meta,
		),
		true
	);
	if ( is_wp_error( $post_id ) ) {
		return new WP_Error( 'arl89_sr_save_failed', 'Could not save the request.', array( 'status' => 500 ) );
	}

	arl89_sr_notify( $post_id, $type, $name, $email, $subject, $details, $meta );
	arl89_sr_create_kanboard_task( $post_id, $type, $name, $email, $subject, $details, $meta );

	return new WP_REST_Response(
		array(
			'ok'        => true,
			'id'        => (int) $post_id,
			'reference' => sprintf( 'SR-%04d', (int) $post_id ),
		),
		201
	);
}

/**
 * Email the owner (admin address) plus every user in the notify roles.
 */
function arl89_sr_notify( $post_id, $type, $name, $email, $subject, $details, $meta ) {
	$types      = arl89_sr_types();
	$recipients = array( get_option( 'admin_email' ) );
	foreach ( get_users( array( 'role__in' => arl89_sr_notify_roles(), 'fields' => 'all' ) ) as $user ) {
		$recipients[] = $user->user_email;
	}
	$recipients = array_unique( array_filter( $recipients, 'is_email' ) );

	$lines = array(
		'New service request ' . sprintf( 'SR-%04d', (int) $post_id ),
		'Service:  ' . ( isset( $types[ $type ] ) ? $types[ $type ] : $type ),
		'From:     ' . $name . ' <' . $email . '>',
		'Phone:    ' . $meta['_arl89_sr_phone'],
		'Location: ' . $meta['_arl89_sr_location'],
		'Preferred date: ' . $meta['_arl89_sr_preferred_date'],
		'Timeline: ' . $meta['_arl89_sr_timeline'],
		'Budget:   ' . $meta['_arl89_sr_budget'],
		'',
		$details,
		'',
		'Review: ' . admin_url( 'edit.php?post_type=' . ARL89_SR_CPT ),
	);

	// Best effort — the container may have no mailer; the admin-bar badge and
	// dashboard widget are the reliable notification surface.
	wp_mail( $recipients, '[ARL-89] New service request: ' . $subject, implode( "\n", $lines ) );
}

/**
 * Mirror the request as a Kanboard task so it lands on the site board.
 *
 * Configured by setup-wordpress-pages.sh via the "arl89_kanboard" option:
 * array( 'url' => 'http://<host>:8060/jsonrpc.php', 'token' => <api token>,
 * 'project_id' => <int> ). Best effort — a Kanboard outage must never block
 * the client's submission.
 */
function arl89_sr_create_kanboard_task( $post_id, $type, $name, $email, $subject, $details, $meta ) {
	$cfg = get_option( 'arl89_kanboard', array() );
	if ( empty( $cfg['url'] ) || empty( $cfg['token'] ) || empty( $cfg['project_id'] ) ) {
		return;
	}

	$types       = arl89_sr_types();
	$description = implode(
		"\n",
		array(
			'**Service:** ' . ( isset( $types[ $type ] ) ? $types[ $type ] : $type ),
			'**Client:** ' . $name . ' <' . $email . '>' . ( $meta['_arl89_sr_phone'] ? ' · ' . $meta['_arl89_sr_phone'] : '' ),
			$meta['_arl89_sr_location'] ? '**Location:** ' . $meta['_arl89_sr_location'] : '',
			$meta['_arl89_sr_preferred_date'] ? '**Preferred date:** ' . $meta['_arl89_sr_preferred_date'] : '',
			$meta['_arl89_sr_timeline'] ? '**Timeline:** ' . $meta['_arl89_sr_timeline'] : '',
			$meta['_arl89_sr_budget'] ? '**Budget:** ' . $meta['_arl89_sr_budget'] : '',
			'',
			$details,
			'',
			'WordPress: ' . admin_url( 'post.php?post=' . $post_id . '&action=edit' ),
		)
	);

	$response = wp_remote_post(
		$cfg['url'],
		array(
			'timeout' => 5,
			'headers' => array(
				'Content-Type'  => 'application/json',
				'Authorization' => 'Basic ' . base64_encode( 'jsonrpc:' . $cfg['token'] ),
			),
			'body'    => wp_json_encode(
				array(
					'jsonrpc' => '2.0',
					'method'  => 'createTask',
					'id'      => (int) $post_id,
					'params'  => array(
						'title'       => sprintf( 'SR-%04d · %s', (int) $post_id, $subject ),
						'project_id'  => (int) $cfg['project_id'],
						'description' => $description,
						'tags'        => array( 'service-request', $type ),
					),
				)
			),
		)
	);

	if ( ! is_wp_error( $response ) ) {
		$body = json_decode( wp_remote_retrieve_body( $response ), true );
		if ( isset( $body['result'] ) && $body['result'] ) {
			update_post_meta( $post_id, '_arl89_sr_kanboard_task', (int) $body['result'] );
		}
	}
}

/**
 * Staff list: latest requests plus the unread count.
 */
function arl89_sr_rest_list( WP_REST_Request $req ) {
	$posts = get_posts(
		array(
			'post_type'      => ARL89_SR_CPT,
			'post_status'    => 'private',
			'posts_per_page' => min( 50, max( 1, (int) ( $req->get_param( 'per_page' ) ?: 20 ) ) ),
			'orderby'        => 'date',
			'order'          => 'DESC',
		)
	);
	$items = array();
	foreach ( $posts as $p ) {
		$items[] = array(
			'id'             => $p->ID,
			'reference'      => sprintf( 'SR-%04d', $p->ID ),
			'title'          => $p->post_title,
			'details'        => $p->post_content,
			'date'           => get_post_time( 'c', true, $p ),
			'unread'         => '1' === get_post_meta( $p->ID, '_arl89_sr_unread', true ),
			'type'           => get_post_meta( $p->ID, '_arl89_sr_type', true ),
			'name'           => get_post_meta( $p->ID, '_arl89_sr_name', true ),
			'email'          => get_post_meta( $p->ID, '_arl89_sr_email', true ),
			'phone'          => get_post_meta( $p->ID, '_arl89_sr_phone', true ),
			'location'       => get_post_meta( $p->ID, '_arl89_sr_location', true ),
			'timeline'       => get_post_meta( $p->ID, '_arl89_sr_timeline', true ),
			'budget'         => get_post_meta( $p->ID, '_arl89_sr_budget', true ),
			'preferred_date' => get_post_meta( $p->ID, '_arl89_sr_preferred_date', true ),
		);
	}
	return new WP_REST_Response(
		array(
			'unread' => arl89_sr_unread_count(),
			'items'  => $items,
		),
		200
	);
}

function arl89_sr_rest_mark_read( WP_REST_Request $req ) {
	$id   = (int) $req['id'];
	$post = get_post( $id );
	if ( ! $post || ARL89_SR_CPT !== $post->post_type ) {
		return new WP_Error( 'arl89_sr_not_found', 'No such request.', array( 'status' => 404 ) );
	}
	delete_post_meta( $id, '_arl89_sr_unread' );
	return new WP_REST_Response( array( 'ok' => true, 'unread' => arl89_sr_unread_count() ), 200 );
}

// ---------------------------------------------------------------------------
// Notification area: admin-bar badge + dashboard widget
// ---------------------------------------------------------------------------

function arl89_sr_admin_bar( WP_Admin_Bar $bar ) {
	if ( ! arl89_sr_user_can_view() ) {
		return;
	}
	$unread = arl89_sr_unread_count();
	$bar->add_node(
		array(
			'id'    => 'arl89-service-requests',
			'title' => $unread > 0
				? sprintf( '🔔 Service requests <span class="ab-label" style="background:#d63638;border-radius:9px;padding:1px 7px;margin-left:4px;color:#fff;">%d</span>', $unread )
				: '🔔 Service requests',
			'href'  => admin_url( 'edit.php?post_type=' . ARL89_SR_CPT ),
		)
	);
}
add_action( 'admin_bar_menu', 'arl89_sr_admin_bar', 80 );

function arl89_sr_dashboard_widget() {
	if ( ! arl89_sr_user_can_view() ) {
		return;
	}
	wp_add_dashboard_widget( 'arl89_sr_widget', '🔔 Service requests', 'arl89_sr_render_widget' );
}
add_action( 'wp_dashboard_setup', 'arl89_sr_dashboard_widget' );

function arl89_sr_render_widget() {
	$types = arl89_sr_types();
	$posts = get_posts(
		array(
			'post_type'      => ARL89_SR_CPT,
			'post_status'    => 'private',
			'posts_per_page' => 8,
		)
	);
	if ( ! $posts ) {
		echo '<p>No service requests yet.</p>';
		return;
	}
	echo '<ul style="margin:0;">';
	foreach ( $posts as $p ) {
		$unread = '1' === get_post_meta( $p->ID, '_arl89_sr_unread', true );
		$type   = get_post_meta( $p->ID, '_arl89_sr_type', true );
		printf(
			'<li style="margin-bottom:8px;%s"><a href="%s">%s</a><br><small>%s · %s</small></li>',
			$unread ? 'font-weight:600;' : '',
			esc_url( get_edit_post_link( $p->ID ) ),
			esc_html( ( $unread ? '● ' : '' ) . $p->post_title ),
			esc_html( isset( $types[ $type ] ) ? $types[ $type ] : $type ),
			esc_html( get_the_date( '', $p ) )
		);
	}
	echo '</ul>';
	printf(
		'<p><a class="button" href="%s">View all</a></p>',
		esc_url( admin_url( 'edit.php?post_type=' . ARL89_SR_CPT ) )
	);
}

/**
 * Mark a request read when the owner opens it in the editor.
 */
function arl89_sr_mark_read_on_edit() {
	$screen = function_exists( 'get_current_screen' ) ? get_current_screen() : null;
	if ( $screen && 'post' === $screen->base && ARL89_SR_CPT === $screen->post_type && isset( $_GET['post'] ) ) {
		delete_post_meta( (int) $_GET['post'], '_arl89_sr_unread' );
	}
}
add_action( 'current_screen', 'arl89_sr_mark_read_on_edit' );
