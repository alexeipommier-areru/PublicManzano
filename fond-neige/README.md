# Fond neige (page d'accueil)

Le fond animé de la [page d'accueil](../index.html) : la même scène que l'appli Android
[Neige d'accueil](../neige-d-accueil/) (et que le programme Windows NeigeDeBureau), qui tourne dans le navigateur
derrière la page. Neige qui tombe et s'entasse, lutins, sapin, bonshommes de neige, père Noël, yeti, aurores,
décor de saison dessiné (village sous l'aurore, maison hantée, phare au coucher du soleil, collines fleuries).

La neige se pose aussi **sur le haut des cadres de la page**, et les lutins y sautent, comme sur les icônes du
téléphone. Un clic dans le ciel écarte les flocons, un clic sur un lutin le fait sauter.

## Réglages

Le bouton ❄ en bas à droite ouvre le panneau. Les réglages restent dans le navigateur (localStorage), rien n'est
envoyé nulle part.

| Réglage | Ce que ça fait |
| --- | --- |
| Fond animé | Coupe tout et remet le fond fixe de la page. Coupé d'office si le système demande moins d'animations. |
| Saison | Automatique (selon le mois), hiver, automne, été, printemps. |
| Flocons | Légers, normaux ou beaucoup (feuilles, sable ou pétales selon la saison). |
| Lutins, taille des lutins | De 0 à 6 lutins, petits, moyens ou grands. |
| Hauteur de la scène | Où court la bande de neige des lutins. Automatique : dans le ciel sur grand écran, en bas sur téléphone. |
| Décor de saison | Le décor dessiné, sinon le simple ciel de nuit avec ses montagnes. |
| Neige sur les cadres, guirlandes des cadres | La neige et les lutins sur les cadres de la page ; les fenêtres, guirlandes et toboggans de l'appli autour d'eux. |
| Sapin, neige en bas, événements, dodo la nuit, mode démo | Comme dans l'appli. |
| Images par seconde | 15, 24 ou 30. |
| Déclencher maintenant | Père Noël, étoile filante, rafale, tempête, ciel en fête, visiteur, feu de camp, bonnet envolé. |

L'animation s'arrête quand l'onglet est caché. Si les images coûtent trop cher à dessiner, la netteté repasse
toute seule en simple densité.

## Comment c'est fait

- `neige.js` : **généré**, ne pas modifier à la main. C'est le code Kotlin de l'appli (`Scene.kt`, `Art.kt`,
  `Backdrop.kt`, `Config.kt`, `Gfx.kt`, `Calib.kt`) compilé en JavaScript avec Kotlin/JS. Le dessin passe par
  `kotlin/src/web/WebGfx.kt`, qui fait pour un canvas du navigateur ce que `AndroidGfx.kt` fait sur le téléphone.
  `kotlin/src/web/Main.kt` est ce que la page voit de la scène (`FondNeige`).
- `kotlin/src/shims/` : `java.util.Random` (le même générateur que Java, donc les mêmes décors tirés au sort) et
  `java.util.Calendar`, qui n'existent pas en JavaScript.
- `fond.js` : le canvas derrière la page, la boucle d'animation, le repérage des cadres et le panneau de réglages.
- `build.sh` : reconstruit `neige.js`. Il copie les fichiers de la scène depuis `../neige-d-accueil/`, leur applique
  trois petites retouches pour le web (taille des lutins plafonnée sur grand écran, nombre de flocons selon la
  surface, `java.util.Random`), compile avec Gradle et compacte avec terser. Il faut Java 17+, Gradle 8 et
  (facultatif) Node. Quand l'appli Android change, relancer `./build.sh` suffit pour que la page suive.

## Captures

`captures/` : hiver (lutins sur les cadres), automne, été, printemps, le panneau de réglages et un téléphone.
