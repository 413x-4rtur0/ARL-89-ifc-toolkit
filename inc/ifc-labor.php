<?php
/**
 * ARL-89 IFC labor database — worker catalog, CAPAC rates, productivities.
 *
 * Versioned factory source is config/capac-labor.json (the audit's
 * parametrization design); the wp_arl89_* tables hold the live editable
 * values. Effective value = COALESCE(custom_override, suggested). All routes
 * sit behind the same bearer-token staff check as rest of the Tools Portal.
 *
 * Tables (dbDelta, theme-owned):
 *   wp_arl89_labor_roles        — catalog + custom overrides
 *   wp_arl89_labor_rates        — versioned wage history by sector/year
 *   wp_arl89_labor_productivity — minimum productivities per crew task
 *   wp_arl89_ifc_scenarios      — saved planning scenarios per model+user
 */

if ( ! defined( 'ABSPATH' ) ) {
	exit;
}

/** Absolute path of the labor module's versioned config JSON. */
function arl89_labor_config_path() {
	return get_template_directory() . '/config/capac-labor.json';
}

/**
 * The versioned factory source, decoded once per request.
 *
 * @return array Associative: schema, roles[], rates[], productivity[].
 */
function arl89_labor_config() {
	static $cached = null;
	if ( null !== $cached ) {
		return $cached;
	}
	$raw = is_readable( arl89_labor_config_path() ) ? file_get_contents( arl89_labor_config_path() ) : false;
	$dec = false !== $raw ? json_decode( (string) $raw, true ) : null;
	$cached = ( is_array( $dec ) && isset( $dec['roles'] ) ) ? $dec : array();
	return $cached;
}

/** Global db() got the wpdb instance from $GLOBALS. */
function arl89_labor_db() {
	return $GLOBALS['wpdb'];
}

/**
 * Create/upgrade the four labor tables via dbDelta.
 * Idempotent — run on theme load and on demand (no separate activation hook
 * so switching themes or re-deploying can't lose the schema).
 */
function arl89_labor_ensure_schema() {
	global $wpdb;

	$collate = $wpdb->get_charset_collate();
	$p       = $wpdb->prefix;

	$sql = array(
		"CREATE TABLE {$p}arl89_labor_roles (
			id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
			role_key VARCHAR(40) NOT NULL,
			label_es VARCHAR(120) NOT NULL,
			label_en VARCHAR(120) NOT NULL,
			category VARCHAR(20) NOT NULL,
			capac_group VARCHAR(60) DEFAULT NULL,
			capac_clause VARCHAR(60) DEFAULT NULL,
			can_fill TEXT DEFAULT NULL,
			helper_factor DECIMAL(4,2) DEFAULT NULL,
			versatility DECIMAL(4,2) DEFAULT NULL,
			suggested_hourly DECIMAL(7,3) DEFAULT NULL,
			custom_hourly DECIMAL(7,3) DEFAULT NULL,
			productivity DECIMAL(10,3) DEFAULT NULL,
			productivity_unit VARCHAR(60) DEFAULT NULL,
			productivity_source VARCHAR(160) DEFAULT NULL,
			notes VARCHAR(255) DEFAULT NULL,
			active TINYINT(1) NOT NULL DEFAULT 1,
			updated_at DATETIME NOT NULL,
			PRIMARY KEY  (id),
			UNIQUE KEY  role_key (role_key)
		) {$collate};",
		"CREATE TABLE {$p}arl89_labor_rates (
			id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
			role_key VARCHAR(40) NOT NULL,
			sector VARCHAR(20) NOT NULL,
			year SMALLINT NOT NULL,
			hourly DECIMAL(7,3) NOT NULL,
			source VARCHAR(120) NOT NULL,
			PRIMARY KEY  (id),
			UNIQUE KEY role_sector_year (role_key, sector, year)
		) {$collate};",
		"CREATE TABLE {$p}arl89_labor_productivity (
			id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
			task_key VARCHAR(60) NOT NULL,
			label_es VARCHAR(160) NOT NULL,
			unit VARCHAR(30) NOT NULL,
			crew_json VARCHAR(255) NOT NULL,
			min_per_day DECIMAL(10,3) DEFAULT NULL,
			bonus_per_day DECIMAL(10,3) DEFAULT NULL,
			source VARCHAR(120) NOT NULL,
			custom_per_day DECIMAL(10,3) DEFAULT NULL,
			PRIMARY KEY  (id),
			UNIQUE KEY task_key (task_key)
		) {$collate};",
		"CREATE TABLE {$p}arl89_ifc_scenarios (
			id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
			model_id BIGINT UNSIGNED NOT NULL,
			user_id BIGINT UNSIGNED NOT NULL,
			name VARCHAR(120) NOT NULL DEFAULT 'default',
			payload MEDIUMTEXT NOT NULL,
			updated_at DATETIME NOT NULL,
			PRIMARY KEY  (id),
			UNIQUE KEY model_user_name (model_id, user_id, name)
		) {$collate};",
	);

	require_once ABSPATH . 'wp-admin/includes/upgrade.php';
	foreach ( $sql as $statement ) {
		// dbDelta mangles `UNIQUE KEY` when the key and the preceding PRIMARY
		// KEY share a physical line (it reads them as one column header and
		// this adds a bogus `UNIQUE` index). Hard-normalize: each INDEX/KEY
		// gets its own line before dbDelta parses the statement.
		$statement = preg_replace( '/,\s+(PRIMARY\s+KEY|UNIQUE\s+KEY)\b/i', "\n\t\t\t$1", $statement );
		dbDelta( $statement );
	}
}
add_action( 'after_setup_theme', 'arl89_labor_ensure_schema' );

/**
 * Insert-if-missing role rows from the versioned config (factory source).
 * Never overwrites a user's custom_hourly after the first seed.
 */
function arl89_labor_seed_roles( $cfg ) {
	global $wpdb;
	$table = $wpdb->prefix . 'arl89_labor_roles';
	$now   = current_time( 'mysql' );

	foreach ( (array) ( $cfg['roles'] ?? array() ) as $r ) {
		$key = isset( $r['role'] ) ? $r['role'] : '';
		if ( '' === $key ) {
			continue;
		}
		$exists = $wpdb->get_var( $wpdb->prepare( "SELECT id FROM {$table} WHERE role_key = %s", $key ) );
		if ( $exists ) {
			continue;
		}
		$wpdb->insert(
			$table,
			array(
				'role_key'           => $key,
				'label_es'           => $r['labelEs'] ?? $key,
				'label_en'           => $r['labelEn'] ?? $key,
				'category'           => $r['category'] ?? 'production',
				'capac_group'        => $r['capacGroup'] ?? null,
				'capac_clause'       => $r['capacClause'] ?? null,
				'can_fill'           => isset( $r['canFill'] ) ? wp_json_encode( $r['canFill'] ) : null,
				'helper_factor'      => isset( $r['helperFactor'] ) ? $r['helperFactor'] : null,
				'versatility'        => isset( $r['versatility'] ) ? $r['versatility'] : null,
				'suggested_hourly'   => isset( $r['suggestedHourly'] ) ? $r['suggestedHourly'] : 0,
				'productivity'       => isset( $r['productivity'] ) ? $r['productivity'] : null,
				'productivity_unit'  => $r['productivityUnit'] ?? null,
				'productivity_source'=> $r['productivitySource'] ?? null,
				'notes'              => $r['notes'] ?? null,
				'active'             => 1,
				'updated_at'         => $now,
			)
		);
	}
}

/** Seed wage history and productivity rows insert-if-missing from config. */
function arl89_labor_seed_rates_productivity( $cfg ) {
	global $wpdb;
	$rt = $wpdb->prefix . 'arl89_labor_rates';
	$pr = $wpdb->prefix . 'arl89_labor_productivity';

	foreach ( (array) ( $cfg['rates'] ?? array() ) as $r ) {
		$key   = isset( $r['role_key'] ) ? $r['role_key'] : '';
		$sector = isset( $r['sector'] ) ? $r['sector'] : 'private';
		$year  = isset( $r['year'] ) ? (int) $r['year'] : 2025;
		if ( '' === $key ) {
			continue;
		}
		$exists = $wpdb->get_var(
			$wpdb->prepare( "SELECT id FROM {$rt} WHERE role_key = %s AND sector = %s AND year = %d", $key, $sector, $year )
		);
		if ( $exists ) {
			continue;
		}
		$wpdb->insert(
			$rt,
			array(
				'role_key' => $key,
				'sector'   => $sector,
				'year'     => $year,
				'hourly'   => isset( $r['hourly'] ) ? $r['hourly'] : 0,
				'source'   => $r['source'] ?? 'Cl.125',
			)
		);
	}

	foreach ( (array) ( $cfg['productivity'] ?? array() ) as $p ) {
		$task = isset( $p['task_key'] ) ? $p['task_key'] : '';
		if ( '' === $task ) {
			continue;
		}
		$exists = $wpdb->get_var( $wpdb->prepare( "SELECT id FROM {$pr} WHERE task_key = %s", $task ) );
		if ( $exists ) {
			continue;
		}
		$wpdb->insert(
			$pr,
			array(
				'task_key'      => $task,
				'label_es'      => $p['label_es'] ?? $task,
				'unit'          => $p['unit'] ?? 'unit/day',
				'crew_json'     => isset( $p['crew_json'] ) ? wp_json_encode( $p['crew_json'] ) : '{}',
				'min_per_day'   => isset( $p['min_per_day'] ) ? $p['min_per_day'] : null,
				'bonus_per_day' => isset( $p['bonus_per_day'] ) ? $p['bonus_per_day'] : null,
				'source'        => $p['source'] ?? '',
			)
		);
	}
}

/** Seed everything from config on load (idempotent within a deployment). */
function arl89_labor_seed_all() {
	$cfg = arl89_labor_config();
	if ( empty( $cfg ) ) {
		return;
	}
	if ( ! function_exists( 'arl89_labor_ensure_schema' ) || ! function_exists( 'arl89_labor_seed_roles' ) ) {
		return;
	}
	arl89_labor_ensure_schema();
	arl89_labor_seed_roles( $cfg );
	arl89_labor_seed_rates_productivity( $cfg );
}
add_action( 'after_setup_theme', 'arl89_labor_seed_all', 20 );

/**
 * Effective hourly = user custom override, else the 2025 private suggestion.
 * Public/special + permanent-crew adjustments are applied by the caller so
 * customs are never silently mutated.
 *
 * @param array|null $row Roles table row.
 * @return float
 */
function arl89_labor_effective_hourly( $row ) {
	$row = (array) $row;
	if ( isset( $row['custom_hourly'] ) && null !== $row['custom_hourly'] ) {
		return (float) $row['custom_hourly'];
	}
	return (float) ( $row['suggested_hourly'] ?? 0 );
}

/**
 * Roles table rows as JSON-ready array with effective rate + source badge.
 *
 * @return array
 */
function arl89_labor_roles_payload() {
	global $wpdb;
	$table = $wpdb->prefix . 'arl89_labor_roles';
	$rows  = $wpdb->get_results( "SELECT * FROM {$table} ORDER BY id ASC", ARRAY_A );
	$out   = array();
	foreach ( (array) $rows as $r ) {
		$r['canFill']       = json_decode( (string) ( $r['can_fill'] ?? '[]' ), true );
		$r['effectiveHourly'] = arl89_labor_effective_hourly( $r );
		$r['isOverride']    = null !== $r['custom_hourly'];
		$out[] = $r;
	}
	return $out;
}

/** Productivity rows as JSON. */
function arl89_labor_productivity_payload() {
	global $wpdb;
	$table = $wpdb->prefix . 'arl89_labor_productivity';
	$rows  = $wpdb->get_results( "SELECT * FROM {$table} ORDER BY id ASC", ARRAY_A );
	foreach ( (array) $rows as $k => $r ) {
		$rows[ $k ]['crew']       = json_decode( (string) $r['crew_json'], true );
		$rows[ $k ]['custom']     = ['custom_per_day' => $r['custom_per_day']];
	}
	return $rows;
}

/** Wage history as JSON, optionally filtered by sector/year. */
function arl89_labor_rates_payload( $sector = '', $year = 0 ) {
	global $wpdb;
	$table = $wpdb->prefix . 'arl89_labor_rates';
	$sql   = "SELECT * FROM {$table} WHERE 1=1";
	$args  = array();
	if ( $sector ) {
		$sql  .= ' AND sector = %s';
		$args[] = $sector;
	}
	if ( $year ) {
		$sql  .= ' AND year = %d';
		$args[] = (int) $year;
	}
	$sql .= ' ORDER BY year DESC, role_key ASC';
	$rows = $args ? $wpdb->get_results( $wpdb->prepare( $sql, $args ), ARRAY_A ) : $wpdb->get_results( $sql, ARRAY_A );
	return $rows;
}

/** Register REST routes. All read/write routes require staff auth. */
function arl89_labor_register_routes() {
	register_rest_route(
		'arl89/v1',
		'/labor-roles',
		array(
			array(
				'methods'             => 'GET',
				'callback'            => 'arl89_labor_rest_roles',
				'permission_callback' => 'arl89_pa_require_staff',
			),
		)
	);
	register_rest_route(
		'arl89/v1',
		'/labor-roles/(?P<key>[a-z0-9_]+)',
		array(
			array(
				'methods'             => 'PUT',
				'callback'            => 'arl89_labor_rest_role_update',
				'permission_callback' => 'arl89_pa_require_staff',
			),
		)
	);
	register_rest_route(
		'arl89/v1',
		'/labor-roles/(?P<key>[a-z0-9_]+)/reset',
		array(
			array(
				'methods'             => 'POST',
				'callback'            => 'arl89_labor_rest_role_reset',
				'permission_callback' => 'arl89_pa_require_staff',
			),
		)
	);
	register_rest_route(
		'arl89/v1',
		'/labor-rates',
		array(
			array(
				'methods'             => 'GET',
				'callback'            => 'arl89_labor_rest_rates',
				'permission_callback' => 'arl89_pa_require_staff',
			),
		)
	);
	register_rest_route(
		'arl89/v1',
		'/labor-productivity',
		array(
			array(
				'methods'             => 'GET',
				'callback'            => 'arl89_labor_rest_productivity',
				'permission_callback' => 'arl89_pa_require_staff',
			),
			array(
				'methods'             => 'PUT',
				'callback'            => 'arl89_labor_rest_productivity_update',
				'permission_callback' => 'arl89_pa_require_staff_manager',
			),
		)
	);
}
add_action( 'rest_api_init', 'arl89_labor_register_routes' );

function arl89_labor_rest_roles() {
	return new WP_REST_Response( array( 'ok' => true, 'items' => arl89_labor_roles_payload() ), 200 );
}

function arl89_labor_rest_rates( WP_REST_Request $request ) {
	return new WP_REST_Response(
		array(
			'ok'    => true,
			'items' => arl89_labor_rates_payload( (string) $request->get_param( 'sector' ), (int) $request->get_param( 'year' ) ),
		),
		200
	);
}

function arl89_labor_rest_productivity() {
	return new WP_REST_Response( array( 'ok' => true, 'items' => arl89_labor_productivity_payload() ), 200 );
}

function arl89_labor_rest_role_update( WP_REST_Request $request ) {
	global $wpdb;
	$table = $wpdb->prefix . 'arl89_labor_roles';
	$key   = (string) $request['key'];
	$row   = $wpdb->get_row( $wpdb->prepare( "SELECT * FROM {$table} WHERE role_key = %s", $key ), ARRAY_A );
	if ( ! $row ) {
		return new WP_Error( 'arl89_labor_no_role', 'No such labor role.', array( 'status' => 404 ) );
	}

	$params   = $request->get_json_params();
	$custom   = array_key_exists( 'customHourly', $params ) ? ( $params['customHourly'] === null ? null : (float) $params['customHourly'] ) : $row['custom_hourly'];
	$active   = array_key_exists( 'active', $params ) ? ( $params['active'] ? 1 : 0 ) : (int) $row['active'];

	$wpdb->update(
		$table,
		array( 'custom_hourly' => $custom, 'active' => $active, 'updated_at' => current_time( 'mysql' ) ),
		array( 'role_key' => $key )
	);
	$updated = $wpdb->get_row( $wpdb->prepare( "SELECT * FROM {$table} WHERE role_key = %s", $key ), ARRAY_A );
	$updated['canFill']       = json_decode( (string) ( $updated['can_fill'] ?? '[]' ), true );
	$updated['effectiveHourly'] = arl89_labor_effective_hourly( $updated );
	$updated['isOverride']    = null !== $updated['custom_hourly'];
	return new WP_REST_Response( array( 'ok' => true, 'item' => $updated ), 200 );
}

function arl89_labor_rest_role_reset( WP_REST_Request $request ) {
	global $wpdb;
	$table = $wpdb->prefix . 'arl89_labor_roles';
	$key   = (string) $request['key'];
	$row   = $wpdb->get_row( $wpdb->prepare( "SELECT * FROM {$table} WHERE role_key = %s", $key ), ARRAY_A );
	if ( ! $row ) {
		return new WP_Error( 'arl89_labor_no_role', 'No such labor role.', array( 'status' => 404 ) );
	}
	$wpdb->update( $table, array( 'custom_hourly' => null ), array( 'role_key' => $key ) );
	return arl89_labor_rest_roles();
}

function arl89_labor_rest_productivity_update( WP_REST_Request $request ) {
	global $wpdb;
	$table = $wpdb->prefix . 'arl89_labor_productivity';
	$task  = (string) $request->get_param( 'taskKey' );
	$row   = $wpdb->get_row( $wpdb->prepare( "SELECT * FROM {$table} WHERE task_key = %s", $task ), ARRAY_A );
	if ( ! $row ) {
		return new WP_Error( 'arl89_labor_no_task', 'No such productivity task.', array( 'status' => 404 ) );
	}
	$custom = $request->get_param( 'customPerDay' );
	$custom = ( null === $custom || '' === $custom ) ? null : (float) $custom;
	$wpdb->update( $table, array( 'custom_per_day' => $custom ), array( 'task_key' => $task ) );
	$updated = $wpdb->get_row( $wpdb->prepare( "SELECT * FROM {$table} WHERE task_key = %s", $task ), ARRAY_A );
	$updated['crew'] = json_decode( (string) $updated['crew_json'], true );
	return new WP_REST_Response( array( 'ok' => true, 'item' => $updated ), 200 );
}

/**
 * Persist a planning scenario (crew qty, overrides, prices, percents) per
 * model + user. Upserts on the model/user/name unique key.
 *
 * @param int    $model_id IFC model post ID.
 * @param int    $user_id  WP user ID (or 0 for the anonymous/local fallback).
 * @param array  $payload  Scenario object.
 * @param string $name     Scenario name (default 'default').
 */
function arl89_labor_save_scenario( $model_id, $user_id, $payload, $name = 'default' ) {
	global $wpdb;
	$table = $wpdb->prefix . 'arl89_ifc_scenarios';
	$user_id = (int) $user_id;
	$model_id = (int) $model_id;
	$now = current_time( 'mysql' );

	$existing = $wpdb->get_var(
		$wpdb->prepare( "SELECT id FROM {$table} WHERE model_id = %d AND user_id = %d AND name = %s", $model_id, $user_id, $name )
	);
	$json = wp_json_encode( $payload, JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES );
	if ( $existing ) {
		return $wpdb->update( $table, array( 'payload' => $json, 'updated_at' => $now ), array( 'id' => (int) $existing ) );
	}
	return $wpdb->insert(
		$table,
		array( 'model_id' => $model_id, 'user_id' => $user_id, 'name' => $name, 'payload' => $json, 'updated_at' => $now )
	);
}

/**
 * Remove every persisted scenario attached to a model (used on model delete).
 *
 * @param int $model_id IFC model post ID.
 */
function arl89_labor_delete_model_scenarios( $model_id ) {
	global $wpdb;
	$table = $wpdb->prefix . 'arl89_ifc_scenarios';
	$wpdb->delete( $table, array( 'model_id' => (int) $model_id ) );
}

/** Read the persisted scenario for a model + user, or null. */
function arl89_labor_load_scenario( $model_id, $user_id, $name = 'default' ) {
	global $wpdb;
	$table = $wpdb->prefix . 'arl89_ifc_scenarios';
	$row   = $wpdb->get_row(
		$wpdb->prepare( "SELECT payload FROM {$table} WHERE model_id = %d AND user_id = %d AND name = %s", (int) $model_id, (int) $user_id, $name ),
		ARRAY_A
	);
	if ( ! $row ) {
		return null;
	}
	$dec = json_decode( (string) $row['payload'], true );
	return is_array( $dec ) ? $dec : null;
}

function arl89_labor_rest_scenario_get( WP_REST_Request $request ) {
	$user = get_current_user_id();
	$payload = arl89_labor_load_scenario( (int) $request['id'], $user );
	if ( null === $payload ) {
		return new WP_REST_Response( array( 'ok' => true, 'item' => null ), 200 );
	}
	return new WP_REST_Response( array( 'ok' => true, 'item' => $payload ), 200 );
}

function arl89_labor_rest_scenario_put( WP_REST_Request $request ) {
	$model_id = (int) $request['id'];
	$post = get_post( $model_id );
	if ( ! $post || ARL89_IFC_MODEL_CPT !== $post->post_type ) {
		return new WP_Error( 'arl89_labor_no_model', 'No such IFC model.', array( 'status' => 404 ) );
	}
	$payload = $request->get_json_params();
	if ( ! is_array( $payload ) ) {
		return new WP_Error( 'arl89_labor_bad_payload', 'A JSON scenario object is required.', array( 'status' => 400 ) );
	}
	$user = get_current_user_id();
	arl89_labor_save_scenario( $model_id, $user, $payload );
	return new WP_REST_Response( array( 'ok' => true, 'item' => arl89_labor_load_scenario( $model_id, $user ) ), 200 );
}

function arl89_labor_register_scenario_routes() {
	register_rest_route(
		'arl89/v1',
		'/ifc-projects/(?P<id>\d+)/scenario',
		array(
			array( 'methods' => 'GET', 'callback' => 'arl89_labor_rest_scenario_get', 'permission_callback' => 'arl89_pa_require_staff' ),
			array( 'methods' => 'PUT', 'callback' => 'arl89_labor_rest_scenario_put', 'permission_callback' => 'arl89_pa_require_staff' ),
		)
	);
}
add_action( 'rest_api_init', 'arl89_labor_register_scenario_routes' );