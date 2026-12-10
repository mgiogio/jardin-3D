/* Questionnaire « Diagnostic jardin » Cover Green.
   S'affiche dans <div id="cg-diag" data-api="https://..." data-projet="/mon-projet-jardin/?projet="></div>.
   Principes : une question par écran, un toucher suffit, l'effort (photo, email) vient quand l'envie est là,
   les questions de connaissance client sont posées après l'envoi, pendant la préparation du diagnostic. */
(function () {
  'use strict';
  var R = document.getElementById('cg-diag');
  if (!R || R.dataset.pret) return;
  R.dataset.pret = '1';
  var API = (R.dataset.api || '').replace(/\/$/, '');
  var PROJET = R.dataset.projet || '/projet/';
  var FIN = !!(window.matchMedia && matchMedia('(pointer:fine)').matches);   // souris : on propose le glisser-déposer
  var CLE = 'cg_diag_v1';
  var ACC = null;
  var VERT = '#049E00';
  var LOGO = 'https://cover.green/wp-content/uploads/cg-header/1.0.0/cover-green-logo-charte.svg';

  /* ---------- styles ---------- */
  var css = '\
.cgq{--vert:#049E00;--orange:#EB5A00;--orange-survol:#C84800;--orange-pale:#FDEBE0;--brume:#EAF7E5;--gris:#F4F6F7;--ligne:#E1E5E3;--txt:#1E211F;--muted:#5B625E;\
--f:"Roboto","Roboto Secours",Arial,sans-serif;font:400 16px/1.5 var(--f);color:var(--txt);max-width:640px;margin:0 auto;padding:0 16px 28px;box-sizing:border-box}\
.cgq *,.cgq *:before,.cgq *:after{box-sizing:border-box}\
.cgq button,.cgq input{font-family:var(--f)}\
.cgq .haut{position:sticky;top:var(--cgq-haut,0px);z-index:5;background:#fff;padding:12px 0 10px;display:flex;align-items:center;gap:12px}\
.cgq .ret{appearance:none;background:none;border:0;padding:8px 4px;margin:0;font:500 15px var(--f);color:var(--txt);cursor:pointer;min-width:64px;text-align:left}\
.cgq .ret[hidden]{visibility:hidden;display:block}\
.cgq .barre{flex:1;height:6px;border-radius:3px;background:var(--gris);overflow:hidden}\
.cgq .barre i{display:block;height:100%;background:var(--vert);border-radius:3px;transition:width .5s ease}\
.cgq .reste{font-size:13px;color:var(--muted);min-width:72px;text-align:right;white-space:nowrap;margin-left:auto}\
.cgq .bas{margin-top:28px}.cgq .bas .barre{height:5px}\
.cgq .recap{list-style:none;padding:0;margin:0 0 14px;display:flex;flex-wrap:wrap;gap:8px}\
.cgq .recap li{background:var(--brume);border-radius:999px;padding:6px 12px 6px 30px;font-size:14px;font-weight:500;position:relative}\
.cgq .recap li:before{content:"";position:absolute;left:12px;top:50%;width:6px;height:10px;border:solid var(--vert);border-width:0 2px 2px 0;transform:translateY(-65%) rotate(45deg)}\
.cgq .apercu-fin{background:#fff;border:1px solid var(--ligne);border-radius:12px;padding:16px;margin:4px 0 16px}\
.cgq .verrou{list-style:none;padding:0;margin:0;display:grid;gap:8px}\
.cgq .verrou li{position:relative;padding-left:28px;font-size:15px}\
.cgq .verrou li:before{content:"";position:absolute;left:2px;top:3px;width:16px;height:16px;background:no-repeat center/16px url("data:image/svg+xml,%3Csvg xmlns=%27http://www.w3.org/2000/svg%27 viewBox=%270 0 24 24%27 fill=%27none%27 stroke=%27%23EB5A00%27 stroke-width=%272.2%27 stroke-linecap=%27round%27%3E%3Crect x=%275%27 y=%2711%27 width=%2714%27 height=%2710%27 rx=%272%27/%3E%3Cpath d=%27M8 11V8a4 4 0 0 1 8 0v3%27/%3E%3C/svg%3E")}\
.cgq .pasrecu{margin-top:14px;font-size:14px;color:var(--muted)}.cgq .pasrecu p{margin:0}.cgq .pasrecu .lien{display:inline;padding:0;margin:0;font-size:14px}\
.cgq .ecran{animation:cgqIn .28s ease both;padding-top:8px}\
@keyframes cgqIn{from{opacity:0;transform:translateY(8px)}to{opacity:1;transform:none}}\
.cgq h2{font:800 26px/1.2 var(--f);margin:8px 0 8px;letter-spacing:-.01em;color:var(--txt)}\
.cgq .sous{color:var(--muted);margin:0 0 20px;font-size:16px}\
.cgq .cartes{display:grid;gap:10px}\
.cgq .c{appearance:none;display:flex;align-items:center;gap:14px;width:100%;min-height:68px;padding:12px 16px;background:#fff;border:1px solid var(--ligne);border-radius:12px;\
text-align:left;cursor:pointer;color:var(--txt);transition:border-color .15s,background-color .15s,transform .1s;font:inherit}\
@media (hover:hover){.cgq .c:hover{border-color:var(--vert)}}\
.cgq .c:active{transform:scale(.99)}\
.cgq .c:focus-visible{outline:3px solid var(--vert);outline-offset:2px}\
.cgq .c.on{border-color:var(--vert);background:var(--brume);box-shadow:inset 0 0 0 1px var(--vert)}\
.cgq .c .ic{flex:none;width:44px;height:44px;border-radius:10px;background:var(--brume);display:grid;place-items:center;color:var(--vert)}\
.cgq .c .ic svg{width:26px;height:26px}\
.cgq .c b{display:block;font-weight:700;font-size:17px;line-height:1.25}\
.cgq .c small{display:block;color:var(--muted);font-size:14px;line-height:1.35;margin-top:2px}\
.cgq .pal{flex:none;display:grid;grid-template-columns:1fr 1fr;width:44px;height:44px;border-radius:10px;overflow:hidden}\
.cgq .pal i{display:block}\
.cgq-frise{width:100%;margin:auto 0 0;padding-top:24px;box-sizing:content-box;height:110px;flex:none;overflow:hidden;pointer-events:none}\
.cgq-frise svg{display:block;width:100%;height:100%}\
@media (min-width:768px){.cgq-frise{height:160px}}\
.cgq .cartes.mini{grid-template-columns:1fr 1fr}\
.cgq .c .rang{display:grid;place-items:center;width:30px;height:30px;border-radius:50%;background:var(--vert);color:#fff;font:800 16px/1 var(--f)}\
.cgq .multi .c.on .ic{background:#fff}\
.cgq .cartes.mini .c{min-height:56px;justify-content:center;text-align:center;padding:10px 12px}\
.cgq .cartes.mini .c b{font-size:16px;font-weight:500}\
.cgq .cta{appearance:none;display:flex;align-items:center;justify-content:center;width:100%;height:56px;padding:0 24px;border-radius:8px;border:1px solid var(--orange);\
font:600 17px/1 var(--f);cursor:pointer;background:var(--orange);color:#fff;text-decoration:none;transition:background-color .15s,border-color .15s}\
.cgq .cta:hover{background:var(--orange-survol);border-color:var(--orange-survol);color:#fff}\
.cgq .cta:focus-visible{outline:3px solid var(--vert);outline-offset:2px}\
.cgq .cta[disabled]{opacity:.45;cursor:not-allowed}\
.cgq .cta.sec{background:#fff;color:var(--txt);border-color:var(--txt)}\
.cgq .cta.sec:hover{background:var(--gris)}\
.cgq .lien{appearance:none;background:none;border:0;padding:12px 0;margin:4px auto 0;display:block;font:500 15px var(--f);color:var(--muted);text-decoration:underline;cursor:pointer}\
.cgq .pile{display:grid;gap:10px;margin-top:20px}\
.cgq label.ch{display:block;font-weight:500;font-size:15px;margin:14px 0 6px}\
.cgq input.t{width:100%;height:56px;border:1px solid #9AA29E;border-radius:8px;padding:0 16px;font:400 17px var(--f);color:var(--txt);background:#fff;-webkit-appearance:none}\
.cgq input.t:focus{outline:none;border-color:var(--vert);box-shadow:0 0 0 3px rgba(4,158,0,.18)}\
.cgq input.t.err{border-color:#C62828}\
.cgq .msg{font-size:14px;color:#C62828;margin:6px 0 0;min-height:0}\
.cgq .msg.ok{color:var(--txt)}\
.cgq .msg button{appearance:none;background:none;border:0;padding:0;font:700 14px var(--f);color:var(--vert);text-decoration:underline;cursor:pointer}\
.cgq .sug{list-style:none;margin:6px 0 0;padding:0;border:1px solid var(--ligne);border-radius:8px;overflow:hidden}\
.cgq .sug li button{appearance:none;display:block;width:100%;text-align:left;background:#fff;border:0;border-top:1px solid var(--ligne);padding:14px 16px;font:400 16px var(--f);color:var(--txt);cursor:pointer}\
.cgq .sug li:first-child button{border-top:0}\
.cgq .sug li button:hover,.cgq .sug li button:focus{background:var(--brume);outline:none}\
.cgq .sug small{color:var(--muted)}\
.cgq .geo{appearance:none;background:none;border:0;padding:12px 0 0;font:500 15px var(--f);color:var(--vert);cursor:pointer;text-decoration:underline}\
.cgq .carte{position:relative;border-radius:12px;overflow:hidden;background:var(--gris);aspect-ratio:4/3;margin:4px 0 14px}\
.cgq .carte img,.cgq .carte svg{position:absolute;inset:0;width:100%;height:100%;display:block}\
.cgq .carte.vise{cursor:grab}\
.cgq .carte .repere{position:absolute;left:50%;top:50%;width:34px;height:34px;margin:-34px 0 0 -17px;z-index:500;pointer-events:none;background:no-repeat center/contain url("data:image/svg+xml,%3Csvg xmlns=%27http://www.w3.org/2000/svg%27 viewBox=%270 0 24 24%27%3E%3Cpath d=%27M12 23s8-7.6 8-13.5A8 8 0 0 0 4 9.5C4 15.4 12 23 12 23z%27 fill=%27%23EB5A00%27 stroke=%27%23fff%27 stroke-width=%271.6%27/%3E%3Ccircle cx=%2712%27 cy=%279.5%27 r=%273%27 fill=%27%23fff%27/%3E%3C/svg%3E")}\
.cgq .carte .leaflet-container{background:var(--gris);font:inherit}\
.cgq .carte .bulle{z-index:500}\
.cgq .carte .bulle{position:absolute;left:10px;bottom:10px;background:rgba(255,255,255,.94);border-radius:8px;padding:6px 10px;font-size:13px;font-weight:500}\
.cgq .chiffres{display:grid;grid-template-columns:1fr 1fr;gap:10px;margin:0 0 6px}\
.cgq .chiffres div{background:var(--brume);border-radius:10px;padding:12px 14px}\
.cgq .chiffres b{display:block;font-size:22px;font-weight:800;line-height:1.1}\
.cgq .chiffres span{font-size:14px;color:var(--muted)}\
.cgq .squelette{background:linear-gradient(90deg,var(--gris) 25%,#e9ecee 50%,var(--gris) 75%);background-size:200% 100%;animation:cgqS 1.2s infinite}\
@keyframes cgqS{to{background-position:-200% 0}}\
.cgq .zone{display:flex;flex-direction:column;align-items:center;justify-content:center;gap:6px;width:100%;min-height:190px;border:2px dashed #9AA29E;border-radius:12px;background:var(--gris);\
cursor:pointer;padding:20px;text-align:center;font:inherit;color:var(--txt)}\
@media (hover:hover){.cgq .zone:hover{border-color:var(--vert);background:var(--brume)}}\
.cgq .zone b{font-size:17px}\
.cgq .zone.survol,.cgq .apercu.survol{border-color:var(--vert);border-style:solid;background:var(--brume)}\
.cgq .zone small{color:var(--muted);font-size:14px}\
.cgq .zone svg{width:40px;height:40px;color:var(--vert)}\
.cgq .apercu{position:relative;border-radius:12px;overflow:hidden;aspect-ratio:4/3;background:var(--gris)}\
.cgq .apercu img{width:100%;height:100%;object-fit:cover;display:block}\
.cgq .apercu button{position:absolute;right:10px;bottom:10px;appearance:none;border:0;border-radius:8px;background:rgba(255,255,255,.94);padding:10px 14px;font:500 14px var(--f);cursor:pointer;color:var(--txt)}\
.cgq .conseils{list-style:none;padding:0;margin:14px 0 0;display:grid;gap:6px;font-size:15px;color:var(--muted)}\
.cgq .conseils li:before{content:"";display:inline-block;width:8px;height:8px;border-radius:50%;background:var(--vert);margin-right:10px;vertical-align:middle}\
.cgq .case{display:flex;gap:12px;align-items:flex-start;margin:16px 0 0;font-size:15px;cursor:pointer}\
.cgq .case input{flex:none;width:22px!important;height:22px!important;margin:0!important;padding:0!important;position:static!important;top:auto!important;vertical-align:top!important;accent-color:var(--vert)}\
.cgq .case span{line-height:22px;padding-top:0}\
.cgq .mention{font-size:13px;color:var(--muted);margin:14px 0 0;line-height:1.45}\
.cgq .mention a{color:var(--muted)}\
.cgq .confiance{font-size:14px;color:var(--muted);text-align:center;margin:14px 0 0}\
.cgq .confiance b{color:var(--txt)}\
.cgq .etapes{list-style:none;padding:0;margin:18px 0 22px;display:grid;gap:12px}\
.cgq .etapes li{display:flex;align-items:center;gap:12px;color:var(--muted);transition:color .3s}\
.cgq .etapes li i{flex:none;width:24px;height:24px;border-radius:50%;border:2px solid var(--ligne);display:grid;place-items:center;transition:all .3s}\
.cgq .etapes li.en i{border-color:var(--vert);border-top-color:transparent;animation:cgqR .8s linear infinite}\
.cgq .etapes li.ok{color:var(--txt)}\
.cgq .etapes li.ok i{background:var(--vert);border-color:var(--vert)}\
.cgq .etapes li.ok i:after{content:"";width:6px;height:11px;border:solid #fff;border-width:0 2px 2px 0;transform:translateY(-1px) rotate(45deg)}\
@keyframes cgqR{to{transform:rotate(360deg)}}\
.cgq .bonus{margin-top:26px;border-top:1px solid var(--ligne);padding-top:22px}\
.cgq .bonus h3{font:700 19px/1.3 var(--f);margin:0 0 4px}\
.cgq .points{display:flex;gap:6px;margin:0 0 14px}\
.cgq .points i{width:22px;height:4px;border-radius:2px;background:var(--ligne)}\
.cgq .points i.on{background:var(--vert)}\
.cgq .qb{font-weight:500;margin:0 0 12px}\
.cgq .merci{background:var(--brume);border-radius:12px;padding:16px;margin-top:4px}\
.cgq .erreur{background:var(--orange-pale);border-radius:10px;padding:14px 16px;margin:0 0 14px;font-size:15px}\
@media (min-width:600px){.cgq h2{font-size:32px}.cgq .cartes.deux{grid-template-columns:1fr 1fr}.cgq .cartes.deux .c{min-height:84px}}\
@media (prefers-reduced-motion:reduce){.cgq .ecran{animation:none}.cgq .barre i{transition:none}}';
  // plein écran façon conversation : fond Gris clair de la charte, sans l'en-tête ni le pied de page du site,
  // une grande question centrée par écran, champs soulignés, fil des étapes en haut et les plantes en bas
  css += [
    'html.cgq-plein,html.cgq-plein body{background:#F4F6F7!important}',
    'html.cgq-plein #cgh,html.cgq-plein .elementor-1545{display:none!important}',
    // le conteneur de la page WordPress centre son contenu à sa taille : on prend toute la largeur pour que rien ne bouge d'une étape à l'autre
    '#cg-diag{width:100%;align-self:stretch}.cgq{width:100%;box-sizing:border-box;max-width:none;padding:0 20px 8px;text-align:center}',
    '.cgq button,.cgq .c{white-space:normal}',
    '.cgq .haut{position:relative;top:auto;display:block;height:76px;margin:0 -20px;padding:0;background:none}',
    '.cgq .haut .logo{position:absolute;left:32px;top:22px;line-height:0}.cgq .haut .logo img{height:40px;width:auto;display:block}',
    '.cgq .fil{position:absolute;left:50%;top:22px;transform:translateX(-50%);display:flex;flex-direction:column;align-items:center;font-size:14px;color:var(--muted);white-space:nowrap}',
    '.cgq .fil .ph{display:flex;gap:0}.cgq .fil .ph span{display:inline-block}.cgq .fil .ph .on{color:var(--txt);font-weight:700}.cgq .fil .chev{margin:0 10px;color:#9AA1A6}',
    '.cgq .fil .barre{width:320px;height:4px;margin:10px 0 0;background:#E3E6E8;border-radius:2px;flex:none}',
    '.cgq .nav{max-width:760px;height:36px;margin:0 auto;display:flex;align-items:center}',
    '.cgq .nav .ret{visibility:visible;padding:6px 0;font-size:15px;color:var(--muted)}.cgq .nav .ret[hidden]{display:block;visibility:hidden}.cgq .nav .ret:before{content:"‹ "}',
    '.cgq .reste,.cgq .bas{display:none}',
    '.cgq .ecran{max-width:880px;margin:0 auto;padding-top:clamp(8px,4vh,48px)}',
    // « Retour » sur la ligne du logo et du fil des étapes : la question remonte d'autant
    '.cgq{position:relative}',
    '@media (min-width:760px){.cgq .nav{position:absolute;z-index:6;top:16px;left:max(140px,calc(50% - 440px));height:auto;margin:0;max-width:none}.cgq .ecran{padding-top:clamp(4px,2.5vh,28px)}}',
    '@media (min-width:641px){.cgq .ecran .cartes.tuiles{grid-template-columns:repeat(3,minmax(0,1fr));max-width:720px}.cgq .ecran .cartes.tuiles.n8{grid-template-columns:repeat(4,minmax(0,1fr));max-width:880px}}',
    // précision écrite facultative, sous les tuiles
    '.cgq .tuiles .c.off{opacity:.45}.cgq .tuiles .c.off:hover{border-color:#fff}.cgq .c .ic .rang svg{width:18px!important;height:18px!important}.cgq .sous.rappel{color:var(--txt);font-weight:600}',
    '.cgq .prec{max-width:720px;margin:12px auto 0}.cgq .prec .lien{margin:0 auto;padding:8px 0}',
    '.cgq .prec textarea{display:block;width:100%;box-sizing:border-box;min-height:66px;margin:4px 0 0;padding:12px 14px;border:1px solid var(--ligne);border-radius:8px;background:#fff;font:400 16px/1.45 var(--f);color:var(--txt);text-align:left;resize:vertical;box-shadow:none}',
    '.cgq .prec textarea::placeholder{color:#9AA1A6;opacity:1}.cgq .prec textarea:focus{outline:2px solid var(--vert);outline-offset:1px;border-color:var(--vert)}.cgq .prec textarea[hidden]{display:none}',
    '.cgq h2{font:800 clamp(28px,4.4vw,44px)/1.15 var(--f);letter-spacing:0;margin:6px auto 0;max-width:760px}',
    '.cgq .sous{max-width:560px;margin:14px auto 26px}',
    '.cgq .aide{max-width:520px;margin:16px auto 0;font-size:15px;color:var(--muted)}',
    '.cgq .info{display:inline-flex;align-items:center;gap:10px;margin:0 auto 14px;background:#fff;border-radius:999px;padding:8px 16px 8px 9px;font-size:14px;color:var(--muted);text-align:left}',
    '.cgq .info i{flex:none;width:26px;height:26px;border-radius:50%;background:var(--brume);display:grid;place-items:center;color:var(--vert);font-style:normal}.cgq .info b{color:var(--txt)}',
    '.cgq label.ch{position:absolute!important;width:1px;height:1px;overflow:hidden;clip:rect(0 0 0 0);white-space:nowrap}',
    '.cgq input.t{display:block;width:100%;max-width:620px;margin:22px auto 0;height:auto;border:0;border-bottom:3px solid var(--vert);border-radius:0;background:transparent;text-align:center;font:600 clamp(22px,3.2vw,32px)/1.3 var(--f);color:var(--vert);padding:6px 4px 8px;box-shadow:none}',
    '.cgq input.t::placeholder{color:#9AA1A6;font-weight:500;opacity:1}',
    '.cgq input.t:focus{box-shadow:none;border-bottom-color:var(--vert)}.cgq input.t.err{border-bottom-color:#C62828}',
    '.cgq .msg{max-width:620px;margin:8px auto 0}',
    '.cgq .sug{max-width:620px;margin:8px auto 0;text-align:left;background:#fff;box-shadow:0 8px 24px rgba(30,33,31,.10)}',
    '.cgq .geo{display:block;margin:14px auto 0}',
    // le bouton pour continuer reste toujours visible en bas de l'écran : on ne défile jamais pour aller cliquer sur « Continuer »
    '.cgq .pile{max-width:380px;margin:30px auto 0}',
    '.cgq .ecran .pile{position:sticky;bottom:0;z-index:6;max-width:none;justify-items:center;margin-top:18px;padding:18px 0 calc(14px + env(safe-area-inset-bottom));background:linear-gradient(rgba(244,246,247,0),#F4F6F7 20px)}',
    '.cgq .ecran .pile>*{width:100%;max-width:380px}.cgq .ecran .pile>.lien{width:auto}',
    '.cgq .ecran .pile[hidden]{display:none}',
    // deux choix de même poids (oui / non) : côte à côte sur ordinateur
    '@media (min-width:700px){.cgq .ecran .pile.duo{grid-template-columns:repeat(2,minmax(0,330px));justify-content:center;justify-items:stretch}.cgq .ecran .pile.duo>*{max-width:none}}',
    '.cgq .cta{font-size:16px}.cgq .cta[disabled]{opacity:1;background:#fff;border:1px solid var(--ligne);color:#9AA1A6;cursor:not-allowed}',
    '.cgq .cta.sec{background:#fff}',
    '.cgq .cartes{max-width:680px;margin:0 auto}',
    '.cgq .c{border-color:#fff;border-width:2px}.cgq .c.on{box-shadow:none}',
    '.cgq .cartes.tuiles{max-width:none;grid-template-columns:repeat(auto-fit,minmax(150px,1fr));gap:12px}',
    '.cgq .cartes>*{min-width:0}.cgq .tuiles .c{flex-direction:column;justify-content:flex-start;align-items:stretch;text-align:center;gap:10px;padding:20px 12px 18px;min-height:150px;border-radius:16px}',
    '.cgq .tuiles .c>span:last-child{min-width:0;overflow-wrap:break-word;hyphens:auto}.cgq .tuiles .c .ic{align-self:center}.cgq .tuiles .c .rang{align-self:center}',
    '.cgq .tuiles .c .ic{width:52px;height:52px;background:none;color:var(--txt)}.cgq .tuiles .c .ic svg{width:44px;height:44px}',
    '.cgq .tuiles .c.on .ic{background:none}.cgq .tuiles .c b{font-size:15px;line-height:1.25}.cgq .tuiles .c small{font-size:13px;margin-top:4px}',
    '.cgq .carte,.cgq .chiffres,.cgq .zone,.cgq .apercu,.cgq .conseils{max-width:640px;margin-left:auto;margin-right:auto}',
    '.cgq .carte,.cgq .apercu{max-width:min(640px,calc(42vh * 4 / 3))}',
    '.cgq .chiffres{max-width:min(640px,max(320px,calc(42vh * 4 / 3)))}',
    '.cgq .chiffres div{background:#fff;text-align:left}.cgq .zone{background:#fff}',
    '.cgq .conseils{text-align:left;width:max-content;max-width:100%}',
    '.cgq .case{max-width:560px;margin:18px auto 0;text-align:left}',
    '.cgq .confiance,.cgq .mention{max-width:560px;margin-left:auto;margin-right:auto}',
    '.cgq .etapes{max-width:440px;margin:22px auto;text-align:left}.cgq .fin{max-width:780px;margin:0 auto;padding-top:clamp(16px,5vh,56px)}',
    '.cgq .apercu-fin,.cgq .merci,.cgq .erreur{max-width:640px;margin-left:auto;margin-right:auto;text-align:left}',
    '.cgq .bonus{max-width:640px;margin-left:auto;margin-right:auto}.cgq .bonus h3{font-size:22px}.cgq .bonus .points{justify-content:center}',
    '.cgq .apercu-fin{background:#fff;border-color:#fff}',
    '@media (max-width:640px){.cgq{padding:0 16px 8px}.cgq .ecran{padding-top:6px}.cgq .sous{margin:10px auto 16px}.cgq .chiffres div{padding:8px 10px}.cgq .info{margin-bottom:8px;font-size:13px}.cgq .zone{min-height:150px}',
    '.cgq .haut{height:60px;margin:0 -16px}.cgq .haut .logo{left:16px;top:14px}.cgq .haut .logo img{height:32px}.cgq .fil{left:auto;right:16px;top:16px;transform:none;align-items:flex-end;font-size:13px}.cgq .fil .ph span:not(.on),.cgq .fil .chev{display:none}.cgq .fil .barre{width:110px;margin-top:8px}',
    '.cgq .nav{position:absolute;z-index:6;top:13px;left:100px;height:auto;margin:0}.cgq .cartes.tuiles{grid-template-columns:1fr 1fr;gap:10px}.cgq .tuiles .c{min-height:0;padding:14px 8px 12px;gap:6px}.cgq .tuiles .c small{display:none}.cgq .tuiles .c .ic{width:40px;height:40px}.cgq .tuiles .c .ic svg{width:34px;height:34px}',
    '.cgq .cartes.tuiles.prio{grid-template-columns:1fr;gap:8px}.cgq .tuiles.prio .c{flex-direction:row;align-items:center;text-align:left;padding:10px 14px;gap:12px;border-radius:12px}.cgq .tuiles.prio .c small{display:block;margin-top:2px}.cgq .tuiles.prio .c .ic{flex:none;width:36px;height:36px}.cgq .tuiles.prio .c .ic svg{width:30px;height:30px}}'
  ].join('');
  try { document.documentElement.classList.add('cgq-plein'); } catch (e) { }
  var st = document.createElement('style'); st.textContent = css; document.head.appendChild(st);

  /* ---------- petits outils ---------- */
  function h(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  function lire() { try { return JSON.parse(localStorage.getItem(CLE) || 'null'); } catch (e) { return null; } }
  function garder() { try { var c = {}; for (var k in S) if (k !== 'photo' && k !== 'photoUrl') c[k] = S[k]; localStorage.setItem(CLE, JSON.stringify(c)); } catch (e) { } }
  function ev(nom, p) { try { window.dataLayer = window.dataLayer || []; var o = { event: nom }; for (var k in p) o[k] = p[k]; window.dataLayer.push(o); } catch (e) { } }
  function maintenant() { return Date.now(); }
  var ICO = {
    intimite: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><path d="M4 21V8M9 21V5M14 21V8M19 21V5M2 12h20M2 17h20"/></svg>',
    ombre: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><path d="M3 9h18M4 9l2-4h12l2 4M6 9v12M18 9v12M9 9v4M12 9v4M15 9v4"/></svg>',
    recevoir: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><path d="M4 12h16M6 12v8M18 12v8M8 8h8l1 4H7z"/><circle cx="12" cy="4" r="1.5"/></svg>',
    embellir: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M3 5h18v14H3zM3 9.7h18M3 14.3h18M8 5v4.7M15 5v4.7M11.5 9.7v4.6M6 14.3V19M17 14.3V19"/></svg>',
    plantes: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><path d="M12 21v-8M12 13c-4 0-6-3-6-7 4 0 6 3 6 7zM12 13c4 0 6-3 6-7-4 0-6 3-6 7zM7 21h10"/></svg>',
    piscine: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M8 15V5a2 2 0 0 1 4 0M16 15V5a2 2 0 0 0-4 0M8 8.5h8M8 12h8M2 17.5c1.7 1.3 3.3 1.3 5 0s3.3-1.3 5 0 3.3 1.3 5 0 3.3-1.3 5 0M2 21c1.7 1.3 3.3 1.3 5 0s3.3-1.3 5 0 3.3 1.3 5 0 3.3-1.3 5 0"/></svg>',
    potager: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M3 13h18v7H3zM3 16.5h18M8 13V9.5M12 13V7.5M16 13V9.5M8 9.5c-2 0-3.2-1.4-3.2-3.2 2 0 3.2 1.4 3.2 3.2zM12 7.5c0-2 1.4-3.5 3.4-3.5 0 2-1.4 3.5-3.4 3.5zM16 9.5c2 0 3.2-1.4 3.2-3.2-2 0-3.2 1.4-3.2 3.2z"/></svg>',
    studio: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M2 8h20M3.5 8v12h17V8M7 20v-8h5v8M14.5 12h3.5v4h-3.5zM6 8v12M9.5 8v4"/></svg>',
    sol: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><path d="M3 16l9-5 9 5-9 5zM7.5 13.5l9 5M16.5 13.5l-9 5"/></svg>',
    photo: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"><path d="M4 8h3l2-3h6l2 3h3v11H4z"/><circle cx="12" cy="13" r="3.5"/></svg>'
  };
  // priorités du client : des résultats concrets, 2 au plus (ça oblige à choisir, sans rien à classer)
  // [clé lue par le service, titre, titre en appartement, exemple]
  var ENVIES = [
    ['intimite', 'Fermer et cacher le jardin', 'Cacher la vue des voisins', 'Vis-à-vis, chien, enfants'],
    ['ombre', 'De l\'ombre aux heures chaudes', 'De l\'ombre aux heures chaudes', 'Pour profiter dehors en été'],
    ['recevoir', 'Une terrasse pour vivre dehors', 'Une terrasse pour vivre dehors', 'Repas, barbecue, détente'],
    ['piscine', 'Profiter d\'une piscine', '', 'Existante ou en projet'],
    ['potager', 'Un potager', 'Des bacs potagers', 'Bacs en bois, eau de pluie'],
    ['embellir', 'Habiller un mur ou un grillage', 'Habiller un mur ou un garde-corps', 'Parpaings, vieux grillage, cabanon'],
    ['plantes', 'Des massifs qui fleurissent', 'Des bacs fleuris', 'Des plantes faciles à vivre'],
    ['studio', 'Une pièce en plus au fond du jardin', '', 'Bureau, chambre d\'amis']
  ];
  var EN_APPART = ['piscine', 'studio'];       // pas proposés en appartement
  var MAX_ENVIES = 2;
  var COCHE = '<span class="rang"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg></span>';
  var STYLES = [
    ['contemporain', 'Contemporain', 'Lignes droites, gris et blanc', ['#3A3F3C', '#D9D9D6', '#8A8F8C', '#F4F4F0']],
    ['naturel', 'Naturel', 'Bois, lin et graminées', ['#A0764B', '#D8C7A6', '#7D8F5A', '#EFE6D6']],
    ['mediterraneen', 'Méditerranéen', 'Pierre claire, oliviers, lavandes', ['#E9E1D1', '#C2693E', '#8C9A6B', '#9C8BC0']],
    ['champetre', 'Champêtre', 'Fleurs généreuses, bois brut', ['#B85C7A', '#6E8B3D', '#E4C46A', '#A3784E']]
  ];
  var ENTRETIEN = [
    ['peu', 'Très peu de temps', 'Des plantes qui se débrouillent seules'],
    ['moyen', 'Un peu de temps le week-end', 'Tailler une ou deux fois par an, ça me va'],
    ['passion', 'La passion du jardin', 'Plus il y a de fleurs, plus je suis content']
  ];
  // l'adresse d'abord (souvent saisie sur la page d'accueil) : la récompense arrive tout de suite, avec la vue de son terrain
  var ETAPES = ['adresse', 'terrain', 'envie', 'style', 'entretien', 'photo', 'contact'];
  var AVANCE = { adresse: 12, terrain: 30, envie: 46, style: 60, entretien: 70, photo: 80, contact: 92 };   // progression rapide au début
  var RESTE = { adresse: 'Environ 1 min', terrain: 'Environ 1 min', envie: 'Moins d\'1 min', style: 'Moins d\'1 min', entretien: '30 secondes', photo: '20 secondes', contact: 'Dernière étape' };

  /* ---------- état ---------- */
  var S = lire();
  if (!S || !S.v || (S.cree && maintenant() - S.cree > 7 * 864e5)) S = null;
  if (!S) S = { v: 1, cree: maintenant(), etape: 'adresse', temps: {}, infos: {}, suivi: null };
  // provenance (premier contact) : sert à savoir quels canaux amènent des projets, sans rien demander au client
  if (!S.suivi) {
    var q = new URLSearchParams(location.search), sv = {};
    ['utm_source', 'utm_medium', 'utm_campaign', 'utm_content', 'utm_term', 'gclid', 'fbclid', 'msclkid'].forEach(function (k) { if (q.get(k)) sv[k] = q.get(k).slice(0, 120); });
    sv.referrer = (document.referrer || '').slice(0, 200); sv.page = (location.origin + location.pathname).slice(0, 200);
    S.suivi = sv;
  }
  var tEtape = maintenant();
  var M = document.createElement('div'); M.className = 'cgq'; R.innerHTML = ''; R.appendChild(M);
  // bordure de jardin dessinée en bas du formulaire (motif original, généré : deux plans de végétation sur toute la largeur)
  function bordure() {
    var W = 1600, H = 170, sol = 172, o = [], g = 7;
    function r() { g = (g * 16807) % 2147483647; return (g - 1) / 2147483646; }
    var V = ['#049E00', '#2E8B2A', '#5BAE4A'], C = ['#BFE3B0', '#9FD58A', '#D6EDCB'];
    function herbe(x, h, col, w) { var p = ''; for (var k = -2; k <= 2; k++) { var dx = k * (8 + r() * 8), hh = h * (0.65 + r() * 0.4); p += '<path d="M' + x + ' ' + sol + ' C' + (x + dx * 0.2) + ' ' + (sol - hh * 0.5) + ' ' + (x + dx * 0.7) + ' ' + (sol - hh * 0.8) + ' ' + (x + dx * 1.4) + ' ' + (sol - hh) + '"/>'; } return '<g fill="none" stroke="' + col + '" stroke-width="' + w + '" stroke-linecap="round">' + p + '</g>'; }
    function boule(x, rr, cols) { var p = ''; for (var k = 0; k < 4; k++) p += '<circle cx="' + (x + (r() - 0.5) * rr) + '" cy="' + (sol - rr * (0.55 + r() * 0.5)) + '" r="' + (rr * (0.55 + r() * 0.35)) + '" fill="' + cols[k % cols.length] + '"/>'; return p; }
    function lavande(x, h) { var p = '<g stroke="#7FBF6A" stroke-width="2" stroke-linecap="round" fill="none">', q = ''; for (var k = 0; k < 4; k++) { var xx = x + k * 7 - 10, hh = h * (0.7 + r() * 0.35); p += '<path d="M' + x + ' ' + sol + ' L' + xx + ' ' + (sol - hh) + '"/>'; q += '<ellipse cx="' + xx + '" cy="' + (sol - hh - 6) + '" rx="3" ry="8" fill="#9C8BC0"/>'; } return p + '</g>' + q; }
    function fleur(x, h, col) { return '<path d="M' + x + ' ' + sol + ' C' + (x - 4) + ' ' + (sol - h * 0.5) + ' ' + (x + 4) + ' ' + (sol - h * 0.8) + ' ' + x + ' ' + (sol - h) + '" stroke="#2E8B2A" stroke-width="2" fill="none"/>' + '<circle cx="' + x + '" cy="' + (sol - h) + '" r="6" fill="' + col + '"/><circle cx="' + x + '" cy="' + (sol - h) + '" r="2.2" fill="#FFF4D6"/>'; }
    // plan arrière : grandes touffes claires
    for (var x = -20; x < W + 40; x += 46 + r() * 50) o.push(r() < 0.5 ? boule(x, 30 + r() * 22, C) : herbe(x, 90 + r() * 60, '#9FD58A', 2.4));
    // plan avant : mélange dense, plus foncé
    for (x = 0; x < W; x += 30 + r() * 42) {
      var t = r();
      if (t < 0.38) o.push(herbe(x, 60 + r() * 55, V[Math.floor(r() * 3)], 2.2));
      else if (t < 0.6) o.push(boule(x, 18 + r() * 16, ['#5BAE4A', '#2E8B2A', '#7FBF6A']));
      else if (t < 0.75) o.push(lavande(x, 44 + r() * 30));
      else o.push(fleur(x, 40 + r() * 46, ['#E58FA6', '#E4C46A', '#FFFFFF', '#E9A0B4'][Math.floor(r() * 4)]));
    }
    return '<svg viewBox="0 0 ' + W + ' ' + H + '" preserveAspectRatio="xMidYMax slice" aria-hidden="true" focusable="false">' + o.join('') + '</svg>';
  }
  var FRISE = document.createElement('div'); FRISE.className = 'cgq-frise'; FRISE.innerHTML = bordure();
  R.appendChild(FRISE);
  // pleine largeur sans barre de défilement horizontale (100vw compte la barre verticale)
  // les plantes partent du bas de l'écran : le bloc occupe au moins toute la hauteur visible sous son début
  R.style.display = 'flex'; R.style.flexDirection = 'column';
  function etirer() { try {
    var l = R.getBoundingClientRect().left, w = document.documentElement.clientWidth; FRISE.style.width = w + 'px'; FRISE.style.marginLeft = (-l) + 'px';
    var haut = R.getBoundingClientRect().top + window.scrollY; R.style.minHeight = Math.max(0, (window.innerHeight || 0) - haut) + 'px';
  } catch (e) { } }
  etirer(); window.addEventListener('resize', etirer);

  /* ---------- calage sous l'en-tête collant du site ---------- */
  function caler() {
    var hd = document.querySelector('#cgh-main'), nav = document.querySelector('#cgh-nav'), y = 0;
    [hd, nav].forEach(function (el) {
      if (!el) return; var cs = getComputedStyle(el), r = el.getBoundingClientRect();
      if ((cs.position === 'fixed' || cs.position === 'sticky') && r.bottom > 0 && r.top < 5 && !el.classList.contains('cgh-hide')) y = Math.max(y, r.bottom);
    });
    M.style.setProperty('--cgq-haut', Math.round(y) + 'px');
  }
  window.addEventListener('scroll', caler, { passive: true }); window.addEventListener('resize', caler);

  /* ---------- navigation ---------- */
  function aller(etape, sansHistorique) {
    var dt = Math.round((maintenant() - tEtape) / 1000); S.temps[S.etape] = (S.temps[S.etape] || 0) + Math.min(dt, 1800); tEtape = maintenant();
    S.etape = etape; garder();
    if (!sansHistorique) try { history.pushState({ cgq: etape }, '', location.href); } catch (e) { }
    rendre();
    var top = R.getBoundingClientRect().top + window.scrollY - 90;
    if (window.scrollY > top) window.scrollTo({ top: Math.max(0, top), behavior: 'smooth' });
    if (AVANCE[etape]) ev('cgp_q_etape', { etape: etape, numero: ETAPES.indexOf(etape) + 1 });
  }
  function precedente() {
    var i = ETAPES.indexOf(S.etape);
    if (S.etape === 'envie' && !S.terrain) return 'adresse';
    return i > 0 ? ETAPES[i - 1] : null;
  }
  window.addEventListener('popstate', function (e) {
    var et = e.state && e.state.cgq;
    if (S.id) return;                         // déjà envoyé : on reste sur l'écran d'attente
    if (et === 'accueil' && ACC) { accueil(true); window.scrollTo({ top: 0 }); return; }
    if (ACC) accueil(false);
    if (et && ETAPES.indexOf(et) >= 0) aller(et, true);
    else if (S.etape !== 'adresse') aller(precedente() || 'adresse', true);
  });

  var PHASES = [['Mon jardin', ['adresse', 'terrain']], ['Mes envies', ['envie', 'style', 'entretien', 'photo']], ['Mon diagnostic', ['contact']]];
  function entete(fin) {
    var p = fin ? 100 : (AVANCE[S.etape] || 100), prev = fin ? null : precedente();
    var ph = PHASES.map(function (x, i) { var on = fin ? i === 2 : x[1].indexOf(S.etape) >= 0; return '<span' + (on ? ' class="on"' : '') + '>' + x[0] + '</span>'; }).join('<span class="chev">›</span>');
    var retour = prev || (!fin && S.etape === 'adresse' && (ACC || R.dataset.accueil));
    return '<div class="haut"><a class="logo" href="https://www.cover.green/" aria-label="Cover Green, accueil"><img src="' + LOGO + '" alt="Cover Green" width="90" height="40"></a>'
      + '<div class="fil"><div class="ph">' + ph + '</div><div class="barre" role="progressbar" aria-label="Avancement" aria-valuemin="0" aria-valuemax="100" aria-valuenow="' + p + '"><i style="width:' + p + '%"></i></div></div></div>'
      + '<div class="nav"><button type="button" class="ret" data-a="retour"' + (retour ? '' : ' hidden') + '>Retour</button></div>';
  }
  function cartes(liste, choisi, cls) {
    return '<div class="cartes ' + (cls || '') + '">' + liste.map(function (o) {
      return '<button type="button" class="c' + (choisi === o[0] ? ' on' : '') + '" data-v="' + o[0] + '">'
        + (o[3] ? '<span class="pal" aria-hidden="true">' + o[3].map(function (c) { return '<i style="background:' + c + '"></i>'; }).join('') + '</span>' : (ICO[o[0]] ? '<span class="ic" aria-hidden="true">' + ICO[o[0]] + '</span>' : ''))
        + '<span><b>' + h(o[1]) + '</b>' + (o[2] ? '<small>' + h(o[2]) + '</small>' : '') + '</span></button>';
    }).join('') + '</div>';
  }

  /* ---------- écrans ---------- */
  var E = {};
  E.envie = function () {
    var L = S.envies || [], plein = L.length >= MAX_ENVIES;
    var haut = S.lieu && S.lieu.type === 'appartement' && S.lieu.etage > 0;
    var ap = (S.terrain && S.terrain.apercu) || {}, ville = S.adresse && S.adresse.city;
    var info = !haut && ap.jardin_m2 ? '<p class="info"><i>☀</i><span>' + (ville ? h(ville) + ' : ' : '') + '<b>' + ap.jardin_m2 + ' m² de jardin' + (ap.jardin_cote ? ', côté ' + h(ap.jardin_cote) : '') + '</b></span></p>' : '';
    var appart = S.lieu && S.lieu.type === 'appartement';
    var LISTE = ENVIES.filter(function (o) { return !(appart && EN_APPART.indexOf(o[0]) >= 0); });
    return info + '<h2>' + (haut ? 'Sur ma terrasse' : 'Dans mon jardin') + ', je veux d\'abord…</h2><p class="sous" id="cgq-esous">Choisissez 1 ou 2 priorités.</p>'
      + '<div class="cartes tuiles multi prio n' + LISTE.length + '">' + LISTE.map(function (o) {
        var on = L.indexOf(o[0]) >= 0, off = plein && !on;
        return '<button type="button" class="c' + (on ? ' on' : '') + (off ? ' off' : '') + '" data-envie="' + o[0] + '" aria-pressed="' + on + '"' + (off ? ' aria-disabled="true"' : '') + '>'
          + '<span class="ic" aria-hidden="true">' + (on ? COCHE : ICO[o[0]]) + '</span>'
          + '<span><b>' + h(haut ? o[2] : o[1]) + '</b><small>' + h(o[3]) + '</small></span></button>';
      }).join('') + '</div>'
      // une précision écrite, facultative : elle part telle quelle à l'IA (lecture de la photo et visuel)
      + '<div class="prec">' + (S.precision ? '' : '<button type="button" class="lien" data-a="prec">Ajouter une précision (facultatif)</button>')
      + '<label class="ch" for="cgq-prec">Une précision sur votre projet</label><textarea id="cgq-prec" maxlength="300" rows="2" placeholder="Par exemple : garder la pelouse pour les enfants, cacher le cabanon du fond…"' + (S.precision ? '' : ' hidden') + '>' + h(S.precision || '') + '</textarea></div>'
      + '<div class="pile"><button type="button" class="cta" data-a="envie-ok"' + (L.length ? '' : ' disabled') + '>Continuer</button></div>';
  };
  E.style = function () { return '<h2>Mon style, c\'est plutôt…</h2><p class="sous">Nous habillerons votre aménagement dans ce style.</p>' + cartes(STYLES, S.style, 'deux'); };
  E.entretien = function () { return '<h2>Pour l\'entretien des plantes, j\'ai…</h2><p class="sous">Nous choisirons des plantes adaptées à votre climat et à votre temps.</p>' + cartes(ENTRETIEN, S.entretien); };
  E.adresse = function () {
    return '<h2>Mon jardin se trouve</h2>'
      + '<label class="ch" for="cgq-adr">Adresse de votre jardin</label><input id="cgq-adr" class="t" type="text" autocomplete="street-address" placeholder="12 rue des Lilas, Nantes" value="' + h(S.adresse ? S.adresse.label : '') + '" aria-autocomplete="list" aria-controls="cgq-sug">'
      + '<ul class="sug" id="cgq-sug" role="listbox" hidden></ul><p class="msg" id="cgq-amsg" role="status"></p>'
      + '<p class="aide">Pour calculer le soleil de chaque coin du jardin et les vues des voisins. Rien d\'autre. Le diagnostic couvre les jardins en France métropolitaine.</p>'
      + ('geolocation' in navigator ? '<button type="button" class="geo" data-a="geo">Je suis dans le jardin : utiliser ma position</button>' : '')
      + (S.adresse ? '<div class="pile"><button type="button" class="cta" data-a="adresse-ok">Continuer</button></div>' : '');
  };
  E.terrain = function () {
    return '<h2>C\'est bien votre maison ?</h2><p class="sous" id="cgq-tsous">Nous cherchons votre terrain sur le cadastre…</p>'
      + '<div class="carte squelette" id="cgq-carte"></div><div id="cgq-tinfo"></div>'
      + '<div class="pile duo" id="cgq-tact" hidden><button type="button" class="cta" data-a="terrain-ok">Oui, c\'est bien ça</button>'
      + '<button type="button" class="cta sec" data-a="terrain-viser">Non, je la cherche sur la carte</button></div>';
  };
  E.photo = function () {
    var a = S.photoUrl;
    var haut = S.lieu && S.lieu.type === 'appartement' && S.lieu.etage > 0;
    return '<h2>Voici ' + (haut ? 'ma terrasse' : 'mon jardin') + ' en photo</h2><p class="sous">Nous y placerons nos produits pour vous montrer le résultat chez vous.</p>'
      + (a ? '<div class="apercu"><img src="' + a + '" alt="Votre photo"><button type="button" data-a="photo-choisir">Changer</button></div>'
        + (S.photoPetite ? '<p class="msg" style="color:var(--txt)"><b>Photo un peu petite :</b> le visuel sera moins net. Si vous le pouvez, prenez-en une avec l\'appareil photo du téléphone.</p>' : '')
        : '<button type="button" class="zone" data-a="photo-choisir">' + ICO.photo + '<b>Prendre ou choisir une photo</b><small>' + (FIN ? 'Glissez-la ici, ou cliquez pour la choisir' : 'Depuis votre téléphone ou votre galerie') + '</small></button>'
        + '<ul class="conseils"><li>Prise depuis la maison ou la terrasse</li><li>De jour, téléphone à l\'horizontale</li><li>Le plus de jardin possible dans le cadre</li></ul>')
      + '<input type="file" id="cgq-f" accept="image/*" hidden><p class="msg" id="cgq-pmsg" role="status"></p>'
      + '<div class="pile">' + (a ? '<button type="button" class="cta" data-a="photo-ok">Continuer</button>' : '')
      + '<button type="button" class="lien" data-a="photo-sans">Je n\'ai pas de photo sous la main</button></div>';
  };
  E.contact = function () {
    var haut = S.lieu && S.lieu.type === 'appartement' && S.lieu.etage > 0, ap = (S.terrain && S.terrain.apercu) || {};
    var jm = S.jardinPrive || ap.jardin_m2, quoi = haut ? 'votre terrasse' : 'votre jardin' + (jm ? ' de ' + (S.jardinPrive ? 'environ ' : '') + jm + ' m²' : '');
    return '<h2>J\'envoie le diagnostic de ' + quoi + ' à…</h2>'
      + '<form id="cgq-form" novalidate><label class="ch" for="cgq-mail">Votre email</label><input id="cgq-mail" class="t" type="email" inputmode="email" autocomplete="email" autocapitalize="off" spellcheck="false" placeholder="votre adresse email" value="' + h(S.email) + '" required><p class="msg" id="cgq-mmsg" role="status"></p>'
      + '<p class="aide">' + (S.photo || S.photoUrl ? 'Plan, plantes, budget et votre ' + (haut ? 'terrasse' : 'jardin') + ' imaginé' + (haut ? 'e' : '') + ' : tout arrive par email dans 2 à 3 minutes.' : 'Plan, plantes et budget : tout arrive par email dans 2 minutes. Vous pourrez y ajouter une photo.') + '</p>'
      + '<label class="case"><input type="checkbox" id="cgq-opt"' + (S.optin ? ' checked' : '') + '><span>Recevoir aussi les conseils de Mamie Jardin, une fois par mois. Désinscription en un clic.</span></label>'
      + '<div class="pile"><button type="submit" class="cta">Recevoir mon diagnostic</button></div></form>'
      + '<p class="mention">Vos réponses servent uniquement à préparer votre diagnostic et à vous l\'envoyer. Elles ne sont jamais revendues. Voir notre <a href="https://www.cover.green/politique-de-confidentialite/" target="_blank" rel="noopener">politique de confidentialité</a>.</p>';
  };
  E.attente = function () {
    var pret = S.statut === 'pret', rate = S.statut === 'echec';
    return '<div class="ecran"><h2>' + (rate ? TITRE_ECHEC : pret ? 'Votre diagnostic est prêt' : (S.prenom ? 'C\'est parti, ' + h(S.prenom) + ' !' : 'C\'est parti !')) + '</h2>'
      + '<p class="sous">' + (rate ? sousEchec() : pret ? sousPret() : 'Nous préparons votre diagnostic. Il arrive par email à <b>' + h(S.email) + '</b> dans 2 à 3 minutes, vous pouvez aussi rester ici.') + '</p>'
      + (S.erreur ? '<div class="erreur">' + h(S.erreur) + '</div><div class="pile"><button type="button" class="cta" data-a="renvoyer">Réessayer</button><button type="button" class="lien" data-a="modifier">Modifier mes réponses</button></div>' : '')
      + (!S.erreur && !rate && !(pret && S.mailOk) ? '<ul class="etapes" id="cgq-et">' + ['Le soleil de votre jardin, heure par heure', 'Les vis-à-vis des maisons voisines', 'Les plantes adaptées à votre climat', S.avecPhoto ? 'Votre idée d\'aménagement avec nos produits' : 'Les produits adaptés à votre envie'].map(function (t) { return '<li><i></i><span>' + t + '</span></li>'; }).join('') + '</ul>' : '')
      + '<div id="cgq-voir">' + (pret && !rate ? voirPret() : '') + '</div>'
      + '<div class="bonus" id="cgq-bonus"></div>'
      + '<button type="button" class="lien" data-a="nouveau">Faire le diagnostic d\'un autre jardin</button></div>';
  };

  function rendre() {
    if (S.id || S.envoi) {
      M.innerHTML = entete(true)
        + '<div class="fin">' + E.attente() + '</div>';
      attente(); bonus(); return;
    }
    var p = AVANCE[S.etape] || 100;
    M.innerHTML = entete() + '<div class="ecran">' + E[S.etape]() + '</div>';
    caler();
    if (S.etape === 'adresse') adresse();
    if (S.etape === 'terrain') terrain();
    if (S.etape === 'contact') contact();
    if (S.etape === 'photo') photo();
  }

  /* ---------- clics ---------- */
  M.addEventListener('input', function (e) { if (e.target && e.target.id === 'cgq-prec') { S.precision = e.target.value.slice(0, 300); garder(); } });
  M.addEventListener('click', function (e) {
    var b = e.target.closest('button,a'); if (!b || !M.contains(b)) return;
    var a = b.getAttribute('data-a'), v = b.getAttribute('data-v');
    if (a === 'retour') { var p = precedente(); if (p) aller(p); else if (R.dataset.accueil) { location.href = R.dataset.accueil; } else if (ACC) { accueil(true); try { history.pushState({ cgq: 'accueil' }, '', location.href); } catch (x) { } window.scrollTo({ top: 0, behavior: 'smooth' }); } return; }
    if (v && ['envie', 'style', 'entretien'].indexOf(S.etape) >= 0 && !S.id && !S.envoi) {
      S[S.etape] = v; b.classList.add('on');
      [].forEach.call(b.parentNode.children, function (x) { if (x !== b) x.classList.remove('on'); });
      var suite = { style: 'entretien', entretien: 'photo' }[S.etape];
      setTimeout(function () { aller(suite); }, 180);     // un toucher suffit : on passe tout seul à la suite
      return;
    }
    var en = b.getAttribute('data-envie');
    if (en && S.etape === 'envie') {
      S.envies = S.envies || []; var k = S.envies.indexOf(en);
      if (k >= 0) S.envies.splice(k, 1);
      else if (S.envies.length >= MAX_ENVIES) { var so = M.querySelector('#cgq-esous'); if (so) { so.textContent = '2 priorités au plus : décochez-en une pour changer.'; so.classList.add('rappel'); } return; }
      else S.envies.push(en);
      var so2 = M.querySelector('#cgq-esous'); if (so2) { so2.textContent = 'Choisissez 1 ou 2 priorités.'; so2.classList.remove('rappel'); }
      S.envie = S.envies[0] || null; garder(); majEnvies(); return;
    }
    if (a === 'prec') { var t = M.querySelector('#cgq-prec'); b.remove(); if (t) { t.hidden = false; try { t.focus(); } catch (x) { } } return; }
    if (a === 'envie-ok') { if (!(S.envies || []).length) return; ev('cgp_q_envies', { envie: S.envies.join(','), reponse: String(S.envies.length), precision: S.precision ? 'oui' : 'non' }); return aller('style'); }
    if (a === 'geo') return geolocaliser(b);
    if (a === 'adresse-ok') return aller('terrain');
    if (a === 'terrain-ok') return apresTerrain();
    if (a === 'etage') { var n = +b.getAttribute('data-e'); S.lieu = { type: 'appartement', etage: n }; garder(); ev('cgp_q_etage_choisi', { reponse: String(n) }); return n === 0 ? prive() : aller('envie'); }
    if (a === 'prive') { S.jardinPrive = +b.getAttribute('data-m'); garder(); ev('cgp_q_jardin_prive', { reponse: String(S.jardinPrive) }); return aller('envie'); }
    if (a === 'etage-maison') { S.lieu = { type: 'maison' }; garder(); ev('cgp_q_etage_choisi', { reponse: 'maison' }); return rendre(); }
    if (a === 'terrain-viser') return viser();
    if (a === 'terrain-ici') return confirmerRepere();
    if (a === 'terrain-adresse') { if (carteL) { carteL.remove(); carteL = null; } return aller('adresse'); }
    if (a === 'terrain-continuer') return apresTerrain();
    if (a === 'photo-choisir') { var f = M.querySelector('#cgq-f'); if (f) f.click(); return; }
    if (a === 'photo-ok') return aller('contact');
    if (a === 'photo-sans') { S.photo = null; S.photoUrl = null; S.sansPhoto = true; ev('cgp_q_sans_photo', {}); return aller('contact'); }
    if (a === 'modifier') { S.envoi = false; S.erreur = null; return aller('contact'); }
    if (a === 'renvoyer') { S.erreur = null; return envoyer(); }
    if (a === 'nouveau') { try { localStorage.removeItem(CLE); } catch (x) { } if (R.dataset.accueil) { location.href = R.dataset.accueil; return; } S = { v: 1, cree: maintenant(), etape: 'adresse', temps: {}, infos: {}, suivi: S.suivi }; tEtape = maintenant(); rendre(); return; }
    if (a === 'voir') ev('cgp_q_voir', { projet_jardin: S.id });
    if (a === 'boite') ev('cgp_q_boite', { projet_jardin: S.id });
    if (a === 'mail-renvoi') { renvoyerMail(''); return; }
    if (a === 'mail-corriger') {
      var P = M.querySelector('#cgq-pr'); if (!P) return;
      P.innerHTML = '<form id="cgq-fc" novalidate><label class="ch" for="cgq-m2">Votre email</label><input id="cgq-m2" class="t" type="email" inputmode="email" autocomplete="email" autocapitalize="off" spellcheck="false" value="' + h(S.email) + '">'
        + '<div class="pile"><button type="submit" class="cta sec">Envoyer à cette adresse</button></div></form>';
      P.querySelector('#cgq-fc').onsubmit = function (x) { x.preventDefault(); var v = P.querySelector('#cgq-m2').value.trim(); if (!/^[^@\s]+@[^@\s]+\.[a-z]{2,}$/i.test(v)) { P.querySelector('#cgq-m2').classList.add('err'); return; } renvoyerMail(v); };
      P.querySelector('#cgq-m2').focus(); return;
    }
    if (a === 'info') return repondre(b.getAttribute('data-q'), v);
    if (a === 'info-passer') return repondre(b.getAttribute('data-q'), null);
    if (a === 'rappel') return rappel(b);
  });

  // choix des envies : on met à jour les cartes et le bouton sur place, sans redessiner l'écran (rien ne bouge)
  function majEnvies() {
    var L = S.envies || [];
    [].forEach.call(M.querySelectorAll('[data-envie]'), function (c) {
      var on = L.indexOf(c.getAttribute('data-envie')) >= 0, off = L.length >= MAX_ENVIES && !on;
      c.classList.toggle('on', on); c.classList.toggle('off', off); c.setAttribute('aria-pressed', on);
      if (off) c.setAttribute('aria-disabled', 'true'); else c.removeAttribute('aria-disabled');
      c.querySelector('.ic').innerHTML = on ? COCHE : ICO[c.getAttribute('data-envie')];
    });
    var b = M.querySelector('[data-a=envie-ok]');
    if (b) b.disabled = !L.length;
  }

  /* ---------- adresse ---------- */
  var minuteur, ctrl;
  function adresse() {
    var I = M.querySelector('#cgq-adr'), L = M.querySelector('#cgq-sug'), msg = M.querySelector('#cgq-amsg'), res = [];
    if (!S.adresse) setTimeout(function () { try { I.focus({ preventScroll: true }); } catch (e) { } }, 250);
    function afficher(liste) {
      res = liste;
      if (!liste.length) { L.hidden = true; msg.textContent = 'Nous ne trouvons pas cette adresse. Vérifiez-la, ou tapez seulement la rue et la ville.'; return; }
      msg.textContent = '';
      L.innerHTML = liste.map(function (a, i) { return '<li role="option"><button type="button" data-i="' + i + '">' + h(a.name) + ' <small>' + h(a.postcode + ' ' + a.city) + '</small></button></li>'; }).join('');
      L.hidden = false;
    }
    I.addEventListener('input', function () {
      clearTimeout(minuteur); msg.textContent = ''; var t = I.value.trim(); var ok = M.querySelector('[data-a=adresse-ok]'); if (ok && S.adresse && t !== S.adresse.label) ok.parentNode.remove();
      if (t.length < 4) { L.hidden = true; return; }
      minuteur = setTimeout(function () {
        if (ctrl) ctrl.abort(); ctrl = window.AbortController ? new AbortController() : null;
        geocoder(t, ctrl && ctrl.signal).then(afficher).catch(function (e) { if (e.name !== 'AbortError') msg.textContent = 'La recherche d\'adresse ne répond pas, réessayez dans un instant.'; });
      }, 220);
    });
    I.addEventListener('keydown', function (e) {
      if (e.key === 'Enter') { e.preventDefault(); if (res[0]) choisir(res[0]); else if (S.adresse && I.value.trim() === S.adresse.label) aller('terrain'); }
      if (e.key === 'ArrowDown' && !L.hidden) { e.preventDefault(); var b = L.querySelector('button'); if (b) b.focus(); }
    });
    L.addEventListener('click', function (e) { var b = e.target.closest('button[data-i]'); if (b) choisir(res[+b.getAttribute('data-i')]); });
    L.addEventListener('keydown', function (e) {
      var b = document.activeElement; if (!b || !b.closest('li')) return;
      if (e.key === 'ArrowDown') { e.preventDefault(); var n = b.closest('li').nextElementSibling; if (n) n.querySelector('button').focus(); }
      if (e.key === 'ArrowUp') { e.preventDefault(); var p = b.closest('li').previousElementSibling; (p ? p.querySelector('button') : I).focus(); }
    });
  }
  function versAdresse(f) {
    var p = f.properties || {}, c = f.geometry.coordinates;
    return { label: p.label, name: p.name || p.label, city: p.city, postcode: p.postcode || '', citycode: p.citycode, lat: c[1], lon: c[0], score: p.score, type: p.type };
  }
  function metropole(a) { return !/^9[78]/.test(a.postcode || ''); }   // DOM-TOM : pas de cadastre ni de soleil calculés
  function geocoder(t, signal) {
    var q = encodeURIComponent(t);
    var urls = ['https://data.geopf.fr/geocodage/search?q=' + q + '&limit=5&index=address&autocomplete=1', 'https://api-adresse.data.gouv.fr/search/?q=' + q + '&limit=5&autocomplete=1'];
    function essai(i) {
      if (i >= urls.length) return Promise.reject(new Error('indisponible'));
      return fetch(urls[i], { signal: signal }).then(function (r) { if (!r.ok) throw new Error('http'); return r.json(); })
        .then(function (d) { return (d.features || []).map(versAdresse).filter(metropole); })
        .catch(function (e) { if (e.name === 'AbortError') throw e; return essai(i + 1); });
    }
    return essai(0);
  }
  function choisir(a) {
    if (!a) return;
    S.adresse = { label: a.label, city: a.city, postcode: a.postcode, citycode: a.citycode, lat: a.lat, lon: a.lon, score: a.score };
    S.terrain = null; S.lieu = null; S.corrections = 0;
    ev('cgp_q_adresse', { reponse: a.type || '' });
    aller('terrain');
  }
  function geolocaliser(b) {
    var msg = M.querySelector('#cgq-amsg'); b.textContent = 'Localisation en cours…';
    navigator.geolocation.getCurrentPosition(function (p) {
      var la = p.coords.latitude, lo = p.coords.longitude;
      fetch('https://data.geopf.fr/geocodage/reverse?lat=' + la + '&lon=' + lo + '&limit=1&index=address').then(function (r) { return r.json(); })
        .then(function (d) {
          var f = (d.features || [])[0]; if (!f) throw new Error('aucune');
          var a = versAdresse(f); if (!metropole(a)) throw new Error('hors metropole');
          a.lat = la; a.lon = lo; ev('cgp_q_geoloc', {}); choisir(a);
        }).catch(function (e) { msg.textContent = e && e.message === 'hors metropole' ? 'Le diagnostic couvre pour l\'instant les jardins en France métropolitaine.' : 'Nous n\'avons pas trouvé votre adresse, tapez-la simplement.'; b.textContent = 'Je suis dans le jardin : utiliser ma position'; });
    }, function () { msg.textContent = 'Position indisponible, tapez simplement votre adresse.'; b.textContent = 'Je suis dans le jardin : utiliser ma position'; }, { enableHighAccuracy: true, timeout: 10000, maximumAge: 60000 });
  }

  /* ---------- terrain : « c'est bien chez vous ? » ---------- */
  var vue = null;   // cadrage de la photo aérienne : { lat0, lon0, kx, ky, w, h }
  function terrain() {
    if (S.terrain) return S.terrain.immeuble && !S.lieu ? etage() : dessiner();
    chercherTerrain(S.adresse.lat, S.adresse.lon);
  }
  function chercherTerrain(lat, lon) {
    var sous = M.querySelector('#cgq-tsous');
    fetch(API + '/api/terrain?lat=' + lat + '&lon=' + lon).then(function (r) { if (!r.ok) throw new Error(r.status); return r.json(); })
      .then(function (t) { S.terrain = t; S.jardinPrive = null; S.adresse.lat = lat; S.adresse.lon = lon; garder(); if (t.immeuble && !S.lieu) etage(); else dessiner(); })
      .catch(function () {
        S.terrain = null;
        if (sous) sous.textContent = 'Nous n\'avons pas trouvé le plan de ce terrain. Ce n\'est pas grave : nous continuerons avec votre photo.';
        var c = M.querySelector('#cgq-carte'); if (c) c.remove();
        var act = M.querySelector('#cgq-tact'); if (act) { act.hidden = false; act.innerHTML = '<button type="button" class="cta" data-a="terrain-continuer">Continuer</button><button type="button" class="cta sec" data-a="terrain-viser">Montrer ma maison sur la carte</button>'; }
        ev('cgp_q_terrain', { reponse: 'non' });
      });
  }
  // adresse dans un immeuble (plusieurs logements au cadastre) : au lieu de « c'est bien votre maison ? », on demande l'étage
  function etage() {
    var h2 = M.querySelector('h2'), sous = M.querySelector('#cgq-tsous'), c = M.querySelector('#cgq-carte'), act = M.querySelector('#cgq-tact');
    if (h2) h2.textContent = 'Vous êtes en appartement ?';
    if (sous) sous.textContent = 'Votre adresse correspond à un immeuble. À quel étage se trouve votre terrasse ou votre balcon ?';
    if (c) c.remove();
    var E_ = [['0', 'Rez-de-chaussée, avec jardin'], ['1', '1er étage'], ['2', '2e étage'], ['3', '3e étage'], ['4', '4e étage'], ['5', '5e étage'], ['6', '6e ou plus haut']];
    if (act) {
      act.hidden = false; act.classList.remove('duo');
      act.innerHTML = '<div class="cartes mini">' + E_.map(function (o) { return '<button type="button" class="c" data-a="etage" data-e="' + o[0] + '"><b>' + o[1] + '</b></button>'; }).join('') + '</div>'
        + '<button type="button" class="lien" data-a="etage-maison">Non, c\'est une maison</button>';
    }
    ev('cgp_q_immeuble', {});
  }
  // terrain partagé (copropriété, résidence) : la parcelle n'est pas le jardin du client, on lui demande la surface de son jardin privatif
  function apresTerrain() {
    var ap = (S.terrain && S.terrain.apercu) || {}, haut = S.lieu && S.lieu.type === 'appartement' && S.lieu.etage > 0;
    return ap.terrain_partage && !haut ? prive() : aller('envie');
  }
  function prive() {
    var h2 = M.querySelector('h2'), sous = M.querySelector('#cgq-tsous'), c = M.querySelector('#cgq-carte'), info = M.querySelector('#cgq-tinfo'), act = M.querySelector('#cgq-tact');
    var ap = (S.terrain && S.terrain.apercu) || {};
    if (h2) h2.textContent = 'Et votre jardin à vous ?';
    if (sous) sous.textContent = (ap.parcelle_m2 ? 'Votre adresse est sur un terrain partagé de ' + ap.parcelle_m2.toLocaleString('fr-FR') + ' m². ' : '') + 'Quelle surface fait votre jardin privatif, environ ?';
    if (c) c.remove(); if (info) info.innerHTML = '';
    var O = [[35, 'Moins de 50 m²'], [100, '50 à 150 m²'], [220, '150 à 300 m²'], [450, '300 à 600 m²'], [800, 'Plus de 600 m²']];
    if (act) {
      act.hidden = false; act.classList.remove('duo');
      act.innerHTML = '<div class="cartes mini">' + O.map(function (o) { return '<button type="button" class="c' + (S.jardinPrive === o[0] ? ' on' : '') + '" data-a="prive" data-m="' + o[0] + '"><b>' + o[1] + '</b></button>'; }).join('') + '</div>';
    }
    ev('cgp_q_terrain_partage', {});
  }
  function dessiner() {
    var t = S.terrain, c = M.querySelector('#cgq-carte'); if (!c || !t) return;
    var pts = [].concat(t.parcel ? t.parcel.ring : [], t.building ? t.building.ring : []);
    var lat0 = S.adresse.lat, lon0 = S.adresse.lon, kx = 111320 * Math.cos(lat0 * Math.PI / 180), ky = 110540;
    var xs = pts.map(function (p) { return (p[0] - lon0) * kx; }), ys = pts.map(function (p) { return (p[1] - lat0) * ky; });
    var x0 = Math.min.apply(0, xs), x1 = Math.max.apply(0, xs), y0 = Math.min.apply(0, ys), y1 = Math.max.apply(0, ys);
    var cx = (x0 + x1) / 2, cy = (y0 + y1) / 2, w = Math.max(x1 - x0, (y1 - y0) * 4 / 3, 40) * 1.35, hh = w * 3 / 4;
    vue = { lat0: lat0, lon0: lon0, kx: kx, ky: ky, x0: cx - w / 2, y0: cy - hh / 2, w: w, h: hh };
    var la1 = lat0 + vue.y0 / ky, la2 = lat0 + (vue.y0 + hh) / ky, lo1 = lon0 + vue.x0 / kx, lo2 = lon0 + (vue.x0 + w) / kx;
    var img = 'https://data.geopf.fr/wms-r/wms?SERVICE=WMS&VERSION=1.3.0&REQUEST=GetMap&LAYERS=ORTHOIMAGERY.ORTHOPHOTOS&STYLES=&CRS=EPSG:4326&FORMAT=image/jpeg'
      + '&WIDTH=960&HEIGHT=720&BBOX=' + [la1, lo1, la2, lo2].map(function (n) { return n.toFixed(7); }).join(',');
    function P(r) { return r.map(function (p) { return (((p[0] - lon0) * kx - vue.x0) / w * 960).toFixed(1) + ',' + ((1 - ((p[1] - lat0) * ky - vue.y0) / hh) * 720).toFixed(1); }).join(' '); }
    c.className = 'carte';
    c.innerHTML = '<img alt="Vue aérienne de votre terrain" src="' + img + '">'
      + '<svg viewBox="0 0 960 720" aria-hidden="true">' + (t.parcel ? '<polygon points="' + P(t.parcel.ring) + '" fill="rgba(4,158,0,.16)" stroke="#fff" stroke-width="7" stroke-linejoin="round"/><polygon points="' + P(t.parcel.ring) + '" fill="none" stroke="' + VERT + '" stroke-width="4" stroke-linejoin="round"/>' : '')
      + (t.building ? '<polygon points="' + P(t.building.ring) + '" fill="rgba(235,90,0,.35)" stroke="#EB5A00" stroke-width="4" stroke-linejoin="round"/>' : '')
      + '<g transform="translate(912,52)"><circle r="26" fill="rgba(255,255,255,.92)"/><path d="M0-16 L8 10 L0 5 L-8 10z" fill="#1E211F"/></g></svg>'
      + '<span class="bulle">' + (t.building ? 'En orange : votre maison' : 'En vert : votre terrain') + '</span>';
    var a = t.apercu || {}, sous = M.querySelector('#cgq-tsous'), info = M.querySelector('#cgq-tinfo');
    if (sous) {
      if (a.maison_douteuse) sous.innerHTML = '<b>Vérifiez bien :</b> nous ne sommes pas sûrs d\'avoir trouvé votre maison. Si elle n\'est pas en orange, choisissez « Non, je la cherche sur la carte ».';
      else sous.textContent = 'Nous avons trouvé votre terrain sur le cadastre.';
    }
    if (info) info.innerHTML = a.parcelle_m2 ? '<div class="chiffres"><div><b>' + a.parcelle_m2 + ' m²</b><span>de terrain</span></div><div><b>' + (a.jardin_m2 || '?') + ' m²</b><span>de jardin' + (a.jardin_cote ? ', surtout côté ' + h(a.jardin_cote) : '') + '</span></div></div>' : '';
    var act = M.querySelector('#cgq-tact'); if (act) act.hidden = false;
    ev('cgp_q_terrain', { reponse: 'oui' });
  }
  // carte déplaçable (photo aérienne IGN) avec un repère fixe au centre : on amène sa maison sous le repère, même si elle était hors du cadre
  var LEAFLET = 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/';
  function chargerLeaflet() {
    if (window.L && window.L.map) return Promise.resolve(window.L);
    return new Promise(function (ok, ko) {
      var l = document.createElement('link'); l.rel = 'stylesheet'; l.href = LEAFLET + 'leaflet.min.css'; document.head.appendChild(l);
      var sc = document.createElement('script'); sc.src = LEAFLET + 'leaflet.min.js'; sc.onload = function () { ok(window.L); }; sc.onerror = ko; document.head.appendChild(sc);
    });
  }
  var carteL = null;
  function viser() {
    var c = M.querySelector('#cgq-carte'), sous = M.querySelector('#cgq-tsous'), act = M.querySelector('#cgq-tact'), info = M.querySelector('#cgq-tinfo');
    if (!c) { c = document.createElement('div'); c.id = 'cgq-carte'; (info || act).before(c); }
    var t = S.terrain;
    c.className = 'carte squelette'; c.innerHTML = '';
    if (sous) sous.innerHTML = '<b>Déplacez la carte pour mettre le repère sur votre maison.</b> Zoomez ou dézoomez si besoin.';
    if (info) info.innerHTML = '';
    if (act) { act.hidden = false; act.classList.remove('duo'); act.innerHTML = '<button type="button" class="cta" data-a="terrain-ici" disabled>Ma maison est sous le repère</button><button type="button" class="lien" data-a="terrain-adresse">Changer l\'adresse</button>'; }
    c.scrollIntoView({ behavior: 'smooth', block: 'center' });
    ev('cgp_q_correction', { etape: 'carte' });
    chargerLeaflet().then(function (L) {
      c.className = 'carte vise'; c.innerHTML = '<div id="cgq-lf" style="position:absolute;inset:0"></div><span class="repere" aria-hidden="true"></span><span class="bulle">Glissez la carte</span>';
      var centre = t && t.building ? anneauCentre(t.building.ring) : [S.adresse.lat, S.adresse.lon];
      carteL = L.map(c.querySelector('#cgq-lf'), { zoomControl: true, attributionControl: true, maxZoom: 21, minZoom: 15 }).setView(centre, 19); carteL.attributionControl.setPrefix(false);
      L.tileLayer('https://data.geopf.fr/wmts?SERVICE=WMTS&REQUEST=GetTile&VERSION=1.0.0&LAYER=ORTHOIMAGERY.ORTHOPHOTOS&STYLE=normal&TILEMATRIXSET=PM&FORMAT=image/jpeg&TILEMATRIX={z}&TILEROW={y}&TILECOL={x}',
        { maxNativeZoom: 19, maxZoom: 21, attribution: 'IGN' }).addTo(carteL);
      if (t && t.parcel) L.polygon(t.parcel.ring.map(function (p) { return [p[1], p[0]]; }), { color: VERT, weight: 3, fillOpacity: 0.08, interactive: false }).addTo(carteL);
      var b = M.querySelector('[data-a=terrain-ici]'); if (b) b.disabled = false;
      carteL.on('movestart', function () { var bl = c.querySelector('.bulle'); if (bl) bl.remove(); });
    }).catch(function () {
      if (sous) sous.textContent = 'La carte ne s\'affiche pas. Vérifiez l\'adresse ou continuez avec votre photo.';
      if (act) act.innerHTML = '<button type="button" class="cta" data-a="terrain-continuer">Continuer</button><button type="button" class="lien" data-a="terrain-adresse">Changer l\'adresse</button>';
    });
  }
  function anneauCentre(r) { var la = 0, lo = 0, n = r.length - 1 || 1; for (var i = 0; i < n; i++) { lo += r[i][0]; la += r[i][1]; } return [la / n, lo / n]; }
  function confirmerRepere() {
    if (!carteL) return;
    var p = carteL.getCenter(); carteL.remove(); carteL = null;
    var c = M.querySelector('#cgq-carte'); c.className = 'carte squelette'; c.innerHTML = '';
    var act = M.querySelector('#cgq-tact'); if (act) { act.hidden = true; act.classList.add('duo'); act.innerHTML = '<button type="button" class="cta" data-a="terrain-ok">Oui, c\'est bien ça</button><button type="button" class="cta sec" data-a="terrain-viser">Non, je la cherche sur la carte</button>'; }
    S.terrain = null; S.lieu = null; S.corrections = (S.corrections || 0) + 1;
    chercherTerrain(p.lat, p.lng);
  }

  /* ---------- photo ---------- */
  function photo() {
    var f = M.querySelector('#cgq-f'), msg = M.querySelector('#cgq-pmsg'), Z = M.querySelector('.zone') || M.querySelector('.apercu');
    // glisser-déposer une photo (ordinateur), en plus du choix classique
    if (Z) {
      ['dragenter', 'dragover'].forEach(function (t) { M.addEventListener(t, function (e) { if (e.dataTransfer && [].indexOf.call(e.dataTransfer.types || [], 'Files') >= 0) { e.preventDefault(); Z.classList.add('survol'); } }); });
      ['dragleave', 'dragend'].forEach(function (t) { M.addEventListener(t, function (e) { if (!e.relatedTarget || !M.contains(e.relatedTarget)) Z.classList.remove('survol'); }); });
      M.addEventListener('drop', function (e) {
        var file = e.dataTransfer && e.dataTransfer.files && e.dataTransfer.files[0]; if (!file) return; e.preventDefault(); Z.classList.remove('survol');
        if (!/^image\//.test(file.type) && !/\.(heic|heif)$/i.test(file.name)) { msg.className = 'msg'; msg.textContent = 'Déposez une photo (JPG, PNG ou HEIC).'; return; }
        prendre(file);
      });
    }
    f.addEventListener('change', function () { var file = f.files && f.files[0]; if (file) prendre(file); });
    function prendre(file) {
      msg.className = 'msg ok'; msg.textContent = 'Préparation de la photo…';
      compresser(file).then(function (blob) {
        S.photo = blob; S.sansPhoto = false; S.photoPetite = !!blob.cgPetite;   // photo de moins de 900 px (capture, photo reçue par messagerie)
        try { if (S.photoUrl) URL.revokeObjectURL(S.photoUrl); S.photoUrl = URL.createObjectURL(blob); } catch (e) { S.photoUrl = null; }
        ev('cgp_q_photo', { photo: 'oui' });
        if (!S.photoUrl) return aller('contact');
        rendre();
      });
    }
  }
  // photo réduite dans le navigateur (envoi rapide même en 4G), orientation respectée ; à défaut, le fichier d'origine
  function compresser(file) {
    if (!window.createImageBitmap || !window.HTMLCanvasElement) return Promise.resolve(file);
    return createImageBitmap(file, { imageOrientation: 'from-image' }).then(function (bmp) {
      var k = Math.min(1, 1800 / Math.max(bmp.width, bmp.height)), cv = document.createElement('canvas'), petite = Math.max(bmp.width, bmp.height) < 900;
      cv.width = Math.round(bmp.width * k); cv.height = Math.round(bmp.height * k);
      cv.getContext('2d').drawImage(bmp, 0, 0, cv.width, cv.height);
      return new Promise(function (ok) { cv.toBlob(function (b) { var r = b && b.size > 20000 ? b : file; try { r.cgPetite = petite; } catch (e) { } ok(r); }, 'image/jpeg', 0.86); });
    }).catch(function () { return file; });
  }

  /* ---------- contact ---------- */
  var DOM = ['gmail.com', 'hotmail.fr', 'hotmail.com', 'yahoo.fr', 'yahoo.com', 'orange.fr', 'wanadoo.fr', 'free.fr', 'sfr.fr', 'laposte.net', 'outlook.fr', 'outlook.com', 'icloud.com', 'live.fr', 'bbox.fr', 'neuf.fr', 'aol.com', 'gmx.fr', 'me.com'];
  function dist(a, b) {
    var d = []; for (var i = 0; i <= a.length; i++) { d[i] = [i]; } for (var j = 0; j <= b.length; j++) d[0][j] = j;
    for (i = 1; i <= a.length; i++) for (j = 1; j <= b.length; j++) d[i][j] = Math.min(d[i - 1][j] + 1, d[i][j - 1] + 1, d[i - 1][j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
    return d[a.length][b.length];
  }
  function suggestion(m) {
    var p = m.split('@'); if (p.length !== 2 || !p[1]) return null; var dm = p[1].toLowerCase();
    if (DOM.indexOf(dm) >= 0) return null;
    var best = null, bd = 3; DOM.forEach(function (x) { var k = dist(dm, x); if (k < bd) { bd = k; best = x; } });
    if (!best && /^gmail\./.test(dm)) best = 'gmail.com';
    return best ? p[0] + '@' + best : null;
  }
  function contact() {
    var F = M.querySelector('#cgq-form'), mail = M.querySelector('#cgq-mail'), msg = M.querySelector('#cgq-mmsg'), opt = M.querySelector('#cgq-opt');
    setTimeout(function () { try { mail.focus({ preventScroll: true }); } catch (e) { } }, 250);
    function verifier(final) {
      var v = mail.value.trim(), ok = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v), sg = ok && suggestion(v);
      mail.classList.toggle('err', final && !ok);
      msg.className = 'msg' + (sg ? ' ok' : '');
      msg.innerHTML = sg ? 'Vous vouliez dire <button type="button" id="cgq-corr">' + h(sg) + '</button> ?' : (final && !ok ? 'Vérifiez votre email : il nous servira à vous envoyer le diagnostic.' : '');
      var b = M.querySelector('#cgq-corr'); if (b) b.onclick = function () { mail.value = sg; msg.innerHTML = ''; S.email = sg; garder(); };
      return ok;
    }
    mail.addEventListener('blur', function () { if (mail.value.trim()) verifier(false); });
    mail.addEventListener('input', function () { S.email = mail.value.trim(); mail.classList.remove('err'); garder(); });
    opt.addEventListener('change', function () { S.optin = opt.checked; garder(); });
    F.addEventListener('submit', function (e) {
      e.preventDefault();
      S.email = mail.value.trim().slice(0, 120); S.optin = opt.checked;
      if (!verifier(true)) { mail.focus(); return; }
      // limite de diagnostics par connexion vérifiée avant « C'est parti » : le refus s'affiche ici, pas après
      var btn = F.querySelector('button[type=submit]'); btn.disabled = true;
      var fini = false, suite = function (j) {
        if (fini) return; fini = true; btn.disabled = false;
        if (j && j.ok === false && j.message) { msg.className = 'msg'; msg.textContent = j.message; ev('cgp_q_limite', {}); return; }
        envoyer();
      };
      setTimeout(function () { suite(null); }, 4000);
      fetch(API + '/api/quota').then(function (r) { return r.json(); }).then(suite).catch(function () { suite(null); });
    });
    if (S.msgContact) { msg.className = 'msg'; msg.textContent = S.msgContact; S.msgContact = ''; garder(); }
  }

  /* ---------- envoi ---------- */
  function gaClient() { var m = document.cookie.match(/_ga=GA\d\.\d\.(\d+\.\d+)/); return m ? m[1] : ''; }
  function envoyer() {
    var dt = Math.round((maintenant() - tEtape) / 1000); S.temps[S.etape] = (S.temps[S.etape] || 0) + dt; tEtape = maintenant();
    // nouveau projet : le prénom et les réponses d'un essai précédent ne sont pas repris
    S.prenom = ''; S.infos = {};
    S.envoi = true; S.avecPhoto = !!S.photo; S.erreur = null; garder(); rendre();
    var T = S.terrain || {};
    var projet = {
      version: 2, createdAt: new Date().toISOString(), source: 'questionnaire',
      address: S.adresse, parcel: T.parcel || null, building: T.building || null, facades: T.facades || [],
      page_projet: /^https?:/.test(PROJET) ? PROJET : '',
      lieu: S.lieu || { type: 'maison' }, jardin_prive_m2: S.jardinPrive || null,
      project: { need: S.envie, needs: S.envies || [S.envie], precision: (S.precision || '').slice(0, 300) }, needs: { style: S.style || 'contemporain', upkeep: S.entretien || 'peu' },
      contact: { firstName: S.prenom || '', email: S.email, optin: !!S.optin, consent: true },
      suivi: Object.assign({}, S.suivi, {
        temps_s: S.temps, corrections_adresse: S.corrections || 0, terrain_trouve: !!S.terrain, sans_photo: !S.photo,
        appareil: (window.matchMedia && matchMedia('(pointer:coarse)').matches) ? 'mobile' : 'ordinateur', largeur: window.innerWidth, ga_client: gaClient()
      })
    };
    var fd = new FormData();
    fd.append('projet', JSON.stringify(projet)); fd.append('prenom', S.prenom || ''); fd.append('email', S.email);
    if (S.photo) fd.append('photo', S.photo, 'jardin.jpg');
    fetch(API + '/api/diagnostic', { method: 'POST', body: fd }).then(function (r) {
      return r.json().catch(function () { return {}; }).then(function (j) { if (!r.ok) { var x = new Error(j.detail || 'Envoi impossible pour le moment.'); x.limite = r.status === 429; throw x; } return j; });
    }).then(function (j) {
      S.id = j.id; S.statut = 'en_cours'; garder();
      ev('cgp_q_envoi', { projet_jardin: j.id, envie: (S.envies || [S.envie]).join(','), style: S.style, photo: S.photo ? 'oui' : 'non' });
      rendre();
    }).catch(function (e) {
      if (e && e.limite) { S.envoi = false; S.msgContact = e.message; garder(); ev('cgp_q_limite', {}); return aller('contact', true); }
      S.erreur = (e && e.message && !/fetch|network|Load failed/i.test(e.message)) ? e.message : 'La connexion a été interrompue. Vos réponses sont gardées, réessayez.';
      ev('cgp_q_erreur', { reponse: String(S.erreur).slice(0, 80) }); rendre();
    });
  }
  function lienProjet() { return PROJET + encodeURIComponent(S.id || ''); }

  /* ---------- fin : le diagnostic complet s'ouvre depuis l'email (adresse confirmée, meilleure délivrabilité) ---------- */
  function faits(D) {
    var g = (D && D.diag) || {}, f = [];
    if (g.soleil_ete_h_moyen) f.push(Math.max(1, Math.round(g.soleil_ete_h_moyen)) + ' h de soleil par jour en été');
    if (g.surface_jardin_m2) f.push(g.surface_jardin_m2 + ' m² de jardin');
    if (g.part_jardin_plus_6h_ete != null) f.push(g.part_jardin_plus_6h_ete + ' % du jardin au soleil plus de 6 h');
    return f;
  }
  function boiteMail(m) {
    var d = String(m || '').split('@')[1] || '';
    var B = [[/^(gmail|googlemail)\./, 'https://mail.google.com/mail/u/0/#search/from%3Acover.green', 'Gmail'], [/^(outlook|hotmail|live|msn)\./, 'https://outlook.live.com/mail/', 'Outlook'],
      [/^(orange|wanadoo)\./, 'https://mail.orange.fr/', 'Orange Mail'], [/^free\./, 'https://webmail.free.fr/', 'Free'], [/^(sfr|neuf)\./, 'https://webmail.sfr.fr/', 'SFR Mail'],
      [/^(yahoo|ymail)\./, 'https://mail.yahoo.com/', 'Yahoo Mail'], [/^(icloud|me|mac)\./, 'https://www.icloud.com/mail', 'iCloud Mail'], [/^laposte\./, 'https://www.laposte.net/accueil', 'La Poste']];
    for (var i = 0; i < B.length; i++) if (B[i][0].test(d)) return { url: B[i][1], nom: B[i][2] };
    return null;
  }
  // le calcul n'a pas abouti malgré un second essai : on ne dit jamais « prêt », Manuel est alerté et le relance
  var TITRE_ECHEC = 'Votre diagnostic prend du retard';
  function sousEchec() {
    return 'Le calcul de votre jardin a rencontré un problème technique. Nous sommes prévenus : nous le relançons et vous l\'envoyons à <b>' + h(S.email) + '</b> dès qu\'il est prêt.';
  }
  function sousPret() {
    if (!S.mailOk) return 'Retrouvez-le aussi dans l\'email envoyé à ' + h(S.email) + '.';
    return 'Nous venons de l\'envoyer à <b>' + h(S.email) + '</b>. Ouvrez l\'email pour découvrir votre diagnostic complet.';
  }
  function voirPret() {
    if (!S.mailOk) return '<a class="cta" href="' + h(lienProjet()) + '" data-a="voir">Voir mon projet jardin</a>';
    var b = boiteMail(S.email), f = S.faits || [];
    return '<div class="apercu-fin">'
      + (f.length ? '<p class="qb" style="margin:0 0 8px">Déjà dans votre diagnostic</p><ul class="recap">' + f.map(function (t) { return '<li>' + h(t) + '</li>'; }).join('') + '</ul>' : '')
      + '<p class="qb" style="margin:14px 0 8px">À découvrir dans l\'email</p><ul class="verrou">' + ['Les plantes à planter chez vous, et quand', 'Où créer de l\'ombre et de l\'intimité', 'Ce que coûte chaque idée', 'Votre jardin imaginé avec nos produits']
        .map(function (t) { return '<li>' + t + '</li>'; }).join('') + '</ul></div>'
      + (b ? '<a class="cta" href="' + b.url + '" target="_blank" rel="noopener" data-a="boite">Ouvrir ' + b.nom + '</a>' : '')
      + '<div class="pasrecu" id="cgq-pr"><p>Pas reçu ? Regardez dans les spams ou l\'onglet Promotions, ou <button type="button" class="lien" data-a="mail-renvoi">renvoyer l\'email</button> ou <button type="button" class="lien" data-a="mail-corriger">corriger mon adresse</button></p></div>';
  }
  function renvoyerMail(m) {
    var P = M.querySelector('#cgq-pr'); if (!P) return;
    var msg = P.querySelector('.msg') || P.appendChild(document.createElement('p')); msg.className = 'msg'; msg.textContent = 'Envoi en cours…';
    fetch(API + '/api/renvoyer/' + encodeURIComponent(S.id), { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(m ? { email: m } : {}) })
      .then(function (r) { return r.json().catch(function () { return {}; }).then(function (j) { if (!r.ok) throw new Error(j.detail || 'L\'envoi n\'a pas marché.'); return j; }); })
      .then(function (j) { if (j.email) { S.email = j.email; garder(); } msg.textContent = 'C\'est renvoyé à ' + S.email + '.'; var so = M.querySelector('.ecran .sous'); if (so) so.innerHTML = sousPret(); ev('cgp_q_mail_renvoi', { reponse: m ? 'corrige' : 'renvoi' }); })
      .catch(function (x) { msg.textContent = x.message; });
  }

  /* ---------- attente : étapes qui avancent, puis lien vers le projet ---------- */
  var sondage;
  function attente() {
    var li = M.querySelectorAll('#cgq-et li'); if (!li.length) return;
    if (S.statut === 'pret' || S.statut === 'echec') { [].forEach.call(li, function (x) { x.className = 'ok'; }); return; }
    var debut = S.debutAttente || (S.debutAttente = maintenant()), paliers = [6, 14, 22];
    function maj() {
      var s = (maintenant() - debut) / 1000, n = paliers.filter(function (p) { return s > p; }).length;
      [].forEach.call(li, function (x, i) { x.className = i < n ? 'ok' : (i === n ? 'en' : ''); });
    }
    maj(); var tick = setInterval(function () { if (!M.querySelector('#cgq-et')) return clearInterval(tick); maj(); }, 1000);
    if (!S.id) return;
    clearTimeout(sondage);
    (function sonder() {
      fetch(API + '/api/diagnostic/' + encodeURIComponent(S.id)).then(function (r) { return r.json(); }).then(function (j) {
        if (j.statut === 'erreur') {
          S.statut = 'echec'; garder(); clearInterval(tick);
          var et0 = M.querySelector('#cgq-et'); if (et0) et0.remove();
          var t0 = M.querySelector('.ecran h2'); if (t0) t0.textContent = TITRE_ECHEC;
          var s0 = M.querySelector('.ecran .sous'); if (s0) s0.innerHTML = sousEchec();
          ev('cgp_q_echec', { projet_jardin: S.id });
        } else if (j.statut === 'pret') {
          S.statut = 'pret'; garder(); clearInterval(tick);
          [].forEach.call(M.querySelectorAll('#cgq-et li'), function (x) { x.className = 'ok'; });
          var h2 = M.querySelector('.ecran h2'); if (h2) h2.textContent = 'Votre diagnostic est prêt';
          S.mailOk = !!(j.email && j.email.envoye); S.faits = faits(j.data); garder();
          var so = M.querySelector('.ecran .sous'); if (so) so.innerHTML = sousPret();
          var v = M.querySelector('#cgq-voir'); if (v) v.innerHTML = voirPret();
          if (S.mailOk) { var et = M.querySelector('#cgq-et'); if (et) et.remove(); }
          ev('cgp_q_pret_email', { projet_jardin: S.id, reponse: S.mailOk ? 'envoye' : 'ecran' });
          ev('cgp_q_pret', { projet_jardin: S.id });
        } else sondage = setTimeout(sonder, 5000);
      }).catch(function () { sondage = setTimeout(sonder, 8000); });
    })();
  }

  /* ---------- questions bonus (facultatives, une par une, après l'envoi) ---------- */
  function questions() {
    var m = new Date().getMonth() + 1;
    var saison = m <= 4 ? 'Avant l\'été' : m <= 7 ? 'Dès cet été' : m <= 9 ? 'Avant l\'hiver' : 'Pour le printemps';
    // questions de connaissance (une par une, facultatives) : ce qui nous aide à mieux conseiller et à faire progresser l'offre
    var Q = [
      ['etat', 'Votre jardin aujourd\'hui, c\'est plutôt…', [['neuf', 'Une maison neuve, tout est à faire'], ['creer', 'Un jardin à créer'], ['rafraichir', 'Un jardin à rafraîchir'], ['touches', 'Juste quelques touches à ajouter']]],
      ['delai', 'Quand aimeriez-vous en profiter ?', [['saison', saison], ['annee', 'Dans l\'année'], ['plus', 'Plus tard'], ['reve', 'Je rêve pour l\'instant']]],
      ['bricolage', 'Et le bricolage, vous en êtes où ?', [['adore', 'J\'adore ça'], ['debrouille', 'Je me débrouille'], ['aide', 'Avec un coup de main'], ['faire', 'Je préfère faire faire']]],
      ['frein', 'Qu\'est-ce qui vous a freiné jusqu\'ici ?', [['commencer', 'Savoir par où commencer'], ['budget', 'Le budget'], ['temps', 'Le temps'], ['montage', 'La peur du montage'], ['rien', 'Rien, je me lance']]],
      ['critere', 'Qu\'est-ce qui compte le plus pour vous ?', [['prix', 'Le prix'], ['look', 'Le look'], ['duree', 'La durée de vie'], ['montage', 'La facilité de montage'], ['origine', 'L\'origine du bois']]],
      ['budget', 'Combien seriez-vous prêt à consacrer à votre jardin ?', [['moins1', 'Moins de 1 000 €'], ['1a3', '1 000 à 3 000 €'], ['3a6', '3 000 à 6 000 €'], ['plus6', 'Plus de 6 000 €'], ['nsp', 'Je ne sais pas encore']]],
      ['statut', 'Ce jardin, vous en êtes…', [['proprietaire', 'Propriétaire'], ['achat', 'Bientôt propriétaire'], ['locataire', 'Locataire']]]
    ];
    var sv = S.suivi || {};
    if (!(sv.utm_source || sv.gclid || sv.fbclid || sv.msclkid)) Q.push(['source', 'Comment nous avez-vous connus ?', [['google', 'Google'], ['social', 'Instagram ou Facebook'], ['pinterest', 'Pinterest'], ['bouche', 'Bouche-à-oreille'], ['client', 'Déjà client'], ['autre', 'Autre']]]);
    return Q;
  }
  function bonus() {
    var B = M.querySelector('#cgq-bonus'); if (!B || S.erreur) { if (B) B.remove(); return; }
    if (!S.id) { B.innerHTML = ''; return; }
    if (!('prenom' in S.infos)) {
      // le prénom n'est plus demandé avant l'envoi : on le demande ici, pendant l'attente, pour personnaliser l'email et la page
      B.innerHTML = '<h3>En attendant : je m\'appelle…</h3><p class="sous" style="margin-bottom:0">Pour personnaliser votre diagnostic et l\'email qui l\'accompagne.</p>'
        + '<form id="cgq-fp" novalidate><label class="ch" for="cgq-pre">Prénom</label><input id="cgq-pre" class="t" type="text" autocomplete="given-name" autocapitalize="words" enterkeyhint="done" placeholder="votre prénom">'
        + '<div class="pile"><button type="submit" class="cta sec">Valider</button><button type="button" class="lien" data-a="info-passer" data-q="prenom">Passer</button></div></form>';
      B.querySelector('#cgq-fp').onsubmit = function (e) {
        e.preventDefault(); var I = B.querySelector('#cgq-pre'), v = I.value.trim().slice(0, 60);
        if (!v) { I.classList.add('err'); I.focus(); return; }
        S.prenom = v; S.infos.prenom = v; garder(); poster({ prenom: v }); ev('cgp_q_info', { question: 'prenom', reponse: 'oui' });
        var t = M.querySelector('.ecran h2'); if (t && S.statut !== 'pret' && S.statut !== 'echec') t.textContent = 'C\'est parti, ' + v + ' !';
        bonus();
      };
      return;
    }
    var Q = questions(), i = Q.findIndex(function (q) { return !(q[0] in S.infos); });
    if (i < 0) {
      B.innerHTML = '<div class="merci"><b>Merci' + (S.prenom ? ' ' + h(S.prenom) : '') + ', c\'est noté.</b><br>Vos réponses nous aident à améliorer nos conseils.</div>'; return;
    }
    var q = Q[i];
    B.innerHTML = (i === 0 ? '<h3>Pendant ce temps, aidez-nous à mieux vous conseiller</h3><p class="sous" style="margin-bottom:14px">' + Q.length + ' questions rapides, toutes facultatives.</p>' : '')
      + '<div class="points" aria-hidden="true">' + Q.map(function (x, k) { return '<i class="' + (k <= i ? 'on' : '') + '"></i>'; }).join('') + '</div>'
      + '<p class="qb">' + h(q[1]) + '</p><div class="cartes mini">' + q[2].map(function (o) { return '<button type="button" class="c" data-a="info" data-q="' + q[0] + '" data-v="' + o[0] + '"><b>' + h(o[1]) + '</b></button>'; }).join('') + '</div>'
      + '<button type="button" class="lien" data-a="info-passer" data-q="' + q[0] + '">Passer</button>';
  }
  function poster(o) { try { fetch(API + '/api/infos/' + encodeURIComponent(S.id), { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(o), keepalive: true }); } catch (e) { } }
  function repondre(cle, v) {
    if (!cle) return;
    S.infos[cle] = v; garder();
    if (v) { var o = {}; o[cle] = v; poster(o); ev('cgp_q_info', { question: cle, reponse: v }); }
    var B = M.querySelector('#cgq-bonus'); if (B) { B.style.opacity = '0'; setTimeout(function () { bonus(); B.style.transition = 'opacity .25s'; B.style.opacity = '1'; }, 140); }
  }
  function rappel(b) {
    var I = M.querySelector('#cgq-tel'), msg = M.querySelector('#cgq-tmsg'), t = (I.value || '').replace(/[^\d+]/g, '');
    if (t.length < 9) { I.classList.add('err'); msg.textContent = 'Indiquez un numéro de téléphone valide.'; I.focus(); return; }
    poster({ telephone: t, rappel: S.creneau || 'indifferent' }); S.infos.telephone = true; garder();
    ev('cgp_rappel', { projet_jardin: S.id, canal: 'questionnaire' }); bonus();
  }

  /* ---------- départ ---------- */
  if (S.envoi && !S.id && !S.erreur) S.erreur = 'L\'envoi a été interrompu. Vos réponses sont gardées, réessayez.';
  if (!S.envies && S.envie) S.envies = [S.envie];
  // une ancienne session peut garder un choix qui n'existe plus (« sol ») : on ne garde que les choix proposés, 2 au plus
  if (S.envies) S.envies = S.envies.filter(function (k) { return ENVIES.some(function (o) { return o[0] === k; }); }).slice(0, MAX_ENVIES);
  if (!S.id && !S.envoi) {
    if (ETAPES.indexOf(S.etape) < 0) S.etape = 'adresse';
    if (S.etape === 'terrain' && !S.adresse) S.etape = 'adresse';
    if (S.etape === 'contact' && !S.sansPhoto) S.etape = 'photo';      // la photo n'est pas gardée d'une visite à l'autre
  }
  // page d'entrée (encadré « Je commence ») : le questionnaire reste caché jusqu'au clic, sauf si le client reprend un parcours entamé
  ACC = document.getElementById('cglp-accueil');
  var entame = S.id || S.envoi || S.etape !== 'adresse' || !!S.adresse;
  function accueil(voir) {
    if (!ACC) return;
    ACC.hidden = !voir; M.hidden = !!voir;
    R.style.background = '';
    setTimeout(etirer, 0);
  }
  function commencer() {
    accueil(false); try { history.pushState({ cgq: 'adresse' }, '', location.href); } catch (e) { }
    rendre(); ev('cgp_q_commencer', {});
    var top = R.getBoundingClientRect().top + window.scrollY - 100; window.scrollTo({ top: Math.max(0, top), behavior: 'smooth' });
  }
  document.addEventListener('click', function (e) { var b = e.target.closest && e.target.closest('[data-cgq-commencer]'); if (b) { e.preventDefault(); commencer(); } });
  if (ACC && !entame) { accueil(true); try { history.replaceState({ cgq: 'accueil' }, '', location.href); } catch (e) { } }
  else { accueil(false); try { history.replaceState({ cgq: S.etape }, '', location.href); } catch (e) { } }
  rendre();
  ev('cgp_q_vue', { etape: S.id ? 'attente' : S.etape, reponse: S.etape !== 'adresse' && !S.id ? 'reprise' : 'nouveau' });
})();
