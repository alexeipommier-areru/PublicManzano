#!/usr/bin/env python3
"""Génère les pages des installations du village (garage.html, sport.html, …) et les archives .zip de la médiathèque.
Usage : python3 manzaville/build_pages.py   (depuis la racine du dépôt ; ajouter --zips pour refaire les archives)"""
import os, sys, zipfile, html

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
OUT = os.path.dirname(os.path.abspath(__file__))
REPO = "https://github.com/alexeipommier-areru/PublicManzano"
APK = REPO + "/raw/main/neige-d-accueil/update/NeigeDAccueil.apk"

# id, nom, dossier, type d'accroche, texte, étiquettes, lien à jouer, notes, (archive : dossiers inclus)
PROJETS = {
 "208-gt": dict(nom="208 GT Racing", dossier="208-gt", jouer="../208-gt/", tags=["Jeu", "Course", "3D"],
   texte="Un jeu de course en 3D au volant d'une Peugeot 208 GT : carrière sur plusieurs circuits, contre-la-montre avec fantôme, arrêts aux stands, rivalités avec les autres pilotes, succès et émission TV d'avant-course.",
   note="Au clavier ou avec les pédales tactiles. Le modèle 3D pèse 15 Mo : le premier chargement prend un moment.", code="208-gt"),
 "ligne-de-tir": dict(nom="Ligne de Tir", dossier="ligne-de-tir", jouer="../ligne-de-tir/", tags=["Jeu de cartes", "Biathlon", "Pixel art"],
   texte="Ouvre des paquets, collectionne les biathlètes et les pays avec leurs finitions rares, remplis l'album et relève les quêtes. Les mini-jeux (stand de tir, ski, quiz, combos, solitaire) font gagner des cartouches pour acheter de nouveaux paquets.",
   note="Ta progression reste enregistrée dans ton navigateur.", code="ligne-de-tir",
   liens=[("Boutique", "../ligne-de-tir/#shop"), ("Album", "../ligne-de-tir/#album"), ("Quêtes", "../ligne-de-tir/#quests"), ("Stand de tir", "../ligne-de-tir/#range/tir"), ("Ski", "../ligne-de-tir/#range/ski"), ("Quiz", "../ligne-de-tir/#range/quiz"), ("Combos", "../ligne-de-tir/#range/combo"), ("Solitaire", "../ligne-de-tir/#range/sol")]),
 "cap-sur-le-havre": dict(nom="Cap sur Le Havre", dossier="cap-sur-le-havre", jouer="../cap-sur-le-havre/", tags=["Jeu", "Voile", "Quiz"],
   texte="Apprends la voile à bord de BiWi, au départ du Havre : le vent, le balisage, les manœuvres, et un quiz pour vérifier ce que tu as retenu.", note="", code="cap-sur-le-havre"),
 "randos-le-havre": dict(nom="Randos autour du Havre", dossier="randos-le-havre", jouer="../randos-le-havre/", libelle_jouer="Ouvrir la carte", tags=["Carte", "Randonnée", "Normandie"],
   texte="Une carte de 26 tracés de randonnée autour du Havre, d'Étretat à Fécamp et jusqu'à la Seine, avec un itinéraire d'une traite Le Havre – Cap d'Antifer – Étretat (environ 39 km). Fond IGN, filtres par zone, distance et dénivelé.",
   note="Les tracés viennent de contributeurs Decathlon Outdoor et du Havre Seine Métropole ; deux liaisons sont calculées avec OpenStreetMap. À vérifier avant de partir.", code="randos-le-havre"),
 "empire-ski": dict(nom="Ski Empire Idle", dossier="empire-ski", jouer="../empire-ski/", tags=["Jeu idle", "Clicker", "Ski"],
   texte="Vends des paires de skis, investis dans moniteurs, fartage, téléskis et canons à neige, puis étends ton empire de la boutique jusqu'au multivers. Nouvelles saisons, projets, événements et succès.",
   note="Jeu idle : la station travaille même quand tu n'es pas là. Sauvegarde dans ton navigateur.", code="empire-ski"),
 "val-clair": dict(nom="Chroniques de Val-Clair", dossier="val-clair", jouer="../val-clair/", tags=["Stratégie", "Gestion", "Médiéval fantastique"],
   texte="Tu hérites d'un hameau oublié au pied du mont Brûlard. Fais-le grandir jusqu'à la cité : place maisons, fermes, forges et tavernes, répartis le travail de tes villageois, explore, commerce, relève les quêtes et défends la ville au fil des saisons.",
   note="À jouer sur ordinateur, à la souris et au clavier. Trois emplacements de sauvegarde dans ton navigateur.", code="val-clair"),
 "neige": dict(nom="Neige d'accueil", dossier="neige-d-accueil", jouer=None, tags=["Appli Android", "Kotlin"],
   texte="Un fond d'écran animé pour Android : de la neige derrière les icônes, des lutins qui se promènent, des décors qui changent avec les saisons et un widget. Les lutins de ce village sont ses cousins.",
   note="Installe l'APK sur Android (autorise les sources inconnues). Mise à jour intégrée.", apk=APK, code="neige-d-accueil", archive=None),
 "fond-neige": dict(nom="Le fond animé web", dossier="fond-neige", jouer="../liste.html", tags=["Web", "Kotlin/JS"],
   texte="La scène de Neige d'accueil compilée en JavaScript : c'est le fond de neige de la page en liste, avec son panneau de réglages (saison, flocons, lutins…).",
   note="", code="fond-neige", libelle_jouer="Voir en action"),
}

PAGES = [
 dict(id="garage", titre="Le garage", sous="Ici on bichonne la 208", projets=["208-gt"], couleur="#d9453a",
      intro="Le garage de Jean-Marc : une 208 rouge garée devant, une pile de pneus et le néon allumé. Entre, le moteur tourne."),
 dict(id="sport", titre="La salle de sport", sous="Biathlon et mini-jeux", projets=["ligne-de-tir"], couleur="#f2a14a",
      intro="Ça soulève de la fonte à la fenêtre, mais ici on s'entraîne surtout au tir et au ski : le stand de tir, le slalom et le quiz de biathlon."),
 dict(id="port", titre="Le petit port", sous="Un voilier au bout du ponton", projets=["cap-sur-le-havre", "randos-le-havre"], couleur="#2f7fc9",
      intro="BiWi t'attend au bout du ponton. Le vent est bon : on apprend la voile, du Havre jusqu'au large. Sur le quai, une carte des sentiers de la côte d'Albâtre pour ceux qui préfèrent marcher."),
 dict(id="remontee", titre="La remontée mécanique", sous="Jusqu'au sommet et plus haut", projets=["empire-ski"], couleur="#c8341f",
      intro="La télécabine monte vers la montagne. En haut, une station à bâtir, des skis à vendre et un empire à étendre."),
 dict(id="chateau", titre="Le château", sous="Val-Clair, hameau devenu cité", projets=["val-clair"], couleur="#4a5fa6",
      intro="Du haut de la butte, le donjon veille sur le village. C'est ici que commencent les Chroniques de Val-Clair."),
 dict(id="atelier", titre="L'atelier des lutins", sous="Fait main, avec de la neige dedans", projets=["neige", "fond-neige"], couleur="#2f8f5a",
      intro="Les lutins fabriquent des cadeaux, et aussi les fonds d'écran. Passe voir leur atelier : l'appli Android et sa version web."),
]

CSS = """
:root{color-scheme:dark}
*{box-sizing:border-box}
body{margin:0;min-height:100vh;color:#eef4ff;font-family:"Trebuchet MS",system-ui,sans-serif;line-height:1.5;
 background:linear-gradient(#0d1740,#1d2d6b 38%,#3a4b8f)}
main{position:relative;z-index:1;max-width:960px;margin:0 auto;padding:22px 16px 60px}
a{color:inherit}
.back{display:inline-block;margin:0 0 14px;text-decoration:none;font-weight:700;background:rgba(255,255,255,.12);padding:6px 14px;border-radius:999px}
.back:hover,.back:focus-visible{background:#ffd23f;color:#3a2308;outline:none}
.hero{padding:22px 26px;border-radius:22px;background:linear-gradient(180deg,rgba(26,40,92,.96),rgba(17,28,70,.96));box-shadow:0 8px 0 rgba(0,0,0,.28),0 18px 40px rgba(0,0,0,.35);margin-bottom:26px;border-top:6px solid var(--c)}
.hero small{color:var(--c);font-weight:800;letter-spacing:.12em;text-transform:uppercase;font-size:.78rem;filter:brightness(1.5)}
h1{margin:4px 0 8px;font-size:clamp(28px,5vw,44px);line-height:1.05}
.hero p{margin:0;max-width:62ch;color:#cfd9f5}
.card{padding:20px 24px;border-radius:20px;background:linear-gradient(180deg,rgba(30,46,104,.96),rgba(20,32,78,.96));box-shadow:0 7px 0 rgba(0,0,0,.28),0 14px 30px rgba(0,0,0,.3);margin:0 0 24px;border-top:5px solid var(--c)}
h2{margin:0 0 6px;font-size:1.55rem}
.tag{display:inline-block;margin:0 6px 6px 0;padding:1px 10px;border-radius:999px;background:rgba(255,255,255,.12);font-size:.8rem;font-weight:700}
.note{color:#a9b8e0;font-size:.9rem}
.row{display:flex;flex-wrap:wrap;gap:10px;margin-top:14px}
.btn{display:inline-block;text-decoration:none;font-weight:800;padding:9px 18px;border-radius:999px;color:#3a2308;background:linear-gradient(#ffe066,#f2a81a);box-shadow:0 4px 0 #a56a00,0 8px 14px rgba(0,0,0,.3)}
.btn.alt{color:#eef4ff;background:linear-gradient(#4f64a8,#364a88);box-shadow:0 4px 0 #1f2c5a,0 8px 14px rgba(0,0,0,.3)}
.btn:hover,.btn:focus-visible{filter:brightness(1.1);outline:none}.btn:active{transform:translateY(3px)}
.minis{display:flex;flex-wrap:wrap;gap:8px;margin-top:10px}.minis a{font-size:.88rem;text-decoration:none;padding:4px 12px;border-radius:12px;background:rgba(255,255,255,.1)}.minis a:hover{background:rgba(255,255,255,.25)}
footer{margin-top:30px;color:#a9b8e0;font-size:.85rem}
"""
RETRO = """
body{background:linear-gradient(#1b0f3a,#2b1a5e 40%,#3d2477);}
.hero{border-top-color:#ff4fa3;background:linear-gradient(180deg,#2b1a5e,#1d1245);font-family:"Courier New",monospace}
h1{font-family:"Courier New",monospace;text-transform:uppercase;letter-spacing:.04em;color:#7ff0ff;text-shadow:0 0 12px #2fb5ad,3px 3px 0 #ff4fa3}
.shelf{display:grid;grid-template-columns:repeat(auto-fill,minmax(270px,1fr));gap:22px}
.tape{border-radius:12px;padding:16px;color:#2a2038;background:linear-gradient(135deg,#ffd23f,#ff9ec9);box-shadow:0 7px 0 #1a0f3a,0 14px 24px rgba(0,0,0,.4);display:flex;flex-direction:column;gap:8px}
.tape:nth-child(2n){background:linear-gradient(135deg,#7ff0ff,#9fffd0)}.tape:nth-child(3n){background:linear-gradient(135deg,#ff9ec9,#c9a8ff)}
.tape .label{background:#fff8e1;border-radius:6px;padding:8px 10px;font-family:"Courier New",monospace;border:2px solid #2a2038}
.tape h2{font-size:1.1rem;margin:0;color:#2a2038;text-transform:uppercase}
.tape .reels{display:flex;justify-content:space-between;align-items:center;background:#2a2038;border-radius:8px;padding:6px 14px}
.tape .reels i{width:26px;height:26px;border-radius:50%;background:radial-gradient(circle,#2a2038 0 5px,#fff8e1 6px 8px,#2a2038 9px);border:3px solid #fff8e1;animation:spin 4s linear infinite}
.tape .reels b{flex:1;height:4px;margin:0 10px;background:repeating-linear-gradient(90deg,#fff8e1 0 6px,transparent 6px 12px)}
.tape .btn{text-align:center;background:linear-gradient(#ff4fa3,#d9306f);color:#fff;box-shadow:0 4px 0 #7a1442}
.tape .btn.alt{background:linear-gradient(#2a2038,#1a0f3a);box-shadow:0 4px 0 #000}
.tape p{margin:0;font-size:.88rem}.tape .meta{font-weight:800;font-size:.8rem}
@keyframes spin{to{transform:rotate(360deg)}}
@media (prefers-reduced-motion:reduce){.tape .reels i{animation:none}}
"""

def mo(n):
    return "%.1f Mo" % (n / 1048576) if n >= 1048576 else "%d Ko" % max(1, round(n / 1024))

def zipdir(pid, p):
    dossier = p["dossier"]
    src = os.path.join(ROOT, dossier)
    dst = os.path.join(OUT, "telechargements", dossier + ".zip")
    os.makedirs(os.path.dirname(dst), exist_ok=True)
    if os.path.exists(dst) and "--zips" not in sys.argv:
        return os.path.getsize(dst)
    skip = {".git", ".gradle", "build", "node_modules"}
    with zipfile.ZipFile(dst, "w", zipfile.ZIP_DEFLATED, compresslevel=9) as z:
        for base, dirs, files in os.walk(src):
            dirs[:] = [d for d in dirs if d not in skip]
            for f in sorted(files):
                if f.endswith(".apk"): continue
                fp = os.path.join(base, f)
                z.write(fp, os.path.join(dossier, os.path.relpath(fp, src)))
    return os.path.getsize(dst)

SIZES = {}
for pid, p in PROJETS.items():
    SIZES[pid] = zipdir(pid, p)

def e(s): return html.escape(s, quote=True)

def head(titre, couleur, extra_css=""):
    return f"""<!doctype html>
<html lang="fr">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>{e(titre)} · Manzaville</title>
<style>{CSS}{extra_css}</style>
</head>
<body style="--c:{couleur}">
<main>
<a class="back" href="./">← Retour à Manzaville</a>
"""

TAIL = """<footer>Les lutins sont ceux de <a href="../neige-d-accueil/">Neige d'accueil</a> · <a href="https://github.com/alexeipommier-areru/PublicManzano">le code sur GitHub</a></footer>
</main>
<script src="../fond-neige/neige.js"></script>
<script src="../fond-neige/fond.js"></script>
</body>
</html>
"""

def carte(pid):
    p = PROJETS[pid]
    b = []
    if p.get("jouer"): b.append(f'<a class="btn" href="{p["jouer"]}">▶ {e(p.get("libelle_jouer", "Jouer"))}</a>')
    if p.get("apk"): b.append(f'<a class="btn" href="{p["apk"]}">⬇ L\'APK Android</a>')
    b.append(f'<a class="btn alt" href="telechargements/{p["dossier"]}.zip" download>Télécharger les sources ({mo(SIZES[pid])})</a>')
    b.append(f'<a class="btn alt" href="{REPO}/tree/main/{p["dossier"]}">Le code</a>')
    tags = "".join(f'<span class="tag">{e(t)}</span>' for t in p["tags"])
    mini = ""
    if p.get("liens"):
        mini = '<p class="note" style="margin-top:12px">Ou va directement à :</p><div class="minis">' + "".join(f'<a href="{u}">{e(n)}</a>' for n, u in p["liens"]) + "</div>"
    note = f'<p class="note">{e(p["note"])}</p>' if p.get("note") else ""
    return f'<section class="card px"><h2>{e(p["nom"])}</h2><div>{tags}</div><p>{e(p["texte"])}</p>{note}{mini}<div class="row">{"".join(b)}</div></section>\n'

for pg in PAGES:
    h = head(pg["titre"], pg["couleur"])
    h += f'<header class="hero px"><small>{e(pg["sous"])}</small><h1>{e(pg["titre"])}</h1><p>{e(pg["intro"])}</p></header>\n'
    h += "".join(carte(pid) for pid in pg["projets"]) + TAIL
    open(os.path.join(OUT, pg["id"] + ".html"), "w", encoding="utf-8").write(h)

# médiathèque : une cassette par projet, téléchargeable séparément
h = head("La médiathèque", "#2fb5ad", RETRO)
h += '<header class="hero px"><small>Salle des téléchargements · ouvert tous les jours</small><h1>Médiathèque</h1><p>Un rayonnage de cassettes : chaque projet se télécharge séparément, avec ses sources. Les jeux se lancent aussi directement depuis leur installation.</p></header>\n<div class="shelf">\n'
for pid, p in PROJETS.items():
    page = next((g["id"] + ".html" for g in PAGES if pid in g["projets"]), "./")
    liens = []
    if p.get("apk"): liens.append(f'<a class="btn" href="{p["apk"]}">⬇ APK Android (1,2 Mo)</a>')
    liens.append(f'<a class="btn{" alt" if p.get("apk") else ""}" href="telechargements/{p["dossier"]}.zip" download>⬇ Sources · {mo(SIZES[pid])}</a>')
    liens.append(f'<a class="btn alt" href="{page}">Voir la fiche</a>')
    h += f'<article class="tape px"><div class="reels"><i></i><b></b><i></i></div><div class="label"><h2>{e(p["nom"])}</h2><div class="meta">{e(" · ".join(p["tags"]))}</div></div><p>{e(p["texte"][:150].rsplit(" ", 1)[0])}…</p>{"".join(liens)}</article>\n'
h += "</div>\n" + TAIL
open(os.path.join(OUT, "mediatheque.html"), "w", encoding="utf-8").write(h)
print("pages ok;", {k: mo(v) for k, v in SIZES.items()})
