# Kit vidéo du Duc maison

Ce dossier fabrique les épisodes verticaux (9:16) du Duc maison sur votre PC : même style, mêmes graphiques, mêmes plans du jeu.

## Une seule fois

1. Installez **Node.js** (version 20 ou plus récente) depuis https://nodejs.org.
2. Dézippez `DucMaison-KitVideo-plans.zip` **dans** ce dossier. Vous devez obtenir `plans/maisons_ete/000.jpg`… (les plans du jeu pèsent 420 Mo : ils ne sont pas sur GitHub ; `tourner.bat` sait aussi les refilmer).
3. Double-cliquez sur `installer.bat`. Il installe Playwright et ffmpeg dans ce dossier (quelques minutes). Les vidéos sont calculées avec Microsoft Edge, déjà présent sous Windows.

## Mises à jour

Le kit vit sur GitHub (dépôt PublicManzano, dossier `kit-video`). `apercu.bat` et `rendre.bat` récupèrent seuls les nouveautés avant de démarrer ; `mise-a-jour.bat` le fait à la demande. Les mises à jour ne touchent jamais à `plans\`, `sorties\` ni à vos propres épisodes.

## Nouvel épisode : deux fichiers suffisent

1. Créez un dossier dans `episodes\`, par exemple `episodes\ep09-mon-episode`.
2. Déposez-y les deux fichiers envoyés par Claude : `scenario.js` et `donnees.js`.
3. Double-cliquez sur `rendre.bat` : il liste les épisodes trouvés (le plus récent en premier) et demande lequel rendre. Entrée = le plus récent. Le reste du dossier (`index.html`, `film.json`, `beats.json`) se crée tout seul.

## Les épisodes

Les épisodes sont dans `episodes/`, un dossier chacun, avec :
- `scenario.js` : **le seul fichier à modifier**. C'est la suite des scènes, avec leur texte, leur durée et leurs valeurs.
- `donnees.js` : les courbes tour par tour, si l'épisode en a.
- `index.html`, `film.json`, `beats.json` : à laisser tels quels.

| Pour… | Faire |
|---|---|
| **regarder** un épisode tout de suite | `apercu.bat ep08-duc-moral` : le navigateur s'ouvre. Espace = lecture/pause, ← → = image par image, clic = aller à ce moment. Rechargez la page (F5) après avoir modifié le scénario. |
| **fabriquer** la vidéo | `rendre.bat ep08-duc-moral` : le .mp4 et l'affiche arrivent dans `sorties\ep08-duc-moral\` |
| **filmer** un nouveau plan du jeu | `tourner.bat ville_or` (cadrages décrits dans `jeu\plans.json`) |

Lancez les .bat depuis l'explorateur (double-clic) ou depuis un terminal ouvert dans ce dossier. Sans nom d'épisode, ils listent les épisodes trouvés et demandent lequel lancer.

## Bon à savoir

- Par défaut, le rendu est rapide : 30 images par seconde, ce qui suffit pour TikTok, YouTube Shorts ou Instagram. Pour la qualité maximale (60 images par seconde), plus lente d'environ deux fois, tapez `rendre.bat ep08-duc-moral --qualite`.
- Si une scène est vide ou noire dans l'aperçu, appuyez sur F12 : la console affiche l'erreur (souvent un plan du jeu mal nommé ou une virgule oubliée dans le scénario).
- `CATALOGUE-SCENES.md` montre chaque type de scène et ses réglages.
- Le dossier `moteur/` contient le style commun. Ne le modifiez pas, sauf pour changer le style de **tous** les épisodes.
- Le dossier `jeu/` est une copie de tournage de Val-Clair (terrain affiché plus finement). L'original n'est pas touché.
