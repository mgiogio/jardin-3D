<?php
// Diagnostic jardin - recette.
// Bouton « Faire un retour » (recette) pour les admins et gestionnaires de boutique (droit manage_woocommerce), seulement sur l'accueil
// du diagnostic, le questionnaire et la page « Mon projet jardin ». Il ouvre un petit panneau pour laisser un retour,
// avec le contexte pris automatiquement : page, projet, étape du questionnaire, section, taille d'écran, navigateur,
// endroit pointé sur la page et capture d'écran facultative.
// Les retours se rangent dans l'admin WordPress, menu « Retours diagnostic », avec un état « À traiter » / « Traité ».
// Les visiteurs ne voient rien : ni bouton, ni accès aux retours.

function cg_recette_peut() { return is_user_logged_in() && current_user_can('manage_woocommerce'); }

function cg_recette_sur_page() {
    $p = (string) parse_url($_SERVER['REQUEST_URI'] ?? '', PHP_URL_PATH);
    return (bool) preg_match('#^(/[a-z]{2})?/(diagnostic(/questionnaire)?|mon-projet-jardin)/?$#', $p);
}

add_action('init', function () {
    $c = 'manage_woocommerce';
    register_post_type('cg_recette', [
        'labels' => ['name' => 'Retours diagnostic', 'singular_name' => 'Retour diagnostic', 'menu_name' => 'Retours diagnostic',
            'all_items' => 'Tous les retours', 'edit_item' => 'Retour de recette', 'search_items' => 'Chercher un retour',
            'not_found' => 'Aucun retour', 'not_found_in_trash' => 'Aucun retour dans la corbeille'],
        'public' => false, 'show_ui' => true, 'show_in_menu' => true, 'menu_position' => 58, 'menu_icon' => 'dashicons-feedback',
        'supports' => ['title', 'editor', 'author'], 'map_meta_cap' => false,
        'capabilities' => ['edit_post' => $c, 'read_post' => $c, 'delete_post' => $c, 'edit_posts' => $c, 'edit_others_posts' => $c,
            'publish_posts' => $c, 'read_private_posts' => $c, 'delete_posts' => $c, 'delete_others_posts' => $c,
            'delete_published_posts' => $c, 'delete_private_posts' => $c, 'edit_published_posts' => $c, 'edit_private_posts' => $c,
            'create_posts' => 'do_not_allow'],
    ]);
});

// ---------- enregistrement (appelé par le panneau, avec le jeton de session WordPress) ----------
add_action('rest_api_init', function () {
    register_rest_route('cg-diag/v1', '/retour', ['methods' => 'POST', 'permission_callback' => 'cg_recette_peut', 'callback' => 'cg_recette_creer']);
    register_rest_route('cg-diag/v1', '/retours', ['methods' => 'GET', 'permission_callback' => 'cg_recette_peut', 'callback' => 'cg_recette_ouverts']);
});

function cg_recette_creer(WP_REST_Request $r) {
    $txt = trim(sanitize_textarea_field((string) $r->get_param('texte')));
    if ($txt === '') return new WP_Error('vide', 'Le retour est vide.', ['status' => 400]);
    $types = ['bug' => 'Bug', 'texte' => 'Texte', 'visuel' => 'Visuel', 'idee' => 'Idée'];
    $type = isset($types[$r->get_param('type')]) ? $r->get_param('type') : 'bug';
    $id = wp_insert_post(['post_type' => 'cg_recette', 'post_status' => 'publish', 'post_author' => get_current_user_id(),
        'post_title' => $types[$type] . ' : ' . wp_trim_words($txt, 12, '…'), 'post_content' => $txt], true);
    if (is_wp_error($id)) return $id;
    $court = function ($k, $n = 500) use ($r) { return mb_substr(sanitize_text_field((string) $r->get_param($k)), 0, $n); };
    update_post_meta($id, '_cg_type', $type);
    update_post_meta($id, '_cg_etat', 'a_traiter');
    foreach (['page' => 300, 'projet' => 40, 'etape' => 40, 'section' => 200, 'ecran' => 40, 'navigateur' => 300] as $k => $n) update_post_meta($id, '_cg_' . $k, $court($k, $n));
    foreach (['cible' => 4000, 'questionnaire' => 20000] as $k => $n) {   // JSON : endroit pointé, réponses du questionnaire en cours
        $v = json_decode((string) $r->get_param($k), true);
        if (is_array($v)) update_post_meta($id, '_cg_' . $k, mb_substr(wp_json_encode($v, JSON_UNESCAPED_UNICODE), 0, $n));
    }
    $f = $r->get_file_params();
    if (!empty($f['capture']['tmp_name']) && strpos((string) $f['capture']['type'], 'image/') === 0 && $f['capture']['size'] < 12 * 1024 * 1024) {
        require_once ABSPATH . 'wp-admin/includes/file.php';
        require_once ABSPATH . 'wp-admin/includes/media.php';
        require_once ABSPATH . 'wp-admin/includes/image.php';
        $a = media_handle_sideload(['name' => 'recette-diagnostic-' . $id . '.' . (wp_check_filetype($f['capture']['name'])['ext'] ?: 'png'),
            'tmp_name' => $f['capture']['tmp_name']], $id, 'Capture du retour de recette ' . $id);
        if (!is_wp_error($a)) update_post_meta($id, '_cg_capture', $a);
    }
    return ['id' => $id, 'ok' => true];
}

function cg_recette_ouverts(WP_REST_Request $r) {
    $page = mb_substr(sanitize_text_field((string) $r->get_param('page')), 0, 300);
    $q = new WP_Query(['post_type' => 'cg_recette', 'posts_per_page' => 30, 'no_found_rows' => true,
        'meta_query' => [['key' => '_cg_etat', 'value' => 'a_traiter'], ['key' => '_cg_page', 'value' => $page]]]);
    return array_map(function ($p) {
        return ['titre' => get_the_title($p), 'le' => get_the_date('d/m H:i', $p), 'par' => get_the_author_meta('display_name', $p->post_author)];
    }, $q->posts);
}

// ---------- liste et fiche dans l'admin ----------
add_filter('manage_cg_recette_posts_columns', function ($c) {
    return ['cb' => $c['cb'], 'title' => 'Retour', 'cg_etat' => 'État', 'cg_page' => 'Page', 'cg_contexte' => 'Contexte',
        'cg_capture' => 'Capture', 'author' => 'Par', 'date' => 'Date'];
});
add_action('manage_cg_recette_posts_custom_column', function ($col, $id) {
    $m = function ($k) use ($id) { return (string) get_post_meta($id, '_cg_' . $k, true); };
    if ($col === 'cg_etat') echo $m('etat') === 'traite' ? '<span style="color:#049E00;font-weight:600">Traité</span>' : '<span style="color:#C84800;font-weight:600">À traiter</span>';
    if ($col === 'cg_page') { $u = $m('page'); echo $u ? '<a href="' . esc_url(home_url($u)) . '" target="_blank" rel="noopener">' . esc_html(mb_strimwidth($u, 0, 60, '…')) . '</a>' : ''; }
    if ($col === 'cg_contexte') {
        $l = array_filter([$m('projet') ? 'Projet ' . $m('projet') : '', $m('etape') ? 'Étape ' . $m('etape') : '', $m('section'), $m('ecran')]);
        $c = json_decode($m('cible'), true);
        if (!empty($c['texte'])) $l[] = 'Endroit : « ' . mb_strimwidth($c['texte'], 0, 70, '…') . ' »';
        echo esc_html(implode(' - ', $l));
    }
    if ($col === 'cg_capture' && ($a = (int) $m('capture'))) echo '<a href="' . esc_url(wp_get_attachment_url($a)) . '" target="_blank" rel="noopener">' . wp_get_attachment_image($a, [80, 80]) . '</a>';
}, 10, 2);

add_filter('post_row_actions', function ($a, $p) {
    if ($p->post_type !== 'cg_recette' || !current_user_can('manage_woocommerce')) return $a;
    $fait = get_post_meta($p->ID, '_cg_etat', true) === 'traite';
    $u = wp_nonce_url(admin_url('admin-post.php?action=cg_recette_etat&id=' . $p->ID . '&etat=' . ($fait ? 'a_traiter' : 'traite')), 'cg_recette_etat_' . $p->ID);
    unset($a['inline hide-if-no-js']);
    return ['cg_etat' => '<a href="' . esc_url($u) . '">' . ($fait ? 'Rouvrir' : 'Marquer traité') . '</a>'] + $a;
}, 10, 2);
add_action('admin_post_cg_recette_etat', function () {
    $id = (int) ($_GET['id'] ?? 0);
    if (!current_user_can('manage_woocommerce') || !wp_verify_nonce($_GET['_wpnonce'] ?? '', 'cg_recette_etat_' . $id)) wp_die('Non autorisé');
    update_post_meta($id, '_cg_etat', ($_GET['etat'] ?? '') === 'traite' ? 'traite' : 'a_traiter');
    wp_safe_redirect(wp_get_referer() ?: admin_url('edit.php?post_type=cg_recette')); exit;
});

// pastille du menu : nombre de retours à traiter
add_action('admin_menu', function () {
    global $menu;
    if (!current_user_can('manage_woocommerce')) return;
    $n = (new WP_Query(['post_type' => 'cg_recette', 'posts_per_page' => 1, 'fields' => 'ids', 'meta_key' => '_cg_etat', 'meta_value' => 'a_traiter']))->found_posts;
    if (!$n) return;
    foreach ($menu as $i => $e) if (($e[2] ?? '') === 'edit.php?post_type=cg_recette') $menu[$i][0] .= ' <span class="awaiting-mod"><span class="pending-count">' . (int) $n . '</span></span>';
}, 99);

// fiche d'un retour : le contexte complet et l'état
add_action('add_meta_boxes_cg_recette', function () {
    add_meta_box('cg_recette_ctx', 'Contexte du retour', function ($p) {
        $m = function ($k) use ($p) { return (string) get_post_meta($p->ID, '_cg_' . $k, true); };
        $etat = $m('etat') ?: 'a_traiter';
        wp_nonce_field('cg_recette_fiche', 'cg_recette_fiche');
        echo '<p><label><b>État</b> <select name="cg_etat"><option value="a_traiter"' . selected($etat, 'a_traiter', false) . '>À traiter</option><option value="traite"' . selected($etat, 'traite', false) . '>Traité</option></select></label></p><table class="widefat striped"><tbody>';
        $lignes = ['Type' => $m('type'), 'Page' => $m('page'), 'Projet' => $m('projet'), 'Étape du questionnaire' => $m('etape'),
            'Section' => $m('section'), 'Écran' => $m('ecran'), 'Navigateur' => $m('navigateur')];
        foreach ($lignes as $k => $v) if ($v !== '') echo '<tr><th style="width:190px">' . esc_html($k) . '</th><td>' . ($k === 'Page' ? '<a href="' . esc_url(home_url($v)) . '" target="_blank" rel="noopener">' . esc_html($v) . '</a>' : esc_html($v)) . '</td></tr>';
        $c = json_decode($m('cible'), true);
        if ($c) echo '<tr><th>Endroit pointé</th><td>' . esc_html(trim(($c['texte'] ?? '') . ' (' . ($c['chemin'] ?? '') . ')')) . '</td></tr>';
        echo '</tbody></table>';
        if ($a = (int) $m('capture')) echo '<p><a href="' . esc_url(wp_get_attachment_url($a)) . '" target="_blank" rel="noopener">' . wp_get_attachment_image($a, 'large', false, ['style' => 'max-width:100%;height:auto']) . '</a></p>';
        if ($q = $m('questionnaire')) echo '<details><summary>Réponses du questionnaire au moment du retour</summary><pre style="white-space:pre-wrap;max-height:320px;overflow:auto">' . esc_html(wp_json_encode(json_decode($q), JSON_PRETTY_PRINT | JSON_UNESCAPED_UNICODE)) . '</pre></details>';
    }, 'cg_recette', 'normal', 'high');
});
add_action('save_post_cg_recette', function ($id) {
    if (!isset($_POST['cg_recette_fiche']) || !wp_verify_nonce($_POST['cg_recette_fiche'], 'cg_recette_fiche') || !current_user_can('manage_woocommerce')) return;
    update_post_meta($id, '_cg_etat', ($_POST['cg_etat'] ?? '') === 'traite' ? 'traite' : 'a_traiter');
});

// ---------- le bouton et le panneau, sur les pages du diagnostic ----------
add_action('template_redirect', function () {
    if (!cg_recette_peut() || !cg_recette_sur_page()) return;
    if (!defined('DONOTCACHEPAGE')) define('DONOTCACHEPAGE', true);   // la page avec le bouton n'entre jamais dans un cache
    header('Cache-Control: private, no-store, max-age=0');
}, 1);

add_action('wp_footer', function () {
    if (!cg_recette_peut() || !cg_recette_sur_page()) return;
    $cfg = ['rest' => esc_url_raw(rest_url('cg-diag/v1/')), 'nonce' => wp_create_nonce('wp_rest'), 'admin' => admin_url('edit.php?post_type=cg_recette')];
    ?>
<div id="cgr" data-cfg="<?php echo esc_attr(wp_json_encode($cfg)); ?>">
<button type="button" id="cgr-btn" aria-haspopup="dialog">Faire un retour</button>
<div id="cgr-p" role="dialog" aria-label="Retour de recette" hidden>
  <div class="cgr-h"><b>Retour de recette</b><button type="button" class="cgr-x" aria-label="Fermer">&times;</button></div>
  <p class="cgr-ctx"></p>
  <div class="cgr-types" role="radiogroup" aria-label="Type de retour">
    <label><input type="radio" name="cgr-type" value="bug" checked><span>Bug</span></label>
    <label><input type="radio" name="cgr-type" value="texte"><span>Texte</span></label>
    <label><input type="radio" name="cgr-type" value="visuel"><span>Visuel</span></label>
    <label><input type="radio" name="cgr-type" value="idee"><span>Idée</span></label>
  </div>
  <textarea id="cgr-t" rows="4" placeholder="Ce qui ne va pas, ou ce qu'il faudrait changer"></textarea>
  <div class="cgr-ligne"><button type="button" class="cgr-pointer">Montrer l'endroit</button><span class="cgr-cible"></span></div>
  <div class="cgr-ligne"><label class="cgr-cap">Joindre une capture<input type="file" accept="image/*"></label><span class="cgr-capn"></span></div>
  <button type="button" class="cgr-env">Envoyer le retour</button>
  <p class="cgr-msg" aria-live="polite"></p>
  <details class="cgr-ouv" hidden><summary></summary><ul></ul></details>
  <a class="cgr-tous" target="_blank" rel="noopener">Tous les retours dans l'admin</a>
</div>
<div id="cgr-bandeau" hidden>Touchez l'endroit concerné. Échap pour annuler.</div>
</div>
<style>
#cgr{--cgr-vert:#049E00;--cgr-orange:#EB5A00;--cgr-txt:#1E211F;--cgr-ligne:#DCE1DD;font:400 15px/1.45 Roboto,Arial,sans-serif;color:var(--cgr-txt)}
#cgr-btn{position:fixed;left:16px;bottom:16px;z-index:2147483000;display:inline-flex;align-items:center;gap:8px;background:var(--cgr-txt);color:#fff;border:2px solid #fff;border-radius:999px;padding:11px 18px 11px 14px;font:600 15px/1 Roboto,Arial,sans-serif;cursor:pointer;box-shadow:0 4px 18px rgba(0,0,0,.3)}
#cgr-btn:before{content:"";width:10px;height:10px;border-radius:50%;background:var(--cgr-orange);box-shadow:0 0 0 3px rgba(235,90,0,.35)}
#cgr-btn:hover{background:#000}
#cgr-p{position:fixed;z-index:2147483001;left:16px;bottom:16px;width:380px;max-width:calc(100vw - 32px);max-height:calc(100vh - 32px);overflow:auto;background:#fff;border:1px solid var(--cgr-ligne);border-radius:10px;box-shadow:0 12px 40px rgba(0,0,0,.22);padding:14px 16px 16px;box-sizing:border-box}
#cgr-p[hidden],#cgr-bandeau[hidden]{display:none!important}
#cgr .cgr-h{display:flex;justify-content:space-between;align-items:center;font-size:17px}
#cgr .cgr-x{border:0;background:none;font-size:26px;line-height:1;cursor:pointer;color:var(--cgr-txt);padding:0 4px}
#cgr .cgr-ctx{margin:4px 0 10px;font-size:13px;color:#5B625E}
#cgr .cgr-types{display:flex;flex-wrap:wrap;gap:6px;margin-bottom:10px}
#cgr .cgr-types input{position:absolute;opacity:0;pointer-events:none}
#cgr .cgr-types span{display:inline-block;padding:6px 12px;border:1px solid var(--cgr-ligne);border-radius:999px;font-size:14px;cursor:pointer}
#cgr .cgr-types input:checked+span{background:#EAF7E5;border-color:var(--cgr-vert);color:var(--cgr-txt);font-weight:600}
#cgr .cgr-types input:focus-visible+span{outline:2px solid var(--cgr-vert);outline-offset:2px}
#cgr textarea{width:100%;box-sizing:border-box;border:1px solid var(--cgr-ligne);border-radius:8px;padding:10px;font:inherit;font-size:16px;resize:vertical}
#cgr .cgr-ligne{display:flex;align-items:center;gap:10px;margin-top:10px;font-size:14px;min-height:36px}
#cgr .cgr-pointer,#cgr .cgr-cap{border:1px solid var(--cgr-txt);background:#fff;color:var(--cgr-txt);border-radius:8px;padding:8px 12px;font:600 14px Roboto,Arial,sans-serif;cursor:pointer;white-space:nowrap}
#cgr .cgr-cap input{display:none}
#cgr .cgr-cible,#cgr .cgr-capn{color:#5B625E;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;min-width:0}
#cgr .cgr-env{margin-top:14px;width:100%;height:48px;border:0;border-radius:8px;background:var(--cgr-orange);color:#fff;font:600 16px Roboto,Arial,sans-serif;cursor:pointer}
#cgr .cgr-env:hover{background:#C84800}
#cgr .cgr-env:disabled{background:#F4F6F7;color:#9AA1A6;cursor:default}
#cgr .cgr-msg{margin:8px 0 0;font-size:14px}
#cgr .cgr-msg.ok{color:var(--cgr-vert);font-weight:600}
#cgr .cgr-msg.ko{color:#B4472B}
#cgr .cgr-ouv{margin-top:10px;font-size:13px}
#cgr .cgr-ouv ul{margin:6px 0 0;padding-left:18px}
#cgr .cgr-tous{display:block;margin-top:10px;font-size:13px;color:var(--cgr-vert)}
#cgr-bandeau{position:fixed;z-index:2147483002;left:50%;top:12px;transform:translateX(-50%);background:var(--cgr-txt);color:#fff;padding:10px 16px;border-radius:8px;font:600 14px Roboto,Arial,sans-serif;pointer-events:none;box-shadow:0 4px 16px rgba(0,0,0,.3)}
.cgr-survol{outline:3px solid #EB5A00!important;outline-offset:2px!important;cursor:crosshair!important}
.cgr-epingle{position:absolute;z-index:2147482999;width:22px;height:22px;margin:-11px 0 0 -11px;border-radius:50%;background:#EB5A00;border:3px solid #fff;box-shadow:0 2px 8px rgba(0,0,0,.35);pointer-events:none}
@media (max-width:600px){#cgr-p{right:0;left:0;bottom:0;width:auto;max-width:none;border-radius:12px 12px 0 0;max-height:85vh;padding-bottom:calc(16px + env(safe-area-inset-bottom))}#cgr-btn{left:12px;bottom:calc(96px + env(safe-area-inset-bottom));padding:9px 14px 9px 12px;font-size:14px}}
</style>
<script>
(function () {
  var R = document.getElementById('cgr'); if (!R) return;
  var C = JSON.parse(R.getAttribute('data-cfg')), P = document.getElementById('cgr-p'), B = document.getElementById('cgr-btn'), BAN = document.getElementById('cgr-bandeau');
  var T = document.getElementById('cgr-t'), MSG = P.querySelector('.cgr-msg'), ENV = P.querySelector('.cgr-env'), FIC = P.querySelector('.cgr-cap input');
  var cible = null, capture = null, epingle = null, survol = null;
  var page = location.pathname + location.search;

  function q() { try { return JSON.parse(localStorage.getItem('cg_diag_v1') || 'null'); } catch (e) { return null; } }
  function questionnaire() { return /\/questionnaire\/?$/.test(location.pathname); }
  function projet() { var u = new URLSearchParams(location.search).get('projet'); if (u) return u; var s = questionnaire() && q(); return (s && s.id) || ''; }
  function section() {   // titre de la partie de page visible
    var hs = document.querySelectorAll('h1,h2,h3'), mil = innerHeight / 2, t = '';
    for (var i = 0; i < hs.length; i++) { var r = hs[i].getBoundingClientRect(); if (r.height && r.top < mil) t = hs[i].textContent.trim(); }
    return t.slice(0, 200);
  }
  function contexte() {
    var s = questionnaire() ? q() : null, l = [];
    l.push(questionnaire() ? 'Questionnaire' : (/mon-projet-jardin/.test(location.pathname) ? 'Page projet' : 'Accueil du diagnostic'));
    if (projet()) l.push('projet ' + projet());
    if (s && s.etape) l.push('étape ' + s.etape);
    l.push(innerWidth + ' x ' + innerHeight);
    return l.join(' - ');
  }
  function ouvrir() {
    P.hidden = false; P.querySelector('.cgr-ctx').textContent = contexte(); MSG.textContent = ''; MSG.className = 'cgr-msg';
    P.querySelector('.cgr-tous').href = C.admin; setTimeout(function () { T.focus(); }, 30); charger();
  }
  function fermer() { P.hidden = true; if (epingle) { epingle.remove(); epingle = null; } B.focus(); }
  function charger() {
    fetch(C.rest + 'retours?page=' + encodeURIComponent(page), { headers: { 'X-WP-Nonce': C.nonce }, credentials: 'same-origin' })
      .then(function (r) { return r.ok ? r.json() : []; }).then(function (l) {
        var d = P.querySelector('.cgr-ouv'); if (!l.length) { d.hidden = true; return; }
        d.hidden = false; d.querySelector('summary').textContent = l.length + ' retour' + (l.length > 1 ? 's' : '') + ' à traiter sur cette page';
        d.querySelector('ul').innerHTML = l.map(function (x) { return '<li>' + esc(x.titre) + ' <small>(' + esc(x.par) + ', ' + esc(x.le) + ')</small></li>'; }).join('');
      }).catch(function () { });
  }
  function esc(s) { return String(s || '').replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }

  // pointer un endroit de la page
  function chemin(el) {
    var l = []; for (var i = 0; el && el.nodeType === 1 && i < 5; i++, el = el.parentElement) {
      var s = el.tagName.toLowerCase(); if (el.id) { l.unshift(s + '#' + el.id); break; }
      var c = (el.getAttribute('class') || '').trim().split(/\s+/).filter(function (x) { return x && x.indexOf('cgr-') !== 0; }).slice(0, 2);
      if (c.length) s += '.' + c.join('.'); l.unshift(s);
    } return l.join(' > ');
  }
  function texteDe(el) {
    if (el.tagName === 'IMG') return 'image : ' + (el.alt || (el.currentSrc || el.src).split('/').pop());
    if (/INPUT|TEXTAREA|SELECT/.test(el.tagName)) return 'champ : ' + (el.placeholder || el.name || el.id || '');
    return (el.innerText || el.textContent || '').replace(/\s+/g, ' ').trim().slice(0, 160) || el.tagName.toLowerCase();
  }
  function survoler(e) { if (survol) survol.classList.remove('cgr-survol'); survol = e.target.closest ? e.target : null; if (survol && !R.contains(survol)) survol.classList.add('cgr-survol'); }
  function choisir(e) {
    if (R.contains(e.target)) return;
    e.preventDefault(); e.stopPropagation(); e.stopImmediatePropagation();
    var el = e.target, r = el.getBoundingClientRect();
    cible = { texte: texteDe(el), chemin: chemin(el), x: Math.round(e.pageX), y: Math.round(e.pageY), largeur: innerWidth, section: section() };
    if (epingle) epingle.remove();
    epingle = document.createElement('div'); epingle.className = 'cgr-epingle'; epingle.style.left = e.pageX + 'px'; epingle.style.top = e.pageY + 'px'; document.body.appendChild(epingle);
    finPointer(); P.querySelector('.cgr-cible').textContent = '« ' + cible.texte.slice(0, 60) + (cible.texte.length > 60 ? '…' : '') + ' »';
  }
  function bloquer(e) { if (!R.contains(e.target)) { e.preventDefault(); e.stopPropagation(); e.stopImmediatePropagation(); } }
  function echap(e) { if (e.key === 'Escape') finPointer(); }
  function pointer() {
    P.hidden = true; BAN.hidden = false;
    addEventListener('mouseover', survoler, true); addEventListener('click', choisir, true);
    ['pointerdown', 'mousedown'].forEach(function (t) { addEventListener(t, bloquer, true); });   // le toucher laisse défiler la page
    addEventListener('keydown', echap, true);
  }
  function finPointer() {
    BAN.hidden = true; if (survol) survol.classList.remove('cgr-survol'); survol = null;
    removeEventListener('mouseover', survoler, true); removeEventListener('click', choisir, true);
    ['pointerdown', 'mousedown'].forEach(function (t) { removeEventListener(t, bloquer, true); });
    removeEventListener('keydown', echap, true); P.hidden = false;
  }

  function nomCapture(f) { capture = f; P.querySelector('.cgr-capn').textContent = f ? (f.name || 'capture collée') : ''; }
  FIC.addEventListener('change', function () { nomCapture(FIC.files[0] || null); });
  P.addEventListener('paste', function (e) {   // coller une capture d'écran directement dans le panneau
    var it = (e.clipboardData || {}).items || []; for (var i = 0; i < it.length; i++) if (it[i].type.indexOf('image/') === 0) { nomCapture(it[i].getAsFile()); e.preventDefault(); }
  });

  function envoyer() {
    var t = T.value.trim(); if (!t) { MSG.className = 'cgr-msg ko'; MSG.textContent = 'Écrivez votre retour avant d\'envoyer.'; T.focus(); return; }
    var s = questionnaire() ? q() : null, f = new FormData();
    f.append('texte', t); f.append('type', (P.querySelector('input[name=cgr-type]:checked') || {}).value || 'bug');
    f.append('page', page); f.append('projet', projet()); f.append('etape', (s && s.etape) || ''); f.append('section', (cible && cible.section) || section());
    f.append('ecran', innerWidth + 'x' + innerHeight + ' @' + (window.devicePixelRatio || 1)); f.append('navigateur', navigator.userAgent);
    if (cible) f.append('cible', JSON.stringify(cible));
    if (s) { var c = {}; for (var k in s) if (k !== 'terrain') c[k] = s[k]; c.terrain = s.terrain ? 'oui' : 'non'; f.append('questionnaire', JSON.stringify(c)); }
    if (capture) f.append('capture', capture, capture.name || 'capture.png');
    ENV.disabled = true; MSG.className = 'cgr-msg'; MSG.textContent = 'Envoi…';
    fetch(C.rest + 'retour', { method: 'POST', headers: { 'X-WP-Nonce': C.nonce }, credentials: 'same-origin', body: f })
      .then(function (r) { return r.json().then(function (j) { if (!r.ok) throw new Error(j && j.message || r.status); return j; }); })
      .then(function () {
        MSG.className = 'cgr-msg ok'; MSG.textContent = 'Merci, c\'est noté.'; T.value = ''; cible = null; nomCapture(null); FIC.value = '';
        P.querySelector('.cgr-cible').textContent = ''; if (epingle) { epingle.remove(); epingle = null; } charger();
      })
      .catch(function (e) { MSG.className = 'cgr-msg ko'; MSG.textContent = 'Le retour n\'est pas parti (' + e.message + '). Réessayez.'; })
      .then(function () { ENV.disabled = false; });
  }

  B.addEventListener('click', function () { P.hidden ? ouvrir() : fermer(); });
  P.querySelector('.cgr-x').addEventListener('click', fermer);
  P.querySelector('.cgr-pointer').addEventListener('click', pointer);
  ENV.addEventListener('click', envoyer);
  P.addEventListener('keydown', function (e) { if (e.key === 'Escape') fermer(); if (e.key === 'Enter' && (e.metaKey || e.ctrlKey)) envoyer(); });
})();
</script>
    <?php
}, 99);
