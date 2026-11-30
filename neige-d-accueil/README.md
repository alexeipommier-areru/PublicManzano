# Neige d'accueil (version Android de NeigeDeBureau)

Un **fond d'écran animé** pour Android 8 ou plus récent : de la neige qui tombe derrière tes icônes, et une petite scène enneigée en haut de l'écran avec des lutins, un sapin, des bonshommes de neige, un yeti et le père Noël. Ta photo actuelle peut rester en fond.

Fichier à installer : `NeigeDAccueil.apk` (0,9 Mo), version 1.4.

**Version 1.4** (installe-la par-dessus la précédente) :
- **Lits.** Chaque lutin a son lit (lampe de chevet, oreiller, couverture de sa couleur). À 22 h, ils bâillent, se couchent et ronflent (« Zzz »), la couverture monte et descend quand ils respirent. À 7 h 30, ils se lèvent et la suite du matin commence. Ceux qui étaient sur les icônes se téléportent à leur lit. Ça se désactive avec l'interrupteur « Lits » dans l'appli.
- **Logo selon la saison.** L'icône de l'appli dans le tiroir d'applis suit le thème choisi : flocon (hiver), citrouille (automne), coucher de soleil à la plage (été), fleur de cerisier (printemps). En mode *Automatique*, elle change avec le mois. Android met parfois quelques secondes à rafraîchir l'icône.
- **Plus d'animations**, sur la bande de neige et, pour la plupart, sur les icônes : *ange de neige* (ils se couchent, battent des bras et laissent un creux dans la neige), *jonglage* avec des boules de neige, *longue-vue* pour regarder les étoiles, *saltos arrière*, *pirouette* sur la glace, *flocons attrapés avec la langue*, *bâillement*. En plus :
  - **Feu de camp** : 2 ou 3 lutins s'accroupissent autour du feu avec des brochettes de chamallows qui dorent (parfois ils les brûlent) ;
  - **Bonnet envolé** : une rafale emporte le bonnet d'un lutin, qui court après en pleine course-poursuite ;
  - **Vent et froid** : les lutins se penchent dans le vent, et frissonnent en soufflant de la buée pendant les tempêtes de flocons.
- **Retiré** : plus de lutins qui se baissent, rampent ou rapetissent. Là où il y a peu de place entre deux icônes, ils restent debout (leur tête passe derrière l'icône du dessus), et ils se téléportent d'une icône à l'autre s'ils n'ont pas la place de sauter.
- Deux boutons de plus dans *Déclencher maintenant* : **Feu de camp** et **Bonnet envolé**.

**Version 1.3** :
- **Passages étroits.** Pour aller d'une icône à l'autre sans la place de sauter, les lutins se téléportent dans des étincelles. (Dans la 1.3 ils se baissaient aussi, rampaient ou rapetissaient : retiré dans la 1.4.)
- **Icônes rondes.** Les lutins marchent sur l'arrondi : leur corps suit la pente, ils ralentissent en montée et vont plus vite en descente.
- **Le matin.** Ils dorment jusqu'à 7 h 30, puis se lèvent : ils s'étirent (« Ahh »), se lavent la figure dans une bassine et remettent leur bonnet. De 7 h 38 à 8 h, ils prennent le petit-déjeuner à une table à nappe à carreaux, avec chocolat chaud fumant et croissants. Ceux qui étaient sur les icônes reviennent par téléportation.


**Version 1.2** : la neige (ou les feuilles, les pétales…) se pose sur le haut de tes icônes et widgets, et les lutins sautent d'icône en icône. Voir « Neige sur mes icônes » plus bas. Chaque nouvel APK s'installe **par-dessus** l'ancien (bouton *Mettre à jour*) : tes réglages et ta photo sont gardés.


**Version 1.1** : corrige la fermeture immédiate de l'appli à l'ouverture (v1.0). Installe-la par-dessus, sans désinstaller. Si une erreur se produit encore, l'appli l'affiche à la réouverture avec un bouton **Copier** : colle le texte dans la discussion.

## Nouveautés v1.6 : mise à jour depuis GitHub

Dans l'appli, section *Mise à jour* : au lancement (si tu es en ligne) elle regarde la dernière version publiée sur GitHub (dépôt `alexeipommier-areru/neige-d-accueil`, **public**). S'il y en a une plus récente, un bouton « Mettre à jour » télécharge l'APK et lance l'installation par-dessus (réglages gardés). La première fois, Android demande d'autoriser l'appli à installer des applis. Le bouton « Vérifier les mises à jour » force la vérification.
Pour publier une version : compiler, puis dans le dépôt, dossier `neige-d-accueil/update/`, remplacer `NeigeDAccueil.apk` et mettre dans `version.txt` le numéro de version (1re ligne) puis les nouveautés. L'appli lit ces deux fichiers directement (pas de « release » GitHub nécessaire). La clé de signature (`outils/debug.keystore`) n'est pas dans le dépôt : sans elle Android refuse la mise à jour.

## Nouveautés v1.5 : fond animé par saison, décors sur les icônes, widget

**Fond « image thématique animée »** (réglage *Fond*). Trois choix : image thématique (par défaut), ta photo, ou l'ancien ciel de nuit simple. L'image est dessinée par l'appli, une par saison, avec ses animations : hiver (village sous l'aurore, cheminées qui fument, fenêtres éclairées), automne (grosse lune, maison hantée, moulin, chauves-souris, citrouilles), été (coucher de soleil sur la mer, phare au faisceau tournant, voilier, mouettes, île aux palmiers), printemps (collines fleuries, cerisiers, moulin, cerf-volant, papillons, arc-en-ciel). Elle suit le thème choisi (ou la saison en mode automatique).

**Décors autour de mes icônes** (interrupteur dans *Fond*, marche avec la photo aussi). Une fois les icônes repérées (calibrage), chaque icône devient une fenêtre : cadre, volets, rebord avec un décor de saison (glaçons, citrouille et toile d'araignée, bouée et étoile de mer, jardinière de fleurs), halo de lumière la nuit. Entre voisines d'une même rangée, des guirlandes (lumières qui clignotent, lanternes, fanions, fleurs). D'une rangée à la suivante, des toboggans avec un passager qui glisse (traîneau, feuille, canard, coccinelle). Tout dépend des icônes en place : si tu les déplaces, refais le repérage.

**Widget « Neige d'accueil »** (appui long sur l'accueil > Widgets). Il affiche la batterie (niveau, charge, température, courant instantané), ce que consomme l'appli aujourd'hui (temps d'affichage, part du temps passée à calculer, ms par image, mémoire) et cinq boutons : Pause, Éco (12 images/s et moitié moins de flocons), images/s (15/24/30), saison, Surprise (déclenche un événement). Toucher le titre ouvre les réglages. Il se met à jour tant que l'accueil est visible. La consommation est mesurée en temps de calcul, pas en mAh : Android ne donne pas la consommation par appli sans autorisation spéciale.

Captures 16 à 20.

## Pourquoi un fond d'écran animé, et pas une appli « au démarrage » ?
Sur Android, une appli normale ne peut pas dessiner derrière les icônes de l'écran d'accueil. Seul un **fond d'écran animé** le peut. Il a deux avantages :
- **Android le relance tout seul après un redémarrage.** Il n'y a pas besoin d'un lancement au démarrage, ni d'une notification permanente.
- **Il ne consomme rien quand on ne le voit pas.** Quand l'écran est éteint ou qu'une appli est ouverte, l'animation s'arrête complètement.

## Installer (5 minutes)
1. **Copie `NeigeDAccueil.apk` sur le téléphone**, par exemple en te l'envoyant par mail, par Google Drive ou par câble USB. Ouvre-le ensuite depuis l'appli *Fichiers* (dossier *Téléchargements*).
2. **Autorise l'installation.** Android affiche « Pour votre sécurité, votre téléphone n'est pas autorisé à installer des applis inconnues provenant de cette source ». Touche **Paramètres**, active **Autoriser cette source**, puis reviens en arrière et touche **Installer**.
   - Si **Play Protect** affiche « Appli non reconnue » ou propose de l'analyser, choisis **Plus de détails** puis **Installer quand même**. C'est normal pour une appli qui ne vient pas du Play Store.
3. **Ouvre « Neige d'accueil »** (icône flocon). Un aperçu animé s'affiche.
4. **Mets ta photo** : touche **Choisir ma photo…** et prends la photo de ton fond d'écran actuel dans ta galerie. Si tu ne l'as plus, garde le *Ciel de nuit dessiné*.
5. Touche **❄ Activer le fond d'écran**, puis **Définir le fond d'écran**. Selon le téléphone, Android demande aussi s'il faut l'appliquer à l'*écran d'accueil* ou à l'*écran d'accueil et l'écran de verrouillage*.

Pour changer un réglage plus tard, rouvre l'appli : les changements s'appliquent tout de suite au fond d'écran.

Si le bouton *Activer* ne fait rien sur ton téléphone, passe par **Paramètres > Fond d'écran (et style) > Fonds d'écran animés > Neige d'accueil**.

## Neige sur mes icônes (calibrage, une seule fois)
Un fond d'écran ne voit pas les icônes posées dessus. On les lui montre une fois, en 3 étapes :
1. Dans l'appli, section *Neige et lutins sur mes icônes*, touche **1. Passer le fond en rose**. L'appli t'emmène sur l'accueil, qui devient rose uni pendant 2 minutes.
2. **Fais une capture d'écran** (Marche + Volume bas en même temps).
3. Reviens dans l'appli, touche **2. Choisir cette capture d'écran** et prends la capture dans la galerie. L'appli affiche le nombre d'icônes et de widgets trouvés, et l'aperçu montre leurs silhouettes.

Ensuite, la neige s'accumule sur le haut arrondi des icônes et sur le dessus des widgets. Une partie des lutins saute (vol magique en cloche) de la bande vers les icônes, et d'une icône à l'autre. Ils s'y assoient, dansent et y font la sieste. Les batailles, constructions et cadeaux restent sur la bande.

- À refaire si tu déplaces des icônes ou des widgets. Pour revenir à la bande seule, touche **Oublier mes icônes**.
- Cela ne vaut que pour la **page d'accueil où tu as pris la capture**. Sur les autres pages, et sur l'écran de verrouillage, la neige des icônes et les lutins perchés sont masqués. Si ton lanceur n'indique pas au fond d'écran quelle page est affichée, ils restent visibles partout.

## Ce que ça fait
- **Neige** : les flocons tombent sur tout l'écran (petits et lents au loin, plus gros et rapides devant). Le vent varie et des rafales passent de temps en temps. Sur une photo claire, chaque flocon a une ombre légère pour rester visible.
- **La scène des lutins** est une bande de neige où la neige s'entasse, avec les lutins dessus. Par défaut elle est à 22 % de la hauteur, c'est-à-dire dans le ciel libre juste au-dessus de tes widgets. Tu peux la déplacer avec le curseur *Hauteur de la scène*.
- **Lutins** (3 par défaut, de 0 à 6) : ils se promènent, discutent avec des bulles (cœur, note, étoile, cadeau…), s'assoient au bord les jambes dans le vide, font des glissades et dansent. Ils font des **batailles de boules de neige**, abrités derrière une petite muraille qu'ils construisent et qui s'effrite sous les impacts. Quand le père Noël ou une étoile filante passe, ils lèvent la tête et font coucou. La nuit (22 h – 7 h), ils dorment dans leurs lits.
- **Constructions** : bonshommes de neige et igloos (la porte s'éclaire le soir), construits à plusieurs quand il y a assez de neige. Il y en a 3 au maximum, et les plus anciens fondent pour laisser la place.
- **Sapin** « menthe » comme sur le PC, avec guirlande, lumières qui scintillent et étoile qui tourne.
- **Événements**, toutes les 40 à 100 secondes environ :
  - le père Noël et ses rennes, qui lâchent un cadeau que les lutins courent ouvrir (confettis) ;
  - une étoile filante ;
  - une rafale de vent qui soulève la neige ;
  - une tempête de flocons ;
  - une aurore boréale ;
  - la visite du **yeti**, qui sort de la neige, fait coucou, éternue, lance une boule à un lutin et se fait câliner.
- **Toucher** (sur un espace vide de l'écran d'accueil) : tapoter un lutin le fait sauter, et tapoter un bonhomme de neige le fait saluer. Ailleurs, les flocons s'écartent, et sur la bande de neige un petit nuage de poudreuse s'envole.
- **Neige en bas de l'écran** : elle s'entasse aussi derrière la barre de recherche Google. Tu peux la désactiver.
- **Thèmes** :
  - **Hiver** (par défaut) ;
  - **Automne** : feuilles, citrouilles, sorcière, fantôme, chauves-souris ;
  - **Été** : sable, bulles, châteaux de sable, mouettes, crabe, feu d'artifice ;
  - **Printemps** : pétales, œufs, cloches, lapin, arc-en-ciel ;
  - **Automatique** : change selon le mois.
- **Défilement** : sur le ciel de nuit, les montagnes bougent un peu quand tu changes de page.
- **Bouton Déclencher maintenant** et **mode démo** (4× plus vite), pour tout voir sans attendre.

## Batterie
- L'animation tourne à 24 images par seconde par défaut. Tu peux choisir 15 pour économiser, ou 30 pour plus de fluidité.
- Elle passe automatiquement à 12 images par seconde quand l'**économiseur de batterie** est activé.
- Le dessin passe par la carte graphique, et le fond (photo ou ciel) n'est préparé qu'une seule fois.
- Rien ne tourne quand l'écran est éteint ou qu'une appli recouvre l'accueil.
- L'appli ne demande aucune permission : ni internet, ni stockage, ni démarrage automatique. La photo choisie est copiée dans l'espace privé de l'appli.

## Captures (rendu de la scène, simulé sur PC)
- `captures/01-ciel-de-nuit.png` : écran entier avec le fond « ciel de nuit », le père Noël et une aurore.
- `captures/02-sur-ta-photo.png` : la scène posée sur ta photo, au-dessus de tes widgets. Ta capture d'écran a servi de fond ; sur le téléphone, tes icônes restent par-dessus.
- `captures/03-bataille-yeti-dodo.png` : une bataille avec murailles, le yeti, un lutin qui dort et un autre qui fait la fête.
- `captures/04-themes.png` : automne, été et printemps.
- `captures/05-au-fil-du-temps.png` : 4 instants pris toutes les 2 minutes, sans rien forcer.
- `captures/06-neige-sur-icones.png` : neige sur les icônes et lutins perchés (positions des icônes reproduites à la main d'après ta capture).
- `captures/07-icones-au-fil-du-temps.png` : 3 instants espacés de 2 min 30.
- `captures/08-capture-rose-exemple.png` : à quoi ressemble la capture de calibrage.
- `captures/09-lever-et-petit-dejeuner.png` : à 7 h 30 le lever et la toilette, à 7 h 40 le petit-déjeuner.
- `captures/10-plafond-bas.png` : des lutins sur les icônes (capture de la 1.3, où ils se baissaient et rampaient : ce n'est plus le cas dans la 1.4).
- `captures/11-lits.png` : la nuit, les lutins dans leurs lits (un lit est vide, un lutin bâille).
- `captures/12-animations.png` : de gauche à droite, ange de neige, jonglage, longue-vue, salto, pirouette et flocons attrapés.
- `captures/13-feu-de-camp.png` : feu de camp et chamallows.
- `captures/14-bonnet-envole.png` : le bonnet emporté par le vent.
- `captures/15-logos-par-saison.png` : les 4 logos de l'appli (hiver, automne, été, printemps).

## Limites connues
- **Pas encore testé sur un vrai téléphone** : il n'y avait pas d'émulateur Android dans mon environnement. L'APK est correctement construit et signé, et la scène a tourné 10 minutes simulées dans chaque thème sans erreur. La première installation reste donc le vrai test : dis-moi si quelque chose cloche, avec une capture si possible.
- Les icônes sont repérées par une capture d'écran (voir plus haut), pas en direct : si tu les déplaces, il faut refaire le calibrage.
- Les tapotements dépendent du lanceur. Celui de Google (Pixel) les transmet. Sur d'autres lanceurs, il se peut que rien ne se passe au toucher.

## Compiler soi-même
- **Avec Android Studio** : ouvre le dossier `NeigeAndroid/`, puis lance *Build > Build APK(s)*. Le projet est en Kotlin, avec minSdk 26 et targetSdk 34.
- **Sans Android Studio** (Ubuntu ou Debian) : lance `./build-sans-studio.sh`. Les paquets nécessaires sont indiqués en tête du script. La clé de signature de debug est dans `outils/debug.keystore` : garde-la pour que les futures versions s'installent par-dessus sans désinstaller.
- **Aperçus sur PC** : le dossier `outils/apercus/` permet de dessiner la scène en PNG sans téléphone, grâce à une petite couche de dessin AWT.
- Les sources sont aussi regroupées dans `NeigeDAccueil-sources.zip`.
