<?php
/**
 * Shared renderer for the ARL-89 full-page React apps.
 *
 * Outputs a complete HTML document that mirrors the original design-handoff
 * shells (Alex Gutierrez Mora - CV.html, Login.html, Client Portal.html):
 * Google Fonts + the bundled design-system CSS + React/Babel from CDN + the
 * design-system bundle, then the per-page Babel/JSX scripts.
 *
 * Differences from the standalone shells, all intentional:
 *  - asset URLs resolve to this theme (arl89_asset/arl89_ds_base);
 *  - window.ARL89_URLS is injected so cross-page links use WordPress permalinks;
 *  - wp_head()/wp_footer() run so plugins and the admin bar keep working.
 */

if ( ! defined( 'ABSPATH' ) ) {
	exit;
}

/**
 * Render one of the portal pages.
 *
 * @param array $opts {
 *     @type string   $title         Document <title>.
 *     @type string   $extra_css     Page-specific inline CSS (responsive rules).
 *     @type string[] $head_scripts  Plain JS files (relative to assets/) loaded
 *                                    after the DS bundle, before the JSX.
 *     @type string[] $babel_scripts JSX files (relative to assets/) loaded as
 *                                    type="text/babel", in order.
 *     @type bool     $editor_content Render WordPress block-editor content.
 *     @type bool     $indexable      Allow search-engine indexing.
 *     @type bool     $dev_account    Expose the development portal account.
 *     @type string   $description    Search/social description.
 *     @type array    $schema         JSON-LD structured data.
 * }
 */
function arl89_render_app( array $opts ) {
	$title         = isset( $opts['title'] ) ? $opts['title'] : get_bloginfo( 'name' );
	$extra_css     = isset( $opts['extra_css'] ) ? $opts['extra_css'] : '';
	$head_scripts  = isset( $opts['head_scripts'] ) ? (array) $opts['head_scripts'] : array();
	$babel_scripts = isset( $opts['babel_scripts'] ) ? (array) $opts['babel_scripts'] : array();
	$editor_content = ! empty( $opts['editor_content'] );
	$indexable      = ! isset( $opts['indexable'] ) || (bool) $opts['indexable'];
	$dev_account    = ! empty( $opts['dev_account'] );
	$description    = isset( $opts['description'] ) ? trim( (string) $opts['description'] ) : '';
	$schema         = isset( $opts['schema'] ) && is_array( $opts['schema'] ) ? $opts['schema'] : array();
	$has_app        = ! empty( $head_scripts ) || ! empty( $babel_scripts );
	$ds            = arl89_ds_base();

	add_filter(
		'wp_robots',
		function ( $robots ) use ( $indexable ) {
			if ( $indexable ) {
				$robots['index']             = true;
				$robots['follow']            = true;
				$robots['max-image-preview'] = 'large';
				unset( $robots['noindex'], $robots['nofollow'], $robots['noarchive'] );
			} else {
				$robots['noindex']   = true;
				$robots['nofollow']  = true;
				$robots['noarchive'] = true;
				unset( $robots['index'], $robots['follow'], $robots['max-image-preview'] );
			}
			return $robots;
		}
	);
	?>
<!DOCTYPE html>
<html <?php language_attributes(); ?>>
<head>
<meta charset="<?php bloginfo( 'charset' ); ?>">
<meta name="viewport" content="width=device-width, initial-scale=1.0">
<title><?php echo esc_html( $title ); ?></title>
<?php if ( '' !== $description ) : ?>
<meta name="description" content="<?php echo esc_attr( $description ); ?>">
<meta property="og:title" content="<?php echo esc_attr( $title ); ?>">
<meta property="og:description" content="<?php echo esc_attr( $description ); ?>">
<meta property="og:type" content="website">
<meta property="og:url" content="<?php echo esc_url( get_permalink() ); ?>">
<meta name="twitter:card" content="summary">
<?php endif; ?>
<?php if ( ! empty( $schema ) ) : ?>
<script type="application/ld+json"><?php echo wp_json_encode( $schema, JSON_UNESCAPED_SLASHES | JSON_UNESCAPED_UNICODE ); ?></script>
<?php endif; ?>

<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link href="https://fonts.googleapis.com/css2?family=Archivo:wght@400;500;600;700;800;900&family=IBM+Plex+Sans:wght@400;500;600;700&family=IBM+Plex+Mono:wght@400;500;600&display=swap" rel="stylesheet">

<link rel="stylesheet" href="<?php echo esc_url( $ds . '/tokens/colors.css' ); ?>">
<link rel="stylesheet" href="<?php echo esc_url( $ds . '/tokens/typography.css' ); ?>">
<link rel="stylesheet" href="<?php echo esc_url( $ds . '/tokens/spacing.css' ); ?>">
<link rel="stylesheet" href="<?php echo esc_url( $ds . '/tokens/motion.css' ); ?>">
<link rel="stylesheet" href="<?php echo esc_url( $ds . '/tokens/base.css' ); ?>">
<link rel="stylesheet" href="<?php echo esc_url( $ds . '/styles.css' ); ?>">

<style>
  html, body { margin: 0; padding: 0; background: var(--bg-page); }
  body { font-family: var(--font-sans); -webkit-font-smoothing: antialiased; }
  * { box-sizing: border-box; }
  a { color: inherit; }
  .arl89-editor-content { max-width: 1120px; margin: 0 auto; padding: 72px 28px; color: var(--text-body); }
  .arl89-editor-content h1, .arl89-editor-content h2, .arl89-editor-content h3 { color: var(--text-strong); font-family: var(--font-display); line-height: 1.12; }
  .arl89-editor-content h1 { font-size: clamp(34px, 5vw, 64px); }
  .arl89-editor-content h2 { margin-top: 44px; font-size: clamp(26px, 3vw, 38px); }
  .arl89-editor-content h3 { margin-top: 28px; font-size: 22px; }
  .arl89-editor-content p, .arl89-editor-content li { font-size: 17px; line-height: 1.75; }
  .arl89-editor-content a { color: var(--text-link); }
  .arl89-editor-content .wp-block-group { margin-block: 28px; }
<?php echo $extra_css; // Trusted, theme-authored CSS. ?>
</style>
<?php wp_head(); ?>
</head>
<body>
<?php if ( $has_app ) : ?>
<div id="root"></div>
<?php endif; ?>

<?php if ( $editor_content ) : ?>
<main id="wordpress-content" class="arl89-editor-content">
	<?php
	$post_content = get_post_field( 'post_content', get_queried_object_id() );
	echo apply_filters( 'the_content', $post_content ); // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped
	?>
</main>
<?php endif; ?>

<?php if ( $has_app ) : ?>
<script>
  window.ARL89_URLS = <?php echo wp_json_encode( arl89_url_map() ); ?>;
  window.ARL89_HOSTS = <?php echo wp_json_encode( get_option( 'arl89_hosts', array() ) ); ?>;
  window.ARL89_REST = <?php echo wp_json_encode( esc_url_raw( rest_url( 'arl89/v1' ) ) ); ?>;
  window.ARL89_SERVICE_TYPES = <?php echo wp_json_encode( function_exists( 'arl89_sr_types' ) ? arl89_sr_types() : array() ); ?>;
<?php if ( $dev_account ) : ?>
  window.ARL89_DEV_ACCOUNT = <?php
		echo wp_json_encode(
			array(
				'username' => (string) getenv( 'ARL89_DEV_USER' ),
				'password' => (string) getenv( 'ARL89_DEV_PASSWORD' ),
			)
		);
	?>;
<?php endif; ?>
</script>

<script src="https://unpkg.com/react@18.3.1/umd/react.development.js" integrity="sha384-hD6/rw4ppMLGNu3tX5cjIb+uRZ7UkRJ6BPkLpg4hAu/6onKUg4lLsHAs9EBPT82L" crossorigin="anonymous"></script>
<script src="https://unpkg.com/react-dom@18.3.1/umd/react-dom.development.js" integrity="sha384-u6aeetuaXnQ38mYT8rp6sbXaQe3NL9t+IBXmnYxwkUI2Hw4bsp2Wvmx4yRQF1uAm" crossorigin="anonymous"></script>
<script src="https://unpkg.com/@babel/standalone@7.29.0/babel.min.js" integrity="sha384-m08KidiNqLdpJqLq95G/LEi8Qvjl/xUYll3QILypMoQ65QorJ9Lvtp2RXYGBFj1y" crossorigin="anonymous"></script>

<script src="<?php echo esc_url( $ds . '/_ds_bundle.js' ); ?>"></script>
<?php foreach ( $head_scripts as $src ) : ?>
<script src="<?php echo esc_url( arl89_asset( $src ) ); ?>"></script>
<?php endforeach; ?>

<?php foreach ( $babel_scripts as $src ) : ?>
<script type="text/babel" src="<?php echo esc_url( arl89_asset( $src ) ); ?>"></script>
<?php endforeach; ?>
<?php endif; ?>

<?php wp_footer(); ?>
</body>
</html>
	<?php
}

/**
 * Serve a Claude Design "design canvas" page (templates/<folder>/<file> in the
 * bundled _ds tree) as a standalone document. The .dc.html ships its own
 * runtime (support.js) and design-system loader (ds-base.js); this wrapper
 * injects a <base> so those relative URLs resolve into the theme, adds the
 * React globals the runtime expects plus a noindex tag, and rewrites
 * design-world cross-links to live WordPress permalinks.
 */
function arl89_render_dc_template( $folder, $file ) {
	$bundles = glob( get_template_directory() . '/assets/_ds/*/_ds_bundle.js' );
	$path    = empty( $bundles ) ? '' : dirname( $bundles[0] ) . '/templates/' . $folder . '/' . $file;
	if ( '' === $path || ! file_exists( $path ) ) {
		wp_die( 'Design template missing: ' . esc_html( $folder . '/' . $file ) );
	}
	$html = file_get_contents( $path );

	$head = '<base href="' . esc_url( arl89_ds_base() . '/templates/' . $folder . '/' ) . '">' . "\n"
		. '<meta name="robots" content="noindex,nofollow">' . "\n"
		. '<script src="https://unpkg.com/react@18.3.1/umd/react.development.js" integrity="sha384-hD6/rw4ppMLGNu3tX5cjIb+uRZ7UkRJ6BPkLpg4hAu/6onKUg4lLsHAs9EBPT82L" crossorigin="anonymous"></script>' . "\n"
		. '<script src="https://unpkg.com/react-dom@18.3.1/umd/react-dom.development.js" integrity="sha384-u6aeetuaXnQ38mYT8rp6sbXaQe3NL9t+IBXmnYxwkUI2Hw4bsp2Wvmx4yRQF1uAm" crossorigin="anonymous"></script>' . "\n";

	$html = str_replace( '<script src="./support.js"></script>', $head . '<script src="./support.js"></script>', $html );
	$html = str_replace( '../website/Website.dc.html', esc_url( home_url( '/' ) ), $html );
	$html = str_replace( '../../ui_kits/tools-portal/index.html', esc_url( arl89_page_url( 'tools-portal' ) ), $html );

	header( 'Content-Type: text/html; charset=utf-8' );
	echo $html; // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped -- theme-bundled design file.
	exit;
}
