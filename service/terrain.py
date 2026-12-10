# Terrain du client à partir d'un point (adresse) : parcelle cadastrale, maison (BD TOPO) et façades.
# Données publiques IGN (licence ouverte Etalab 2.0). Utilisé par le questionnaire (aperçu « c'est bien chez vous ? »)
# et par le service si le questionnaire n'a pas pu les récupérer.
import json, math, urllib.request, urllib.parse
from shapely.geometry import Polygon, Point

UA = {'User-Agent': 'CoverGreen-Diagnostic/1.0'}
BOUSSOLE = ['nord', 'nord-est', 'est', 'sud-est', 'sud', 'sud-ouest', 'ouest', 'nord-ouest']


def _get(url, t=20):
    for k in range(2):      # un second essai si l'IGN répond mal
        try:
            with urllib.request.urlopen(urllib.request.Request(url, headers=UA), timeout=t) as r:
                return json.load(r)
        except Exception:
            if k: raise


def _anneaux(geom):
    c = geom['coordinates']
    return [p[0] for p in c] if geom['type'] == 'MultiPolygon' else [c[0]]


def parcelle(lat, lon):
    g = urllib.parse.quote(json.dumps({'type': 'Point', 'coordinates': [lon, lat]}))
    F = _get(f'https://apicarto.ign.fr/api/cadastre/parcelle?geom={g}').get('features') or []
    if not F: return None
    f = F[0]; p = f.get('properties') or {}
    ring = max(_anneaux(f['geometry']), key=len)
    return {'ring': [[round(x, 8), round(y, 8)] for x, y, *_ in ring], 'area': p.get('contenance'),
            'ref': ' '.join(str(x) for x in (p.get('code_insee'), p.get('section'), p.get('numero')) if x)}


def batiments(lat, lon, r=45):
    dlat, dlon = r / 110540, r / (111320 * math.cos(math.radians(lat)))
    url = ('https://data.geopf.fr/wfs/ows?SERVICE=WFS&VERSION=2.0.0&REQUEST=GetFeature&TYPENAMES=BDTOPO_V3:batiment&OUTPUTFORMAT=application/json'
           f'&COUNT=200&SRSNAME=EPSG:4326&BBOX={lat - dlat},{lon - dlon},{lat + dlat},{lon + dlon},urn:ogc:def:crs:EPSG::4326')
    out = []
    for f in _get(url).get('features') or []:
        p = f.get('properties') or {}
        for ring in _anneaux(f['geometry']):
            out.append({'ring': [[round(x, 8), round(y, 8), *([round(z[0], 1)] if z else [])] for x, y, *z in ring],
                        'height': p.get('hauteur'), 'floors': p.get('nombre_d_etages'), 'usage': p.get('usage_1'), 'logements': p.get('nombre_de_logements')})
    return out


def facades(ring, lat0):
    kx, ky = 111320 * math.cos(math.radians(lat0)), 110540
    pts = [(x * kx, y * ky) for x, y, *_ in ring]
    aire = sum(a[0] * b[1] - b[0] * a[1] for a, b in zip(pts, pts[1:]))      # > 0 : sens trigonométrique
    out = []
    for i, (a, b) in enumerate(zip(pts, pts[1:])):
        dx, dy = b[0] - a[0], b[1] - a[1]; L = math.hypot(dx, dy)
        if L < 1.2: continue
        nx, ny = (dy, -dx) if aire > 0 else (-dy, dx)                      # normale extérieure
        az = (math.degrees(math.atan2(nx, ny)) + 360) % 360
        out.append({'index': i, 'length': round(L, 2), 'azimuth': round(az), 'facing': BOUSSOLE[int((az + 22.5) % 360 // 45)],
                    'a': list(ring[i][:2]), 'b': list(ring[i + 1][:2])})
    return out


def terrain(lat, lon):
    """Parcelle + maison + façades + quelques chiffres pour l'aperçu. Lève une exception si rien n'est trouvé."""
    par = parcelle(lat, lon)
    kx, ky = 111320 * math.cos(math.radians(lat)), 110540
    loc = lambda r: Polygon([((x - lon) * kx, (y - lat) * ky) for x, y, *_ in r])
    bats = [b for b in batiments(lat, lon) if len(b['ring']) > 3]
    surf = lambda b: loc(b['ring']).buffer(0).area
    res = lambda b: (b.get('usage') or 'Résidentiel') == 'Résidentiel'
    maison = None; nb_res = 0
    if par:
        P = loc(par['ring']).buffer(0)
        cands = [(loc(b['ring']).buffer(0).intersection(P).area, b) for b in bats]
        cands = [c for c in cands if c[0] > 15]
        nb_res = sum(1 for a, b in cands if res(b) and a >= 40)          # plusieurs maisons sur la parcelle : terrain partagé
        # la maison : le plus gros bâtiment de la parcelle, en privilégiant le résidentiel (un abri ou un garage passe après) ;
        # jamais une cabane de quelques m² quand un vrai bâtiment est là
        if cands: maison = max(cands, key=lambda c: c[0] * (1.0 if res(c[1]) else 0.3) * (1.0 if surf(c[1]) >= 25 else 0.1))[1]
    if not maison and bats:
        # rien sur la parcelle : le bâtiment d'au moins 25 m² le plus proche du point de l'adresse (une maison, pas un abri)
        proches = [b for b in bats if surf(b) >= 25] or bats
        maison = min(proches, key=lambda b: loc(b['ring']).distance(Point(0, 0)))
        if loc(maison['ring']).distance(Point(0, 0)) > 25: maison = None
    if not par and maison:
        # le point de l'adresse tombe souvent sur le trottoir ou l'entrée : on prend la parcelle sous la maison la plus proche
        rp = loc(maison['ring']).buffer(0).representative_point()
        try: par = parcelle(lat + rp.y / ky, lon + rp.x / kx)
        except Exception: par = None
    if not par and not maison: raise ValueError('terrain introuvable')
    out = {'parcel': par, 'building': None, 'facades': [], 'apercu': {}}
    if maison:
        out['building'] = {'ring': maison['ring'], 'height': maison.get('height') or 6, 'floors': maison.get('floors'), 'logements': maison.get('logements')}
        # immeuble : plusieurs logements (BD TOPO) ; le questionnaire demande alors l'étage de la terrasse
        lg, et = maison.get('logements') or 0, maison.get('floors') or 0
        out['immeuble'] = bool(lg >= 3 or (lg >= 2 and et >= 4))
        out['facades'] = facades(maison['ring'], lat)
    if par:
        Pp = loc(par['ring']).buffer(0); M = loc(maison['ring']).buffer(0) if maison else None
        j = Pp.difference(M.buffer(0.3)) if M is not None else Pp        # même calcul que diag.py : même surface partout
        a = {'parcelle_m2': round(Pp.area), 'jardin_m2': round(j.area)}
        # maison douteuse : introuvable, minuscule ou hors de la parcelle ; le questionnaire demande alors de bien vérifier
        if M is None or M.area < 30 or M.intersection(Pp).area < 0.5 * M.area: a['maison_douteuse'] = True
        # terrain partagé (copropriété, résidence) : le questionnaire demande la surface du jardin privatif
        if out.get('immeuble') or nb_res >= 3 or (nb_res >= 2 and Pp.area > 2500): a['terrain_partage'] = True
        if M is not None and j.area > 5:
            c, m = j.centroid, M.centroid
            az = (math.degrees(math.atan2(c.x - m.x, c.y - m.y)) + 360) % 360
            a['jardin_cote'] = BOUSSOLE[int((az + 22.5) % 360 // 45)]          # où se trouve l'essentiel du jardin par rapport à la maison
        out['apercu'] = a
    return out


if __name__ == '__main__':
    import sys
    r = terrain(float(sys.argv[1]), float(sys.argv[2]))
    print(json.dumps({k: (v if k == 'apercu' else bool(v)) for k, v in r.items()}, ensure_ascii=False), r['building'] and r['building']['height'])
