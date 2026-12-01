# Cap sur Le Havre — document de conception (rédigé par Opus)

Jeu web pédagogique en français pour apprendre les bases de la voile, avant de naviguer avec
Bruno (skipper), Marie, Martin et Thibaut. **La pédagogie passe avant le jeu.** Chaque écran
apprend une chose, la fait manipuler, puis la vérifie.

## Le bateau : « BiWi »
Voilier de croisière d'environ 12 m (39 pieds), un mât, gréement en tête (sloop), barre à roue,
moteur diesel in-bord, jupe arrière avec échelle de bain, bouée fer à cheval jaune sur le balcon
arrière, pare-battages, coque blanche. Voiles : grande voile (GV) lattée avec 2 bandes de ris,
génois sur enrouleur, spi symétrique avec tangon.

## L'équipage (guides)
| Perso | Rôle | Couleur | Ton |
|---|---|---|---|
| Bruno | skipper, oncle | `--c-bruno` bleu marine | calme, précis, donne les consignes |
| Marie | navigatrice, sécurité | `--c-marie` magenta carte | méthodique, cartes, marées, VHF |
| Martin | équipier (ado) | `--c-martin` orange | pose les questions naïves, retient des astuces mnémotechniques |
| Thibaut | équipier (plus jeune) | `--c-thibaut` vert | enthousiaste, fait les erreurs typiques |
Le joueur est « toi », le nouvel équipier. Tutoiement partout.

## Architecture technique
Un seul artifact multi-fichiers, sans librairie :
- `index.html` : coque du jeu (styles, navigation par hash, progression, composants partagés, physique).
- `data/quiz.js` : `window.CSLH_QUIZ = { <moduleId>: [questions] }`.
- `data/glossaire.js` : `window.CSLH_GLOSSAIRE = [ {terme, def, cat, module} ]`.
- `modules/<id>.js` : un fichier par module, qui appelle `CSLH.registerModule(...)`.

Ids des modules (ordre pédagogique) :
1 `bateau` · 2 `vent` · 3 `manoeuvres` · 4 `port` · 5 `bouees` · 6 `carte` · 7 `balisage` · 8 `securite`.

### Contrat d'un module
```js
CSLH.registerModule({
  id: 'vent',
  render(root, api) {           // root = <div> vide, déjà dans la page
    // construire le DOM du module dans root
    return () => { /* nettoyage : cancelAnimationFrame, removeEventListener sur window… */ };
  }
});
```
Le titre, le numéro, le guide et le badge sont déjà définis dans `index.html` (`CSLH.META`).
Un module affiche son contenu en **sections** (`api.section(root, titre)` renvoie un élément),
parle via `api.say(el, 'bruno', 'html…')`, termine par `api.quiz(el, 'vent')` qui enregistre le
score et donne le badge. Un module ne touche jamais au DOM hors de `root`.

### API partagée (`api` === `CSLH`)
- `api.h(tag, attrs, ...children)` : création d'éléments (attrs : `class`, `style`, `on:click`, `html`…).
- `api.section(root, title, {lead})` → `<section>` stylée, renvoie son corps.
- `api.say(parent, who, html)` → bulle de dialogue d'un équipier (`bruno|marie|martin|thibaut`).
- `api.callout(parent, kind, html)` : `kind` = `retenir` (à retenir), `attention`, `astuce`.
- `api.term(mot, [affiché])` → chaîne HTML d'un mot du glossaire cliquable (popover).
- `api.quiz(parent, moduleId, {questions?, title?})` : quiz standard à partir de `CSLH_QUIZ[moduleId]`.
- `api.complete(moduleId, score0to1)` : enregistre la progression (le quiz l'appelle tout seul).
- `api.store.get(key, def)` / `api.store.set(key, val)` : localStorage protégé.
- `api.colors()` : couleurs du thème lues sur les tokens CSS (pour les canvas).
- `api.setupCanvas(canvas, cssW, cssH)` → `ctx` net en haute densité (gère devicePixelRatio).
- `api.drawBoatTop(ctx, {x, y, heading, scale, boom, genoa, spi, genoaFlap, mainFlap, color})`
  dessine BiWi vu du dessus. `heading` en degrés (0 = nord = haut de l'écran), `boom` et `genoa`
  = angle de la voile par rapport à l'axe du bateau, **signé** (+ = vers tribord, − = vers bâbord).
- `api.sail` : physique (voir plus bas).
- `api.controls(parent, buttons)` : rangée de gros boutons tactiles (mobile).

### Conventions physiques (`api.sail`) — source unique de vérité
- Les directions sont en degrés vrais, 0 = nord, sens horaire. **Un vent du 270 vient de l'ouest.**
- `TWD` = d'où vient le vent. `heading` = cap du bateau.
- `twa(heading, twd)` → angle signé dans ]−180, 180]. **Positif = vent reçu par tribord = tribord amures.**
- `allure(twa)` → `{ id, nom, court }`, seuils sur |twa| :
  <40 vent debout (zone morte) · 40–50 près serré · 50–75 près (bon plein) · 75–105 travers ·
  105–135 largue · 135–165 grand largue · ≥165 vent arrière.
- `amures(twa)` → `'tribord'` ou `'bâbord'`.
- `polar(twaAbs, tws, {spi})` → vitesse en nœuds (polaire simplifiée d'un 39 pieds de croisière).
- `apparent(boatSpeed, heading, tws, twd)` → `{ aws, awa, awd }` (awa signé comme twa).
- `trim(awa)` → angle de bôme optimal, signé, toujours du côté **sous le vent** (opposé au vent).
- `beaufort(kn)` → `{ force, nom, mer }`.

## Faits nautiques de référence (vérifiés)
- Bâbord = gauche en regardant vers l'avant (feu rouge), tribord = droite (feu vert).
  Moyen mnémotechnique : le mot **« BATTERIE »** se lit de gauche à droite : BA (bâbord) à gauche, TRI (tribord) à droite.
- Feux de navigation : bâbord rouge et tribord vert (112,5° chacun), feu de poupe blanc (135°),
  feu de tête de mât blanc (225°) **seulement au moteur**.
- Zone morte : environ 40° de part et d'autre du lit du vent pour ce type de bateau.
- Lofer = se rapprocher du lit du vent. Abattre = s'en éloigner.
- Border = tirer l'écoute (voile plus dans l'axe). Choquer = relâcher.
- Virement de bord : changer d'amure en passant **face au vent** (l'étrave passe dans le vent).
  Commandes : « Paré à virer ? » — « Paré ! » — « On vire ! » (à la roue, on tourne vers le vent pour lofer).
- Empannage : changer d'amure en passant **vent arrière** (la bôme traverse brutalement) ;
  commandes « Paré à empanner ? » — « Paré ! » — « On empanne ! ». Toujours border la GV avant,
  attention aux têtes. Retenue de bôme (preventer) au vent arrière.
- Prise de ris : réduire la GV quand le vent forcit (« on prend un ris quand on y pense »).
  Ordre : se mettre au près bon plein, choquer l'écoute de GV, reprendre la balancine, choquer la
  drisse, crocher l'œillet d'amure, reprendre la drisse, border la bosse de ris, ré-border l'écoute.
- Spi : allures portantes (largue à vent arrière). Tangon côté au vent, perpendiculaire au vent apparent.
- Vent apparent = vent réel + vent de la vitesse. Au près, le vent apparent est plus fort et plus
  « en avant » que le vent réel ; au portant, plus faible.
- Règles de barre (RIPAM/COLREG) :
  - Règle 12, deux voiliers : amures différentes → **bâbord amures s'écarte** ; même amure → le
    bateau **au vent** s'écarte de celui sous le vent.
  - Règle 13 : le **rattrapant** s'écarte toujours.
  - Règle 18 : un navire à moteur s'écarte d'un voilier… **sauf** règle 9 et 10 : un voilier ne doit
    pas gêner un grand navire qui ne peut naviguer qu'en chenal (le cas au Havre) ; on traverse un
    chenal perpendiculairement et vite.
  - Moteur contre moteur : face à face chacun vient sur tribord ; en croisement, celui qui voit
    l'autre sur **son tribord** s'écarte.
  - Un voilier au moteur (voiles ou pas) est un navire à moteur.
- Balisage (région A IALA, Europe) en entrant au port : **rouge à bâbord** (cylindre, feu rouge),
  **vert à tribord** (cône, feu vert). Moyen mnémo : « en rentrant au port, le rouge à gauche ». En sortant, c'est l'inverse.
- Cardinales (on passe du côté indiqué par le nom) : voyants = 2 cônes noirs.
  Nord : pointes en haut, noir sur jaune, feu blanc scintillant continu.
  Est : pointes opposées (base contre base, forme de losange), noir-jaune-noir, 3 scintillements.
  Sud : pointes en bas, jaune sur noir, 6 scintillements + 1 éclat long.
  Ouest : pointes face à face (forme de sablier), jaune-noir-jaune, 9 scintillements.
  Mnémo : les pointes des cônes indiquent où est le noir. Feux = heures d'une horloge (E=3, S=6, O=9).
- Danger isolé : noir avec bande rouge, 2 sphères noires, feu blanc 2 éclats.
- Eaux saines : bandes verticales rouges et blanches, sphère rouge, feu blanc isophase / occulté / 1 éclat long.
- Marque spéciale : jaune, voyant en X, feu jaune.
- Échelle de Beaufort (nœuds) : 0 <1 · 1 1–3 · 2 4–6 · 3 7–10 · 4 11–16 · 5 17–21 · 6 22–27 ·
  7 28–33 · 8 34–40 · 9 41–47 · 10 48–55 · 11 56–63 · 12 ≥64. Un débutant sort jusqu'à F4, prudence F5,
  avis de grand frais à partir de F7 (BMS côte : force 7 et plus près des côtes, BMS large : force 8).
- 1 nœud = 1 mille nautique par heure = 1 852 m/h. 1 mille = 1 minute de latitude.
- Carte marine : sondes en mètres sous le **zéro des cartes** (plus basses mers). Hauteur d'eau =
  sonde + hauteur de marée. Chiffre souligné = découvrant (estran). Règle des douzièmes : la mer monte de
  1/12, 2/12, 3/12, 3/12, 2/12, 1/12 du marnage par heure de marée (approximation).
- Le Havre : marnage jusqu'à ~8 m en vives-eaux, **tenue du plein** (la pleine mer dure ~2 à 3 h),
  courants forts en baie de Seine. Toujours partir avec l'horaire des marées (SHOM / annuaire).
- Le Havre, VHF : capitainerie du port de plaisance canal **9** ; « Havre Port » (trafic, VTS) canal **12** ;
  urgence et veille canal **16** ; CROSS compétent : **CROSS Jobourg**. Téléphone urgence en mer : **196**.
- Le port de plaisance du Havre est au nord de l'entrée du port de commerce, derrière la digue Nord ;
  on entre et sort par l'avant-port partagé avec les navires de commerce : on serre la rive, on
  veille le canal 12, on ne coupe pas la route des navires.
  **Carte du jeu simplifiée : ne jamais l'utiliser pour naviguer.**
- Homme à la mer : 1) crier « Un homme à la mer ! », 2) une personne le désigne du bras sans le
  quitter des yeux, 3) lancer la bouée fer à cheval (et le feu), 4) bouton MOB du GPS, 5) manœuvre de
  retour (ex. virement sans toucher aux écoutes, puis approche au près à vitesse réduite, ou au moteur
  en faisant attention à l'hélice), 6) appel MAYDAY canal 16 si on ne le récupère pas vite.
- MAYDAY = détresse (danger grave et imminent). PAN PAN = urgence. SÉCURITÉ = info sécurité.

## Direction visuelle
L'univers d'une carte marine du SHOM : fond papier bleuté, terre ocre, magenta des cartes pour
l'accent, rouge/vert du balisage pour l'état (faux/juste). Typo titres **Barlow Condensed**
(signalétique portuaire), texte **Source Sans 3**, données instruments **JetBrains Mono**.
Gros boutons tactiles, tout fonctionne à 380 px de large. Mode sombre = « quart de nuit ».

## Règles de rédaction
- Phrases courtes, tutoiement, un concept à la fois. Toujours relier au vrai bateau et à l'équipage.
- Chaque section : explication courte → manipulation → « À retenir ».
- Les termes techniques passent par `api.term()` à leur première apparition dans un module.
- Aucun texte au-dessus de ~65 caractères de large.
