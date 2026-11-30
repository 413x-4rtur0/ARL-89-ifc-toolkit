<?php
/**
 * ARL-89 IFC Visor — private, staff-only IFC project library.
 *
 * Model bytes live in an Apache-denied uploads directory and are streamed only
 * after the same bearer-token staff check used by the rest of the Tools Portal.
 */

if ( ! defined( 'ABSPATH' ) ) {
	exit;
}

const ARL89_IFC_MODEL_CPT = 'arl89_ifc_model';
const ARL89_IFC_SEED_KEY  = 'foundation-3x3-reinforced-v3';

function arl89_ifc_register_cpt() {
	register_post_type(
		ARL89_IFC_MODEL_CPT,
		array(
			'labels'       => array( 'name' => 'IFC Models', 'singular_name' => 'IFC Model' ),
			'public'       => false,
			'show_ui'      => false,
			'show_in_rest' => false,
			'supports'     => array( 'title' ),
		)
	);
}
add_action( 'init', 'arl89_ifc_register_cpt' );

function arl89_ifc_private_dir() {
	$dir = trailingslashit( WP_CONTENT_DIR ) . 'uploads/arl89-ifc-projects';
	if ( ! file_exists( $dir ) ) {
		wp_mkdir_p( $dir );
	}
	$htaccess = $dir . '/.htaccess';
	if ( ! file_exists( $htaccess ) ) {
		file_put_contents( $htaccess, "Require all denied\nDeny from all\n" );
	}
	$index = $dir . '/index.php';
	if ( ! file_exists( $index ) ) {
		file_put_contents( $index, "<?php\n// Silence is golden.\n" );
	}
	return $dir;
}

function arl89_ifc_upload_dir_filter( $dirs ) {
	$dirs['path']   = arl89_ifc_private_dir();
	$dirs['url']    = '';
	$dirs['subdir'] = '';
	return $dirs;
}

function arl89_ifc_file_looks_valid( $path ) {
	$head = file_get_contents( $path, false, null, 0, 8192 );
	return is_string( $head )
		&& false !== stripos( $head, 'ISO-10303-21' )
		&& false !== stripos( $head, 'FILE_SCHEMA' )
		&& false !== stripos( $head, 'IFC' );
}

function arl89_ifc_canonical_hash( $path ) {
	$contents = is_readable( $path ) ? file_get_contents( $path ) : false;
	return false === $contents ? false : hash( 'sha256', str_replace( "\r\n", "\n", $contents ) );
}

function arl89_ifc_model_to_array( WP_Post $post ) {
	$details = json_decode( (string) get_post_meta( $post->ID, '_arl89_ifc_details', true ), true );
	$elements = json_decode( (string) get_post_meta( $post->ID, '_arl89_ifc_elements', true ), true );
	$materials = json_decode( (string) get_post_meta( $post->ID, '_arl89_ifc_materials', true ), true );
	$concrete_options = json_decode( (string) get_post_meta( $post->ID, '_arl89_ifc_concrete_options', true ), true );
	$premix = json_decode( (string) get_post_meta( $post->ID, '_arl89_ifc_premix', true ), true );
	$rebar_options = json_decode( (string) get_post_meta( $post->ID, '_arl89_ifc_rebar_options', true ), true );
	$earthwork = json_decode( (string) get_post_meta( $post->ID, '_arl89_ifc_earthwork', true ), true );
	$masonry_options = json_decode( (string) get_post_meta( $post->ID, '_arl89_ifc_masonry_options', true ), true );
	$sources = json_decode( (string) get_post_meta( $post->ID, '_arl89_ifc_sources', true ), true );
	$documentation = json_decode( (string) get_post_meta( $post->ID, '_arl89_ifc_documentation', true ), true );
	$model_manifest = json_decode( (string) get_post_meta( $post->ID, '_arl89_ifc_model_manifest', true ), true );
	return array(
		'id'          => $post->ID,
		'project'     => get_post_meta( $post->ID, '_arl89_ifc_project', true ) ?: 'Unfiled',
		'title'       => $post->post_title,
		'description' => $post->post_content,
		'name'        => get_post_meta( $post->ID, '_arl89_ifc_name', true ),
		'size'        => (int) get_post_meta( $post->ID, '_arl89_ifc_size', true ),
		'details'     => is_array( $details ) ? $details : array(),
		'elements'    => is_array( $elements ) ? $elements : array(),
		'materials'   => is_array( $materials ) ? $materials : array(),
		'concreteOptions' => is_array( $concrete_options ) ? $concrete_options : array(),
		'premix'      => is_array( $premix ) ? $premix : array(),
		'rebarOptions' => is_array( $rebar_options ) ? $rebar_options : array(),
		'earthwork'   => is_array( $earthwork ) ? $earthwork : array(),
		'masonryOptions' => is_array( $masonry_options ) ? $masonry_options : array(),
		'sources'     => is_array( $sources ) ? $sources : array(),
		'documentation' => is_array( $documentation ) ? $documentation : array(),
		'modelManifest' => is_array( $model_manifest ) ? $model_manifest : array(),
		'seed'        => (bool) get_post_meta( $post->ID, '_arl89_ifc_seed_key', true ),
		'time'        => get_post_time( 'c', true, $post ),
	);
}

function arl89_ifc_json_meta( $value ) {
	return wp_slash( wp_json_encode( $value, JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES ) );
}

function arl89_ifc_seed_foundation_project() {
	$existing = get_posts(
		array(
			'post_type'      => ARL89_IFC_MODEL_CPT,
			'post_status'    => 'private',
			'meta_key'       => '_arl89_ifc_seed_key',
			'posts_per_page' => 1,
			'fields'         => 'ids',
		)
	);
	$source = __DIR__ . '/../seed-ifc/foundation-3x3-reinforced.ifc';
	$manifest_source = __DIR__ . '/../seed-ifc/foundation-3x3-model-manifest.json';
	if ( ! is_readable( $source ) || ! arl89_ifc_file_looks_valid( $source ) ) {
		return;
	}
	$model_manifest = is_readable( $manifest_source ) ? json_decode( (string) file_get_contents( $manifest_source ), true ) : array();
	if ( ! is_array( $model_manifest ) || empty( $model_manifest['ifcSha256'] ) || arl89_ifc_canonical_hash( $source ) !== $model_manifest['ifcSha256'] ) {
		return;
	}
	$destination = trailingslashit( arl89_ifc_private_dir() ) . 'foundation-3x3-reinforced.ifc';
	if ( ( ! file_exists( $destination ) || hash_file( 'sha256', $source ) !== hash_file( 'sha256', $destination ) ) && ! copy( $source, $destination ) ) {
		return;
	}

	$post_data = array(
			'post_type'    => ARL89_IFC_MODEL_CPT,
			'post_status'  => 'private',
			'post_title'   => 'Template Project - 3 m x 3 m Reinforced Foundation',
			'post_content' => 'IFC X and Y are horizontal plan axes, positive Z points upward to the sky, and natural soil level NSN is the horizontal X-Y plane at Z=0.00 m. The perimeter foundation was lowered so the top of the third nominal CMU course aligns exactly with the finished floor at Z=+0.15 m. Its base is now Z=-0.6596 m and top Z=-0.4596 m, maintaining 0.20 m footing height and exceeding the REP-2021 7.3.1.2 conceptual 600 mm minimum depth while geotechnical applicability remains subject to professional review. Five non-overlapping 15 cm existing-natural-soil display zones total 21.76 m2 / 3.264 m3 and are excluded from purchasing. Eight compacted selected-earth backfill zones total 0.736 m3 and sit over the footing shoulders: the centered 0.143 m CMU leaves 0.0785 m between each wall face and each edge of the 0.30 m footing/excavation. Exterior shoulders reach NSN through 0.4596 m, while interior shoulders rise 0.4080 m to Z=-0.0516 m below the floor subbase. Four grass surface strips total 16 m2 around the 3 m x 3 m footprint. Four separate 15 cm compacted-soil strips support only the perimeter footings, and a separate 10 cm compacted layer supports the isolated 4 inch floor slab whose finished surface is Z=+0.15 m. REP-2021 Figure 2 on Gaceta page 77 is used as a transverse-section review reference for natural soil, compacted fill, slab-on-ground and exterior wall foundation relationships, not as a released project detail. Three nominal 8 inch courses of 6 inch hollow CMU use running bond with alternate half-module offsets and an RT DGNTI-COPANIT 48-2001 material basis. Each of the 86 CMU pieces has an actual voided IFC profile, and every one of the 162 modeled hollows contains a separate 3000 psi project-basis grout solid; none remains empty. Continuous No. 4 perimeter bars turn the foundation corners, 28 No. 4 dowels connect the fully grouted wall to the footing, and 54 No. 3 stirrups reinforce the footing at 200 mm. Expanded steel mesh reinforces the isolated floor but does not anchor the wall. Concept visualization; supplier certificates, geotechnical review and structural release are required before construction.',
			'meta_input'   => array(
				'_arl89_ifc_seed_key' => ARL89_IFC_SEED_KEY,
				'_arl89_ifc_project'  => 'Template Projects',
				'_arl89_ifc_path'     => $destination,
				'_arl89_ifc_name'     => basename( $destination ),
				'_arl89_ifc_size'     => filesize( $source ),
				'_arl89_ifc_model_manifest' => arl89_ifc_json_meta( $model_manifest ),
				'_arl89_ifc_details'  => arl89_ifc_json_meta(
					array(
						'Footprint'     => '3.00 m x 3.00 m',
						'Orientation'   => 'IFC X/Y horizontal plan, positive Z vertical/up to the sky; drawings use XY plan, XZ elevation and YZ section',
						'Natural grade' => 'NSN is the horizontal X-Y plane at Z=0.00 m; perimeter foundation base Z=-0.6596 m and top Z=-0.4596 m',
						'Natural soil'  => 'Five non-overlapping 0.15 m existing-condition display zones outside the backfill; 21.76 m2 / 3.264 m3 represented; not a purchase quantity',
						'Site surface'  => '16.00 m2 grass surface around, but not below, the 3.00 m x 3.00 m footprint',
						'Foundation soil' => '0.15 m compacted strips only below footings',
						'Floor soil'    => '0.10 m compacted layer directly below floor',
						'Foundation backfill' => 'Eight 0.0785 m shoulders over the footing between centered 0.143 m CMU and 0.30 m excavation/footing edges: exterior to NSN Z=0.00 m, interior to floor-subbase underside Z=-0.0516 m; 0.736 m3 net',
						'Footing'       => '0.30 m wide x 0.20 m high; base Z=-0.6596 m and top Z=-0.4596 m',
						'Footing run'   => '10.80 m total strip length',
						'Masonry'       => '3 nominal 8 inch courses of 6 inch hollow CMU in running bond; unit solids end at Z=+0.1408 m and 9.2 mm modeled top caps complete the wall assemblies at finished floor Z=+0.1500 m; RT DGNTI-COPANIT 48-2001 basis; alternate course offset one-half module',
						'CMU model'      => '4 wall assemblies / 86 hollow-profile pieces / 12 horizontal mortar solids (8 inter-course + 4 top caps) / 79.72 full-block equivalents / 162 separate filled-core solids / 0 empty cores',
						'Floor'         => '4 inch (0.1016 m) slab',
						'Reinforcement' => '4 continuous No. 4 perimeter bars + 28 No. 4 CMU dowels + 54 No. 3 stirrups at 0.20 m',
						'Connections'   => '28 No. 4 foundation-to-CMU dowels inside fully filled cores; 9.4 mm head joints and 9.2 mm modeled horizontal mortar joints/top caps; 10 mm slab isolation joint; floor mesh is not wall anchorage',
						'Floor mesh'    => 'Expanded steel mesh; COPAMA, Cochez or HOPSA equivalent',
					)
				),
				'_arl89_ifc_elements' => arl89_ifc_json_meta(
					array(
						array( 'type' => 'IfcFooting', 'name' => 'Reinforced strip footing', 'count' => 4, 'specification' => '0.30 m wide x 0.20 m high; base Z=-0.6596 m and top Z=-0.4596 m; lowered to align nominal CMU course 3 top with finished floor Z=+0.15 m' ),
						array( 'type' => 'IfcBuildingElementProxy', 'name' => 'Compacted foundation subbase', 'count' => 4, 'specification' => '0.15 m deep strips matching footing footprints' ),
						array( 'type' => 'IfcBuildingElementProxy', 'name' => 'Compacted floor subbase', 'count' => 1, 'specification' => '2.537 m x 2.537 m x 0.10 m directly below slab' ),
						array( 'type' => 'IfcBuildingElementProxy', 'name' => 'Compacted foundation backfill', 'count' => 8, 'specification' => 'Eight non-overlapping 0.0785 m shoulders over the footing, between the centered CMU faces and 0.30 m footing/excavation edges; four exterior zones to NSN and four interior zones to Z=-0.0516 m; 0.736 m3 net' ),
						array( 'type' => 'IfcBuildingElementProxy', 'name' => 'Existing natural-soil display zones', 'count' => 5, 'specification' => 'Four exterior zones from Z=-0.15 m to NSN plus one interior zone from Z=-0.2016 m to the floor-subbase underside Z=-0.0516 m; 21.76 m2 / 3.264 m3 represented; not a purchase quantity' ),
						array( 'type' => 'IfcBuildingElementProxy', 'name' => 'Grass surface perimeter', 'count' => 4, 'specification' => 'Four 0.02 m display-surface strips totaling 16.00 m2 around, not below, the building footprint' ),
						array( 'type' => 'IfcWall', 'name' => '6 inch CMU wall assembly', 'count' => 4, 'specification' => 'North, south, east and west assemblies; 3 courses' ),
						array( 'type' => 'IfcBuildingElementPart', 'name' => '6 inch hollow CMU running-bond unit/cut piece', 'count' => 86, 'specification' => 'Actual voided IfcArbitraryProfileDefWithVoids geometry; 397 x 143 x 194 mm full-unit basis; RT DGNTI-COPANIT 48-2001; alternate courses offset one-half module; proprietary core shape and compliance require supplier submittal' ),
						array( 'type' => 'IfcBuildingElementProxy', 'name' => 'Horizontal CMU mortar joint/top cap', 'count' => 12, 'specification' => 'Twelve modeled 9.2 mm horizontal solids: eight inter-course bed-joint segments and four top caps; top caps raise the physical wall assembly from unit-solid top Z=+0.1408 m to Z=+0.1500 m' ),
						array( 'type' => 'IfcSlab', 'name' => 'Concrete floor slab', 'count' => 1, 'specification' => '4 inch (0.1016 m)' ),
						array( 'type' => 'IfcReinforcingBar', 'name' => 'No. 4 perimeter continuity bar', 'count' => 4, 'specification' => '12.7 mm; ASTM A615 Grade 60, fy 420 MPa / 60 ksi; bent corners modeled, final splice/development pending engineer' ),
						array( 'type' => 'IfcReinforcingBar', 'name' => 'No. 4 CMU dowel', 'count' => 28, 'specification' => '12.7 mm; 200 mm REP reference length at maximum 400 mm spacing; final anchorage pending engineer' ),
						array( 'type' => 'IfcBuildingElementProxy', 'name' => 'Fully filled CMU core', 'count' => 162, 'specification' => 'Every modeled hollow-block core filled with 3000 psi project-basis grout/concrete; 0 empty cores; mix and placement pending engineer' ),
						array( 'type' => 'IfcReinforcingBar', 'name' => 'No. 3 closed stirrup', 'count' => 54, 'specification' => '9.525 mm; ASTM A615 Grade 40, fy 280 MPa / 40 ksi; nominal 0.20 m spacing' ),
						array( 'type' => 'IfcDiscreteAccessory', 'name' => 'Slab perimeter isolation joint', 'count' => 4, 'specification' => '10 mm concept joint; final material/detail pending engineer' ),
						array( 'type' => 'IfcReinforcingMesh', 'name' => 'Expanded floor reinforcing mesh', 'count' => 1, 'specification' => 'COPAMA, Cochez or HOPSA equivalent; final gauge pending' ),
					)
				),
				'_arl89_ifc_materials' => arl89_ifc_json_meta(
					array(
						array( 'material' => 'Concrete - footings', 'specification' => '3000 psi ready-mix; mixer-truck delivery', 'net' => '0.648 m3 / 0.85 yd3', 'purchase' => 'Included in 1.37 m3 / 1.79 yd3 total order' ),
						array( 'material' => 'Compacted soil - below footings', 'specification' => '0.15 m selected fill only under strips; target density pending', 'net' => '0.486 m3 / 0.64 yd3 compacted', 'purchase' => '0.535 m3 / 0.70 yd3 incl. 10%; loose volume pending density' ),
						array( 'material' => 'Compacted soil - below floor', 'specification' => '0.10 m selected fill directly below isolated slab; target density pending', 'net' => '0.644 m3 / 0.84 yd3 compacted', 'purchase' => '0.708 m3 / 0.93 yd3 incl. 10%; loose volume pending density' ),
						array( 'material' => 'Compacted selected-earth foundation backfill', 'specification' => 'Eight 0.0785 m footing-shoulder zones between CMU and excavation edge from Z=-0.4596 m; exterior shoulders reach NSN and interior shoulders stop below the 0.10 m floor subbase; place in controlled lifts; density pending', 'net' => '0.736 m3 / 0.96 yd3 compacted', 'purchase' => '0.809 m3 / 1.06 yd3 compacted incl. 10%; loose delivery volume pending density/compaction factor' ),
						array( 'material' => 'Compacted soil - project total', 'specification' => 'Foundation subbase, floor subbase and foundation-shoulder backfill remain separate IFC/MTO zones', 'net' => '1.865 m3 / 2.44 yd3 compacted', 'purchase' => '2.052 m3 / 2.68 yd3 compacted incl. 10%; confirm loose-to-compacted factor' ),
						array( 'material' => 'Existing natural soil', 'specification' => 'Four exterior 0.15 m display zones end at NSN; one interior 0.15 m zone lies below the 0.10 m floor subbase; geotechnical properties pending', 'net' => '3.264 m3 / 4.27 yd3 represented existing condition', 'purchase' => 'Not a material order; verify actual excavation, bearing and improvement after site investigation' ),
						array( 'material' => 'Grass surface restoration', 'specification' => 'Perimeter surface around the 3.00 m x 3.00 m footprint', 'net' => '16.00 m2 model area', 'purchase' => '16.00 m2 planning basis before waste/species/topsoil allowance' ),
						array( 'material' => 'Concrete - 4 inch slab', 'specification' => '3000 psi ready-mix; mixer-truck delivery', 'net' => '0.654 m3 / 0.86 yd3', 'purchase' => 'Included in 1.37 m3 / 1.79 yd3 foundation/slab order' ),
						array( 'material' => 'Concrete/grout - project total', 'specification' => '3000 psi project basis; foundation/slab mix and flowable masonry core-fill grout remain separate approved mix designs', 'net' => '1.503 m3 / 1.97 yd3 incl. 0.201 m3 / 0.26 yd3 CMU core fill', 'purchase' => '1.58 m3 / 2.06 yd3 combined planning quantity incl. 5%; place separate orders unless one approved mix serves both applications' ),
						array( 'material' => '6 inch hollow CMU blocks', 'specification' => 'Actual hollow-shell IFC geometry; RT DGNTI-COPANIT 48-2001 material/dimension basis; 397 x 143 x 194 mm full-unit basis within nominal 6 x 8 x 16 inch module; running bond with half runners', 'net' => '79.72 full-block equivalents / 86 modeled pieces / 162 modeled hollows', 'purchase' => '84 full blocks incl. 5% allowance; require supplier certificate and tests; approve proprietary core geometry, classification, cutting and bond layout' ),
						array( 'material' => 'No. 4 reinforcing bars', 'specification' => '12.7 mm; ASTM A615 Grade 60, fy 420 MPa / 60 ksi; includes 43.20 m perimeter continuity and 5.60 m CMU dowels', 'net' => '48.80 m / 48.51 kg', 'purchase' => '5 bars x 12 m; final bend/cut/splice schedule pending engineer' ),
						array( 'material' => 'No. 3 stirrup bars', 'specification' => '9.525 mm; ASTM A615 Grade 40, fy 280 MPa / 40 ksi; approx. 0.560 kg/m', 'net' => '34.66 m / 19.41 kg', 'purchase' => '3 bars x 12 m; yields 54 concept stirrups subject to approved schedule' ),
						array( 'material' => 'CMU full core-fill grout/concrete', 'specification' => '3000 psi project basis; 162 modeled filled cores / 0 empty; flow, aggregate size, cleanouts, lifts and consolidation pending structural specification', 'net' => '0.201 m3 / 0.26 yd3 model geometry', 'purchase' => '0.22 m3 / 0.29 yd3 incl. 10%; select one approved premixed, ready-mix/pump or site-mixer alternative' ),
						array( 'material' => 'Block-laying mortar', 'specification' => '9.2 mm modeled horizontal joints/top caps plus 9.4 mm estimated head joints; mortar type and proportions require approved masonry specification', 'net' => '0.062 m3 / 0.08 yd3 wet mortar (0.042625 m3 modeled horizontal + 0.019297 m3 estimated head joints)', 'purchase' => '0.068 m3 / 0.09 yd3 incl. 10%; about 5 x 40 kg premix bags at provisional 0.014 m3/bag, verify declared yield' ),
						array( 'material' => 'Slab isolation-joint material', 'specification' => '10 mm concept perimeter interface between slab and CMU', 'net' => '10.11 linear m', 'purchase' => 'Final compressible filler/sealant product and allowance pending detail approval' ),
						array( 'material' => 'Expanded floor mesh', 'specification' => 'COPAMA, Cochez or HOPSA equivalent; final sheet/gauge and laps pending', 'net' => '6.14 m2 installed inside cover', 'purchase' => '6.75 m2 incl. 10% allowance' ),
					)
				),
				'_arl89_ifc_concrete_options' => arl89_ifc_json_meta(
					array(
						array( 'method' => 'Ready-mix truck', 'classification' => 'Specified test-model method', 'cement' => 'Included by supplier', 'sand' => 'Included by supplier', 'stone' => 'Included by supplier', 'water' => 'Supplier-controlled in the approved 3000 psi mix; do not add site water without written authorization and ticket correction', 'concrete' => '1.37 m3 / 1.79 yd3 incl. 5% allowance', 'control' => 'Order 3000 psi mix; confirm supplier minimum load, slump, ticket, placement and cylinders' ),
						array( 'method' => 'Site mix - mechanical mixer', 'classification' => 'Planning alternative', 'cement' => '12 bags x 42.5 kg', 'sand' => '0.71 m3 / 0.93 yd3', 'stone' => '1.06 m3 / 1.39 yd3', 'water' => 'Provisional project-planning check: 255 L / about 14 fills of one 5 US gal container (18.93 L each), based on w/c 0.50 for 510 kg cement; replace with approved mix-design batch water corrected for aggregate moisture', 'concrete' => 'Nominal 1:2:3 loose-volume estimate', 'control' => 'Trial/approved batch design, controlled water-cement ratio, aggregate-moisture correction and strength tests required' ),
						array( 'method' => 'Site mix - manual', 'classification' => 'Not preferred for structural concrete', 'cement' => '12 bags x 42.5 kg', 'sand' => '0.71 m3 / 0.93 yd3; about 5 nominal 5 ft3 wheelbarrow capacities', 'stone' => '1.06 m3 / 1.39 yd3; about 8 nominal 5 ft3 wheelbarrow capacities', 'water' => 'Provisional project-planning check: 255 L / about 14 fills of one 5 US gal container (18.93 L each), based on w/c 0.50 for 510 kg cement; replace with approved mix-design batch water corrected for aggregate moisture', 'concrete' => 'Nominal 1:2:3 loose-volume estimate', 'control' => 'Cochez/retail wheelbarrow capacity must be verified and calibrated level-full; use only with engineer approval, controlled water-cement ratio, aggregate-moisture correction and strict batching/testing' ),
						array( 'method' => 'Bagged 3000 psi dry concrete', 'classification' => 'Foundation/slab supplier alternative - choose instead of ready-mix', 'cement' => '72 bags x 42.5 kg (68 net + allowance)', 'sand' => 'Included in each bag', 'stone' => 'Included in each bag', 'water' => 'Manufacturer reference: 216-288 L total / about 12-16 containers of 5 US gal (18.93 L each); verify the selected bag instructions and field consistency', 'concrete' => '1.37 m3 / 1.79 yd3 foundation/slab purchase basis', 'control' => 'Argos yield: 52 bags/m3; core-fill grout is a separate approved masonry application' ),
					)
				),
				'_arl89_ifc_masonry_options' => arl89_ifc_json_meta(
					array(
						array( 'application' => 'Block-laying mortar', 'method' => 'Premixed mortar bags', 'quantity' => '5 x 40 kg provisional', 'materials' => 'Factory-blended cementitious mortar; water per manufacturer', 'control' => 'Basis is 0.068 m3 incl. 10% and provisional 0.014 m3/bag yield; approve mortar type and verify bag yield before purchase' ),
						array( 'application' => 'Block-laying mortar', 'method' => 'Manual site batch', 'quantity' => '0.068 m3 / 0.09 yd3 wet mortar', 'materials' => 'Planning allowance: 2 x 42.5 kg cement bags + 0.08 m3 / 0.10 yd3 clean masonry sand; water adjusted to approved workability', 'control' => 'Calibrate boxes/buckets, account for sand moisture, and approve proportions/trial batch; hand mixing only if project quality plan permits' ),
						array( 'application' => 'Block-laying mortar', 'method' => 'Mechanical mixer assisted', 'quantity' => '0.068 m3 / 0.09 yd3 wet mortar', 'materials' => 'Same approved site-batch materials as manual option', 'control' => 'Preferred site-batch method; control batch size, mixing time, water, retempering and pot life' ),
						array( 'application' => 'Full CMU core fill', 'method' => 'Premixed/ready-mix masonry grout', 'quantity' => '0.22 m3 / 0.29 yd3 incl. 10%', 'materials' => '3000 psi project basis; flowable grout/concrete suitable for 162 modeled cores', 'control' => 'Confirm minimum order/yield, aggregate size, flow, cleanouts, lift height, consolidation and testing with engineer/supplier' ),
						array( 'application' => 'Full CMU core fill', 'method' => 'Mechanical site mixer', 'quantity' => '0.22 m3 / 0.29 yd3 incl. 10%', 'materials' => 'Approved grout trial mix; cement, fine aggregate and any coarse aggregate only as specified', 'control' => 'Do not reuse the nominal 1:2:3 footing mix without an approved grout design; control water and test strength' ),
					)
				),
				'_arl89_ifc_premix' => arl89_ifc_json_meta(
					array(
						'product'          => 'Argos Concrefacil 3000 psi P7',
						'bagWeight'        => '42.5 kg',
						'declaredYield'    => '0.0192 m3 / 19.2 L per bag (52 bags/m3)',
						'netConcrete'      => '1.302 m3 / 1.70 yd3 foundation/slab only',
						'netBagsExact'     => '67.70 bags',
						'netBagsRounded'   => '68 bags',
						'purchaseConcrete' => '1.37 m3 / 1.79 yd3 incl. 5%',
						'purchaseBags'     => '72 bags',
						'purchaseMass'     => '3,060 kg',
						'waterReference'   => '216-288 L total (3-4 L per bag) / about 12-16 containers of 5 US gal (18.93 L each)',
						'choiceNote'       => 'Foundation/slab alternative only. Do not add these bags to ready-mix/site-mix quantities, and do not substitute this mix for masonry core-fill grout without approval.',
						'controlNote'      => 'Add water gradually to required consistency. Confirm field yield, slump, placement, curing and strength testing.',
					)
				),
				'_arl89_ifc_earthwork' => arl89_ifc_json_meta(
					array(
						array( 'zone' => 'Foundation subbase', 'geometry' => '4 strips / 3.24 m2', 'thickness' => '0.15 m', 'net' => '0.486 m3 / 0.64 yd3', 'purchase' => '0.535 m3 / 0.70 yd3 compacted incl. 10%', 'control' => 'Only below footings; loose delivery volume requires compaction factor' ),
						array( 'zone' => 'Floor subbase', 'geometry' => '2.537 m x 2.537 m / 6.44 m2', 'thickness' => '0.10 m', 'net' => '0.644 m3 / 0.84 yd3', 'purchase' => '0.708 m3 / 0.93 yd3 compacted incl. 10%', 'control' => 'Directly below isolated slab; verify elevation and target density' ),
						array( 'zone' => 'Foundation backfill', 'geometry' => '8 non-overlapping footing shoulders / 1.696 m2 plan', 'thickness' => '0.0785 m transverse width; exterior height 0.4596 m to NSN; interior height 0.4080 m to floor-subbase underside Z=-0.0516 m', 'net' => '0.736 m3 / 0.96 yd3', 'purchase' => '0.809 m3 / 1.06 yd3 compacted incl. 10%', 'control' => 'Fill is over the footing between CMU and excavation edge; verify selected material, drainage, lift thickness, density and loose-to-compacted factor' ),
						array( 'zone' => 'Combined compacted soil', 'geometry' => 'Foundation subbase + floor subbase + foundation-shoulder backfill', 'thickness' => 'Separate zones/layers', 'net' => '1.865 m3 / 2.44 yd3', 'purchase' => '2.052 m3 / 2.68 yd3 compacted incl. 10%', 'control' => 'Do not order loose fill from compacted volume without supplier/geotechnical factor' ),
						array( 'zone' => 'Existing natural soil reference', 'geometry' => '5 non-overlapping zones / 21.76 m2', 'thickness' => '0.15 m: four exterior zones to NSN and one interior zone below the floor subbase', 'net' => '3.264 m3 / 4.27 yd3 existing condition', 'purchase' => 'No purchase quantity', 'control' => 'Foundation base is Z=-0.6596 m; confirm actual strata, bearing, excavation and improvement from geotechnical investigation' ),
						array( 'zone' => 'Grass surface perimeter', 'geometry' => 'Site area outside the 3.00 m x 3.00 m footprint / 16.00 m2', 'thickness' => '0.02 m display surface', 'net' => '16.00 m2', 'purchase' => '16.00 m2 planning basis', 'control' => 'Confirm species, topsoil depth, drainage and restoration allowance' ),
					)
				),
				'_arl89_ifc_rebar_options' => arl89_ifc_json_meta(
					array(
						array( 'bar' => 'No. 4', 'stock' => '20 ft / 6.096 m', 'pieces' => 9, 'purchased' => '54.86 m', 'offcut' => '6.06 m', 'note' => 'ASTM A615 Grade 60, fy 420 MPa / 60 ksi; requires approved bends/splices because perimeter lines exceed stock length' ),
						array( 'bar' => 'No. 4', 'stock' => '30 ft / 9.144 m', 'pieces' => 6, 'purchased' => '54.86 m', 'offcut' => '6.06 m', 'note' => 'HOPSA Grade 60 basis; requires approved bends/splices and cutting schedule' ),
						array( 'bar' => 'No. 4', 'stock' => '40 ft / 12.192 m', 'pieces' => 5, 'purchased' => '60.96 m', 'offcut' => '12.16 m', 'note' => 'Grade 60 basis; confirm transport, bend capacity and stock' ),
						array( 'bar' => 'No. 4', 'stock' => '12 m', 'pieces' => 5, 'purchased' => '60.00 m', 'offcut' => '11.20 m', 'note' => 'Grade 60 basis; includes perimeter continuity bars and 28 dowels' ),
						array( 'bar' => 'No. 3', 'stock' => '20 ft / 6.096 m', 'pieces' => 6, 'purchased' => '36.58 m', 'offcut' => '1.91 m', 'note' => 'ASTM A615 Grade 40, fy 280 MPa / 40 ksi; concept cutting basis for 54 stirrups' ),
						array( 'bar' => 'No. 3', 'stock' => '30 ft / 9.144 m', 'pieces' => 4, 'purchased' => '36.58 m', 'offcut' => '1.91 m', 'note' => 'HOPSA Grade 40 basis; verify approved hooks and cutting schedule' ),
						array( 'bar' => 'No. 3', 'stock' => '40 ft / 12.192 m', 'pieces' => 3, 'purchased' => '36.58 m', 'offcut' => '1.91 m', 'note' => 'Grade 40 basis; concept cutting basis for 54 stirrups' ),
						array( 'bar' => 'No. 3', 'stock' => '12 m', 'pieces' => 3, 'purchased' => '36.00 m', 'offcut' => '1.34 m', 'note' => 'Grade 40 basis; lowest total-length offcut before fabrication losses' ),
					)
				),
				'_arl89_ifc_sources' => arl89_ifc_json_meta(
					array(
						array( 'name' => 'Gaceta Oficial No. 29594-A - REP-2021 official publication', 'url' => 'https://gacetaoficial.gob.pa/pdfTemp/29594_A/92903.pdf' ),
						array( 'name' => 'MICI DGNTI - RT DGNTI-COPANIT 48-2001 hollow concrete block regulation', 'url' => 'https://mici.gob.pa/dgnti-reglamento-tecnico/' ),
						array( 'name' => 'CAPAC - 2026-2029 construction collective agreement announcement', 'url' => 'https://capac.org/2026/01/capac-informa-sobre-nuevo-convenio-colectivo-en-el-sector-construccion/' ),
						array( 'name' => 'HOPSA - Argos general cement 42.5 kg', 'url' => 'https://hopsa.com/products/cemento-uso-general-argos-42-5-kg' ),
						array( 'name' => 'HOPSA - Argos Concrefacil 3000 psi 42.5 kg', 'url' => 'https://hopsa.com/products/concrefacil-argos-3000-psi-p7-42-5-kg' ),
						array( 'name' => 'Argos Panama - Concrefacil technical sheet and declared yield', 'url' => 'https://www.argos.com.pa/wp-content/uploads/2025/05/FT-ML-CONCREFACIL.pdf' ),
						array( 'name' => 'Do it Center Panama - nominal 5 ft3 construction wheelbarrow reference', 'url' => 'https://www.doitcenter.com.pa/productos/carretilla-5-pies-cubicos-para-proline-carretillas-wb7200s-3121308' ),
						array( 'name' => 'HOPSA - No. 4 bar 1/2 in x 30 ft Grade 60', 'url' => 'https://hopsa.com/products/barra-corrugada-de-hierro-negro-1-2-in-x-30-12-7mm-x-9-14m-grado-60' ),
						array( 'name' => 'HOPSA - No. 3 bar 3/8 in x 30 ft Grade 40', 'url' => 'https://hopsa.com/products/barra-corrugada-de-hierro-negro-3-8-in-x-30-9-5mm-x-9-14m-grado-40' ),
						array( 'name' => 'HOPSA - 6 inch CMU block', 'url' => 'https://hopsa.com/collections/materiales-de-construccion-1' ),
					)
				),
				'_arl89_ifc_documentation' => arl89_ifc_json_meta(
					array(
						'summary' => 'Views regenerate from the currently loaded IFC geometry using XY for plans and XZ/YZ for elevations, longitudinal sections and transverse sections. Numbered leaders identify model elements and resolve through a separate keynote schedule; their sheet positions may be edited without changing IFC geometry. The 3D section plane clips the actual mesh; SVG sheets project only elements found in that active file and show the NSN Z=0.00 datum. The footing/CMU assembly is lowered to Z=-0.6596 m so the third nominal CMU-course top aligns with finished floor Z=+0.15 m. Hollow CMU shells, separate grout solids, corner continuity bars, 28 CMU dowels, all 162 filled cores, running-bond units, isolated slab interface, natural soil and grass perimeter are present in the template model; the set is not for construction until controlled notes, dimensions and open engineering items are reviewed and signed.',
						'drawingIndex' => array(
							array( 'id' => 'A-101', 'title' => 'Foundation and floor plan', 'type' => 'Plan', 'status' => 'Concept' ),
							array( 'id' => 'S-102', 'title' => 'Reinforcement and connection plan', 'type' => 'Structural plan', 'status' => 'IFC-derived / engineer review' ),
							array( 'id' => 'S-103', 'title' => 'Slab, joint and expanded-mesh plan', 'type' => 'Structural plan', 'status' => 'IFC-derived / engineer review' ),
							array( 'id' => 'C-101', 'title' => 'Foundation and floor subbase plan', 'type' => 'Civil plan', 'status' => 'IFC-derived / geotechnical review' ),
							array( 'id' => 'C-102', 'title' => 'Natural-soil and grass site plan', 'type' => 'Civil/site plan', 'status' => 'IFC-derived / geotechnical and landscape review' ),
							array( 'id' => 'A-201', 'title' => 'Opaque model-derived elevation with NSN datum', 'type' => 'Elevation XZ', 'status' => 'IFC-derived / author review' ),
							array( 'id' => 'A-202', 'title' => 'Opaque model-derived elevation with NSN datum', 'type' => 'Elevation YZ', 'status' => 'IFC-derived / author review' ),
							array( 'id' => 'S-301', 'title' => 'Transverse section - footing, hollow CMU, grout, slab and subbases', 'type' => 'Transverse section YZ', 'status' => 'Active IFC geometry / engineer review' ),
							array( 'id' => 'S-302', 'title' => 'Longitudinal section - footing continuity, floor and site datum', 'type' => 'Longitudinal section XZ', 'status' => 'Active IFC geometry / engineer review' ),
							array( 'id' => 'S-401', 'title' => 'Exterior wall, footing shoulder backfill and floor interface', 'type' => 'Model-derived detail', 'status' => 'Active IFC elements / construction detail pending engineer' ),
							array( 'id' => 'S-402', 'title' => 'CMU dowels, corner bars, stirrups, grout and slab joint', 'type' => 'Connection details', 'status' => 'Active IFC elements / construction detail pending engineer' ),
						),
						'bimImplications' => array(
							array( 'content' => 'Geometry and view projection', 'update' => 'Regenerated from the active IFC element bounds; plan XY, elevation XZ and section YZ update when the model changes.', 'control' => 'Verify model coordinates, cut position, occlusion and graphical hierarchy after every IFC revision.' ),
							array( 'content' => 'Keynotes and specifications', 'update' => 'Numbered model callouts are mapped to project metadata and displayed in the keynote schedule.', 'control' => 'Element mapping, wording, product references and code applicability require discipline-author review; IFC geometry alone does not author a specification.' ),
							array( 'content' => 'Dimensions, revisions and issue status', 'update' => 'Datum and model quantities can be derived, but sheet dimensions, revision history and approvals remain controlled records.', 'control' => 'Do not issue for construction until the drawing set is dimensioned, coordinated, checked and signed by the responsible professionals.' ),
						),
						'audit' => array(
							array( 'id' => 'AUD-01', 'scope' => 'IFC source and geometry', 'finding' => 'IFC4 seed contains 378 represented products and a model-derived manifest.', 'evidence' => 'Generator and IfcOpenShell geometry validation; private download hash must match manifest.', 'status' => 'PASS', 'action' => 'Repeat validation and hash comparison after every uploaded revision.' ),
							array( 'id' => 'AUD-02', 'scope' => 'Coordinates and datum', 'finding' => 'IFC X/Y are horizontal, positive Z is vertical, and NSN is Z=0.00 m.', 'evidence' => 'Project properties, viewer axes and SVG projection basis.', 'status' => 'PASS', 'action' => 'Preserve coordinates when federating or replacing the IFC.' ),
							array( 'id' => 'AUD-03', 'scope' => 'Vertical alignment', 'finding' => 'Footing base Z=-0.6596 m and top/CMU base Z=-0.4596 m. CMU unit solids end at Z=+0.1408 m; modeled 9.2 mm top caps complete the wall assembly at finished floor Z=+0.1500 m.', 'evidence' => 'Manifest dimensions distinguish cmuHighestUnitSolidTopElevation from cmuWallAssemblyTopElevation; validator checks both elevations and the physical mortar geometry.', 'status' => 'PASS', 'action' => 'Confirm this architectural relationship and the resulting excavation depth with the responsible professionals.' ),
							array( 'id' => 'AUD-04', 'scope' => 'Foundation and earthwork', 'finding' => 'Eight 78.5 mm compacted shoulders occupy the space over each footing between CMU and excavation edge without volumetric overlap.', 'evidence' => 'Exact plan bounds, footing containment and IFC collision checks.', 'status' => 'PASS', 'action' => 'Approve selected fill, drainage, lift thickness, target density and loose-volume conversion.' ),
							array( 'id' => 'AUD-05', 'scope' => 'CMU geometry and materials', 'finding' => '86 hollow-profile pieces in running bond contain 162 separate full-core grout solids and zero empty modeled cores. Twelve 9.2 mm horizontal mortar solids include eight inter-course joints and four top caps, so the physical wall assembly reaches Z=+0.1500 m while unit solids stop at Z=+0.1408 m.', 'evidence' => 'IfcArbitraryProfileDefWithVoids, one grout solid per modeled hollow, and IfcBuildingElementProxy mortar geometry aggregated to each wall.', 'status' => 'REVIEW', 'action' => 'Obtain supplier RT DGNTI-COPANIT 48-2001 certification and approve proprietary unit geometry, mortar and grout.' ),
							array( 'id' => 'AUD-06', 'scope' => 'Reinforcement and connections', 'finding' => 'Four No. 4 perimeter paths, 28 No. 4 CMU dowels and 54 No. 3 stirrups are modeled.', 'evidence' => 'IFC reinforcing entities and property sets include grade/fy bases.', 'status' => 'REVIEW', 'action' => 'Engineer to release cover, bends, lap/development, dowel embedment and fabrication schedule.' ),
							array( 'id' => 'AUD-07', 'scope' => 'Floor interface', 'finding' => 'The 101.6 mm slab is isolated 10 mm from CMU and uses expanded mesh that stops inside cover.', 'evidence' => 'IfcSlab, four joint segments and one IfcReinforcingMesh.', 'status' => 'REVIEW', 'action' => 'Approve joint product, mesh sheet/gauge/laps and slab edge detail.' ),
							array( 'id' => 'AUD-08', 'scope' => 'Quantities and purchasing', 'finding' => 'MTO is calculated from generated geometry and reports net and planning quantities separately.', 'evidence' => 'Manifest takeoff, materials, earthwork and purchase alternatives.', 'status' => 'PASS', 'action' => 'Do not combine mutually exclusive supply alternatives; obtain current quotations and minimum-order rules.' ),
							array( 'id' => 'AUD-09', 'scope' => 'Drawings and keynotes', 'finding' => 'Plans, elevations, transverse/longitudinal sections and details project the active model; keynote placement is sheet data, not IFC geometry.', 'evidence' => 'Runtime projection and drawing index A/C/S series.', 'status' => 'REVIEW', 'action' => 'Discipline authors must dimension, coordinate, revise and sign the issue set.' ),
							array( 'id' => 'AUD-10', 'scope' => 'Labor and CAPAC convention', 'finding' => 'The model separates 61 catalog occupations, professional project roles, worker capabilities, historical wages and six activity-based productivity standards. The default one-albañil/one-ayudante crew is sufficient for foundation concrete, CMU and slab tasks; earthwork remains blocked for an operator/second helper and rebar remains blocked for a reforzador. Capataz is optional oversight, not a mandatory productive FTE.', 'evidence' => 'CAPAC-SUNTRACS 2022-2025 clauses 111-115 and Anexo IA; historical wage values expire on 2025-12-31 and current editable rates remain zero.', 'status' => 'REVIEW', 'action' => 'Confirm the currently applicable agreement, project type, occupation, worker evidence and current hourly rate; do not treat multioficio as a convention category or double-book one worker.' ),
						),
						'keynotes' => array(
							array( 'id' => 'K01', 'element' => 'Perimeter wall foundation, floor alignment and NSN datum', 'specification' => 'Current model: NSN Z=0.00 m; foundation base Z=-0.6596 m, top/CMU base Z=-0.4596 m; 300 mm wide x 200 mm thick; nominal CMU course 3 top aligned with finished floor Z=+0.15 m; 3000 psi concrete.', 'reference' => 'REP-2021 7.3.1.1 and 7.3.1.2 / project alignment decision', 'status' => 'MODEL UPDATED - depth exceeds the cited 600 mm conceptual minimum; soil bearing, system applicability and final design remain geotechnical/structural controls.' ),
							array( 'id' => 'K02', 'element' => 'Foundation longitudinal steel', 'specification' => 'Current IFC: four continuous No. 4 perimeter bar lines with bent geometry at every corner; ASTM A615 Grade 60, fy 420 MPa / 60 ksi.', 'reference' => 'REP-2021 7.3.1.2 and 7.3.12 Figure 1', 'status' => 'MODEL UPDATED - final bar placement, cover, bends, laps and development require engineer release.' ),
							array( 'id' => 'K03', 'element' => 'Foundation rings/stirrups', 'specification' => 'Current IFC: 54 No. 3 closed stirrups at nominal 200 mm; ASTM A615 Grade 40, fy 280 MPa / 40 ksi.', 'reference' => 'REP-2021 7.3.1.2', 'status' => 'MODEL UPDATED - final cover and hook fabrication schedule require engineer release.' ),
							array( 'id' => 'K04', 'element' => 'CMU-to-foundation dowels', 'specification' => 'Current IFC: 28 No. 4 vertical dowels at no more than 400 mm inside a wall with all 162 cores filled; 200 mm REP reference length.', 'reference' => 'REP-2021 7.3.10', 'status' => 'MODEL UPDATED - final embedment/development, grout and cell alignment require engineer release.' ),
							array( 'id' => 'K05', 'element' => 'CMU confinement', 'specification' => 'Tie columns at corners/intersections/isolated ends; cited minimum 100 x 250 mm with two No. 4 verticals and No. 3 ties at 200 mm.', 'reference' => 'REP-2021 7.3.3 and 7.3.3.2', 'status' => 'OPEN - not present in current three-course concept model.' ),
							array( 'id' => 'K06', 'element' => 'Floor slab, isolation joint and expanded mesh', 'specification' => '101.6 mm slab over separate 100 mm compacted subbase; 10 mm perimeter isolation joint; mesh stops 30 mm inside slab edge.', 'reference' => 'Project basis / engineer detail', 'status' => 'MODEL UPDATED - mesh reinforces only the slab and does not replace CMU dowels or tie columns; final mesh/joint product pending.' ),
							array( 'id' => 'K07', 'element' => 'Foundation subbase', 'specification' => '150 mm compacted selected fill only below perimeter foundation strips, from Z=-0.8096 m to foundation base Z=-0.6596 m.', 'reference' => 'Geotechnical design / REP-2021 Chapter 6 and 7.3.1.1', 'status' => 'OPEN - density, Proctor, bearing and improvement requirements pending site report.' ),
							array( 'id' => 'K08', 'element' => 'Foundation corner/intersection continuity', 'specification' => 'The IFC contains four closed perimeter No. 4 bar paths turning every corner. REP Figure 1 illustrates a 0.30 m splice; it is a reference, not a released lap length.', 'reference' => 'REP-2021 7.3.12, Figure 1', 'status' => 'MODEL UPDATED - exact bend radii, splice/development and fabrication segmentation remain engineer-controlled.' ),
							array( 'id' => 'K09', 'element' => 'Reinforcing steel yield strength', 'specification' => 'REP minimum fy = 280 MPa / 40 ksi, ASTM A615 or A706. Referenced purchase basis: No. 4 Grade 60 fy 420 MPa / 60 ksi; No. 3 Grade 40 fy 280 MPa / 40 ksi.', 'reference' => 'REP-2021 7.6.1.2', 'status' => 'Confirm one approved structural bar schedule; mixed grades affect development and splice checks.' ),
							array( 'id' => 'K10', 'element' => 'CMU running bond, hollows and unit compliance', 'specification' => 'The IFC models 86 individual voided-profile pieces on an RT DGNTI-COPANIT 48-2001 dimension/material basis; full-unit basis is 397 x 143 x 194 mm and course 2 begins with half runners.', 'reference' => 'RT DGNTI-COPANIT 48-2001 / approved supplier and shop layout', 'status' => 'MODEL UPDATED - actual hollows and separate grout solids are visible in the interactive section; require supplier certificate and approve proprietary core geometry, classification, cuts, mortar and confinement.' ),
							array( 'id' => 'K11', 'element' => 'CMU mortar and full core fill', 'specification' => 'All 162 modeled cores are filled; 0 empty. Twelve 9.2 mm horizontal mortar solids include 8 inter-course joints and 4 top caps; 9.4 mm head joints remain an estimating basis. Core-fill net volume is 0.201 m3 and block-laying mortar net volume is 0.061923 m3.', 'reference' => 'Project masonry specification / structural design', 'status' => 'MODEL UPDATED - unit solids stop at Z=+0.1408 m and modeled top caps complete the wall assembly at Z=+0.1500 m; select approved mortar and grout alternatives and confirm flow, lifts, cleanouts, consolidation and testing.' ),
							array( 'id' => 'K12', 'element' => 'Existing natural-soil reference zones', 'specification' => 'Current IFC: four exterior 0.15 m zones end at NSN and one interior 0.15 m zone lies from Z=-0.2016 m to the floor-subbase underside Z=-0.0516 m; 21.76 m2 / 3.264 m3 represented and excluded from purchase quantities.', 'reference' => 'Geotechnical design / REP-2021 Chapter 6', 'status' => 'MODEL UPDATED - visualization basis only; actual soil profile, bearing, excavation and improvement require geotechnical confirmation.' ),
							array( 'id' => 'K13', 'element' => 'Grass surface perimeter', 'specification' => 'Current IFC: four 0.02 m display strips totaling 16.00 m2 at NSN around, but not below, the 3.00 m x 3.00 m footprint.', 'reference' => 'Project site and landscape specification', 'status' => 'MODEL UPDATED - confirm species, topsoil, drainage and restoration allowance.' ),
							array( 'id' => 'K14', 'element' => 'Compacted foundation backfill', 'specification' => 'Current IFC: eight selected-earth shoulders over the footing, each 0.0785 m wide between the centered 0.143 m CMU face and the 0.30 m footing/excavation edge, totaling 1.696 m2 plan / 0.736 m3 compacted. Exterior shoulders rise 0.4596 m to NSN; interior shoulders rise 0.4080 m to Z=-0.0516 m below the floor subbase.', 'reference' => 'REP-2021 Figure 2, Gaceta page 77 / geotechnical specification', 'status' => 'MODEL UPDATED - Figure 2 confirms the compacted-fill relationship conceptually; approve material, drainage, lift thickness, density and loose-to-compacted factor before purchase or construction.' ),
						),
						'specifications' => array(
							array( 'section' => '03 30 00', 'title' => 'Cast-in-place concrete', 'requirement' => '3000 psi project basis; approved mix, controlled water, placement, curing and strength verification.' ),
							array( 'section' => '03 20 00', 'title' => 'Concrete reinforcing', 'requirement' => 'REP minimum fy 280 MPa / 40 ksi to ASTM A615 or A706. Current supplier references: No. 4 Grade 60 fy 420 MPa and No. 3 Grade 40 fy 280 MPa; cover, hooks, laps, dowel anchorage and chairs require structural schedule.' ),
							array( 'section' => '04 22 00', 'title' => 'Concrete unit masonry', 'requirement' => 'Nominal 6 inch hollow CMU to RT DGNTI-COPANIT 48-2001 basis; three courses in running bond, alternate half runners, all 162 cores filled, 9.4 mm head joints, and 9.2 mm modeled horizontal joints/top caps. Supplier certification, mortar type, grout mix, cuts and confinement require approval.' ),
							array( 'section' => '31 23 23', 'title' => 'Fill and compaction', 'requirement' => 'Existing natural soil, 150 mm foundation subbase, 100 mm floor subbase, 459.6 mm exterior footing-shoulder backfill and 408.0 mm interior shoulder backfill remain separate model/MTO zones. Place selected material in controlled lifts; field density, drainage, actual strata and loose-to-compacted factor remain pending.' ),
							array( 'section' => '32 92 00', 'title' => 'Turf and grasses', 'requirement' => 'Restore 16.00 m2 around the footprint; confirm topsoil, species, drainage, watering and establishment requirements.' ),
							array( 'section' => '01 33 00', 'title' => 'Submittals', 'requirement' => 'Approve mix tickets, reinforcement shop details, mesh data sheet, block/mortar data and geotechnical recommendations before purchase.' ),
						),
						'repReview' => array(
							array( 'item' => 'Applicable system and site classification', 'model' => 'Three-course concept only', 'requirement' => 'Confirm Chapter 7 typical-construction applicability, complete load path and site parameters.', 'status' => 'OPEN' ),
							array( 'item' => 'Geotechnical characterization', 'model' => 'Not provided', 'requirement' => 'REP-2021 7.3.1.1 refers foundation design to Chapter 6 and a suitable professional.', 'status' => 'OPEN' ),
							array( 'item' => 'Perimeter foundation depth and floor alignment', 'model' => 'NSN Z=0.00 m; base Z=-0.6596 m and top/CMU base Z=-0.4596 m encoded in IFC; highest CMU unit solid top Z=+0.1408 m and modeled horizontal mortar assembly/top cap reaches finished floor Z=+0.1500 m', 'requirement' => '7.3.1.2 cites 600 mm minimum into natural soil unless laboratory evidence supports less; project vertical alignment remains subject to architectural, structural and geotechnical coordination.', 'status' => 'REVIEW' ),
							array( 'item' => 'Exterior-wall foundation section and backfill', 'model' => 'NSN is the X-Y plane at Z=0.00 m; exterior backfill reaches NSN and interior backfill stops below the 100 mm floor subbase, without overlapping footing, subbase or represented natural soil', 'requirement' => 'REP-2021 Figure 2 on Gaceta page 77 depicts natural soil, compacted fill, slab-on-ground and the exterior-wall foundation section. Use it as a relationship/reference only; approve project dimensions, drainage and geotechnical compaction criteria.', 'status' => 'REVIEW' ),
							array( 'item' => '300 x 200 mm foundation reinforcement', 'model' => 'Four continuous No. 4 perimeter lines; 54 No. 3 rings at 200 mm', 'requirement' => '7.3.1.2 typical geometry is represented; final design, cover, hooks and fabrication require engineer release.', 'status' => 'REVIEW' ),
							array( 'item' => 'Wall anchorage and confinement', 'model' => '28 dowels and 162 fully filled cores modeled; tie columns/bands not modeled', 'requirement' => 'Approve dowel development, full-core grout procedure and complete confinement per 7.3.3 and 7.3.10.', 'status' => 'OPEN' ),
							array( 'item' => 'Slab mesh interface', 'model' => '10 mm isolation joint; mesh terminates 30 mm inside slab edge', 'requirement' => 'Approve joint and mesh product; mesh remains slab reinforcement, not CMU anchorage.', 'status' => 'REVIEW' ),
							array( 'item' => 'Corner bars, laps and steel fy', 'model' => 'Bent corner paths and Grade 60/40 properties encoded in IFC', 'requirement' => 'Approve bend radii, fabrication segmentation and development; 0.30 m remains a Figure 1 reference.', 'status' => 'REVIEW' ),
							array( 'item' => 'CMU unit bond, COPANIT and cuts', 'model' => '86 pieces / 79.72 full-block equivalents; alternate half-runner bond; all 162 cores filled', 'requirement' => 'Verify RT DGNTI-COPANIT 48-2001 supplier compliance and approve bond, mortar, cuts, grout procedure, dowel alignment and confinement.', 'status' => 'REVIEW' ),
						),
						'wbs' => array(
							array( 'id' => '1.0', 'name' => 'Design verification', 'owner' => 'Architect + structural/geotechnical engineers', 'status' => 'IFC coordination updated / release pending', 'progress' => 45 ),
							array( 'id' => '2.0', 'name' => 'Procurement and submittals', 'owner' => 'Contractor / purchasing', 'status' => 'Blocked by design', 'progress' => 10 ),
							array( 'id' => '3.0', 'name' => 'Site preparation and compaction', 'owner' => 'Site contractor / laboratory', 'status' => 'Planned', 'progress' => 0 ),
							array( 'id' => '4.0', 'name' => 'Foundation and reinforcement', 'owner' => 'Concrete crew / inspector', 'status' => 'Planned', 'progress' => 0 ),
							array( 'id' => '5.0', 'name' => 'CMU, dowels and confinement', 'owner' => 'Masonry crew / inspector', 'status' => 'Blocked by design', 'progress' => 0 ),
							array( 'id' => '6.0', 'name' => 'Floor slab and quality closeout', 'owner' => 'Concrete crew / laboratory', 'status' => 'Planned', 'progress' => 0 ),
							array( 'id' => '7.0', 'name' => 'Site restoration and handover', 'owner' => 'General crew / site supervisor', 'status' => 'Planned', 'progress' => 0 ),
						),
						'laborBasis' => array(
							'agreement' => 'Convención Colectiva CAPAC-SUNTRACS 2022-2025',
							'status' => 'HISTORICAL_REFERENCE_EXPIRED',
							'effectiveTo' => '2025-12-31',
							'currency' => 'PAB',
							'hoursPerDay' => 8,
							'currentRatePolicy' => 'USER_INPUT_REQUIRED',
							'notice' => 'La convención 2022-2025 se conserva como referencia documental. Ningún salario histórico se usa automáticamente como tarifa vigente en 2026; el usuario debe confirmar convenio, tipo de obra, ocupación y tarifa aplicables.',
							'classificationRule' => 'El contrato mantiene una ocupación CAPAC principal. Una persona puede registrar varias capacidades o certificaciones verificadas, pero multioficio no es una categoría inventada de la convención.',
							'temporaryChangeRule' => 'Una asignación temporal a otro oficio conserva trazabilidad de ocupación contractual, oficio ejecutado, vigencia y soporte escrito. Si no existe salario pactado, la referencia histórica indica 15% sobre el salario convencional anterior; requiere revisión laboral vigente.',
							'crewLeadRule' => 'Jefe de cuadrilla es una designación temporal sobre un trabajador de la cuadrilla y la cláusula 115 establecía 14% mientras ejerciera la función. Capataz es una función distinta y la cláusula 111 la describe como excluida de la convención por confianza/dirección.',
							'foremanRule' => 'Capataz/supervisor se ofrece como control opcional del frente y no integra la cuadrilla productiva mínima ni bloquea una tarea cuando está deshabilitado.',
							'productivityRule' => 'El rendimiento se selecciona por actividad, condición y cuadrilla base. Producción diaria = rendimiento de 8 h x mínimo de FTE disponibles/FTE requeridos x horas/8. Se bloquean unidades incompatibles, evidencia ausente y doble asignación simultánea.',
							'source' => 'Cláusulas 111-115 y Anexo IA de la Convención CAPAC-SUNTRACS 2022-2025; OCR local revisado el 2026-08-05.',
						),
						'occupationCatalog' => array(
							array( 'code' => '1-1', 'family' => 'Construcción general', 'title' => 'Peón o Ayudante (General)', 'category' => 'Peón o Ayudante', 'conventionScope' => 'Obra general', 'sourcePage' => 66, 'status' => 'historical_reference' ),
							array( 'code' => '1-2', 'family' => 'Construcción general', 'title' => 'Celador o Guardián', 'category' => 'Peón o Ayudante', 'conventionScope' => 'Obra general', 'sourcePage' => 66, 'status' => 'historical_reference' ),
							array( 'code' => '1-3', 'family' => 'Construcción general', 'title' => 'Principiante de Albañil, Mosaiquero, Azulejero, Carpintero, Reforzador, Chofer, Operador u otros Oficios', 'category' => 'Principiante', 'conventionScope' => 'Obra general', 'sourcePage' => 66, 'status' => 'historical_reference' ),
							array( 'code' => '1-4', 'family' => 'Construcción general', 'title' => 'Principiante de Cimbrero', 'category' => 'Principiante', 'conventionScope' => 'Obra general', 'sourcePage' => 67, 'status' => 'historical_reference' ),
							array( 'code' => '1-5', 'family' => 'Construcción general', 'title' => 'Pastero', 'category' => 'Otros Oficios', 'conventionScope' => 'Obra general', 'sourcePage' => 67, 'status' => 'historical_reference' ),
							array( 'code' => '1-6', 'family' => 'Albañilería', 'title' => 'Albañil (Calificado)', 'category' => 'Calificado', 'conventionScope' => 'Bloque, mortero y vaciado de concreto según descripción del oficio', 'sourcePage' => 68, 'status' => 'historical_reference' ),
							array( 'code' => '1-7', 'family' => 'Albañilería', 'title' => 'Albañil Mosaiquero-Azulejero (Calificado)', 'category' => 'Calificado', 'conventionScope' => 'Acabados de albañilería', 'sourcePage' => 68, 'status' => 'historical_reference' ),
							array( 'code' => '1-8', 'family' => 'Formaleta', 'title' => 'Cimbrero (Calificado)', 'category' => 'Calificado', 'conventionScope' => 'Cimbra y formaleta', 'sourcePage' => 68, 'status' => 'historical_reference' ),
							array( 'code' => '1-9', 'family' => 'Carpintería', 'title' => 'Carpintero (Calificado)', 'category' => 'Calificado', 'conventionScope' => 'Carpintería de obra', 'sourcePage' => 69, 'status' => 'historical_reference' ),
							array( 'code' => '1-10', 'family' => 'Refuerzo', 'title' => 'Reforzador (Calificado)', 'category' => 'Calificado', 'conventionScope' => 'Corte, doblado, armado y colocación de acero', 'sourcePage' => 69, 'status' => 'historical_reference' ),
							array( 'code' => '1-11', 'family' => 'Albañilería', 'title' => 'Albañil (Especializado)', 'category' => 'Especializado', 'conventionScope' => 'Albañilería especializada', 'sourcePage' => 70, 'status' => 'historical_reference' ),
							array( 'code' => '1-12', 'family' => 'Albañilería', 'title' => 'Mosaiquero-Azulejero (Especializado)', 'category' => 'Especializado', 'conventionScope' => 'Acabados especializados', 'sourcePage' => 70, 'status' => 'historical_reference' ),
							array( 'code' => '1-13', 'family' => 'Carpintería', 'title' => 'Carpintero (Especializado)', 'category' => 'Especializado', 'conventionScope' => 'Carpintería especializada', 'sourcePage' => 71, 'status' => 'historical_reference' ),
							array( 'code' => '1-14', 'family' => 'Refuerzo', 'title' => 'Reforzador (Especializado)', 'category' => 'Especializado', 'conventionScope' => 'Refuerzo especializado', 'sourcePage' => 71, 'status' => 'historical_reference' ),
							array( 'code' => '1-15', 'family' => 'Sistemas livianos', 'title' => 'Técnico en Gypsum (Calificado)', 'category' => 'Otros Oficios', 'conventionScope' => 'Sistemas de gypsum', 'sourcePage' => 71, 'status' => 'historical_reference' ),
							array( 'code' => '1-16', 'family' => 'Vidrio y aluminio', 'title' => 'Instalador de Vidrio y Aluminio (Peón o Ayudante)', 'category' => 'Peón o Ayudante', 'conventionScope' => 'Vidrio y aluminio', 'sourcePage' => 72, 'status' => 'historical_reference' ),
							array( 'code' => '1-17', 'family' => 'Vidrio y aluminio', 'title' => 'Instalador de Vidrio y Aluminio (Principiante)', 'category' => 'Principiante', 'conventionScope' => 'Vidrio y aluminio', 'sourcePage' => 72, 'status' => 'historical_reference' ),
							array( 'code' => '1-18', 'family' => 'Vidrio y aluminio', 'title' => 'Instalador de Vidrio y Aluminio (Calificado)', 'category' => 'Calificado', 'conventionScope' => 'Vidrio y aluminio', 'sourcePage' => 72, 'status' => 'historical_reference' ),
							array( 'code' => '2-1', 'family' => 'Plomería', 'title' => 'Peón o Ayudante de Plomería', 'category' => 'Peón o Ayudante', 'conventionScope' => 'Plomería', 'sourcePage' => 73, 'status' => 'historical_reference' ),
							array( 'code' => '2-2', 'family' => 'Plomería', 'title' => 'Principiante de Plomería', 'category' => 'Principiante', 'conventionScope' => 'Plomería', 'sourcePage' => 73, 'status' => 'historical_reference' ),
							array( 'code' => '2-3', 'family' => 'Plomería', 'title' => 'Plomero (Calificado)', 'category' => 'Calificado', 'conventionScope' => 'Plomería', 'sourcePage' => 74, 'status' => 'historical_reference' ),
							array( 'code' => '2-4', 'family' => 'Plomería', 'title' => 'Plomero (Especializado)', 'category' => 'Especializado', 'conventionScope' => 'Plomería', 'sourcePage' => 74, 'status' => 'historical_reference' ),
							array( 'code' => '3-1', 'family' => 'Electricidad', 'title' => 'Peón o Ayudante de Electricidad', 'category' => 'Peón o Ayudante', 'conventionScope' => 'Electricidad', 'sourcePage' => 75, 'status' => 'historical_reference' ),
							array( 'code' => '3-2', 'family' => 'Electricidad', 'title' => 'Instalador Electricista (Principiante)', 'category' => 'Principiante', 'conventionScope' => 'Electricidad', 'sourcePage' => 75, 'status' => 'historical_reference' ),
							array( 'code' => '3-3', 'family' => 'Electricidad', 'title' => 'Electricista General (Calificado)', 'category' => 'Calificado', 'conventionScope' => 'Electricidad', 'sourcePage' => 75, 'status' => 'historical_reference' ),
							array( 'code' => '3-4', 'family' => 'Electricidad', 'title' => 'Técnico Electricista (Especializado)', 'category' => 'Especializado', 'conventionScope' => 'Electricidad', 'sourcePage' => 76, 'status' => 'historical_reference' ),
							array( 'code' => '4-1', 'family' => 'Pintura', 'title' => 'Principiante de Pintor', 'category' => 'Principiante', 'conventionScope' => 'Pintura', 'sourcePage' => 76, 'status' => 'historical_reference' ),
							array( 'code' => '4-2', 'family' => 'Pintura', 'title' => 'Pintor (Calificado)', 'category' => 'Calificado', 'conventionScope' => 'Pintura', 'sourcePage' => 77, 'status' => 'historical_reference' ),
							array( 'code' => '4-3', 'family' => 'Pintura', 'title' => 'Pintor (Especializado)', 'category' => 'Especializado', 'conventionScope' => 'Pintura', 'sourcePage' => 77, 'status' => 'historical_reference' ),
							array( 'code' => '5-1', 'family' => 'Mecánica automotriz', 'title' => 'Mecánico o Electromecánico Automotriz de Segunda', 'category' => 'Calificado', 'conventionScope' => 'Mantenimiento de equipo', 'sourcePage' => 77, 'status' => 'historical_reference' ),
							array( 'code' => '5-2', 'family' => 'Mecánica automotriz', 'title' => 'Mecánico o Electromecánico Automotriz de Primera', 'category' => 'Especializado', 'conventionScope' => 'Mantenimiento de equipo', 'sourcePage' => 78, 'status' => 'historical_reference' ),
							array( 'code' => '5-3', 'family' => 'Mecánica automotriz', 'title' => 'Llantero', 'category' => 'Otros Oficios', 'conventionScope' => 'Mantenimiento de equipo', 'sourcePage' => 78, 'status' => 'historical_reference' ),
							array( 'code' => '5-4', 'family' => 'Mecánica automotriz', 'title' => 'Engrasador', 'category' => 'Otros Oficios', 'conventionScope' => 'Mantenimiento de equipo', 'sourcePage' => 79, 'status' => 'historical_reference' ),
							array( 'code' => '6-1', 'family' => 'Operadores', 'title' => 'Operador de Mezcladora de Mezcla o Concreto hasta 0.21225 m3 (7.5 ft3)', 'category' => 'Calificado', 'conventionScope' => 'Operación de mezcladora', 'sourcePage' => 79, 'status' => 'historical_reference' ),
							array( 'code' => '6-2', 'family' => 'Operadores', 'title' => 'Operador de Mezcladora de Concreto de más de 0.21225 m3 (7.5 ft3)', 'category' => 'Calificado', 'conventionScope' => 'Operación de mezcladora', 'sourcePage' => 80, 'status' => 'historical_reference' ),
							array( 'code' => '6-3', 'family' => 'Operadores', 'title' => 'Operador de Montacargas', 'category' => 'Calificado', 'conventionScope' => 'Operación de equipo', 'sourcePage' => 80, 'status' => 'historical_reference' ),
							array( 'code' => '6-4', 'family' => 'Operadores', 'title' => 'Operador de Carretones Motorizados, Miniexcavadores, Cargadores y Otros', 'category' => 'Calificado', 'conventionScope' => 'Operación de equipo', 'sourcePage' => 81, 'status' => 'historical_reference' ),
							array( 'code' => '6-5', 'family' => 'Operadores', 'title' => 'Operador de Grúa Fija', 'category' => 'Calificado', 'conventionScope' => 'Izaje', 'sourcePage' => 81, 'status' => 'historical_reference' ),
							array( 'code' => '6-5A', 'family' => 'Operadores', 'title' => 'Aparejador para Levantamiento de Carga (Rigger)', 'category' => 'Calificado', 'conventionScope' => 'Izaje', 'sourcePage' => 82, 'status' => 'historical_reference' ),
							array( 'code' => '6-6', 'family' => 'Operadores', 'title' => 'Operador de Equipo Liviano', 'category' => 'Calificado', 'conventionScope' => 'Operación de equipo; no asignar automáticamente a compactadora de placa', 'sourcePage' => 83, 'status' => 'mapping_review_required' ),
							array( 'code' => '6-7', 'family' => 'Operadores', 'title' => 'Operador de Equipo Pesado de Segunda', 'category' => 'Especializado', 'conventionScope' => 'Operación de equipo pesado', 'sourcePage' => 83, 'status' => 'historical_reference' ),
							array( 'code' => '6-8', 'family' => 'Operadores', 'title' => 'Operador de Equipo Pesado de Primera', 'category' => 'Especializado', 'conventionScope' => 'Operación de equipo pesado', 'sourcePage' => 84, 'status' => 'historical_reference' ),
							array( 'code' => '7-1', 'family' => 'Choferes', 'title' => 'Chofer de Vehículos Livianos', 'category' => 'Calificado', 'conventionScope' => 'Transporte', 'sourcePage' => 84, 'status' => 'historical_reference' ),
							array( 'code' => '7-2', 'family' => 'Choferes', 'title' => 'Chofer de Camiones Livianos', 'category' => 'Calificado', 'conventionScope' => 'Transporte', 'sourcePage' => 85, 'status' => 'historical_reference' ),
							array( 'code' => '7-3', 'family' => 'Choferes', 'title' => 'Chofer de Camiones Pesados', 'category' => 'Especializado', 'conventionScope' => 'Transporte', 'sourcePage' => 85, 'status' => 'historical_reference' ),
							array( 'code' => '8-1', 'family' => 'Obras industriales en campo', 'title' => 'Armador de Segunda (de Equipos)', 'category' => 'Categoría por verificar', 'conventionScope' => 'Montaje industrial', 'sourcePage' => 86, 'status' => 'classification_review_required' ),
							array( 'code' => '8-2', 'family' => 'Obras industriales en campo', 'title' => 'Armador de Primera (de Equipos)', 'category' => 'Categoría por verificar', 'conventionScope' => 'Montaje industrial', 'sourcePage' => 87, 'status' => 'classification_review_required' ),
							array( 'code' => '8-3', 'family' => 'Obras industriales en campo', 'title' => 'Soldador de Segunda', 'category' => 'Categoría por verificar', 'conventionScope' => 'Soldadura industrial', 'sourcePage' => 87, 'status' => 'classification_review_required' ),
							array( 'code' => '8-4', 'family' => 'Obras industriales en campo', 'title' => 'Soldador de Primera', 'category' => 'Categoría por verificar', 'conventionScope' => 'Soldadura industrial', 'sourcePage' => 87, 'status' => 'classification_review_required' ),
							array( 'code' => '8-5', 'family' => 'Obras industriales en campo', 'title' => 'Soldador (Especializado)', 'category' => 'Especializado', 'conventionScope' => 'Soldadura industrial', 'sourcePage' => 88, 'status' => 'historical_reference' ),
							array( 'code' => '8-6', 'family' => 'Obras industriales en campo', 'title' => 'Tubero de Segunda', 'category' => 'Categoría por verificar', 'conventionScope' => 'Tubería industrial', 'sourcePage' => 88, 'status' => 'classification_review_required' ),
							array( 'code' => '8-7', 'family' => 'Obras industriales en campo', 'title' => 'Tubero de Primera', 'category' => 'Categoría por verificar', 'conventionScope' => 'Tubería industrial', 'sourcePage' => 88, 'status' => 'classification_review_required' ),
							array( 'code' => '9-1', 'family' => 'Taller, metal y mantenimiento', 'title' => 'Ayudante de Soldador', 'category' => 'Peón o Ayudante', 'conventionScope' => 'Taller y estructuras metálicas', 'sourcePage' => 89, 'status' => 'historical_reference' ),
							array( 'code' => '9-2', 'family' => 'Taller, metal y mantenimiento', 'title' => 'Principiante de Soldador', 'category' => 'Principiante', 'conventionScope' => 'Taller y estructuras metálicas', 'sourcePage' => 89, 'status' => 'historical_reference' ),
							array( 'code' => '9-3', 'family' => 'Taller, metal y mantenimiento', 'title' => 'Soldador de Segunda', 'category' => 'Categoría por verificar', 'conventionScope' => 'Taller y estructuras metálicas', 'sourcePage' => 89, 'status' => 'classification_review_required' ),
							array( 'code' => '9-4', 'family' => 'Taller, metal y mantenimiento', 'title' => 'Soldador de Primera', 'category' => 'Categoría por verificar', 'conventionScope' => 'Taller y estructuras metálicas', 'sourcePage' => 90, 'status' => 'classification_review_required' ),
							array( 'code' => '9-5', 'family' => 'Taller, metal y mantenimiento', 'title' => 'Armador', 'category' => 'Categoría por verificar', 'conventionScope' => 'Taller y estructuras metálicas', 'sourcePage' => 90, 'status' => 'classification_review_required' ),
							array( 'code' => '10-1', 'family' => 'Agrimensura', 'title' => 'Instrumentista de Segunda', 'category' => 'Categoría por verificar', 'conventionScope' => 'Agrimensura', 'sourcePage' => 91, 'status' => 'classification_review_required' ),
							array( 'code' => '10-2', 'family' => 'Agrimensura', 'title' => 'Instrumentista de Primera', 'category' => 'Categoría por verificar', 'conventionScope' => 'Agrimensura', 'sourcePage' => 91, 'status' => 'classification_review_required' ),
							array( 'code' => '10-3', 'family' => 'Agrimensura', 'title' => 'Cadenero', 'category' => 'Categoría por verificar', 'conventionScope' => 'Agrimensura', 'sourcePage' => 92, 'status' => 'classification_review_required' ),
							array( 'code' => '10-4', 'family' => 'Agrimensura', 'title' => 'Porta Mira', 'category' => 'Categoría por verificar', 'conventionScope' => 'Agrimensura', 'sourcePage' => 92, 'status' => 'classification_review_required' ),
						),
						'professionalRoles' => array(
							array( 'id' => 'architect', 'title' => 'Arquitecto responsable', 'discipline' => 'Arquitectura', 'quantity' => 0, 'max' => 2, 'dailyRate' => 0, 'licenseRequired' => true, 'responsibility' => 'Coordinación espacial, planos, especificaciones y emisión documental', 'classification' => 'Rol profesional de proyecto; no es ocupación CAPAC' ),
							array( 'id' => 'bim_coordinator', 'title' => 'Coordinador BIM', 'discipline' => 'BIM/VDC', 'quantity' => 0, 'max' => 2, 'dailyRate' => 0, 'licenseRequired' => false, 'responsibility' => 'CDE, federación, calidad IFC, incidencias y extracción documental', 'classification' => 'Rol técnico/profesional de proyecto; no es ocupación CAPAC' ),
							array( 'id' => 'structural_engineer', 'title' => 'Ingeniero estructural', 'discipline' => 'Estructuras', 'quantity' => 0, 'max' => 2, 'dailyRate' => 0, 'licenseRequired' => true, 'responsibility' => 'Diseño y liberación de cimentación, refuerzo, anclajes y confinamiento', 'classification' => 'Rol profesional regulado; no es ocupación CAPAC' ),
							array( 'id' => 'geotechnical_engineer', 'title' => 'Ingeniero geotécnico', 'discipline' => 'Geotecnia', 'quantity' => 0, 'max' => 2, 'dailyRate' => 0, 'licenseRequired' => true, 'responsibility' => 'Capacidad portante, excavación, relleno, humedad y compactación', 'classification' => 'Rol profesional regulado; no es ocupación CAPAC' ),
							array( 'id' => 'surveyor', 'title' => 'Agrimensor responsable', 'discipline' => 'Agrimensura', 'quantity' => 0, 'max' => 2, 'dailyRate' => 0, 'licenseRequired' => true, 'responsibility' => 'Control de ejes, datum NSN, replanteo y as-built', 'classification' => 'Rol profesional responsable, separado de las ocupaciones 10-1 a 10-4' ),
							array( 'id' => 'safety_officer', 'title' => 'Responsable de seguridad y salud', 'discipline' => 'SST', 'quantity' => 0, 'max' => 3, 'dailyRate' => 0, 'licenseRequired' => false, 'responsibility' => 'AST, permisos, inducción, inspecciones y controles de riesgo', 'classification' => 'Rol de gestión del proyecto; requisitos según normativa y alcance' ),
							array( 'id' => 'qa_lab', 'title' => 'Técnico/inspector de calidad y laboratorio', 'discipline' => 'QA/QC', 'quantity' => 0, 'max' => 4, 'dailyRate' => 0, 'licenseRequired' => false, 'responsibility' => 'Densidad, concreto, grout, recepción y registros de ensayos', 'classification' => 'Rol técnico de control; validar acreditación del laboratorio' ),
							array( 'id' => 'estimator_planner', 'title' => 'Estimador y planificador', 'discipline' => 'Costos y planificación', 'quantity' => 0, 'max' => 3, 'dailyRate' => 0, 'licenseRequired' => false, 'responsibility' => 'MTO, APU, presupuesto, WBS, rendimientos y cronograma', 'classification' => 'Rol técnico/profesional de proyecto; no es ocupación CAPAC' ),
							array( 'id' => 'procurement', 'title' => 'Compras y submittals', 'discipline' => 'Procura', 'quantity' => 0, 'max' => 3, 'dailyRate' => 0, 'licenseRequired' => false, 'responsibility' => 'Cotizaciones, comparativo, certificados, entregas y trazabilidad', 'classification' => 'Rol administrativo/técnico de proyecto; no es ocupación CAPAC' ),
							array( 'id' => 'site_inspector', 'title' => 'Inspector de obra', 'discipline' => 'Inspección', 'quantity' => 0, 'max' => 3, 'dailyRate' => 0, 'licenseRequired' => true, 'responsibility' => 'Liberaciones, bitácora, cumplimiento de planos y documentación de cierre', 'classification' => 'Rol profesional de proyecto; alcance y licencia deben confirmarse' ),
						),
						'wageRates' => array(
							array( 'agreementId' => 'CAPAC-SUNTRACS-2022-2025', 'projectType' => 'Obra privada; verificar aplicabilidad', 'occupationFamily' => 'Albañil/Mosaiquero/Azulejero/Carpintero/Reforzador', 'category' => 'Peón o Ayudante', 'effectiveFrom' => '2025-07-01', 'effectiveTo' => '2025-12-31', 'hourlyPAB' => 4.51, 'sourcePage' => 'Cláusula 125, tabla 2025', 'status' => 'historical_expired_not_for_current_payroll' ),
							array( 'agreementId' => 'CAPAC-SUNTRACS-2022-2025', 'projectType' => 'Obra privada; verificar aplicabilidad', 'occupationFamily' => 'Albañil/Mosaiquero/Azulejero/Carpintero/Reforzador', 'category' => 'Principiante', 'effectiveFrom' => '2025-07-01', 'effectiveTo' => '2025-12-31', 'hourlyPAB' => 5.09, 'sourcePage' => 'Cláusula 125, tabla 2025', 'status' => 'historical_expired_not_for_current_payroll' ),
							array( 'agreementId' => 'CAPAC-SUNTRACS-2022-2025', 'projectType' => 'Obra privada; verificar aplicabilidad', 'occupationFamily' => 'Albañil/Mosaiquero/Azulejero/Carpintero/Reforzador', 'category' => 'Calificado', 'effectiveFrom' => '2025-07-01', 'effectiveTo' => '2025-12-31', 'hourlyPAB' => 6.10, 'sourcePage' => 'Cláusula 125, tabla 2025', 'status' => 'historical_expired_not_for_current_payroll' ),
							array( 'agreementId' => 'CAPAC-SUNTRACS-2022-2025', 'projectType' => 'Obra privada; verificar aplicabilidad', 'occupationFamily' => 'Operador de mezcladora hasta 7.5 ft3', 'category' => 'Calificado', 'effectiveFrom' => '2025-07-01', 'effectiveTo' => '2025-12-31', 'hourlyPAB' => 5.46, 'sourcePage' => 'Cláusula 125, tabla 2025', 'status' => 'historical_expired_not_for_current_payroll' ),
							array( 'agreementId' => 'CAPAC-SUNTRACS-2022-2025', 'projectType' => 'Obra privada; verificar aplicabilidad', 'occupationFamily' => 'Operador de mezcladora de más de 7.5 ft3', 'category' => 'Calificado', 'effectiveFrom' => '2025-07-01', 'effectiveTo' => '2025-12-31', 'hourlyPAB' => 5.54, 'sourcePage' => 'Cláusula 125, tabla 2025', 'status' => 'historical_expired_not_for_current_payroll' ),
							array( 'agreementId' => 'CAPAC-SUNTRACS-2022-2025', 'projectType' => 'Obra privada; verificar aplicabilidad', 'occupationFamily' => 'Operador de equipo liviano', 'category' => 'Calificado', 'effectiveFrom' => '2025-07-01', 'effectiveTo' => '2025-12-31', 'hourlyPAB' => 6.32, 'sourcePage' => 'Cláusula 125, tabla 2025', 'status' => 'historical_expired_mapping_review_required' ),
						),
						'productivityStandards' => array(
							array( 'id' => 'capac-a1-clay-manual', 'activity' => 'Excavación manual de zanja corrida para fundación', 'activityCode' => 'A1-1.1/1.2/1.3', 'condition' => 'Terreno de arcilla, hasta 1.60 m, pico y pala', 'crew' => array( array( 'roleId' => 'general', 'occupationCode' => '1-1', 'fraction' => 1.0 ) ), 'output8h' => 2.567, 'unit' => 'm3', 'incentiveOutput8h' => 2.723, 'includedOps' => array( 'Excavación manual' ), 'excludedOps' => array( 'Carga, acarreo, relleno y compactación mecánica' ), 'sourcePage' => 'Anexo IA, A. Movimiento de tierra', 'status' => 'historical_convention_reference' ),
							array( 'id' => 'capac-a1-soft-tosca-manual', 'activity' => 'Excavación manual de zanja corrida para fundación', 'activityCode' => 'A1-1.1/1.2/1.3', 'condition' => 'Terreno de tosca suave, hasta 1.60 m, pico y pala', 'crew' => array( array( 'roleId' => 'general', 'occupationCode' => '1-1', 'fraction' => 1.0 ) ), 'output8h' => 1.643, 'unit' => 'm3', 'incentiveOutput8h' => 1.742, 'includedOps' => array( 'Excavación manual' ), 'excludedOps' => array( 'Carga, acarreo, relleno y compactación mecánica' ), 'sourcePage' => 'Anexo IA, A. Movimiento de tierra', 'status' => 'historical_convention_reference' ),
							array( 'id' => 'capac-b1-cut-bend', 'activity' => 'Corte y doblado de acero de refuerzo', 'activityCode' => 'B1-1.1', 'condition' => 'Cualquier diámetro; operación manual convencional', 'crew' => array( array( 'roleId' => 'rebar', 'occupationCode' => '1-10', 'fraction' => 1.0 ), array( 'roleId' => 'general', 'occupationCode' => '1-1', 'fraction' => 1.0 ) ), 'output8h' => 1828.4, 'unit' => 'lb', 'incentiveOutput8h' => 1913.01, 'includedOps' => array( 'Corte', 'Doblado' ), 'excludedOps' => array( 'Colocación', 'Proceso industrial mecanizado sin rendimiento acordado' ), 'sourcePage' => 'Anexo IA, B. Refuerzo', 'status' => 'historical_convention_reference' ),
							array( 'id' => 'capac-b1-place', 'activity' => 'Colocación de acero de refuerzo', 'activityCode' => 'B1-1.2', 'condition' => 'Cualquier estructura; incluye estribos', 'crew' => array( array( 'roleId' => 'rebar', 'occupationCode' => '1-10', 'fraction' => 1.0 ), array( 'roleId' => 'general', 'occupationCode' => '1-1', 'fraction' => 1.0 ) ), 'output8h' => 1218.90, 'unit' => 'lb', 'incentiveOutput8h' => 1275.34, 'includedOps' => array( 'Colocación', 'Estribos' ), 'excludedOps' => array( 'Corte', 'Doblado' ), 'sourcePage' => 'Anexo IA, B. Refuerzo', 'status' => 'historical_convention_reference' ),
							array( 'id' => 'capac-b1-complete', 'activity' => 'Corte, doblado y colocación de acero de refuerzo', 'activityCode' => 'B1-1.3', 'condition' => 'Cualquier diámetro; ciclo completo convencional', 'crew' => array( array( 'roleId' => 'rebar', 'occupationCode' => '1-10', 'fraction' => 1.0 ), array( 'roleId' => 'general', 'occupationCode' => '1-1', 'fraction' => 1.0 ) ), 'output8h' => 732.06, 'unit' => 'lb', 'incentiveOutput8h' => 765.93, 'includedOps' => array( 'Corte', 'Doblado', 'Colocación', 'Estribos' ), 'excludedOps' => array( 'Proceso industrial mecanizado sin rendimiento acordado' ), 'sourcePage' => 'Anexo IA, B. Refuerzo', 'status' => 'historical_convention_reference' ),
							array( 'id' => 'capac-d2-cmu6-reinforced-filled', 'activity' => 'Muro de bloque de concreto de 6 pulgadas, reforzado y relleno', 'activityCode' => 'D2-1.1', 'condition' => 'En fundaciones, sin repello ni juntas cogidas', 'crew' => array( array( 'roleId' => 'mason', 'occupationCode' => '1-6', 'fraction' => 1.0 ), array( 'roleId' => 'general', 'occupationCode' => '1-1', 'fraction' => 1.0 ) ), 'output8h' => 6.31, 'unit' => 'm2', 'incentiveOutput8h' => 6.60, 'includedOps' => array( 'Preparación y transporte interno de mezcla/materiales', 'Colocación de bloque', 'Colocación de refuerzo de muro', 'Relleno de celdas', 'Limpieza' ), 'excludedOps' => array( 'Repello', 'Juntas cogidas', 'Confinamiento no modelado' ), 'sourcePage' => 'Anexo IA, D. Albañilería', 'status' => 'historical_convention_reference' ),
						),
						'workers' => array(
							array( 'id' => 'worker-mason-01', 'enabled' => true, 'name' => 'Albañil 01', 'contractOccupationCode' => '1-6', 'certifications' => array( 'Experiencia en albañilería CMU por verificar', 'Inducción SST por verificar' ), 'capabilities' => array( 'cmu.reinforced_filled', 'concrete.place_finish', 'mortar.batch' ), 'hourlyRateOverride' => 0, 'rateStatus' => 'current_user_input_required' ),
							array( 'id' => 'worker-helper-01', 'enabled' => true, 'name' => 'Ayudante 01', 'contractOccupationCode' => '1-1', 'certifications' => array( 'Inducción SST por verificar', 'Manejo manual de materiales por verificar' ), 'capabilities' => array( 'excavation.manual', 'material.handle', 'masonry.assist', 'concrete.assist', 'cleanup' ), 'hourlyRateOverride' => 0, 'rateStatus' => 'current_user_input_required' ),
						),
						'crewLeadAssignments' => array(),
						'laborRoles' => array(
							array( 'id' => 'foreman', 'role' => 'Capataz / supervisor de frente', 'conventionClassification' => 'Función de confianza/dirección excluida de la clasificación convencional según cláusula 111; no confundir con Jefe de Cuadrilla', 'occupationCodes' => array(), 'capabilityIds' => array( 'crew.coordinate', 'ifc.read', 'quality.inspect', 'safety.brief' ), 'enabled' => false, 'quantity' => 0, 'max' => 3, 'hourlyRate' => 0, 'dailyRate' => 0, 'rateBasis' => 'hourly', 'hoursPerDay' => 8, 'historicalHourlyRate' => 0, 'historicalRateEffectiveTo' => '2025-12-31', 'productivity' => 1, 'productivityUnit' => 'active workfront/person-day', 'skills' => 'Lectura de planos/IFC, coordinación diaria, charla SST, inspecciones y control de materiales', 'qualification' => 'Competencia demostrada en supervisión y seguridad de obra', 'capacity' => 'Coordina un frente pequeño activo', 'productivitySource' => 'Supuesto editable del proyecto; no es un rendimiento convencional' ),
							array( 'id' => 'crew_lead', 'role' => 'Jefe de cuadrilla (designación temporal)', 'conventionClassification' => 'Asignación temporal a un trabajador de la cuadrilla; bonificación histórica de 14% mientras ejerce la función', 'occupationCodes' => array(), 'capabilityIds' => array( 'crew.lead', 'production.record' ), 'enabled' => false, 'quantity' => 0, 'max' => 3, 'hourlyRate' => 0, 'dailyRate' => 0, 'rateBasis' => 'base_worker_plus_bonus', 'hoursPerDay' => 8, 'historicalHourlyRate' => 0, 'historicalRateEffectiveTo' => '2025-12-31', 'crewLeadBonusPct' => 14, 'productivity' => 1, 'productivityUnit' => 'crew assignment/person-day', 'skills' => 'Distribución de trabajo, medición de producción y coordinación de la cuadrilla', 'qualification' => 'Trabajador de la cuadrilla designado por tarea y período', 'capacity' => 'Lidera una cuadrilla sin duplicar su FTE productivo', 'productivitySource' => 'Cláusula 115 para la bonificación; rendimiento según la actividad ejecutada' ),
							array( 'id' => 'general', 'role' => 'Peón / Ayudante general', 'conventionClassification' => '1-1 Peón o Ayudante (General)', 'occupationCodes' => array( '1-1' ), 'capabilityIds' => array( 'excavation.manual', 'material.handle', 'masonry.assist', 'concrete.assist', 'cleanup' ), 'enabled' => true, 'quantity' => 1, 'max' => 8, 'hourlyRate' => 0, 'dailyRate' => 0, 'rateBasis' => 'hourly', 'hoursPerDay' => 8, 'historicalHourlyRate' => 4.51, 'historicalRateEffectiveFrom' => '2025-07-01', 'historicalRateEffectiveTo' => '2025-12-31', 'historicalRateStatus' => 'expired_reference_only', 'productivity' => 1, 'productivityUnit' => 'labor-day/person-day', 'skills' => 'Excavación manual, acarreo, apoyo de mezclado, limpieza, curado y manejo de materiales', 'qualification' => 'Inducción de tarea, EPP y manejo manual', 'capacity' => 'Un FTE de ayuda por jornada de 8 h', 'productivitySource' => 'El rendimiento se toma del estándar de actividad seleccionado; la productividad genérica solo sirve como respaldo editable' ),
							array( 'id' => 'operator', 'role' => 'Operador de compactación/equipo liviano', 'conventionClassification' => 'Posible 6-6 Operador de Equipo Liviano; la correspondencia con compactadora de placa requiere validación específica y licencia aplicable', 'occupationCodes' => array( '6-6' ), 'capabilityIds' => array( 'compactor.plate', 'equipment.inspect', 'level.control' ), 'enabled' => false, 'quantity' => 0, 'max' => 3, 'hourlyRate' => 0, 'dailyRate' => 0, 'rateBasis' => 'hourly', 'hoursPerDay' => 8, 'historicalHourlyRate' => 6.32, 'historicalRateEffectiveFrom' => '2025-07-01', 'historicalRateEffectiveTo' => '2025-12-31', 'historicalRateStatus' => 'expired_reference_mapping_review', 'productivity' => 4, 'productivityUnit' => 'm3 compacted/person-day', 'skills' => 'Compactadora, control de nivel y revisión diaria del equipo', 'qualification' => 'Autorización/competencia para el equipo seleccionado', 'capacity' => 'Un frente de equipo por operador', 'productivitySource' => 'Supuesto editable del proyecto; el Anexo IA revisado no contiene rendimiento específico de compactación mecánica' ),
							array( 'id' => 'rebar', 'role' => 'Reforzador / fierrero', 'conventionClassification' => '1-10 Reforzador (Calificado)', 'occupationCodes' => array( '1-10' ), 'capabilityIds' => array( 'rebar.read_schedule', 'rebar.cut', 'rebar.bend', 'rebar.place_tie' ), 'enabled' => false, 'quantity' => 0, 'max' => 6, 'hourlyRate' => 0, 'dailyRate' => 0, 'rateBasis' => 'hourly', 'hoursPerDay' => 8, 'historicalHourlyRate' => 6.10, 'historicalRateEffectiveFrom' => '2025-07-01', 'historicalRateEffectiveTo' => '2025-12-31', 'historicalRateStatus' => 'expired_reference_only', 'productivity' => 732.06, 'productivityUnit' => 'lb/crew-day with 1 helper', 'skills' => 'Leer despiece, medir, cortar, doblar, amarrar, colocar separadores/recubrimiento e identificar grados 40/60', 'qualification' => 'Experiencia verificada y despiece aprobado', 'capacity' => 'Cuadrilla base: un reforzador más un ayudante', 'productivitySource' => 'Anexo IA B1-1.3, ciclo convencional completo, jornada de 8 h' ),
							array( 'id' => 'mason', 'role' => 'Albañil de bloque y concreto', 'conventionClassification' => '1-6 Albañil (Calificado)', 'occupationCodes' => array( '1-6' ), 'capabilityIds' => array( 'cmu.reinforced_filled', 'mortar.batch', 'grout.place', 'concrete.place_finish' ), 'enabled' => true, 'quantity' => 1, 'max' => 6, 'hourlyRate' => 0, 'dailyRate' => 0, 'rateBasis' => 'hourly', 'hoursPerDay' => 8, 'historicalHourlyRate' => 6.10, 'historicalRateEffectiveFrom' => '2025-07-01', 'historicalRateEffectiveTo' => '2025-12-31', 'historicalRateStatus' => 'expired_reference_only', 'productivity' => 6.31, 'productivityUnit' => 'm2/crew-day with 1 helper', 'skills' => 'Línea/nivel, mortero, cortes de medio bloque, alineación de celdas, coordinación de pasadores, relleno de núcleos y vaciado/acabado', 'qualification' => 'Experiencia verificada en CMU y concreto; detalle aprobado', 'capacity' => 'Cuadrilla base: un albañil más un ayudante', 'productivitySource' => 'Anexo IA D2-1.1 para CMU reforzado/relleno; otros vaciados conservan supuesto del proyecto' ),
							array( 'id' => 'concrete', 'role' => 'Colocación y acabado de concreto', 'conventionClassification' => 'La descripción 1-6 Albañil (Calificado) incluye trabajos de concreto; no duplicar personal si el mismo albañil ejecuta la actividad', 'occupationCodes' => array( '1-6' ), 'capabilityIds' => array( 'concrete.ticket_batch', 'concrete.place', 'concrete.consolidate', 'concrete.finish_cure' ), 'enabled' => false, 'quantity' => 0, 'max' => 8, 'hourlyRate' => 0, 'dailyRate' => 0, 'rateBasis' => 'hourly', 'hoursPerDay' => 8, 'historicalHourlyRate' => 6.10, 'historicalRateEffectiveFrom' => '2025-07-01', 'historicalRateEffectiveTo' => '2025-12-31', 'historicalRateStatus' => 'expired_reference_only', 'productivity' => 1.5, 'productivityUnit' => 'm3 placed/person-day', 'skills' => 'Control de ticket/lote, colocación, consolidación, reglado, acabado y curado', 'qualification' => 'Experiencia verificada; apoyo de ensayos asignado', 'capacity' => 'Frente de vaciado específico', 'productivitySource' => 'Supuesto editable del proyecto; no se encontró una fila equivalente de vaciado de zapata/losa en el Anexo IA revisado' ),
							array( 'id' => 'mixer_small', 'role' => 'Operador de mezcladora hasta 7.5 ft3', 'conventionClassification' => '6-1 Operador de Mezcladora hasta 0.21225 m3 (7.5 ft3)', 'occupationCodes' => array( '6-1' ), 'capabilityIds' => array( 'mixer.small', 'batch.control', 'equipment.inspect' ), 'enabled' => false, 'quantity' => 0, 'max' => 2, 'hourlyRate' => 0, 'dailyRate' => 0, 'rateBasis' => 'hourly', 'hoursPerDay' => 8, 'historicalHourlyRate' => 5.46, 'historicalRateEffectiveFrom' => '2025-07-01', 'historicalRateEffectiveTo' => '2025-12-31', 'historicalRateStatus' => 'expired_reference_only', 'productivity' => 1, 'productivityUnit' => 'mixer workfront/person-day', 'skills' => 'Dosificación aprobada, secuencia, tiempo de mezclado, control de agua y limpieza', 'qualification' => 'Competencia para el equipo y plan de mezcla aprobado', 'capacity' => 'Una mezcladora pequeña por operador', 'productivitySource' => 'Capacidad de recurso; la producción depende de lote, ciclo y logística aprobados' ),
							array( 'id' => 'mixer_large', 'role' => 'Operador de mezcladora mayor de 7.5 ft3', 'conventionClassification' => '6-2 Operador de Mezcladora de más de 0.21225 m3 (7.5 ft3)', 'occupationCodes' => array( '6-2' ), 'capabilityIds' => array( 'mixer.large', 'batch.control', 'equipment.inspect' ), 'enabled' => false, 'quantity' => 0, 'max' => 2, 'hourlyRate' => 0, 'dailyRate' => 0, 'rateBasis' => 'hourly', 'hoursPerDay' => 8, 'historicalHourlyRate' => 5.54, 'historicalRateEffectiveFrom' => '2025-07-01', 'historicalRateEffectiveTo' => '2025-12-31', 'historicalRateStatus' => 'expired_reference_only', 'productivity' => 1, 'productivityUnit' => 'mixer workfront/person-day', 'skills' => 'Dosificación aprobada, secuencia, tiempo de mezclado, control de agua y limpieza', 'qualification' => 'Competencia para el equipo y plan de mezcla aprobado', 'capacity' => 'Una mezcladora grande por operador', 'productivitySource' => 'Capacidad de recurso; la producción depende de lote, ciclo y logística aprobados' ),
							array( 'id' => 'multi', 'role' => 'Poliocupación (multioficio) — sustitución de oficios', 'conventionClassification' => 'Trabajador con versatilidad demostrada que cubre un oficio faltante a un factor de productividad (versatility, base 0.80); no duplica personal', 'occupationCodes' => array(), 'capabilityIds' => array( 'crew.coordinate', 'ifc.read', 'production.record' ), 'enabled' => false, 'quantity' => 0, 'max' => 4, 'hourlyRate' => 0, 'dailyRate' => 0, 'rateBasis' => 'hourly', 'hoursPerDay' => 8, 'historicalHourlyRate' => 0, 'historicalRateEffectiveTo' => '2025-12-31', 'versatility' => 0.80, 'productivity' => 1, 'productivityUnit' => 'trade coverage/person-day', 'skills' => 'Cobertura de un oficio faltante a versatilidad; lecturas de plano, control de producción y apoyo general', 'qualification' => 'Versatilidad demostrada y calificación por oficio cubierto', 'capacity' => 'Un multi cubre un oficio faltante por jornada', 'productivitySource' => 'Factor de versatilidad editable del proyecto; no es un rendimiento convencional' ),
							array( 'id' => 'multihelper', 'role' => 'Ayudante poliocupado (multioficio)', 'conventionClassification' => 'Peón versátil que sustituye una plaza de ayudante faltante a un factor (helperFactor, base 0.8); no duplica personal', 'occupationCodes' => array( '1-1' ), 'capabilityIds' => array( 'material.handle', 'masonry.assist', 'concrete.assist', 'cleanup' ), 'enabled' => false, 'quantity' => 0, 'max' => 4, 'hourlyRate' => 0, 'dailyRate' => 0, 'rateBasis' => 'hourly', 'hoursPerDay' => 8, 'historicalHourlyRate' => 0, 'historicalRateEffectiveTo' => '2025-12-31', 'helperFactor' => 0.8, 'productivity' => 1, 'productivityUnit' => 'helper coverage/person-day', 'skills' => 'Cobertura de plaza de ayudante/peón; acarreo, apoyo de mezclado, limpieza y curado', 'qualification' => 'Peón versátil con inducción de tarea y EPP', 'capacity' => 'Un multihelper cubre una plaza de ayudante faltante', 'productivitySource' => 'Factor editable del proyecto; no es un rendimiento convencional' ),
							array( 'id' => 'pm', 'role' => 'Dirección de obra / PM', 'conventionClassification' => 'Función de dirección y control excluida de la clasificación convencional; costo de supervisión-descarga', 'occupationCodes' => array(), 'capabilityIds' => array( 'plan.review', 'procurement.control', 'safety.brief' ), 'enabled' => false, 'quantity' => 0, 'max' => 1, 'hourlyRate' => 0, 'dailyRate' => 0, 'rateBasis' => 'hourly', 'hoursPerDay' => 8, 'historicalHourlyRate' => 0, 'historicalRateEffectiveTo' => '2025-12-31', 'supervision' => true, 'productivity' => 1, 'productivityUnit' => 'project direction/person-day', 'skills' => 'Dirección del proyecto, control de compras/avance y revisiones de planos/IFC', 'qualification' => 'Profesional de dirección de obra', 'capacity' => 'Asignado durante todo el programa reactivo', 'productivitySource' => 'Costo de dirección asignado por jornada del programa; línea de supervisión' ),
							array( 'id' => 'admin', 'role' => 'Administración y compras', 'conventionClassification' => 'Función de dirección y control excluida de la clasificación convencional; costo de supervisión-descarga', 'occupationCodes' => array(), 'capabilityIds' => array( 'procurement.control', 'document.control', 'reporting' ), 'enabled' => false, 'quantity' => 0, 'max' => 1, 'hourlyRate' => 0, 'dailyRate' => 0, 'rateBasis' => 'hourly', 'hoursPerDay' => 8, 'historicalHourlyRate' => 0, 'historicalRateEffectiveTo' => '2025-12-31', 'supervision' => true, 'productivity' => 1, 'productivityUnit' => 'administration/person-day', 'skills' => 'Compras, submittals, control documental y reportes', 'qualification' => 'Profesional administrativo de obra', 'capacity' => 'Asignado durante todo el programa reactivo', 'productivitySource' => 'Costo de administración asignado por jornada del programa; línea de supervisión' ),
							array( 'id' => 'architect', 'role' => 'Arquitectura / diseño', 'conventionClassification' => 'Función de dirección y control excluida de la clasificación convencional; costo de supervisión-descarga', 'occupationCodes' => array(), 'capabilityIds' => array( 'design.review', 'detail.review', 'ifc.read' ), 'enabled' => false, 'quantity' => 0, 'max' => 1, 'hourlyRate' => 0, 'dailyRate' => 0, 'rateBasis' => 'hourly', 'hoursPerDay' => 8, 'historicalHourlyRate' => 0, 'historicalRateEffectiveTo' => '2025-12-31', 'supervision' => true, 'productivity' => 1, 'productivityUnit' => 'design review/person-day', 'skills' => 'Revisión de diseño, detalles y coordinación con el IFC', 'qualification' => 'Profesional de arquitectura', 'capacity' => 'Asignado durante todo el programa reactivo', 'productivitySource' => 'Costo de diseño asignado por jornada del programa; línea de supervisión' ),
							array( 'id' => 'engineer', 'role' => 'Ingeniería / residente', 'conventionClassification' => 'Función de dirección y control excluida de la clasificación convencional; costo de supervisión-descarga', 'occupationCodes' => array(), 'capabilityIds' => array( 'struct.review', 'ifc.read', 'quality.inspect' ), 'enabled' => false, 'quantity' => 0, 'max' => 1, 'hourlyRate' => 0, 'dailyRate' => 0, 'rateBasis' => 'hourly', 'hoursPerDay' => 8, 'historicalHourlyRate' => 0, 'historicalRateEffectiveTo' => '2025-12-31', 'supervision' => true, 'productivity' => 1, 'productivityUnit' => 'engineering/person-day', 'skills' => 'Revisión estructural, inspección de calidad y coordinación técnica', 'qualification' => 'Profesional de ingeniería', 'capacity' => 'Asignado durante todo el programa reactivo', 'productivitySource' => 'Costo de ingeniería asignado por jornada del programa; línea de supervisión' ),
						),
						'budgetItems' => array(
							array( 'id' => 'soil', 'wbs' => '3.1', 'category' => 'Material', 'description' => 'Selected compacted fill - foundation subbase, floor subbase and foundation-shoulder backfill purchase basis', 'quantity' => 2.052, 'unit' => 'm3 compacted', 'unitPrice' => 0 ),
							array( 'id' => 'concrete', 'wbs' => '4.2/6.1', 'category' => 'Material', 'description' => '3000 psi concrete - foundation and slab purchase basis', 'quantity' => 1.367, 'unit' => 'm3', 'unitPrice' => 0 ),
							array( 'id' => 'cmu', 'wbs' => '5.1', 'category' => 'Material', 'description' => '6 inch hollow CMU - COPANIT submittal required', 'quantity' => 84, 'unit' => 'block', 'unitPrice' => 0 ),
							array( 'id' => 'mortar', 'wbs' => '5.1', 'category' => 'Material', 'description' => 'Block-laying mortar purchase basis', 'quantity' => 0.068, 'unit' => 'm3', 'unitPrice' => 0 ),
							array( 'id' => 'grout', 'wbs' => '5.1', 'category' => 'Material', 'description' => '3000 psi project-basis full CMU core-fill grout', 'quantity' => 0.221, 'unit' => 'm3', 'unitPrice' => 0 ),
							array( 'id' => 'no4', 'wbs' => '4.1/5.1', 'category' => 'Material', 'description' => 'No. 4 reinforcing bar - 5 stock bars x 12 m basis', 'quantity' => 60, 'unit' => 'm', 'unitPrice' => 0 ),
							array( 'id' => 'no3', 'wbs' => '4.1', 'category' => 'Material', 'description' => 'No. 3 reinforcing bar - 3 stock bars x 12 m basis', 'quantity' => 36, 'unit' => 'm', 'unitPrice' => 0 ),
							array( 'id' => 'mesh', 'wbs' => '6.1', 'category' => 'Material', 'description' => 'Expanded steel floor mesh purchase basis', 'quantity' => 6.75, 'unit' => 'm2', 'unitPrice' => 0 ),
							array( 'id' => 'joint', 'wbs' => '6.1', 'category' => 'Material', 'description' => '10 mm slab isolation-joint material', 'quantity' => 10.11, 'unit' => 'm', 'unitPrice' => 0 ),
							array( 'id' => 'grass', 'wbs' => '7.1', 'category' => 'Material', 'description' => 'Grass and topsoil site restoration planning basis', 'quantity' => 16, 'unit' => 'm2', 'unitPrice' => 0 ),
							array( 'id' => 'compactor', 'wbs' => '3.1', 'category' => 'Equipment', 'description' => 'Plate compactor rental/operation', 'quantity' => 2, 'unit' => 'day', 'unitPrice' => 0 ),
							array( 'id' => 'rebar_tools', 'wbs' => '4.1', 'category' => 'Equipment', 'description' => 'Bar cutter/bender allowance', 'quantity' => 2, 'unit' => 'day', 'unitPrice' => 0 ),
							array( 'id' => 'masonry_mixer', 'wbs' => '5.1', 'category' => 'Equipment', 'description' => 'Mortar/grout mixer or pump allowance', 'quantity' => 3, 'unit' => 'day', 'unitPrice' => 0 ),
							array( 'id' => 'vibrator', 'wbs' => '4.2/6.1', 'category' => 'Equipment', 'description' => 'Concrete vibrator and placing equipment', 'quantity' => 2, 'unit' => 'day', 'unitPrice' => 0 ),
						),
						'schedule' => array(
							array( 'id' => '1.1', 'task' => 'Geotechnical and REP review', 'start' => 0, 'duration' => 3, 'dependency' => '-', 'status' => 'In review' ),
							array( 'id' => '1.2', 'task' => 'Review updated IFC connections and release details', 'start' => 3, 'duration' => 2, 'dependency' => '1.1', 'status' => 'In review' ),
							array( 'id' => '2.1', 'task' => 'Supplier quotes and submittals', 'start' => 5, 'duration' => 2, 'dependency' => '1.2', 'status' => 'Planned', 'crew' => array(), 'optionalCrew' => array( 'foreman' => 1 ), 'materials' => 'Supplier data, COPANIT certificate, mix tickets, bar and mesh submittals', 'equipment' => 'Computer/phone', 'tools' => 'IFC visor, quantity report and submittal register' ),
							array( 'id' => '3.1', 'task' => 'Excavate, backfill and compact earthwork zones', 'start' => 7, 'duration' => 2, 'dependency' => '2.1', 'status' => 'Planned', 'crew' => array( 'general' => 2, 'operator' => 1 ), 'optionalCrew' => array( 'foreman' => 1 ), 'workQuantity' => 1.865, 'workUnit' => 'm3 compacted', 'primaryRole' => 'operator', 'selectedProductivityStandardId' => '', 'productivityOverride' => 4.0, 'productivityOverrideUnit' => 'm3/crew-day', 'overrideSource' => 'Supuesto de planificación del proyecto; el Anexo IA revisado no aporta rendimiento de compactación mecánica', 'evidenceStatus' => 'PROJECT_ASSUMPTION', 'materials' => '2.052 m3 compacted selected fill purchase basis incl. 10%; loose delivery volume pending factor', 'equipment' => 'Plate compactor and water supply', 'tools' => 'Shovels, wheelbarrow, level, measure and density-test coordination' ),
							array( 'id' => '4.1', 'task' => 'Cut, bend and place modeled foundation reinforcement', 'start' => 9, 'duration' => 1, 'dependency' => '3.1', 'status' => 'Planned', 'crew' => array( 'general' => 1, 'rebar' => 1 ), 'optionalCrew' => array( 'foreman' => 1 ), 'workQuantity' => 149.74, 'workUnit' => 'lb', 'primaryRole' => 'rebar', 'selectedProductivityStandardId' => 'capac-b1-complete', 'evidenceStatus' => 'CAPAC_HISTORICAL_REFERENCE', 'materials' => '48.51 kg No. 4 perimeter/dowels plus 19.41 kg No. 3 stirrups; 67.92 kg / 149.74 lb modeled total', 'equipment' => 'Bar cutter/bender selected for the approved fabrication method', 'tools' => 'Tape, tying pliers, bending tools, chairs, cover gauges and approved bar schedule' ),
							array( 'id' => '4.2', 'task' => 'Form, place and cure foundation concrete', 'start' => 10, 'duration' => 1, 'dependency' => '4.1', 'status' => 'Planned', 'crew' => array( 'general' => 1, 'mason' => 1 ), 'optionalCrew' => array( 'foreman' => 1 ), 'workQuantity' => 0.648, 'workUnit' => 'm3', 'primaryRole' => 'mason', 'selectedProductivityStandardId' => '', 'productivityOverride' => 1.5, 'productivityOverrideUnit' => 'm3/crew-day', 'overrideSource' => 'Supuesto de planificación del proyecto; confirmar método, acceso y registro de producción', 'evidenceStatus' => 'PROJECT_ASSUMPTION', 'materials' => '0.648 m3 foundation concrete at 3000 psi project basis', 'equipment' => 'Ready-mix delivery or approved mixer, vibrator and forms', 'tools' => 'Screed, vibrator, level, curing materials and concrete test kit' ),
							array( 'id' => '5.1', 'task' => 'Build reinforced 6 inch CMU and fill all cores', 'start' => 11, 'duration' => 3, 'dependency' => '4.2', 'status' => 'Planned', 'crew' => array( 'general' => 1, 'mason' => 1 ), 'optionalCrew' => array( 'foreman' => 1 ), 'workQuantity' => 6.584, 'workUnit' => 'm2', 'primaryRole' => 'mason', 'selectedProductivityStandardId' => 'capac-d2-cmu6-reinforced-filled', 'evidenceStatus' => 'CAPAC_HISTORICAL_REFERENCE', 'materials' => '84 CMU purchase, 0.068 m3 mortar and 0.22 m3 full core-fill grout purchase basis; modeled wall area 10.80 m x 0.6096 m = 6.584 m2', 'equipment' => 'Mortar/grout mixer or approved premix delivery', 'tools' => 'Line, level, trowels, saw, grout funnel/pump, cleanout and consolidation tools' ),
							array( 'id' => '6.1', 'task' => 'Install expanded mesh, place slab and cure', 'start' => 14, 'duration' => 3, 'dependency' => '5.1', 'status' => 'Planned', 'crew' => array( 'general' => 1, 'mason' => 1 ), 'optionalCrew' => array( 'foreman' => 1 ), 'workQuantity' => 0.654, 'workUnit' => 'm3', 'primaryRole' => 'mason', 'selectedProductivityStandardId' => '', 'productivityOverride' => 1.5, 'productivityOverrideUnit' => 'm3/crew-day', 'overrideSource' => 'Supuesto de planificación del proyecto; confirmar acabado, entrega, acceso, cuadrilla y ensayos', 'evidenceStatus' => 'PROJECT_ASSUMPTION', 'materials' => 'Expanded mesh, 10 mm isolation joint and 0.654 m3 slab concrete', 'equipment' => 'Concrete delivery/mixer and vibrator', 'tools' => 'Screed, floats, edger, level, curing materials and test kit' ),
							array( 'id' => '7.1', 'task' => 'Restore grass and close site', 'start' => 17, 'duration' => 1, 'dependency' => '6.1', 'status' => 'Planned', 'crew' => array( 'general' => 1 ), 'workQuantity' => 16.0, 'workUnit' => 'm2', 'primaryRole' => 'general', 'selectedProductivityStandardId' => '', 'productivityOverride' => 16.0, 'productivityOverrideUnit' => 'm2/crew-day', 'overrideSource' => 'Supuesto de planificación del proyecto', 'evidenceStatus' => 'PROJECT_ASSUMPTION', 'materials' => 'Grass and topsoil for 16.00 m2 planning area', 'equipment' => 'Water supply and light hauling', 'tools' => 'Rake, shovel, wheelbarrow, hose, level and cleanup tools' ),
						),
						'controls' => array(
							array( 'gate' => 'G1 - Design release', 'deliverable' => 'Signed foundation, confinement, dowel and slab details', 'status' => 'OPEN' ),
							array( 'gate' => 'G2 - Procurement release', 'deliverable' => 'Approved supplier quotations and product submittals', 'status' => 'BLOCKED' ),
							array( 'gate' => 'G3 - Pour release', 'deliverable' => 'Rebar/mesh inspection, compaction tests and concrete plan', 'status' => 'BLOCKED' ),
							array( 'gate' => 'G4 - Closeout', 'deliverable' => 'Tickets, cylinder results, inspections and as-built records', 'status' => 'PLANNED' ),
						),
					)
				),
			),
		);
	if ( ! empty( $existing ) ) {
		$post_data['ID'] = (int) $existing[0];
		wp_update_post( $post_data, true );
	} else {
		wp_insert_post( $post_data, true );
	}
}
add_action( 'init', 'arl89_ifc_seed_foundation_project', 30 );

function arl89_ifc_register_routes() {
	register_rest_route(
		'arl89/v1',
		'/ifc-projects',
		array(
			array(
				'methods'             => 'GET',
				'callback'            => 'arl89_ifc_rest_list',
				'permission_callback' => 'arl89_pa_require_staff',
			),
			array(
				'methods'             => 'POST',
				'callback'            => 'arl89_ifc_rest_upload',
				'permission_callback' => 'arl89_pa_require_staff',
			),
		)
	);
	register_rest_route(
		'arl89/v1',
		'/ifc-projects/(?P<id>\d+)/file',
		array(
			'methods'             => 'GET',
			'callback'            => 'arl89_ifc_rest_file',
			'permission_callback' => '__return_true', // Streaming callback performs the bearer-token check.
		)
	);
	// Library curation (missing before the labor plan): delete a model record +
	// its stored bytes, and re-run extraction metadata for an existing model.
	register_rest_route(
		'arl89/v1',
		'/ifc-projects/(?P<id>\d+)',
		array(
			'methods'             => 'DELETE',
			'callback'            => 'arl89_ifc_rest_delete',
			'permission_callback' => 'arl89_pa_require_staff_manager',
		)
	);
	register_rest_route(
		'arl89/v1',
		'/ifc-projects/(?P<id>\d+)/reprocess',
		array(
			'methods'             => 'POST',
			'callback'            => 'arl89_ifc_rest_reprocess',
			'permission_callback' => 'arl89_pa_require_staff',
		)
	);
}
add_action( 'rest_api_init', 'arl89_ifc_register_routes' );

function arl89_ifc_rest_list() {
	$posts = get_posts(
		array(
			'post_type'      => ARL89_IFC_MODEL_CPT,
			'post_status'    => 'private',
			'orderby'        => 'date',
			'order'          => 'DESC',
			'posts_per_page' => 500,
		)
	);
	return new WP_REST_Response( array( 'ok' => true, 'items' => array_map( 'arl89_ifc_model_to_array', $posts ) ), 200 );
}

function arl89_ifc_rest_upload( WP_REST_Request $request ) {
	$files = $request->get_file_params();
	if ( empty( $files['file'] ) || UPLOAD_ERR_OK !== $files['file']['error'] ) {
		return new WP_Error( 'arl89_ifc_no_file', 'Choose an IFC file to upload.', array( 'status' => 400 ) );
	}
	if ( 'ifc' !== strtolower( pathinfo( $files['file']['name'], PATHINFO_EXTENSION ) ) || ! arl89_ifc_file_looks_valid( $files['file']['tmp_name'] ) ) {
		return new WP_Error( 'arl89_ifc_invalid_file', 'Only valid .ifc STEP files are accepted.', array( 'status' => 415 ) );
	}

	require_once ABSPATH . 'wp-admin/includes/file.php';
	add_filter( 'upload_dir', 'arl89_ifc_upload_dir_filter' );
	$moved = wp_handle_upload( $files['file'], array( 'test_form' => false ) );
	remove_filter( 'upload_dir', 'arl89_ifc_upload_dir_filter' );
	if ( ! empty( $moved['error'] ) ) {
		return new WP_Error( 'arl89_ifc_upload_failed', $moved['error'], array( 'status' => 500 ) );
	}

	$title   = sanitize_text_field( wp_unslash( (string) $request->get_param( 'title' ) ) ) ?: $files['file']['name'];
	$project = sanitize_text_field( wp_unslash( (string) $request->get_param( 'project' ) ) ) ?: 'Unfiled';
	$post_id = wp_insert_post(
		array(
			'post_type'   => ARL89_IFC_MODEL_CPT,
			'post_status' => 'private',
			'post_title'  => $title,
			'meta_input'  => array(
				'_arl89_ifc_project' => $project,
				'_arl89_ifc_path'    => $moved['file'],
				'_arl89_ifc_name'    => sanitize_file_name( $files['file']['name'] ),
				'_arl89_ifc_size'    => filesize( $moved['file'] ),
			),
		),
		true
	);
	if ( is_wp_error( $post_id ) ) {
		wp_delete_file( $moved['file'] );
		return new WP_Error( 'arl89_ifc_save_failed', 'Could not save the IFC record.', array( 'status' => 500 ) );
	}

	// Procedural extraction pipeline execution on upload
	$extractor = __DIR__ . '/../scripts/ifc_extract.py';
	if ( is_readable( $extractor ) && function_exists( 'exec' ) ) {
		$cmd = 'python3 ' . escapeshellarg( $extractor ) . ' ' . escapeshellarg( $moved['file'] ) . ' 2>/dev/null';
		$output = array();
		$exit_code = 0;
		exec( $cmd, $output, $exit_code );
		if ( 0 === $exit_code && ! empty( $output ) ) {
			$extracted = json_decode( implode( "\n", $output ), true );
			if ( is_array( $extracted ) && ! empty( $extracted['counts'] ) ) {
				update_post_meta( $post_id, '_arl89_ifc_model_manifest', arl89_ifc_json_meta( $extracted ) );
				if ( ! empty( $extracted['elements'] ) ) {
					update_post_meta( $post_id, '_arl89_ifc_elements', arl89_ifc_json_meta( $extracted['elements'] ) );
				}
			}
		}
	}

	return new WP_REST_Response( array( 'ok' => true, 'item' => arl89_ifc_model_to_array( get_post( $post_id ) ) ), 201 );
}

function arl89_ifc_rest_file( WP_REST_Request $request ) {
	if ( ! arl89_pa_require_staff( $request ) ) {
		return new WP_Error( 'arl89_ifc_unauthorized', 'Staff sign-in required.', array( 'status' => 401 ) );
	}
	$post = get_post( (int) $request['id'] );
	if ( ! $post || ARL89_IFC_MODEL_CPT !== $post->post_type ) {
		return new WP_Error( 'arl89_ifc_not_found', 'No such IFC model.', array( 'status' => 404 ) );
	}
	$path = get_post_meta( $post->ID, '_arl89_ifc_path', true );
	$real = $path ? realpath( $path ) : false;
	$root = realpath( arl89_ifc_private_dir() );
	if ( ! $real || ! $root || 0 !== strpos( $real, trailingslashit( $root ) ) || ! is_readable( $real ) ) {
		return new WP_Error( 'arl89_ifc_missing_file', 'The IFC file is no longer available.', array( 'status' => 410 ) );
	}

	$name = get_post_meta( $post->ID, '_arl89_ifc_name', true ) ?: basename( $real );
	header( 'Content-Type: application/x-step' );
	header( 'Content-Disposition: inline; filename="' . str_replace( '"', '', $name ) . '"' );
	header( 'Content-Length: ' . filesize( $real ) );
	header( 'Cache-Control: private, no-store' );
	header( 'X-Content-Type-Options: nosniff' );
	readfile( $real ); // phpcs:ignore WordPress.WP.AlternativeFunctions.file_system_read_readfile -- authenticated local-file streaming.
	exit;
}

/**
 * Delete an IFC model record plus its stored bytes (and any scenarios).
 * Manager/owner only — destructive curation of the library.
 */
function arl89_ifc_rest_delete( WP_REST_Request $request ) {
	$post = get_post( (int) $request['id'] );
	if ( ! $post || ARL89_IFC_MODEL_CPT !== $post->post_type ) {
		return new WP_Error( 'arl89_ifc_not_found', 'No such IFC model.', array( 'status' => 404 ) );
	}
	// Never delete the versioned seed — it is the byte-identical template source.
	if ( get_post_meta( $post->ID, '_arl89_ifc_seed_key', true ) ) {
		return new WP_Error( 'arl89_ifc_seed_protected', 'The template model cannot be deleted.', array( 'status' => 403 ) );
	}
	$path = get_post_meta( $post->ID, '_arl89_ifc_path', true );
	wp_delete_post( $post->ID, true );
	$root = realpath( arl89_ifc_private_dir() );
	if ( $path && $root && 0 === strpos( (string) realpath( $path ), trailingslashit( $root ) ) && is_file( $path ) ) {
		wp_delete_file( $path );
	}
	if ( function_exists( 'arl89_labor_delete_model_scenarios' ) ) {
		arl89_labor_delete_model_scenarios( $post->ID );
	}
	return new WP_REST_Response( array( 'ok' => true ), 200 );
}

/**
 * Re-run the extraction pipeline for an existing model. Phase C installs the
 * actual parser; until then this re-reads the versioned manifest for the seed
 * (byte-identical check) and updates size/name metadata for uploads, so the
 * route exists and degrades honestly instead of 404ing.
 */
function arl89_ifc_rest_reprocess( WP_REST_Request $request ) {
	$post = get_post( (int) $request['id'] );
	if ( ! $post || ARL89_IFC_MODEL_CPT !== $post->post_type ) {
		return new WP_Error( 'arl89_ifc_not_found', 'No such IFC model.', array( 'status' => 404 ) );
	}
	$path = get_post_meta( $post->ID, '_arl89_ifc_path', true );
	if ( ! $path || ! is_readable( $path ) ) {
		return new WP_Error( 'arl89_ifc_missing_file', 'The IFC file is no longer available.', array( 'status' => 410 ) );
	}
	$result = array(
		'id'         => $post->ID,
		'parsed'     => false,
		'notice'     => 'Full extraction pipeline lands in Phase C (host ifcopenshell venv). Metadata re-derived below.',
		'manualSize' => filesize( $path ),
		'name'       => basename( $path ),
		'sha256'     => arl89_ifc_canonical_hash( $path ),
	);
	if ( get_post_meta( $post->ID, '_arl89_ifc_seed_key', true ) ) {
		$manifest = json_decode( (string) get_post_meta( $post->ID, '_arl89_ifc_model_manifest', true ), true );
		$result['manifestVersion'] = is_array( $manifest ) ? ( $manifest['version'] ?? null ) : null;
		$result['byteIdentical']   = is_array( $manifest ) && isset( $manifest['ifcSha256'] ) && $result['sha256'] === $manifest['ifcSha256'];
		$result['parsed']          = true;
		$result['notice']          = 'Seed template validated against canonical manifest.';
	} else {
		$extractor = __DIR__ . '/../scripts/ifc_extract.py';
		if ( is_readable( $extractor ) && function_exists( 'exec' ) ) {
			$cmd = 'python3 ' . escapeshellarg( $extractor ) . ' ' . escapeshellarg( $path ) . ' 2>/dev/null';
			$output = array();
			$exit_code = 0;
			exec( $cmd, $output, $exit_code );
			if ( 0 === $exit_code && ! empty( $output ) ) {
				$extracted = json_decode( implode( "\n", $output ), true );
				if ( is_array( $extracted ) && ! empty( $extracted['counts'] ) ) {
					update_post_meta( $post->ID, '_arl89_ifc_model_manifest', arl89_ifc_json_meta( $extracted ) );
					if ( ! empty( $extracted['elements'] ) ) {
						update_post_meta( $post->ID, '_arl89_ifc_elements', arl89_ifc_json_meta( $extracted['elements'] ) );
					}
					$result['parsed'] = true;
					$result['notice'] = 'Model manifest successfully extracted via IfcOpenShell pipeline.';
				}
			}
		}
	}
	update_post_meta( $post->ID, '_arl89_ifc_size', $result['manualSize'] );
	update_post_meta( $post->ID, '_arl89_ifc_last_reprocessed', time() );
	return new WP_REST_Response( array( 'ok' => true, 'item' => $result ), 200 );
}
