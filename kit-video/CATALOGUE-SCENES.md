# Catalogue des scènes

Chaque scène de `scenario.js` a une `duree` (en secondes) et un `visuel`, qui donne son type. Les autres champs dépendent du type.
Dans les textes, `|` passe à la ligne. Un exemple de chaque type se trouve dans `episodes/modele/scenario.js` (aperçu : `apercu.bat modele`).

| Type | Image | Champs |
|---|---|---|
| `jeu` | ![](catalogue/jeu.png) | `jeu` : nom d'un plan du dossier `plans/`<br>`texte` : légende en bas<br>`zoom` : `[début, fin]`, travelling avant, par ex. `[1.0, 1.1]` |
| `titre` | ![](catalogue/titre.png) | `texte` (en majuscules), `sous_texte` (or) |
| `texte` | ![](catalogue/texte.png) | `texte` (grand), `sous_texte` (couleur accent) |
| `barres` | ![](catalogue/barres.png) | `texte` : titre<br>`barres` : liste de `{ nom, valeur }`. `repere: true` = la référence (trait pointillé, à mettre en premier), `duc: true` = mise en avant<br>`min`, `max` : échelle<br>`unite` : facultatif<br>`conclusion` |
| `tours` | ![](catalogue/tours.png) | Une grandeur tour par tour, lue dans `donnees.js > TOURS`.<br>`donnee` : `pop`, `moral`, `tresor`…<br>`series` : 1 ou 2 noms de séries<br>`noms` : la légende<br>`nouvelles` : séries qui se dessinent pendant la scène<br>`max`, `graduations`, `T` : dernier tour<br>`zone`, `zone_nom` : bande des N derniers tours<br>`texte`, `sous_texte`, `conclusion` |
| `cartes` | ![](catalogue/cartes.png) | `texte`<br>`cartes` : 2 ou 3 `{ titre, lignes: [...] }`. Une ligne qui commence par `+` s'affiche en vert, par `−` en rouge |
| `duojeu` | ![](catalogue/duojeu.png) | `jeux` : `[plan du haut, plan du bas]`<br>`noms`, `details` : texte sous chaque plan<br>`texte` : titre<br>`zoom_cadre` : 1.25 par défaut |
| `regle` | ![](catalogue/regle.png) | `texte`, `valeur` (affiché « N or »), `sous_texte` |
| `generation` | ![](catalogue/generation.png) | Schéma de l'apprentissage. `phase` : `jouer`, `classer`, `garder`, `enfants`, `boucle`, `secousse`, `iles` ou `es` (stratégies d'évolution)<br>`texte`, `sous_texte` |
| `cerveau` | ![](catalogue/cerveau.png) | Schéma du cerveau. `mode` : `entrees`, `sorties`, `formule` ou `reseau`<br>`texte`, `sous_texte` |
| `schema` | ![](catalogue/schema.png) | Schémas animés. `mode: 'note'` : `lignes` = liste de `{ nom, or, moral, note }` (or et moral entre 0 et 1), deux barres multipliées → la note.<br>`mode: 'iles'` : deux îles de Ducs (or / moral). `ponts: true` : un pont, des parents traversent et des enfants croisés (moitié or, moitié bleu) apparaissent ; `ponts_debut`, `legende_mix` : texte de la légende.<br>`rattrape: true` : niveau du meilleur Duc de chaque île, l'île « moral » monte (`niveaux: [île or, départ île moral, arrivée]`, entre 0 et 1), ses Ducs deviennent croisés ; `rattrape_debut`<br>`noms` : noms des deux îles<br>`texte`, `sous_texte`, `conclusion` |
| `jeuanim` | ![](catalogue/jeuanim.png) | Plan du jeu + animations posées dessus. `jeu`, `zoom`, `texte` (carte en haut, `texte_y` pour la déplacer), `sous_texte` (bandeau sombre, `sous_y`).<br>`effets` : liste, chacun avec `debut` / `fin` (s) ; positions en fractions de l'image `[x, y]` :<br>`{ type: 'neige' }` · `{ type: 'pieces', de, vers: [...], n }` (pièces qui volent) · `{ type: 'moral', sens: '+' ou '-', points: [...], texte }` (bulles qui montent ou descendent) · `{ type: 'etiquette', point, texte, couleur, dy }` · `{ type: 'compteur', point, nom, de, a, unite }` (« salaire 3,5 → 1,5 »).<br>`tours` accepte aussi `hivers: true` (bandes bleues sur les hivers). |
| `fin` | ![](catalogue/fin.png) | `jeu` : plan de fond<br>`texte` (petit, or), `sous_texte` (grand) |

D'autres types existent dans `moteur/film.js`, utilisés par les premiers épisodes (`courbes`, `courbe`, `moral`, `saisons`, `circuit`, `economie`…). Ils ont besoin de données propres à leur épisode : voir l'épisode 5 pour `courbes`.

## Plans du jeu disponibles

`atelier`, `bucherons`, `champs_automne`, `depart_groupe`, `grenier`, `hiver`, `maisons_ete`, `manoir_hiver`, `marche`, `nuit`, `nuit_hiver`, `taverne`, `village_vide`, `ville_moral`, `ville_or`, `ville_or_proche`.

Pour en filmer un autre, décrivez-le dans `jeu/plans.json`, puis lancez `tourner.bat <nom>`. Le fichier `jeu/plans.json` décrit 27 cadrages, dont certains ne sont pas encore filmés : `ferme`, `automne`, `large`, `chemin`, `manoir`, `foret`…
