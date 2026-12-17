/* Menu « Diagnostics jardin » (administrateurs) : ouvre dans un nouvel onglet la page de suivi du service Google Cloud
   (diagnostics lancés, avis, réponses). La clé privée de cette page est collée une fois dans l'admin (option cg_diag_suivi_cle),
   elle n'est jamais écrite dans ce code. */
function cg_diag_suivi_url() {
	$cle = (string) get_option( 'cg_diag_suivi_cle', '' );
	return '' === $cle ? '' : 'https://diagnostic-jardin-349938922301.europe-west1.run.app/admin/avis?cle=' . rawurlencode( $cle );
}

add_action( 'admin_menu', function () {
	add_menu_page( 'Diagnostics jardin', 'Diagnostics jardin', 'manage_options', 'cg-diagnostics-jardin', 'cg_diag_suivi_page', 'dashicons-chart-bar', '57.9' );
} );

function cg_diag_suivi_page() {
	if ( ! current_user_can( 'manage_options' ) ) {
		return;
	}
	if ( isset( $_POST['cg_diag_cle'] ) && check_admin_referer( 'cg_diag_suivi' ) ) {
		update_option( 'cg_diag_suivi_cle', sanitize_text_field( wp_unslash( $_POST['cg_diag_cle'] ) ), false );
		echo '<div class="notice notice-success"><p>Clé enregistrée. Le menu « Diagnostics jardin » ouvre maintenant la page de suivi.</p></div>';
	}
	$url = cg_diag_suivi_url();
	echo '<div class="wrap"><h1>Diagnostics jardin</h1>';
	if ( $url ) {
		echo '<p><a class="button button-primary" href="' . esc_url( $url ) . '" target="_blank" rel="noopener">Ouvrir le suivi des diagnostics</a></p>';
	}
	echo '<form method="post"><p><label>' . ( $url ? 'Changer la clé de la page de suivi' : 'Collez la clé de la page de suivi (la partie après « cle= » du lien)' ) . '<br>';
	echo '<input type="password" name="cg_diag_cle" class="regular-text" autocomplete="off" required></label></p>';
	wp_nonce_field( 'cg_diag_suivi' );
	submit_button( 'Enregistrer la clé' );
	echo '</form></div>';
}

/* Un seul menu : « Retours diagnostic » (snippet 113) passe en sous-menu de « Diagnostics jardin », avec sa pastille.
   Si ce snippet est désactivé, « Retours diagnostic » revient tout seul à sa place. */
add_action( 'admin_menu', function () {
	global $menu, $submenu;
	foreach ( (array) $menu as $i => $e ) {
		if ( ( $e[2] ?? '' ) !== 'edit.php?post_type=cg_recette' ) {
			continue;
		}
		unset( $menu[ $i ], $submenu['edit.php?post_type=cg_recette'] );
		add_submenu_page( 'cg-diagnostics-jardin', 'Retours diagnostic', $e[0], $e[1], 'edit.php?post_type=cg_recette' );
		if ( preg_match( '/<span class="awaiting-mod.*$/s', $e[0], $m ) ) {
			foreach ( $menu as $j => $p ) {
				if ( ( $p[2] ?? '' ) === 'cg-diagnostics-jardin' ) {
					$menu[ $j ][0] .= ' ' . $m[0];
				}
			}
		}
		break;
	}
	if ( isset( $submenu['cg-diagnostics-jardin'][0][2] ) && 'cg-diagnostics-jardin' === $submenu['cg-diagnostics-jardin'][0][2] ) {
		$submenu['cg-diagnostics-jardin'][0][0] = 'Suivi des diagnostics';
	}
}, 9999 );

/* Sur les pages des retours, le menu « Diagnostics jardin » reste ouvert. */
add_filter( 'parent_file', function ( $parent ) {
	global $submenu_file;
	$s = function_exists( 'get_current_screen' ) ? get_current_screen() : null;
	if ( $s && 'cg_recette' === $s->post_type && ! empty( $GLOBALS['submenu']['cg-diagnostics-jardin'] ) ) {
		$submenu_file = 'edit.php?post_type=cg_recette';
		return 'cg-diagnostics-jardin';
	}
	return $parent;
} );

add_action( 'admin_footer', function () {
	$url = current_user_can( 'manage_options' ) ? cg_diag_suivi_url() : '';
	if ( ! $url ) {
		return;
	}
	echo '<script>document.querySelectorAll(\'#toplevel_page_cg-diagnostics-jardin a[href$="page=cg-diagnostics-jardin"]\').forEach(function(a){a.href=' . wp_json_encode( esc_url_raw( $url ) ) . ';a.target="_blank";a.rel="noopener";});</script>';
} );
