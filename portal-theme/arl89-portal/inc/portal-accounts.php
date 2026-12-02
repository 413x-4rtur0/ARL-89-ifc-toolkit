<?php
/**
 * ARL-89 Portal accounts — real, server-persisted replacement for the
 * localStorage-only staff/client demo that shipped with the design prototype
 * (tools-login's AccessControl/UsersPanel, client-portal's ClientAuth).
 *
 * Two separate account systems, both independent of wp-admin logins:
 *
 *  - "Staff" accounts (owner + managers) sign in at /tools-login/. Stored in
 *    the `arl89_staff_accounts` option. The owner account bootstraps from the
 *    ARL89_DEV_USER / ARL89_DEV_PASSWORD env vars the theme already exposes
 *    as window.ARL89_DEV_ACCOUNT (see inc/render-app.php).
 *  - "Client" accounts are real WordPress users with the arl89_client role,
 *    created by staff. Their portal visibility flags live in the
 *    `arl89_access` user meta key (replaces the old ACCESS_DEFAULTS demo).
 *
 * Both flows authenticate over REST (arl89/v1) and hand back a signed,
 * expiring bearer token (HMAC-SHA256 over a JSON payload, keyed off WP's own
 * auth salt) instead of a WordPress cookie — the portal pages are decoupled
 * SPAs loaded outside /wp-admin/, so there is no cookie/nonce to reuse.
 *
 * Messages (admin <-> client "comments") are stored as a private CPT,
 * one post per message, threaded by the client's user ID.
 */

if ( ! defined( 'ABSPATH' ) ) {
	exit;
}

const ARL89_CLIENT_ROLE   = 'arl89_client';
const ARL89_STAFF_OPTION  = 'arl89_staff_accounts';
const ARL89_MSG_CPT       = 'arl89_message';
const ARL89_ACCESS_META   = 'arl89_access';
const ARL89_TOKEN_TTL     = 30 * DAY_IN_SECONDS;

/**
 * Sections/tabs the owner can show or hide per client. Mirrors the shape the
 * front-end already expects from the design prototype (client-util.jsx).
 */
function arl89_pa_access_defaults() {
	return array(
		'navProjects' => true,
		'navBilling'  => true,
		'navServices' => true,
		'navMessages' => true,
		'tabOverview' => true,
		'tabDesign'   => true,
		'tabBudget'   => true,
		'tabBilling'  => true,
		'tabDocs'     => true,
		'tabActivity' => true,
	);
}

// ---------------------------------------------------------------------------
// Setup: client role + message CPT
// ---------------------------------------------------------------------------

function arl89_pa_ensure_role() {
	if ( ! get_role( ARL89_CLIENT_ROLE ) ) {
		add_role( ARL89_CLIENT_ROLE, 'ARL-89 Client', array( 'read' => true ) );
	}
}
add_action( 'init', 'arl89_pa_ensure_role' );

function arl89_pa_register_message_cpt() {
	register_post_type(
		ARL89_MSG_CPT,
		array(
			'labels'       => array( 'name' => 'Portal Messages', 'singular_name' => 'Portal Message' ),
			'public'       => false,
			'show_ui'      => false,
			'show_in_rest' => false,
			'supports'     => array( 'editor', 'author' ),
			'map_meta_cap' => true,
		)
	);
}
add_action( 'init', 'arl89_pa_register_message_cpt' );

// ---------------------------------------------------------------------------
// Signed bearer tokens (aud "staff" | "client")
// ---------------------------------------------------------------------------

function arl89_pa_token_secret() {
	return wp_salt( 'auth' );
}

/**
 * @param string $aud     'staff' or 'client'.
 * @param array  $payload Arbitrary claims (must include a stable identifier).
 * @return string
 */
function arl89_pa_make_token( $aud, array $payload ) {
	$payload['aud'] = $aud;
	$payload['exp'] = time() + ARL89_TOKEN_TTL;
	$body = rtrim( strtr( base64_encode( wp_json_encode( $payload ) ), '+/', '-_' ), '=' );
	$sig  = rtrim( strtr( base64_encode( hash_hmac( 'sha256', $body, arl89_pa_token_secret(), true ) ), '+/', '-_' ), '=' );
	return $body . '.' . $sig;
}

/**
 * @param string $token
 * @param string $aud   Expected audience.
 * @return array|null Decoded payload, or null if missing/expired/tampered.
 */
function arl89_pa_verify_token( $token, $aud ) {
	if ( empty( $token ) || false === strpos( $token, '.' ) ) {
		return null;
	}
	list( $body, $sig ) = explode( '.', $token, 2 );
	$expected = rtrim( strtr( base64_encode( hash_hmac( 'sha256', $body, arl89_pa_token_secret(), true ) ), '+/', '-_' ), '=' );
	if ( ! hash_equals( $expected, $sig ) ) {
		return null;
	}
	$json = base64_decode( strtr( $body, '-_', '+/' ), true );
	$payload = $json ? json_decode( $json, true ) : null;
	if ( ! is_array( $payload ) || ( $payload['aud'] ?? '' ) !== $aud ) {
		return null;
	}
	if ( ! isset( $payload['exp'] ) || time() > (int) $payload['exp'] ) {
		return null;
	}
	return $payload;
}

/**
 * Bearer token from the Authorization header, whichever audience it claims.
 */
function arl89_pa_bearer_from_request( WP_REST_Request $req ) {
	$header = $req->get_header( 'authorization' );
	if ( ! $header || 0 !== stripos( $header, 'Bearer ' ) ) {
		return '';
	}
	return trim( substr( $header, 7 ) );
}

function arl89_pa_current_staff( WP_REST_Request $req ) {
	return arl89_pa_verify_token( arl89_pa_bearer_from_request( $req ), 'staff' );
}

function arl89_pa_current_client( WP_REST_Request $req ) {
	return arl89_pa_verify_token( arl89_pa_bearer_from_request( $req ), 'client' );
}

/**
 * Permission callback: a valid staff token, OR a real wp-admin session with
 * manage_options (so the existing WordPress dashboard keeps working too).
 */
function arl89_pa_require_staff( WP_REST_Request $req ) {
	if ( arl89_pa_current_staff( $req ) ) {
		return true;
	}
	return current_user_can( 'manage_options' );
}

/**
 * Staff permission that also allows managers flagged canManageAccess, in
 * addition to the owner role and real wp-admins.
 */
function arl89_pa_require_staff_manager( WP_REST_Request $req ) {
	$claims = arl89_pa_current_staff( $req );
	if ( $claims ) {
		return 'owner' === ( $claims['role'] ?? '' ) || ! empty( $claims['canManageAccess'] );
	}
	return current_user_can( 'manage_options' );
}

// ---------------------------------------------------------------------------
// Staff accounts (owner + managers) — option-backed
// ---------------------------------------------------------------------------

/**
 * Lazily seeds the owner account from ARL89_DEV_USER / ARL89_DEV_PASSWORD the
 * first time staff accounts are read, so a fresh install keeps working with
 * zero setup (mirrors window.ARL89_DEV_ACCOUNT already injected per-request).
 */
function arl89_pa_get_staff_accounts() {
	$accounts = get_option( ARL89_STAFF_OPTION, null );
	if ( is_array( $accounts ) && ! empty( $accounts ) ) {
		return $accounts;
	}
	$dev_user = (string) getenv( 'ARL89_DEV_USER' );
	$dev_pass = (string) getenv( 'ARL89_DEV_PASSWORD' );
	if ( '' === $dev_user || '' === $dev_pass ) {
		return array();
	}
	$accounts = array(
		array(
			'username'        => $dev_user,
			'passHash'        => wp_hash_password( $dev_pass ),
			'name'            => 'Owner',
			'role'            => 'owner',
			'tools'           => array( 'wordpress', 'redmine', 'kanboard', 'dolibarr', 'panamacompra' ),
			'canManageAccess' => true,
		),
	);
	update_option( ARL89_STAFF_OPTION, $accounts, false );
	return $accounts;
}

function arl89_pa_save_staff_accounts( array $accounts ) {
	update_option( ARL89_STAFF_OPTION, $accounts, false );
}

function arl89_pa_find_staff_by_username( $username ) {
	foreach ( arl89_pa_get_staff_accounts() as $acc ) {
		if ( strtolower( $acc['username'] ) === strtolower( $username ) ) {
			return $acc;
		}
	}
	return null;
}

/**
 * Strip the password hash before a staff account leaves the server.
 */
function arl89_pa_public_staff( array $acc ) {
	unset( $acc['passHash'] );
	return $acc;
}

// ---------------------------------------------------------------------------
// Client access flags (real per-client visibility control)
// ---------------------------------------------------------------------------

function arl89_pa_get_client_access( $user_id ) {
	$raw = get_user_meta( $user_id, ARL89_ACCESS_META, true );
	$saved = is_string( $raw ) && $raw ? json_decode( $raw, true ) : array();
	if ( ! is_array( $saved ) ) {
		$saved = array();
	}
	return array_merge( arl89_pa_access_defaults(), $saved );
}

function arl89_pa_set_client_access( $user_id, array $access ) {
	$clean = array();
	foreach ( arl89_pa_access_defaults() as $key => $default ) {
		$clean[ $key ] = ! empty( $access[ $key ] );
	}
	update_user_meta( $user_id, ARL89_ACCESS_META, wp_json_encode( $clean ) );
	return $clean;
}

function arl89_pa_public_client( WP_User $user ) {
	return array(
		'id'     => $user->ID,
		'username' => $user->user_login,
		'name'   => $user->display_name ?: $user->user_login,
		'email'  => $user->user_email,
		'access' => arl89_pa_get_client_access( $user->ID ),
	);
}

// ---------------------------------------------------------------------------
// REST routes
// ---------------------------------------------------------------------------

function arl89_pa_register_routes() {
	// ---- staff auth ----
	register_rest_route( 'arl89/v1', '/staff-login', array(
		'methods'             => 'POST',
		'callback'            => 'arl89_pa_rest_staff_login',
		'permission_callback' => '__return_true',
	) );
	register_rest_route( 'arl89/v1', '/staff-session', array(
		'methods'             => 'GET',
		'callback'            => 'arl89_pa_rest_staff_session',
		'permission_callback' => 'arl89_pa_require_staff',
	) );
	register_rest_route( 'arl89/v1', '/staff-accounts', array(
		array(
			'methods'             => 'GET',
			'callback'            => 'arl89_pa_rest_staff_list',
			'permission_callback' => 'arl89_pa_require_staff_manager',
		),
		array(
			'methods'             => 'POST',
			'callback'            => 'arl89_pa_rest_staff_create',
			'permission_callback' => 'arl89_pa_require_staff_manager',
		),
	) );
	register_rest_route( 'arl89/v1', '/staff-accounts/(?P<username>[^/]+)', array(
		'methods'             => 'DELETE',
		'callback'            => 'arl89_pa_rest_staff_delete',
		'permission_callback' => 'arl89_pa_require_staff_manager',
	) );

	// ---- clients (managed by staff) ----
	register_rest_route( 'arl89/v1', '/clients', array(
		array(
			'methods'             => 'GET',
			'callback'            => 'arl89_pa_rest_clients_list',
			'permission_callback' => 'arl89_pa_require_staff',
		),
		array(
			'methods'             => 'POST',
			'callback'            => 'arl89_pa_rest_clients_create',
			'permission_callback' => 'arl89_pa_require_staff',
		),
	) );
	register_rest_route( 'arl89/v1', '/clients/(?P<id>\d+)/access', array(
		'methods'             => 'POST',
		'callback'            => 'arl89_pa_rest_client_set_access',
		'permission_callback' => 'arl89_pa_require_staff',
	) );
	register_rest_route( 'arl89/v1', '/clients/(?P<id>\d+)/reset-password', array(
		'methods'             => 'POST',
		'callback'            => 'arl89_pa_rest_client_reset_password',
		'permission_callback' => 'arl89_pa_require_staff',
	) );
	register_rest_route( 'arl89/v1', '/clients/(?P<id>\d+)', array(
		'methods'             => 'DELETE',
		'callback'            => 'arl89_pa_rest_client_delete',
		'permission_callback' => 'arl89_pa_require_staff',
	) );

	// ---- client auth ----
	register_rest_route( 'arl89/v1', '/client-login', array(
		'methods'             => 'POST',
		'callback'            => 'arl89_pa_rest_client_login',
		'permission_callback' => '__return_true',
	) );
	register_rest_route( 'arl89/v1', '/client-session', array(
		'methods'             => 'GET',
		'callback'            => 'arl89_pa_rest_client_session',
		'permission_callback' => '__return_true',
	) );

	// ---- messages (comments) ----
	register_rest_route( 'arl89/v1', '/messages/threads', array(
		'methods'             => 'GET',
		'callback'            => 'arl89_pa_rest_message_threads',
		'permission_callback' => 'arl89_pa_require_staff',
	) );
	register_rest_route( 'arl89/v1', '/messages', array(
		array(
			'methods'             => 'GET',
			'callback'            => 'arl89_pa_rest_messages_list',
			'permission_callback' => '__return_true',
		),
		array(
			'methods'             => 'POST',
			'callback'            => 'arl89_pa_rest_messages_create',
			'permission_callback' => '__return_true',
		),
	) );
}
add_action( 'rest_api_init', 'arl89_pa_register_routes' );

// ---- staff handlers ----

function arl89_pa_rest_staff_login( WP_REST_Request $req ) {
	$username = sanitize_text_field( (string) $req->get_param( 'username' ) );
	$password = (string) $req->get_param( 'password' );
	$acc = arl89_pa_find_staff_by_username( $username );
	if ( ! $acc || ! wp_check_password( $password, $acc['passHash'] ) ) {
		return new WP_Error( 'arl89_pa_bad_login', 'Invalid username or password.', array( 'status' => 401 ) );
	}
	$public = arl89_pa_public_staff( $acc );
	$token  = arl89_pa_make_token( 'staff', array(
		'username'        => $acc['username'],
		'role'            => $acc['role'],
		'tools'           => $acc['tools'],
		'canManageAccess' => ! empty( $acc['canManageAccess'] ),
	) );
	return new WP_REST_Response( array( 'ok' => true, 'token' => $token, 'account' => $public ), 200 );
}

function arl89_pa_rest_staff_session( WP_REST_Request $req ) {
	$claims = arl89_pa_current_staff( $req );
	if ( ! $claims ) {
		// A real wp-admin session with manage_options but no staff token: report
		// a synthetic owner-equivalent account so the admin app still works.
		return new WP_REST_Response( array( 'ok' => true, 'account' => array(
			'username' => wp_get_current_user()->user_login,
			'name'     => wp_get_current_user()->display_name,
			'role'     => 'owner',
			'tools'    => array( 'wordpress', 'redmine', 'kanboard', 'dolibarr', 'panamacompra' ),
			'canManageAccess' => true,
		) ), 200 );
	}
	$acc = arl89_pa_find_staff_by_username( $claims['username'] );
	if ( ! $acc ) {
		return new WP_Error( 'arl89_pa_gone', 'Account no longer exists.', array( 'status' => 401 ) );
	}
	return new WP_REST_Response( array( 'ok' => true, 'account' => arl89_pa_public_staff( $acc ) ), 200 );
}

function arl89_pa_rest_staff_list( WP_REST_Request $req ) {
	$accounts = array_map( 'arl89_pa_public_staff', arl89_pa_get_staff_accounts() );
	return new WP_REST_Response( array( 'ok' => true, 'accounts' => array_values( $accounts ) ), 200 );
}

function arl89_pa_rest_staff_create( WP_REST_Request $req ) {
	$username = sanitize_text_field( (string) $req->get_param( 'username' ) );
	$password = (string) $req->get_param( 'password' );
	$name     = sanitize_text_field( (string) $req->get_param( 'name' ) ) ?: $username;
	$tools    = array_map( 'sanitize_key', (array) $req->get_param( 'tools' ) );
	$can_mgr  = ! empty( $req->get_param( 'canManageAccess' ) );

	if ( '' === $username || '' === $password ) {
		return new WP_Error( 'arl89_pa_missing', 'Username and password are required.', array( 'status' => 400 ) );
	}
	if ( arl89_pa_find_staff_by_username( $username ) ) {
		return new WP_Error( 'arl89_pa_exists', 'That username is already in use.', array( 'status' => 409 ) );
	}

	$accounts   = arl89_pa_get_staff_accounts();
	$accounts[] = array(
		'username'        => $username,
		'passHash'        => wp_hash_password( $password ),
		'name'            => $name,
		'role'            => 'manager',
		'tools'           => $tools,
		'canManageAccess' => $can_mgr,
	);
	arl89_pa_save_staff_accounts( $accounts );
	return new WP_REST_Response( array( 'ok' => true, 'accounts' => array_map( 'arl89_pa_public_staff', $accounts ) ), 201 );
}

function arl89_pa_rest_staff_delete( WP_REST_Request $req ) {
	$username = (string) $req['username'];
	$accounts = arl89_pa_get_staff_accounts();
	$next = array_values( array_filter( $accounts, function ( $a ) use ( $username ) {
		return strtolower( $a['username'] ) !== strtolower( $username ) || 'owner' === $a['role'];
	} ) );
	arl89_pa_save_staff_accounts( $next );
	return new WP_REST_Response( array( 'ok' => true, 'accounts' => array_map( 'arl89_pa_public_staff', $next ) ), 200 );
}

// ---- client-management handlers (called by staff) ----

function arl89_pa_rest_clients_list( WP_REST_Request $req ) {
	$users = get_users( array( 'role' => ARL89_CLIENT_ROLE ) );
	return new WP_REST_Response( array( 'ok' => true, 'clients' => array_map( 'arl89_pa_public_client', $users ) ), 200 );
}

function arl89_pa_rest_clients_create( WP_REST_Request $req ) {
	$username = sanitize_user( (string) $req->get_param( 'username' ) );
	$password = (string) $req->get_param( 'password' );
	$name     = sanitize_text_field( (string) $req->get_param( 'name' ) ) ?: $username;
	$email    = sanitize_email( (string) $req->get_param( 'email' ) );

	if ( '' === $username || '' === $password || ! is_email( $email ) ) {
		return new WP_Error( 'arl89_pa_missing', 'Username, password and a valid email are required.', array( 'status' => 400 ) );
	}
	if ( username_exists( $username ) || email_exists( $email ) ) {
		return new WP_Error( 'arl89_pa_exists', 'That username or email is already registered.', array( 'status' => 409 ) );
	}

	$user_id = wp_insert_user( array(
		'user_login'   => $username,
		'user_pass'    => $password,
		'user_email'   => $email,
		'display_name' => $name,
		'role'         => ARL89_CLIENT_ROLE,
	) );
	if ( is_wp_error( $user_id ) ) {
		return new WP_Error( 'arl89_pa_create_failed', $user_id->get_error_message(), array( 'status' => 500 ) );
	}
	arl89_pa_set_client_access( $user_id, arl89_pa_access_defaults() );
	return new WP_REST_Response( array( 'ok' => true, 'client' => arl89_pa_public_client( get_user_by( 'id', $user_id ) ) ), 201 );
}

function arl89_pa_rest_client_set_access( WP_REST_Request $req ) {
	$id = (int) $req['id'];
	$user = get_user_by( 'id', $id );
	if ( ! $user || ! in_array( ARL89_CLIENT_ROLE, $user->roles, true ) ) {
		return new WP_Error( 'arl89_pa_not_found', 'No such client.', array( 'status' => 404 ) );
	}
	$access = (array) $req->get_param( 'access' );
	$saved  = arl89_pa_set_client_access( $id, $access );
	return new WP_REST_Response( array( 'ok' => true, 'access' => $saved ), 200 );
}

function arl89_pa_rest_client_reset_password( WP_REST_Request $req ) {
	$id = (int) $req['id'];
	$user = get_user_by( 'id', $id );
	if ( ! $user || ! in_array( ARL89_CLIENT_ROLE, $user->roles, true ) ) {
		return new WP_Error( 'arl89_pa_not_found', 'No such client.', array( 'status' => 404 ) );
	}
	$password = (string) $req->get_param( 'password' );
	if ( strlen( $password ) < 8 ) {
		return new WP_Error( 'arl89_pa_weak', 'Password must be at least 8 characters.', array( 'status' => 400 ) );
	}
	wp_set_password( $password, $id );
	return new WP_REST_Response( array( 'ok' => true ), 200 );
}

function arl89_pa_rest_client_delete( WP_REST_Request $req ) {
	$id = (int) $req['id'];
	$user = get_user_by( 'id', $id );
	if ( ! $user || ! in_array( ARL89_CLIENT_ROLE, $user->roles, true ) ) {
		return new WP_Error( 'arl89_pa_not_found', 'No such client.', array( 'status' => 404 ) );
	}
	require_once ABSPATH . 'wp-admin/includes/user.php';
	wp_delete_user( $id );
	return new WP_REST_Response( array( 'ok' => true ), 200 );
}

// ---- client auth handlers ----

function arl89_pa_rest_client_login( WP_REST_Request $req ) {
	$username = sanitize_text_field( (string) $req->get_param( 'username' ) );
	$password = (string) $req->get_param( 'password' );
	if ( '' === $username || '' === $password ) {
		return new WP_Error( 'arl89_pa_missing', 'Email/username and password are required.', array( 'status' => 400 ) );
	}
	$user = wp_authenticate( $username, $password );
	if ( is_wp_error( $user ) || ! in_array( ARL89_CLIENT_ROLE, $user->roles, true ) ) {
		return new WP_Error( 'arl89_pa_bad_login', 'Invalid credentials.', array( 'status' => 401 ) );
	}
	$token = arl89_pa_make_token( 'client', array( 'uid' => $user->ID ) );
	return new WP_REST_Response( array( 'ok' => true, 'token' => $token, 'client' => arl89_pa_public_client( $user ) ), 200 );
}

function arl89_pa_rest_client_session( WP_REST_Request $req ) {
	$claims = arl89_pa_current_client( $req );
	if ( ! $claims ) {
		return new WP_Error( 'arl89_pa_unauthorized', 'Sign in required.', array( 'status' => 401 ) );
	}
	$user = get_user_by( 'id', (int) $claims['uid'] );
	if ( ! $user || ! in_array( ARL89_CLIENT_ROLE, $user->roles, true ) ) {
		return new WP_Error( 'arl89_pa_gone', 'Account no longer exists.', array( 'status' => 401 ) );
	}
	return new WP_REST_Response( array( 'ok' => true, 'client' => arl89_pa_public_client( $user ) ), 200 );
}

// ---- messages ----

/**
 * Resolve which client thread the current request is allowed to touch:
 * clients always get their own thread; staff must pass ?client_id=.
 *
 * @return array{0:int,1:string}|WP_Error [client_id, role] where role is
 *         'client' or 'staff'.
 */
function arl89_pa_message_actor( WP_REST_Request $req ) {
	$client_claims = arl89_pa_current_client( $req );
	if ( $client_claims ) {
		return array( (int) $client_claims['uid'], 'client' );
	}
	if ( arl89_pa_require_staff( $req ) ) {
		$client_id = (int) $req->get_param( 'client_id' );
		if ( $client_id <= 0 ) {
			return new WP_Error( 'arl89_pa_missing_client', 'client_id is required for staff.', array( 'status' => 400 ) );
		}
		return array( $client_id, 'staff' );
	}
	return new WP_Error( 'arl89_pa_unauthorized', 'Sign in required.', array( 'status' => 401 ) );
}

function arl89_pa_rest_messages_list( WP_REST_Request $req ) {
	$actor = arl89_pa_message_actor( $req );
	if ( is_wp_error( $actor ) ) {
		return $actor;
	}
	list( $client_id, $role ) = $actor;

	$posts = get_posts( array(
		'post_type'      => ARL89_MSG_CPT,
		'post_status'    => 'private',
		'author'         => $client_id,
		'orderby'        => 'date',
		'order'          => 'ASC',
		'posts_per_page' => 200,
	) );

	$items = array_map( function ( $p ) {
		return array(
			'id'   => $p->ID,
			'from' => get_post_meta( $p->ID, '_arl89_msg_from', true ),
			'text' => $p->post_content,
			'time' => get_post_time( 'c', true, $p ),
		);
	}, $posts );

	// Mark the other party's messages read now that this party has fetched them.
	$other = 'client' === $role ? 'staff' : 'client';
	foreach ( $posts as $p ) {
		if ( $other === get_post_meta( $p->ID, '_arl89_msg_from', true ) ) {
			delete_post_meta( $p->ID, '_arl89_msg_unread' );
		}
	}

	return new WP_REST_Response( array( 'ok' => true, 'items' => $items ), 200 );
}

function arl89_pa_rest_messages_create( WP_REST_Request $req ) {
	$actor = arl89_pa_message_actor( $req );
	if ( is_wp_error( $actor ) ) {
		return $actor;
	}
	list( $client_id, $role ) = $actor;

	$text = sanitize_textarea_field( wp_unslash( (string) $req->get_param( 'text' ) ) );
	if ( '' === trim( $text ) ) {
		return new WP_Error( 'arl89_pa_empty', 'Message text is required.', array( 'status' => 400 ) );
	}

	$post_id = wp_insert_post( array(
		'post_type'   => ARL89_MSG_CPT,
		'post_status' => 'private',
		'post_author' => $client_id,
		'post_title'  => 'Message',
		'post_content' => $text,
		'meta_input'  => array( '_arl89_msg_from' => $role, '_arl89_msg_unread' => '1' ),
	), true );
	if ( is_wp_error( $post_id ) ) {
		return new WP_Error( 'arl89_pa_save_failed', 'Could not save the message.', array( 'status' => 500 ) );
	}

	return new WP_REST_Response( array( 'ok' => true, 'item' => array(
		'id' => $post_id, 'from' => $role, 'text' => $text, 'time' => current_time( 'c', true ),
	) ), 201 );
}

function arl89_pa_rest_message_threads( WP_REST_Request $req ) {
	$clients = get_users( array( 'role' => ARL89_CLIENT_ROLE ) );
	$threads = array();
	foreach ( $clients as $user ) {
		$posts = get_posts( array(
			'post_type'      => ARL89_MSG_CPT,
			'post_status'    => 'private',
			'author'         => $user->ID,
			'orderby'        => 'date',
			'order'          => 'DESC',
			'posts_per_page' => 1,
		) );
		$unread = new WP_Query( array(
			'post_type'      => ARL89_MSG_CPT,
			'post_status'    => 'private',
			'author'         => $user->ID,
			'meta_key'       => '_arl89_msg_unread',
			'meta_value'     => '1',
			'fields'         => 'ids',
			'posts_per_page' => 50,
			'no_found_rows'  => true,
		) );
		$last = $posts ? $posts[0] : null;
		$threads[] = array(
			'clientId' => $user->ID,
			'name'     => $user->display_name ?: $user->user_login,
			'preview'  => $last ? wp_trim_words( $last->post_content, 12 ) : '',
			'time'     => $last ? get_post_time( 'c', true, $last ) : '',
			'unread'   => count( $unread->posts ),
		);
	}
	return new WP_REST_Response( array( 'ok' => true, 'threads' => $threads ), 200 );
}
