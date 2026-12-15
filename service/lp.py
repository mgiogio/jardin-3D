# Page d'entrée du « Diagnostic jardin » : le titre, l'adresse à saisir, et un film d'un jardin qui s'aménage (style maquette,
# avec le soleil, les lames de terrasse posées une à une, les plantes et leur nom). Film et bouton tiennent dans l'écran sans défiler ;
# sous la ligne de flottaison, les quatre arguments du diagnostic.
# Rendu côté serveur (indexable). Styles préfixés .cglp. On ne dévoile pas ici le contenu du diagnostic (plantes, produits).
import html

e = lambda s: html.escape(str(s or ''))
# film et image d'attente : dans la médiathèque WordPress (fichiers sources dans site/diagnostic/ de ce dépôt)
FILM = 'https://cover.green/wp-content/uploads/2026/12/diagnostic-jardin-film'
ICO = {'plante': '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><path d="M12 21v-8M12 13c-4 0-6-3-6-7 4 0 6 3 6 7zM12 13c4 0 6-3 6-7-4 0-6 3-6 7zM7 21h10"/></svg>',
       'soleil': '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/></svg>',
       'plan': '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><path d="M3 9h18M5 9l2-4h10l2 4M6 9v11M18 9v11M3 20h18"/></svg>',
       'euro': '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><path d="M17 6.5A7 7 0 1 0 17 17.5M4 10h9M4 14h9"/></svg>'}

CSS = '''<style>
.cglp{--vert:#049E00;--orange:#EB5A00;--orange-survol:#C84800;--brume:#EAF7E5;--ligne:#E1E5E3;--txt:#1E211F;--muted:#5B625E;
--f:"Roboto","Roboto Secours",Arial,sans-serif;font:400 17px/1.55 var(--f);color:var(--txt);max-width:1240px;margin:0 auto;padding:24px 24px 40px;font-variant-ligatures:none}
.cglp *,.cglp *:before,.cglp *:after{box-sizing:border-box}
.cglp .hero{display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1.15fr);align-items:center;gap:56px}
.cglp h1{font:800 54px/1.04 var(--f);margin:0 0 20px;color:var(--txt)}
.cglp h1 .v{color:var(--vert)}.cglp h1 .o{color:var(--orange)}
.cglp .accroche{margin:0 0 30px;font-size:19px;color:var(--muted);max-width:22em}
.cglp form{display:grid;gap:10px;max-width:440px;text-align:left}
.cglp .vh{position:absolute;width:1px;height:1px;margin:-1px;overflow:hidden;clip:rect(0 0 0 0);white-space:nowrap}
.cglp .champ{position:relative}
.cglp .champ input{width:100%;height:56px;border:1px solid #9AA29E;border-radius:8px;padding:0 16px 0 44px;font:400 17px var(--f);color:var(--txt);background:#fff no-repeat 14px center/20px url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24' fill='none' stroke='%23049E00' stroke-width='2' stroke-linecap='round'%3E%3Cpath d='M12 21s7-6.3 7-11.5A7 7 0 0 0 5 9.5C5 14.7 12 21 12 21z'/%3E%3Ccircle cx='12' cy='9.5' r='2.5'/%3E%3C/svg%3E")}
.cglp .champ input:focus{outline:none;border-color:var(--vert);box-shadow:0 0 0 3px rgba(4,158,0,.18)}
.cglp .sug{position:absolute;left:0;right:0;top:60px;z-index:20;list-style:none;margin:0;padding:0;background:#fff;border:1px solid var(--ligne);border-radius:8px;box-shadow:0 10px 30px rgba(0,0,0,.12);overflow:hidden}
.cglp .sug button{appearance:none;display:block;width:100%;text-align:left;background:#fff;border:0;border-top:1px solid var(--ligne);padding:13px 16px;font:400 15px var(--f);color:var(--txt);cursor:pointer}
.cglp .sug li:first-child button{border-top:0}.cglp .sug button:hover,.cglp .sug button:focus{background:var(--brume);outline:none}.cglp .sug small{color:var(--muted)}
.cglp .cta{appearance:none;display:inline-flex;align-items:center;justify-content:center;gap:10px;width:100%;height:56px;padding:0 24px;border-radius:8px;border:1px solid var(--orange);
background:var(--orange);color:#fff;font:600 16px/1 var(--f);cursor:pointer;text-decoration:none}
.cglp .cta:hover{background:var(--orange-survol);border-color:var(--orange-survol);color:#fff}
.cglp .cta:focus-visible{outline:3px solid var(--vert);outline-offset:2px}
.cglp form.ok .champ input{border-color:var(--vert);background-color:#F6FBF4}
.cglp form.encours .cta{opacity:.92;cursor:progress}
.cglp .rond{width:18px;height:18px;border-radius:50%;border:2.5px solid rgba(255,255,255,.45);border-top-color:#fff;animation:cglp-t .8s linear infinite;flex:none}
@keyframes cglp-t{to{transform:rotate(360deg)}}
.cglp .geo{appearance:none;background:none;border:0;padding:4px 0;font:500 15px var(--f);color:var(--vert);text-decoration:underline;cursor:pointer;justify-self:center}
.cglp .msg{margin:0;font-size:14px;color:#C62828}.cglp .msg:empty{display:none}
.cglp .petit{margin:2px 0 0;font-size:15px;font-weight:500;color:var(--txt)}
.cglp .reprise{display:inline-block;margin-top:8px;font-size:14px;color:var(--txt);text-decoration:underline}
.cglp [hidden]{display:none!important}
.cglp .atouts{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:16px;margin-top:48px}
.cglp .atouts div{background:#F4F6F7;border-radius:14px;padding:22px 20px;text-align:center}
.cglp .atouts i{display:inline-grid;place-items:center;width:44px;height:44px;border-radius:10px;background:var(--brume);color:var(--vert);margin-bottom:10px}
.cglp .atouts i svg{width:24px;height:24px}
.cglp .atouts b{display:block;font-size:17px;margin-bottom:4px}.cglp .atouts p{margin:0;color:var(--muted);font-size:14px}
@media (max-width:980px){.cglp .atouts{grid-template-columns:repeat(2,minmax(0,1fr))}}
@media (max-width:520px){.cglp .atouts{grid-template-columns:1fr;margin-top:28px}}
.cglp .film video{display:block;width:min(100%,calc(100vh - 176px));aspect-ratio:1;height:auto;margin:0 auto;border-radius:8px;background:#E7EBE6}
@supports (height:100svh){.cglp .film video{width:min(100%,calc(100svh - 176px))}}
@media (max-width:860px){.cglp{padding:12px 16px 32px}.cglp .hero{grid-template-columns:1fr;gap:0}
.cglp .texte{display:contents}.cglp h1{order:1;font-size:30px;margin-bottom:8px}.cglp .accroche{order:2;font-size:16px;line-height:1.4;margin-bottom:12px}
.cglp .film{order:3;margin:0 0 12px}.cglp form{order:4;max-width:none}.cglp .reprise{order:5}
.cglp .film video{width:min(100%,calc(100vh - 378px))}}
@supports (height:100svh){@media (max-width:860px){.cglp .film video{width:min(100%,calc(100svh - 378px))}}}
@media (max-width:860px) and (max-height:620px){.cglp .accroche{display:none}.cglp .film video{width:min(100%,calc(100vh - 322px))}}
@supports (height:100svh){@media (max-width:860px) and (max-height:620px){.cglp .film video{width:min(100%,calc(100svh - 322px))}}}
</style>'''

JS = r'''<script>(function(){var F=document.getElementById("cglp-form");if(!F)return;var I=document.getElementById("cglp-a"),L=document.getElementById("cglp-sug"),M=document.getElementById("cglp-msg"),G=document.getElementById("cglp-geo"),Q=F.getAttribute("data-q"),A=F.getAttribute("data-api"),B=F.querySelector(".cta"),res=[],tm,ct,sel=null,tp=null,CLE="cg_diag_v1";
function h(s){return String(s||"").replace(/[&<>"]/g,function(c){return{"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]})}
function ev(n,p){try{window.dataLayer=window.dataLayer||[];var o={event:n};for(var k in p)o[k]=p[k];dataLayer.push(o)}catch(e){}}
function va(f){var p=f.properties||{},c=f.geometry.coordinates;return{label:p.label,name:p.name||p.label,city:p.city,postcode:p.postcode||"",citycode:p.citycode,lat:c[1],lon:c[0],score:p.score,type:p.type}}
function cherche(q,sig){var u=["https://data.geopf.fr/geocodage/search?q="+encodeURIComponent(q)+"&limit=5&index=address&autocomplete=1","https://api-adresse.data.gouv.fr/search/?q="+encodeURIComponent(q)+"&limit=5&autocomplete=1"];
function t(i){if(i>=u.length)return Promise.reject(new Error("x"));return fetch(u[i],{signal:sig}).then(function(r){if(!r.ok)throw 0;return r.json()}).then(function(d){return(d.features||[]).map(va)}).catch(function(e){if(e&&e.name==="AbortError")throw e;return t(i+1)})}return t(0)}
function aff(l){res=l;if(!l.length){L.hidden=true;return}L.innerHTML=l.map(function(a,i){return'<li role="option"><button type="button" data-i="'+i+'">'+h(a.name)+" <small>"+h(a.postcode+" "+a.city)+"</small></button></li>"}).join("");L.hidden=false}
function suivi(){var q=new URLSearchParams(location.search),s={};["utm_source","utm_medium","utm_campaign","utm_content","utm_term","gclid","fbclid","msclkid"].forEach(function(k){if(q.get(k))s[k]=q.get(k).slice(0,120)});s.referrer=(document.referrer||"").slice(0,200);s.page=(location.origin+location.pathname).slice(0,200);return s}
function terrain(a){if(!A)return Promise.resolve(null);return fetch(A+"/api/terrain?lat="+a.lat+"&lon="+a.lon).then(function(r){return r.ok?r.json():null}).catch(function(){return null})}
function choisir(a){sel=a;I.value=a.label;L.hidden=true;F.classList.add("ok");tp=terrain(a);ev("cgp_q_adresse_choisie",{etape:"accueil"});try{B.focus({preventScroll:true})}catch(e){}}
function go(a){if(F.classList.contains("encours"))return;F.classList.add("encours");B.disabled=true;B.innerHTML='<span class="rond"></span>Nous cherchons votre terrain…';
var t=(sel===a&&tp)?tp:terrain(a);Promise.race([t,new Promise(function(r){setTimeout(function(){r(null)},9000)})]).then(function(x){partir(a,x)})}
function partir(a,t){var S={v:1,cree:Date.now(),etape:"terrain",temps:{},infos:{},suivi:suivi(),adresse:{label:a.label,city:a.city,postcode:a.postcode,citycode:a.citycode,lat:a.lat,lon:a.lon,score:a.score}};if(t)S.terrain=t;
try{localStorage.setItem(CLE,JSON.stringify(S))}catch(e){}ev("cgp_q_adresse",{etape:"accueil",reponse:a.type||""});
var u=new URLSearchParams(location.search),k=new URLSearchParams();u.forEach(function(v,n){if(/^(utm_|gclid$|fbclid$|msclkid$)/.test(n))k.append(n,v)});var qs=k.toString();if(Q)location.href=Q+(qs?(Q.indexOf("?")<0?"?":"&")+qs:"");else location.reload()}
I.addEventListener("input",function(){clearTimeout(tm);M.textContent="";sel=null;tp=null;F.classList.remove("ok");var v=I.value.trim();if(v.length<4){L.hidden=true;return}tm=setTimeout(function(){if(ct)ct.abort();ct=window.AbortController?new AbortController():null;cherche(v,ct&&ct.signal).then(aff).catch(function(e){if(!e||e.name!=="AbortError")M.textContent="La recherche d'adresse ne répond pas, réessayez dans un instant."})},220)});
I.addEventListener("focus",function(){ev("cgp_q_etape",{etape:"accueil_adresse"})},{once:true});
L.addEventListener("click",function(e){var b=e.target.closest("button[data-i]");if(b)choisir(res[+b.getAttribute("data-i")])});
F.addEventListener("submit",function(e){e.preventDefault();if(sel)return go(sel);if(res[0])return go(res[0]);var v=I.value.trim();if(v.length<4){M.textContent="Indiquez l'adresse de votre jardin.";I.focus();return}cherche(v).then(function(l){if(l[0])go(l[0]);else M.textContent="Adresse introuvable, vérifiez-la ou choisissez-la dans la liste."}).catch(function(){M.textContent="La recherche d'adresse ne répond pas, réessayez dans un instant."})});
if("geolocation" in navigator&&window.matchMedia&&matchMedia("(pointer:coarse)").matches){G.hidden=false;G.addEventListener("click",function(){G.textContent="Localisation en cours…";navigator.geolocation.getCurrentPosition(function(p){var la=p.coords.latitude,lo=p.coords.longitude;fetch("https://data.geopf.fr/geocodage/reverse?lat="+la+"&lon="+lo+"&limit=1&index=address").then(function(r){return r.json()}).then(function(d){var f=(d.features||[])[0];if(!f)throw 0;var a=va(f);a.lat=la;a.lon=lo;ev("cgp_q_geoloc",{});go(a)}).catch(function(){M.textContent="Adresse introuvable, tapez-la simplement.";G.textContent="Je suis dans mon jardin : me localiser"})},function(){M.textContent="Position indisponible, tapez simplement votre adresse.";G.textContent="Je suis dans mon jardin : me localiser"},{enableHighAccuracy:true,timeout:10000,maximumAge:60000})})}
try{var s=JSON.parse(localStorage.getItem(CLE)||"null");if(s&&!s.id&&s.adresse){var r=document.getElementById("cglp-reprise");if(r&&Q)r.hidden=false}}catch(e){}
if(A&&Q)try{fetch(A+"/q/q.js",{mode:"no-cors"}).catch(function(){})}catch(e){}
ev("cgp_q_vue",{etape:"accueil"})})()</script>'''


# « À planter dès maintenant » si le mois en cours est un bon mois, sinon le prochain bon mois
def rendre(base='', questionnaire='', api=''):
    return CSS + f'''<div class="cglp" id="cglp-accueil">
<div class="hero">
<div class="texte">
<h1>Le diagnostic gratuit de votre <span class="v">jardin</span><span class="o">.</span></h1>
<p class="accroche">Donnez l'adresse de votre jardin. Trois minutes plus tard, vous savez quoi en faire.</p>
<form id="cglp-form" data-q="{e(questionnaire)}" data-api="{e(api)}" novalidate autocomplete="off">
<label class="vh" for="cglp-a">L'adresse de votre jardin</label>
<div class="champ"><input id="cglp-a" type="text" autocomplete="street-address" placeholder="L'adresse de votre jardin" aria-autocomplete="list" aria-controls="cglp-sug"><ul class="sug" id="cglp-sug" role="listbox" hidden></ul></div>
<p class="msg" id="cglp-msg" role="status"></p>
<button type="submit" class="cta">Lancer mon diagnostic</button>
<p class="petit">100% gratuit</p>
<button type="button" class="geo" id="cglp-geo" hidden>Je suis dans mon jardin : me localiser</button>
</form>
<a class="reprise" id="cglp-reprise" href="{e(questionnaire) or '#'}" hidden>Reprendre mon diagnostic en cours</a>
</div>
<div class="film"><video autoplay muted loop playsinline preload="auto" width="800" height="800" poster="{FILM}-poster.jpg" aria-label="Exemple sur un jardin imaginaire : le soleil, la terrasse posée lame par lame, les plantes et leur nom"><source src="{FILM}.webm" type="video/webm"><source src="{FILM}.mp4" type="video/mp4"></video></div>
</div>
<div class="atouts">
<div><i>{ICO['plante']}</i><b>Quoi planter, et quand</b><p>Des plantes choisies pour votre région, votre soleil et votre temps, avec le bon mois pour les planter.</p></div>
<div><i>{ICO['soleil']}</i><b>Le potentiel de votre jardin</b><p>Le soleil heure par heure, les vis-à-vis, les coins à valoriser : ce que votre jardin peut devenir.</p></div>
<div><i>{ICO['plan']}</i><b>Votre jardin imaginé</b><p>À partir de votre photo, nos produits posés chez vous, au bon endroit.</p></div>
<div><i>{ICO['euro']}</i><b>Le budget, chiffré</b><p>Ce que coûte chaque idée, de la plus simple à la plus ambitieuse, pour avancer à votre rythme.</p></div>
</div></div>''' + JS
