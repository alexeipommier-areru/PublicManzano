// Quiz de « Cap sur Le Havre » : 12 questions par module.
// { q, choices, answer (index 0-based de la bonne réponse), explain, who? }
window.CSLH_QUIZ = {
  "bateau": [
    {
      "q": "Quelle partie du bateau se trouve à <b>l'avant</b> ?",
      "choices": [
        "L'étrave",
        "La poupe",
        "Le safran",
        "La jupe"
      ],
      "answer": 0,
      "explain": "L'étrave est la pointe avant de la coque, celle qui fend l'eau. La poupe est l'arrière, et le safran est aussi à l'arrière, sous l'eau."
    },
    {
      "q": "Thibaut : « Je regarde vers l'avant. Le côté gauche du bateau, il s'appelle comment ? »",
      "choices": [
        "Tribord",
        "Bâbord",
        "La poupe",
        "Le safran"
      ],
      "answer": 1,
      "who": "thibaut",
      "explain": "Bâbord est le côté gauche en regardant vers l'avant, tribord le côté droit. Bâbord a un feu rouge, tribord un feu vert."
    },
    {
      "q": "Martin retient le mot <b>BATTERIE</b>. Que veut dire « BA » ?",
      "choices": [
        "Bas, en dessous",
        "Bateau, à l'avant",
        "Bâbord, à gauche",
        "Balancine, à droite"
      ],
      "answer": 2,
      "who": "martin",
      "explain": "On lit BATTERIE de gauche à droite : BA pour bâbord, à gauche, puis TRI pour tribord, à droite. Retenir le mot évite de se tromper."
    },
    {
      "q": "Quel est le rôle principal du <b>safran</b> ?",
      "choices": [
        "Tenir le mât",
        "Empêcher le bateau de se coucher",
        "Recueillir l'eau de pluie",
        "Diriger le bateau"
      ],
      "answer": 3,
      "explain": "Le safran est une plaque immergée à l'arrière. Quand on tourne la barre ou la roue, il oriente le bateau. C'est la quille qui empêche de se coucher."
    },
    {
      "q": "Un <b>gréement dormant</b> est un ensemble de câbles qui restent fixes pendant la navigation. Lequel en fait partie ?",
      "choices": [
        "Le hauban",
        "La drisse",
        "L'écoute",
        "La balancine"
      ],
      "answer": 0,
      "explain": "Le gréement dormant tient le mât en permanence : haubans, étai, pataras. Le gréement courant, drisses, écoutes et balancines, sert à régler les voiles."
    },
    {
      "q": "Thibaut veut monter au mât en s'agrippant à un <b>hauban</b>. Que lui dit Bruno ?",
      "choices": [
        "Vas-y, c'est le plus solide",
        "Non : on monte au mât assis sur une chaise, hissé par une drisse",
        "Monte directement par le roof",
        "Accroche-toi à la bôme"
      ],
      "answer": 1,
      "who": "bruno",
      "explain": "Les haubans tiennent le mât sur les côtés. On peut s'y tenir en avançant sur le pont, mais on ne les escalade pas : pour monter au mât, on s'assoit sur une chaise de mât, hissée au winch par une drisse."
    },
    {
      "q": "Quel est le rôle d'un <b>taquet</b> ?",
      "choices": [
        "Lever la voile",
        "Protéger la coque au ponton",
        "Bloquer une amarre ou une écoute",
        "Indiquer le cap"
      ],
      "answer": 2,
      "explain": "Le taquet est une pièce métallique fixée au pont. On y fait quelques tours et un nœud pour bloquer un cordage. Le pare-battage, lui, protège la coque au ponton."
    },
    {
      "q": "Marie borde l'écoute de génois au <b>winch</b>. Quel geste est dangereux ?",
      "choices": [
        "Faire quelques tours sur le tambour, puis tirer",
        "Garder la main libre sur la manivelle",
        "Tourner la manivelle régulièrement",
        "Mettre les doigts entre le cordage et le winch"
      ],
      "answer": 3,
      "who": "marie",
      "explain": "Un cordage sous tension peut coincer et arracher les doigts. On fait quelques tours, on tire, et on garde les doigts loin du tambour."
    },
    {
      "q": "Quelle est la différence entre la <b>coque</b> et la <b>quille</b> ?",
      "choices": [
        "La coque est la carcasse qui flotte, la quille est une pièce lourde sous elle",
        "Ce sont deux noms pour la même pièce",
        "La quille est au-dessus du pont",
        "La coque est le mât"
      ],
      "answer": 0,
      "explain": "La coque forme la carcasse et flotte. La quille est une pièce lourde fixée dessous : elle donne la stabilité et empêche le bateau de se coucher."
    },
    {
      "q": "Martin : « On dit qu'on est au <b>cockpit</b>. C'est quoi exactement ? »",
      "choices": [
        "La cabine fermée sous le pont",
        "L'espace ouvert à l'arrière où l'on barre et manœuvre",
        "Le compartiment du moteur",
        "La partie la plus à l'avant"
      ],
      "answer": 1,
      "who": "martin",
      "explain": "Le cockpit est l'espace ouvert à l'arrière. On y barre, on y règle les voiles, et on s'y tient en navigation. Le moteur est dans un compartiment à part."
    },
    {
      "q": "Pour descendre dans la cabine de BiWi, par quoi passe-t-on ?",
      "choices": [
        "Un hublot",
        "Une filière",
        "Une descente, un escalier étroit",
        "Un balcon avant"
      ],
      "answer": 2,
      "explain": "La descente est l'escalier étroit qui relie le cockpit à la cabine. On y descend face au bateau, une main sur une poignée. Le hublot ne sert qu'à éclairer et aérer."
    },
    {
      "q": "Thibaut, sur le pont mouillé : « Je me tiens à quoi, si je dois avancer ? »",
      "choices": [
        "Aux winchs",
        "Aux écoutes",
        "Aux drisses",
        "Aux mains courantes et aux haubans"
      ],
      "answer": 3,
      "who": "thibaut",
      "explain": "Les mains courantes et les haubans sont solides et faits pour se tenir. Les filières retiennent une chute mais ne sont pas des poignées. On ne s'accroche jamais à une voile ou à un cordage : ils bougent."
    }
  ],
  "vent": [
    {
      "q": "Quel est l'angle approximatif de la <b>zone morte</b> de part et d'autre du lit du vent ?",
      "choices": [
        "10°",
        "40°",
        "180°",
        "90°"
      ],
      "answer": 1,
      "explain": "Dans la zone morte, environ 40° de part et d'autre du lit du vent, les voiles ne se gonflent plus. Pour repartir, il faut abattre."
    },
    {
      "q": "Qu'est-ce que le <b>lit du vent</b> ?",
      "choices": [
        "La direction vers laquelle souffle le vent",
        "La vitesse du vent en nœuds",
        "La direction d'où vient le vent",
        "La couleur du ciel au lever"
      ],
      "answer": 2,
      "explain": "Le lit du vent est la direction d'où vient le vent. Un bateau qui pointe droit dedans ne peut plus avancer à la voile."
    },
    {
      "q": "Thibaut : « Je lofe, je me rapproche du lit du vent, et la grand-voile claque. C'est normal ? »",
      "choices": [
        "Non, c'est un bon réglage",
        "Oui, c'est la vitesse maximale",
        "Non, la voile doit toujours claquer",
        "Oui, c'est le signe qu'on lofe trop : la voile faseye"
      ],
      "answer": 3,
      "who": "thibaut",
      "explain": "Quand on lofe trop, les voiles faseyent : elles claquent au vent. Il faut abattre un peu, ou border, pour qu'elles se gonflent à nouveau."
    },
    {
      "q": "Quelle est la différence entre <b>lofer</b> et <b>abattre</b> ?",
      "choices": [
        "Lofer, c'est se rapprocher du lit du vent, abattre c'est s'en éloigner",
        "Lofer, c'est s'éloigner du vent, abattre c'est se rapprocher",
        "Lofer, c'est border, abattre c'est choquer",
        "Ce sont deux mots pour la même manœuvre"
      ],
      "answer": 0,
      "explain": "Lofer, c'est se rapprocher du lit du vent. Abattre, c'est s'en éloigner. Border et choquer, eux, concernent l'écoute, c'est autre chose."
    },
    {
      "q": "Martin : « Bruno crie « Borde ! ». Qu'est-ce que je fais ? »",
      "choices": [
        "Je relâche l'écoute",
        "Je tire sur l'écoute pour rapprocher la voile de l'axe du bateau",
        "Je descends la voile",
        "Je mets le moteur"
      ],
      "answer": 1,
      "who": "martin",
      "explain": "Border, c'est tirer sur l'écoute : la voile se rapproche de l'axe du bateau et se remplit mieux au près. Choquer est l'inverse."
    },
    {
      "q": "Une voile <b>faseye</b> au près. Quel est le bon réflexe ?",
      "choices": [
        "Lâcher l'écoute complètement",
        "Monter sur le balcon arrière",
        "Border ou abattre un peu pour la remplir",
        "Ne rien faire, c'est normal"
      ],
      "answer": 2,
      "explain": "Une voile qui faseye n'est pas assez remplie : on la borde ou on abat un peu, pour qu'elle reprenne du vent et tienne sa forme."
    },
    {
      "q": "Marie : « À quoi servent les <b>penons</b> collés sur la voile ? »",
      "choices": [
        "À décorer le bateau",
        "À mesurer la vitesse",
        "À signaler un danger aux autres bateaux",
        "À voir comment passe le vent sur la voile"
      ],
      "answer": 3,
      "who": "marie",
      "explain": "Les penons sont de petits rubans. Quand ils volent bien vers l'arrière des deux côtés, le flux est propre et la voile est bien réglée."
    },
    {
      "q": "Au près, le <b>vent apparent</b> est, par rapport au vent réel :",
      "choices": [
        "Plus fort et plus en avant",
        "Plus faible et plus en arrière",
        "Identique",
        "Nul"
      ],
      "answer": 0,
      "explain": "Le vent apparent est la somme du vent réel et du vent créé par la vitesse. Au près, il est plus fort et plus en avant : c'est lui que reçoivent les voiles."
    },
    {
      "q": "Martin : « Au portant, le vent me semble plus faible que la météo. Pourquoi ? »",
      "choices": [
        "Le vent réel a changé",
        "Le vent apparent est plus faible : le bateau va dans le sens du vent",
        "Les penons sont cassés",
        "Le bateau ralentit"
      ],
      "answer": 1,
      "who": "martin",
      "explain": "Au portant, le bateau fonce dans le sens du vent : le vent créé par sa vitesse s'oppose au vent réel, donc le vent ressenti est plus faible. Au près, c'est l'inverse."
    },
    {
      "q": "Bruno : « On ne peut pas aller droit au but, il faut <b>louvoyer</b>. Ça veut dire quoi ? »",
      "choices": [
        "Naviguer droit vers le vent",
        "Tourner sur place",
        "Avancer au près en zigzaguant d'un bord à l'autre",
        "Naviguer uniquement au moteur"
      ],
      "answer": 2,
      "who": "bruno",
      "explain": "Impossible d'aller directement dans le lit du vent : on fait des bords successifs, à gauche puis à droite, pour remonter vers sa destination."
    },
    {
      "q": "Au près, à quelle distance du lit du vent navigue BiWi environ ?",
      "choices": [
        "Environ 135°",
        "Environ 180°",
        "Environ 90°",
        "Environ 50 à 75°"
      ],
      "answer": 3,
      "explain": "Au près (bon plein), BiWi navigue à environ 50 à 75° du lit du vent. En dessous de 40°, c'est la zone morte, où les voiles ne se remplissent plus."
    },
    {
      "q": "Thibaut : « Le vent arrive pile de côté. C'est quelle allure, le travers ? »",
      "choices": [
        "Vent arrivant de côté, à environ 90°",
        "Vent dans le nez, à 0°",
        "Vent à 45° de l'avant",
        "Vent dans le dos, à 180°"
      ],
      "answer": 0,
      "who": "thibaut",
      "explain": "Au travers, le vent arrive perpendiculairement au bateau, vers 90°. C'est souvent une allure rapide et confortable pour les voiles."
    }
  ],
  "manoeuvres": [
    {
      "q": "Quelles sont les commandes, dans l'ordre, pour un <b>virement de bord</b> ?",
      "choices": [
        "« On vire ! », « Paré ! », « Paré à virer ? »",
        "« Paré ! », « On vire ! », « Paré à virer ? »",
        "« Paré à virer ? », « Paré ! », « On vire ! »",
        "« On vire ! », « Paré à virer ? », « Paré ! »"
      ],
      "answer": 2,
      "explain": "Le barreur demande « Paré à virer ? », l'équipage répond « Paré ! » quand tout est prêt, et le barreur lance « On vire ! ». Personne ne bouge avant ce dernier ordre."
    },
    {
      "q": "Pendant un <b>virement de bord</b>, l'étrave passe :",
      "choices": [
        "Vent arrière",
        "Au largue",
        "Au travers",
        "Face au vent"
      ],
      "answer": 3,
      "explain": "Le virement fait passer l'étrave dans le lit du vent, et les voiles changent de côté. Pour l'empannage, c'est vent arrière."
    },
    {
      "q": "Martin : « Pourquoi Bruno crie « Attention aux têtes ! » pendant un <b>empannage</b> ? »",
      "choices": [
        "Parce que la bôme traverse brutalement l'axe du bateau",
        "Parce qu'il pleut",
        "Parce que le moteur va démarrer",
        "Parce que la voile va tomber"
      ],
      "answer": 0,
      "who": "martin",
      "explain": "Vent arrière, la bôme passe d'un bord à l'autre d'un coup et peut frapper la tête. Il faut border la grand-voile avant de changer de bord."
    },
    {
      "q": "Avant un <b>empannage</b>, quelle précaution est la plus importante ?",
      "choices": [
        "Lâcher la barre",
        "Border la grand-voile avant de changer de bord",
        "Choquer toute l'écoute",
        "Ne rien prévoir"
      ],
      "answer": 1,
      "explain": "En bordant la grand-voile, on réduit la violence du passage de la bôme. Une retenue de bôme limite aussi son mouvement au vent arrière."
    },
    {
      "q": "Bruno veut prendre un ris. Quelle est la première étape ?",
      "choices": [
        "Choquer la drisse",
        "Border la bosse de ris",
        "Se mettre au près bon plein",
        "Mettre le moteur"
      ],
      "answer": 2,
      "who": "bruno",
      "explain": "On se met au près bon plein pour alléger la voile. Ensuite : choquer l'écoute, reprendre la balancine, choquer la drisse, crocher l'œillet d'amure, reprendre la drisse, border la bosse de ris, puis ré-border l'écoute."
    },
    {
      "q": "Bruno : « Le vent monte. Quand prend-on un ris ? »",
      "choices": [
        "Seulement quand il pleut",
        "Jamais, c'est trop long",
        "Quand on est déjà au port",
        "Dès que le vent forcit, avant d'être trop gîté"
      ],
      "answer": 3,
      "who": "bruno",
      "explain": "On prend un ris tôt, avant que la gîte devienne forte. Une grand-voile réduite est plus facile à tenir, et le bateau reste maniable."
    },
    {
      "q": "Le <b>spi</b> s'utilise sur quelles allures ?",
      "choices": [
        "Au portant : grand largue et vent arrière",
        "Au près serré",
        "Au travers seulement",
        "Uniquement au moteur"
      ],
      "answer": 0,
      "explain": "Le spi est une voile légère et ample pour les allures portantes. Au près, il ne sert à rien : il ne se gonfle pas."
    },
    {
      "q": "Thibaut : « Le tangon, il est où, exactement ? »",
      "choices": [
        "Côté sous le vent, parallèle au vent apparent",
        "Côté au vent, perpendiculaire au vent apparent",
        "Au-dessus du mât",
        "Dans le cockpit"
      ],
      "answer": 1,
      "who": "thibaut",
      "explain": "Le tangon est côté au vent, perpendiculaire au vent apparent. Il tient le point d'amure du spi, qui se gonfle de l'autre côté."
    },
    {
      "q": "Martin est au génois pendant le virement. Quand Bruno crie « On vire ! », il doit :",
      "choices": [
        "Border l'ancienne écoute à fond",
        "Attendre que le vent tourne",
        "Lâcher l'ancienne écoute et reprendre la nouvelle quand la voile passe",
        "Quitter le cockpit"
      ],
      "answer": 2,
      "who": "martin",
      "explain": "Pendant le virement, le génois passe d'un bord à l'autre. On lâche l'ancienne écoute, on laisse passer la voile, puis on reprend la nouvelle pour la border de l'autre côté."
    },
    {
      "q": "Avant d'empanner, quelle annonce Bruno fait-il ?",
      "choices": [
        "« Paré à virer ? »",
        "« On tourne ! »",
        "« Attention les filets ! »",
        "« Paré à empanner ? »"
      ],
      "answer": 3,
      "who": "bruno",
      "explain": "Pour un empannage, on annonce « Paré à empanner ? », puis « Paré ! », puis « On empanne ! ». Chacun répond à son poste avant d'agir."
    },
    {
      "q": "Qu'est-ce qu'une <b>retenue de bôme</b> ?",
      "choices": [
        "Un cordage qui limite le débattement de la bôme au vent arrière",
        "Une voile de secours",
        "Un câble qui tient le mât",
        "Un système d'ancrage"
      ],
      "answer": 0,
      "explain": "La retenue de bôme relie la bôme à un point fixe du bateau. Au vent arrière, elle limite son mouvement et réduit le risque d'empannage involontaire."
    },
    {
      "q": "Marie : « Avant toute manœuvre, quelle est la règle de base ? »",
      "choices": [
        "Regarder la voile en permanence",
        "Annoncer la manœuvre à voix haute, et ne pas rester dans l'axe de la bôme ou du génois",
        "Rester à l'avant",
        "Laisser faire le vent"
      ],
      "answer": 1,
      "who": "marie",
      "explain": "Une manœuvre se prépare à voix haute, pour que chacun sache ce qui va se passer. Et on évite de rester sur la trajectoire de la bôme ou du génois."
    }
  ],
  "port": [
    {
      "q": "Au port de plaisance du Havre, on sort en général :",
      "choices": [
        "À la voile, dès le ponton",
        "En dérivant",
        "Par le chenal, sans regarder",
        "Au moteur, par l'avant-port partagé avec les cargos"
      ],
      "answer": 3,
      "explain": "Le port de plaisance du Havre est derrière la digue nord. On entre et on sort par l'avant-port, partagé avec les navires de commerce, et on sort généralement au moteur."
    },
    {
      "q": "Thibaut doit appeler la capitainerie du port de plaisance. Quel canal VHF ?",
      "choices": [
        "Canal 9",
        "Canal 16",
        "Canal 12",
        "Canal 70"
      ],
      "answer": 0,
      "who": "thibaut",
      "explain": "La capitainerie du port de plaisance répond sur le canal 9. Le canal 12 sert à « Havre Port » pour le trafic, et le canal 16 à l'urgence et à la veille."
    },
    {
      "q": "Quel canal VHF écoute-t-on pour le trafic de « Havre Port » ?",
      "choices": [
        "Canal 6",
        "Canal 12",
        "Canal 9",
        "Canal 16"
      ],
      "answer": 1,
      "explain": "« Havre Port » diffuse le trafic et les informations sur le canal 12. Dans l'avant-port, on l'écoute pour savoir si un grand navire arrive."
    },
    {
      "q": "Un grand navire ne peut naviguer que dans le chenal. Selon la règle 9, le voilier doit :",
      "choices": [
        "Passer devant lui en le coupant",
        "Accélérer pour le doubler",
        "Ne pas le gêner, et traverser le chenal perpendiculairement, vite",
        "Rester au milieu du chenal"
      ],
      "answer": 2,
      "who": "marie",
      "explain": "Un navire qui ne peut pas quitter le chenal est prioritaire. On ne le gêne pas : on traverse le chenal en ligne droite, perpendiculairement, et on dégage vite."
    },
    {
      "q": "Thibaut : « Pour traverser le chenal, je longe dedans, c'est plus court, non ? »",
      "choices": [
        "Oui, c'est la bonne méthode",
        "Oui, si on est seul",
        "Oui, si le moteur tourne",
        "Non, on traverse perpendiculairement et on ne s'attarde pas"
      ],
      "answer": 3,
      "who": "thibaut",
      "explain": "Longer le chenal, c'est gêner les grands navires. On le traverse droit, perpendiculairement, et on dégage vite."
    },
    {
      "q": "À quoi servent les <b>pare-battages</b> ?",
      "choices": [
        "À protéger la coque contre les pontons et les quais",
        "À recueillir l'eau",
        "À tenir le mât",
        "À signaler le bateau"
      ],
      "answer": 0,
      "explain": "Les pare-battages sont des boudins gonflés suspendus le long de la coque. Au ponton, ils évitent que la coque frotte et s'abîme."
    },
    {
      "q": "Bruno : « Pour accoster, quelle amarre on pose en premier ? »",
      "choices": [
        "Aucune, on s'accroche à la main",
        "Une amarre de travers ou avant, qui retient le bateau",
        "L'amarre la plus longue, sur le balcon arrière",
        "Une bouée fer à cheval"
      ],
      "answer": 1,
      "who": "bruno",
      "explain": "On commence par une amarre de travers ou une amarre avant, pour que le bateau ne dérive pas. Ensuite, on en ajoute les autres."
    },
    {
      "q": "Une <b>amarre</b>, c'est :",
      "choices": [
        "Une voile",
        "Un instrument de mesure",
        "Un cordage qui retient le bateau au ponton",
        "Un feu de navigation"
      ],
      "answer": 2,
      "explain": "Les amarres retiennent le bateau au ponton. On les fixe aux taquets et on les règle selon la marée, qui fait monter et descendre le bateau."
    },
    {
      "q": "Martin : « On navigue de nuit au moteur. Quel feu allumer en tête de mât ? »",
      "choices": [
        "Le feu rouge seulement",
        "Le feu de poupe jaune",
        "Aucun feu",
        "Le feu de tête de mât blanc"
      ],
      "answer": 3,
      "who": "martin",
      "explain": "Au moteur, le voilier est un navire à moteur : il montre le feu de tête de mât blanc, à 225°. Les feux de côté et le feu de poupe restent allumés."
    },
    {
      "q": "Un <b>ponton</b> est :",
      "choices": [
        "Une plateforme flottante le long de laquelle on amarre",
        "Un chenal dragué",
        "Un cordage",
        "Un feu de signal"
      ],
      "answer": 0,
      "explain": "Le ponton monte et descend avec la marée. C'est pour cela que les amarres doivent être réglées pour suivre ce mouvement."
    },
    {
      "q": "Marie : « Pourquoi vérifier les marées avant de partir du Havre ? »",
      "choices": [
        "Pour choisir la couleur de la voile",
        "Le marnage est important, et les courants sont forts en baie de Seine",
        "Pour le goûter",
        "Il n'y a pas de marée au Havre"
      ],
      "answer": 1,
      "who": "marie",
      "explain": "Au Havre, le marnage atteint environ 8 m en vives-eaux, et la tenue du plein ne dure que 2 à 3 h. On part avec l'horaire des marées, consulté dans l'annuaire."
    },
    {
      "q": "Dans l'avant-port, un navire de commerce arrive vite derrière vous. Que fait-on ?",
      "choices": [
        "On s'arrête au milieu du chenal",
        "On accélère pour passer devant",
        "On serre la rive, on veille le canal 12, et on ne coupe pas sa route",
        "On appelle le CROSS"
      ],
      "answer": 2,
      "who": "bruno",
      "explain": "L'avant-port est partagé. On reste près de la rive, on écoute le canal 12 pour suivre les mouvements, et on ne coupe jamais la route d'un navire de commerce."
    }
  ],
  "bouees": [
    {
      "q": "En entrant au port, une <b>bouée latérale rouge</b> doit être laissée :",
      "choices": [
        "À bâbord",
        "Au centre du chenal",
        "À tribord",
        "Par-dessus"
      ],
      "answer": 0,
      "explain": "En région A, en entrant au port, le rouge est à bâbord, à gauche. Pour retenir : « en rentrant au port, le rouge à gauche »."
    },
    {
      "q": "Thibaut : « La rouge est à ma gauche et la verte à ma droite, en entrant. Je suis bien placé ? »",
      "choices": [
        "Non, il faut l'inverse en entrant",
        "Oui, c'est la bonne configuration en entrant",
        "Oui, mais seulement de jour",
        "Non, les couleurs ne servent à rien"
      ],
      "answer": 1,
      "who": "thibaut",
      "explain": "En entrant, le rouge est à bâbord et le vert à tribord. En sortant, c'est l'inverse : le rouge se retrouve à tribord."
    },
    {
      "q": "Une bouée se trouve juste dans le lit du vent, devant vous. Pour la laisser à bâbord, il faut :",
      "choices": [
        "Foncer dessus au moteur",
        "Attendre qu'elle bouge",
        "Louvoyer pour la contourner en la gardant du bon côté",
        "Naviguer vent arrière"
      ],
      "answer": 2,
      "explain": "Une bouée au vent ne se rejoint pas en ligne droite : on tire des bords, et on choisit celui qui permet de la laisser du bon côté."
    },
    {
      "q": "En louvoyant vers une bouée, quel bord faut-il tirer ?",
      "choices": [
        "Toujours le bord à bâbord",
        "Le bord où il y a le plus de bateaux",
        "Le bord qui va le plus vite, sans regarder",
        "Le bord qui rapproche le plus de la bouée, puis on vire à la limite de la route"
      ],
      "answer": 3,
      "explain": "On tire le bord qui rapproche de la bouée, et on vire dès qu'on atteint la limite de la route au près. Bien virer au bon moment fait gagner du temps."
    },
    {
      "q": "Pourquoi un bateau file-t-il souvent plus vite au travers ou au largue qu'au près ?",
      "choices": [
        "Les voiles travaillent mieux, sans être serrées : la poussée est plus efficace",
        "Le vent est plus fort au largue",
        "Le bateau pèse moins",
        "La gîte baisse"
      ],
      "answer": 0,
      "explain": "Au travers et au largue, les voiles ne sont pas serrées vers l'axe. Elles poussent mieux, et le bateau atteint souvent sa vitesse la plus élevée."
    },
    {
      "q": "Une <b>bascule de vent</b>, c'est :",
      "choices": [
        "Une bouée qui se renverse",
        "Un changement brusque de la direction du vent",
        "Un type de voile",
        "Une marée qui tourne"
      ],
      "answer": 1,
      "explain": "La bascule fait tourner la direction du vent. Si on ne réagit pas, les voiles se mettent à faseyer au près, ou la bôme risque de passer d'un bord (empannage involontaire) au vent arrière."
    },
    {
      "q": "Bruno : « Plus on est près du vent, plus on borde la grand-voile. Et au largue ? »",
      "choices": [
        "On la borde à fond",
        "On la descend",
        "On la choque : plus on est portant, plus elle est relâchée",
        "Ça ne change rien"
      ],
      "answer": 2,
      "who": "bruno",
      "explain": "Plus on est au près, plus la voile est bordée. Plus on est portant, plus on la choque, pour qu'elle se remplisse sans se coincer."
    },
    {
      "q": "Une bouée est à la limite du chenal, et le vent forcit. Le bon réflexe est de :",
      "choices": [
        "Passer au plus près",
        "Lâcher la barre",
        "Accélérer au moteur sans regarder",
        "Garder une bonne marge, car la dérive peut pousser vers elle"
      ],
      "answer": 3,
      "who": "marie",
      "explain": "Une bouée se contourne avec une marge : au vent fort et avec le courant, le bateau peut dériver vers elle. Mieux vaut une grande marge."
    },
    {
      "q": "Bruno : « On laisse la bouée rouge à bâbord. Ça veut dire quoi concrètement ? »",
      "choices": [
        "La bouée reste à gauche de notre bateau : on passe de son côté tribord",
        "La bouée reste à droite de notre bateau",
        "On passe dessus",
        "On la tourne autour du mât"
      ],
      "answer": 0,
      "who": "bruno",
      "explain": "Laisser une bouée à bâbord, c'est la garder à gauche de la route. On passe donc de son côté tribord, c'est-à-dire à sa droite."
    },
    {
      "q": "Martin : « Au vent arrière, la grand-voile, elle est comment ? »",
      "choices": [
        "Bordée à fond",
        "Choquée, tenue par le hale-bas et la retenue de bôme",
        "Descendue au pied du mât",
        "Pas important"
      ],
      "answer": 1,
      "who": "martin",
      "explain": "Au vent arrière, la grand-voile est souvent choquée. Le hale-bas et la retenue de bôme empêchent la bôme de traverser brutalement."
    },
    {
      "q": "Pour laisser une bouée à <b>tribord</b>, on passe :",
      "choices": [
        "De son côté tribord",
        "Par-dessus",
        "De son côté bâbord, pour qu'elle reste à droite de notre route",
        "Au centre du chenal"
      ],
      "answer": 2,
      "explain": "Une bouée laissée à tribord reste à droite de notre route : on passe donc de son côté bâbord, c'est-à-dire à sa gauche."
    },
    {
      "q": "Le vent a basculé. Quel est le réflexe de Marie ?",
      "choices": [
        "Tout lâcher",
        "Ne plus regarder la voile",
        "Partir au moteur à 90°",
        "Revérifier la route vers la bouée et régler les voiles"
      ],
      "answer": 3,
      "who": "marie",
      "explain": "Après une bascule, la route vers la bouée change. On la recalcule, et on ajuste les voiles à la nouvelle allure. Sans ça, on risque de se retrouver du mauvais côté."
    }
  ],
  "carte": [
    {
      "q": "Sur une carte marine, les <b>sondes</b> sont mesurées par rapport à quel niveau ?",
      "choices": [
        "Le niveau de la mer à marée haute",
        "Le zéro des cartes, proche de la plus basse mer",
        "Le niveau du quai",
        "La pleine mer moyenne"
      ],
      "answer": 1,
      "explain": "Les sondes sont mesurées depuis le zéro des cartes, proche de la plus basse mer. À marée haute, il y a donc plus d'eau que ce qui est écrit."
    },
    {
      "q": "Marie : « Quelle est la hauteur d'eau, pour une sonde donnée ? »",
      "choices": [
        "Sonde moins hauteur de marée",
        "La sonde seulement",
        "Sonde plus hauteur de marée",
        "Le marnage multiplié par deux"
      ],
      "answer": 2,
      "who": "marie",
      "explain": "Hauteur d'eau = sonde + hauteur de marée (donnée par l'annuaire). On en retire le tirant d'eau de BiWi (1,9 m) pour savoir combien il reste sous la quille."
    },
    {
      "q": "Un chiffre <b>souligné</b> sur la carte indique :",
      "choices": [
        "Une profondeur supérieure à 100 m",
        "Un danger isolé",
        "Un feu",
        "Un découvrant : le fond est à sec à marée basse"
      ],
      "answer": 3,
      "explain": "Un chiffre souligné est un découvrant : il donne la hauteur du fond au-dessus du zéro des cartes. À marée basse, la zone est à sec."
    },
    {
      "q": "Selon la <b>règle des douzièmes</b>, quelle part du marnage la mer monte-t-elle pendant la première heure ?",
      "choices": [
        "1/12",
        "1/4",
        "1/2",
        "1/3 à chaque heure, sans changer"
      ],
      "answer": 0,
      "explain": "La règle donne 1, 2, 3, 3, 2, 1 douzièmes du marnage. Sur 4 m de marnage, la première heure fait donc environ 33 cm."
    },
    {
      "q": "Bruno : « Combien de marnage au Havre, à peu près, en vives-eaux ? »",
      "choices": [
        "1 m",
        "8 m",
        "3 m",
        "20 m"
      ],
      "answer": 1,
      "who": "bruno",
      "explain": "Au Havre, le marnage peut atteindre environ 8 m en vives-eaux. Les écarts sont grands : il faut toujours consulter l'annuaire des marées."
    },
    {
      "q": "Marie : « Qu'appelle-t-on la <b>tenue du plein</b> au Havre ? »",
      "choices": [
        "Le plein de carburant",
        "La pression de la voile",
        "La pleine mer, qui dure environ 2 à 3 h",
        "La hauteur de la digue"
      ],
      "answer": 2,
      "who": "marie",
      "explain": "Autour de la pleine mer, le niveau reste presque stable pendant 2 à 3 heures. Le port de plaisance du Havre est accessible à toute heure, mais la tenue du plein donne des courants plus faibles et plus d'eau : c'est un moment confortable pour naviguer près des côtes."
    },
    {
      "q": "Martin : « Combien de mètres fait un <b>mille nautique</b> ? »",
      "choices": [
        "1 000 m",
        "500 m",
        "2 000 m",
        "1 852 m"
      ],
      "answer": 3,
      "who": "martin",
      "explain": "1 mille nautique = 1 852 m, et c'est aussi 1 minute de latitude. C'est pour cela qu'on mesure les distances sur l'échelle de latitude de la carte."
    },
    {
      "q": "Thibaut : « Si BiWi file à 6 nœuds, il fait combien de milles en une heure ? »",
      "choices": [
        "6 milles",
        "6 km",
        "0,6 mille",
        "60 milles"
      ],
      "answer": 0,
      "who": "thibaut",
      "explain": "1 nœud = 1 mille par heure. Donc 6 nœuds = 6 milles par heure, soit environ 11 km/h."
    },
    {
      "q": "Un <b>relèvement</b>, c'est :",
      "choices": [
        "Le moment où l'on remonte l'ancre",
        "La direction d'un point vu depuis le bateau",
        "Une hauteur de marée",
        "Une bouée"
      ],
      "answer": 1,
      "explain": "En prenant le relèvement d'une bouée ou d'un phare, on sait sur quelle ligne de la carte on se trouve. Deux relèvements donnent la position."
    },
    {
      "q": "Le <b>cap</b> du bateau, c'est :",
      "choices": [
        "La hauteur des vagues",
        "La profondeur de l'eau",
        "La direction vers laquelle la proue est tournée",
        "La distance au port"
      ],
      "answer": 2,
      "explain": "Le cap se lit en degrés au compas. Le 270 est l'ouest et le 090 l'est : on compte dans le sens des aiguilles d'une montre à partir du nord."
    },
    {
      "q": "Marie : « La <b>rose des vents</b>, à quoi elle sert ? »",
      "choices": [
        "À mesurer les sondes",
        "À calculer les marées",
        "À choisir la voile",
        "À lire les caps et les relèvements"
      ],
      "answer": 3,
      "who": "marie",
      "explain": "La rose est un cercle gradué en degrés, avec le nord en haut. Elle permet de lire les directions sur la carte."
    },
    {
      "q": "La <b>déclinaison</b>, c'est :",
      "choices": [
        "L'écart entre le nord vrai et le nord magnétique du compas",
        "La baisse de la marée",
        "La vitesse du bateau",
        "Le tirant d'eau"
      ],
      "answer": 0,
      "explain": "Le compas pointe le nord magnétique, qui n'est pas exactement le nord de la carte. La différence s'appelle la déclinaison, et elle est indiquée sur la carte."
    }
  ],
  "balisage": [
    {
      "q": "Une <b>bouée cardinale nord</b> a des cônes :",
      "choices": [
        "Pointes vers le bas",
        "Pointes face à face",
        "Pointes vers le haut",
        "Pointes opposées"
      ],
      "answer": 2,
      "explain": "Une cardinale nord a deux cônes, pointes en haut, noir sur jaune. On passe au nord de la bouée, et son feu blanc scintille en continu."
    },
    {
      "q": "Une bouée cardinale <b>est</b> a un feu qui scintille :",
      "choices": [
        "6 fois",
        "En continu",
        "9 fois",
        "3 fois"
      ],
      "answer": 3,
      "explain": "Est : 3 scintillements. Pour retenir, on pense aux heures d'une horloge : E = 3, S = 6, O = 9. Au nord, le scintillement est continu."
    },
    {
      "q": "Martin : « Une cardinale sud, comment la reconnaître ? »",
      "choices": [
        "Pointes en bas, jaune sur noir, 6 scintillements et un éclat long",
        "Rayures rouges et blanches",
        "Pointes en haut, noir sur jaune",
        "Forme de sablier, jaune-noir-jaune"
      ],
      "answer": 0,
      "who": "martin",
      "explain": "Sud : pointes en bas, jaune sur noir. Son feu fait 6 scintillements suivis d'un éclat long. On passe au sud de la bouée."
    },
    {
      "q": "Thibaut : « Une cardinale ouest, elle ressemble à quoi ? »",
      "choices": [
        "À un losange",
        "À un sablier, pointes face à face",
        "À une sphère",
        "À une croix"
      ],
      "answer": 1,
      "who": "thibaut",
      "explain": "Ouest : les pointes sont face à face, en forme de sablier, avec jaune-noir-jaune et 9 scintillements."
    },
    {
      "q": "Bruno : « Pour passer une cardinale, on fait comment ? »",
      "choices": [
        "On passe du côté opposé à son nom",
        "On passe par le centre",
        "On passe du côté indiqué par son nom",
        "Peu importe le côté"
      ],
      "answer": 2,
      "who": "bruno",
      "explain": "Une cardinale sud se passe par le sud : le nom est la consigne. Les pointes des cônes indiquent où se trouve la zone noire."
    },
    {
      "q": "Marie : « Une marque noire avec une bande rouge et deux sphères noires, c'est quoi ? »",
      "choices": [
        "Une marque spéciale",
        "Une bouée latérale",
        "Une marque eaux saines",
        "Un danger isolé, qu'on contourne entièrement"
      ],
      "answer": 3,
      "who": "marie",
      "explain": "Le danger isolé est un obstacle entouré d'eau saine. Son feu est blanc à 2 éclats : on le contourne entièrement, sans le couper."
    },
    {
      "q": "Une marque <b>eaux saines</b> porte :",
      "choices": [
        "Des rayures verticales rouges et blanches, une sphère rouge",
        "Des rayures horizontales jaunes",
        "Une croix jaune",
        "Deux cônes noirs"
      ],
      "answer": 0,
      "explain": "Les eaux saines signalent qu'on peut passer autour sans danger. Repère : rayures verticales rouges et blanches, sphère rouge, feu blanc."
    },
    {
      "q": "Une <b>marque spéciale</b> est :",
      "choices": [
        "Rouge, avec un cylindre",
        "Jaune, avec un X",
        "Verte, avec un cône",
        "Bleue, avec un losange"
      ],
      "answer": 1,
      "explain": "La marque spéciale signale une zone particulière, comme un câble ou une zone d'exercice. Elle est jaune avec un X, et son feu est jaune."
    },
    {
      "q": "Une bouée <b>latérale verte</b> en région A, on la laisse :",
      "choices": [
        "À bâbord en entrant, c'est un cylindre vert",
        "Au nord",
        "À tribord en entrant : c'est un cône vert",
        "Sur le côté, peu importe"
      ],
      "answer": 2,
      "explain": "En entrant au port, le vert est à tribord. C'est un cône vert, avec un feu vert. Le rouge, lui, est un cylindre laissé à bâbord."
    },
    {
      "q": "Marie : « L'anémomètre, il mesure quoi ? »",
      "choices": [
        "La profondeur",
        "La vitesse du bateau",
        "La hauteur de marée",
        "La vitesse du vent"
      ],
      "answer": 3,
      "who": "marie",
      "explain": "L'anémomètre donne la vitesse du vent, en nœuds, et il se place en haut du mât. Il aide à décider quand prendre un ris."
    },
    {
      "q": "La <b>girouette</b> indique :",
      "choices": [
        "D'où vient le vent",
        "La vitesse du vent",
        "Le cap du bateau",
        "La profondeur"
      ],
      "answer": 0,
      "explain": "La girouette se place en haut du mât et tourne pour montrer d'où vient le vent. Avec l'anémomètre, on connaît la direction et la force."
    },
    {
      "q": "Bruno : « Sur l'échelle de Beaufort, la force 4, c'est quoi pour un débutant ? »",
      "choices": [
        "Un coup de vent à éviter absolument",
        "Une limite raisonnable : 11 à 16 nœuds",
        "Du calme plat",
        "Une tempête"
      ],
      "answer": 1,
      "who": "bruno",
      "explain": "Un débutant sort jusqu'à F4 (11 à 16 nœuds). À F5, il faut être prudent, et à partir de F7, les avis de grand frais sont à prendre très au sérieux."
    }
  ],
  "securite": [
    {
      "q": "Bruno : « Quelqu'un tombe à l'eau. Quel est le premier geste ? »",
      "choices": [
        "Plonger tout de suite",
        "Lancer une amarre",
        "Appeler les secours sans rien crier",
        "Crier « Un homme à la mer ! »"
      ],
      "answer": 3,
      "who": "bruno",
      "explain": "Le premier geste est de crier « Un homme à la mer ! » pour que tout l'équipage réagisse. Ensuite : désigner la personne du bras, lancer la bouée, marquer la position, manœuvrer pour revenir."
    },
    {
      "q": "Dans la procédure d'homme à la mer, quand lance-t-on la <b>bouée fer à cheval</b> ?",
      "choices": [
        "Tout de suite, avec son feu, pour marquer la zone",
        "Après avoir récupéré la personne",
        "Seulement la nuit",
        "Jamais, elle est décorative"
      ],
      "answer": 0,
      "explain": "La bouée fer à cheval se lance sans attendre, avec son feu. Elle sert de repère flottant pour garder la personne en vue."
    },
    {
      "q": "Marie : « Le bouton <b>MOB</b> du GPS, il sert à quoi ? »",
      "choices": [
        "À allumer les feux",
        "À marquer la position de l'homme à la mer",
        "À lancer un MAYDAY",
        "À régler le cap"
      ],
      "answer": 1,
      "who": "marie",
      "explain": "Le bouton MOB enregistre tout de suite la position. Même si la personne n'est plus visible, on peut revenir sur le point exact."
    },
    {
      "q": "Pour la manœuvre de retour vers l'homme à la mer au moteur, quelle précaution ?",
      "choices": [
        "Accélérer au maximum",
        "Couper le moteur en pleine vague",
        "Faire attention à l'hélice, qui ne doit jamais passer près de la personne",
        "Lancer le spi"
      ],
      "answer": 2,
      "who": "bruno",
      "explain": "Au moteur, l'hélice est dangereuse pour quelqu'un dans l'eau. On approche à vitesse réduite et on garde la personne à distance de l'hélice."
    },
    {
      "q": "Martin : « La brassière, c'est pour quoi exactement ? »",
      "choices": [
        "Tenir au chaud",
        "Repérer le bateau",
        "Remplacer le harnais",
        "Maintenir la tête hors de l'eau"
      ],
      "answer": 3,
      "who": "martin",
      "explain": "Bien portée et serrée, elle maintient la tête hors de l'eau ; un gilet de 150 N ou plus retourne même une personne inconsciente. Elle doit être portée, pas rangée dans le coffre."
    },
    {
      "q": "Thibaut : « Le harnais et la ligne de vie, c'est pour quoi ? »",
      "choices": [
        "Pour s'accrocher et ne pas tomber par-dessus bord",
        "Pour tenir la voile",
        "Pour attacher le bateau au ponton",
        "Pour porter le GPS"
      ],
      "answer": 0,
      "who": "thibaut",
      "explain": "Le harnais se fixe sur la ligne de vie. Si l'on glisse, on reste relié au bateau. Il est indispensable par mauvais temps et la nuit."
    },
    {
      "q": "Quelle est la différence entre <b>MAYDAY</b> et <b>PAN PAN</b> ?",
      "choices": [
        "Ce sont deux mots pour la même chose",
        "MAYDAY : détresse, danger grave et imminent. PAN PAN : urgence sans danger immédiat pour la vie",
        "PAN PAN est plus grave que MAYDAY",
        "MAYDAY sert pour les informations météo"
      ],
      "answer": 1,
      "explain": "MAYDAY signale une détresse : danger grave et imminent. PAN PAN signale une urgence sans danger immédiat. SÉCURITÉ, elle, sert à diffuser une information de sécurité."
    },
    {
      "q": "Marie : « Où lance-t-on un MAYDAY, et quel numéro pour le CROSS ? »",
      "choices": [
        "Sur le canal 9, et au 15",
        "Sur le canal 12, et au 18",
        "Sur le canal 16. Le CROSS Jobourg s'appelle aussi au 196"
      ],
      "answer": 2,
      "who": "marie",
      "explain": "Un MAYDAY se lance sur le canal 16, la veille d'urgence. Le CROSS Jobourg, qui coordonne les secours pour Le Havre, se joint aussi au 196."
    },
    {
      "q": "Martin : « Deux voiliers se rencontrent : l'un a le vent par tribord, l'autre par bâbord. Qui s'écarte ? »",
      "choices": [
        "Le tribord amures",
        "Celui qui est au vent",
        "Personne, ils passent chacun leur route",
        "Le bâbord amures"
      ],
      "answer": 3,
      "who": "martin",
      "explain": "Règle 12 : quand les amures sont différentes, le voilier bâbord amures s'écarte. Le tribord amures garde sa route."
    },
    {
      "q": "Un voilier en rattrape un autre par l'arrière. Qui doit s'écarter ?",
      "choices": [
        "Le rattrapant, c'est toujours lui",
        "L'autre voilier",
        "Le plus gros",
        "Celui qui est au vent"
      ],
      "answer": 0,
      "explain": "Règle 13 : le rattrapant, celui qui arrive derrière l'autre, doit toujours s'écarter."
    },
    {
      "q": "Thibaut : « Un voilier navigue au moteur, un autre sous voiles arrive. Qui s'écarte ? »",
      "choices": [
        "Le voilier sous voiles",
        "Le voilier au moteur : il est traité comme un navire à moteur",
        "Personne",
        "Celui qui est le plus rapide"
      ],
      "answer": 1,
      "who": "thibaut",
      "explain": "Un voilier qui navigue au moteur est un navire à moteur. Il doit donc s'écarter d'un voilier qui n'utilise que ses voiles."
    },
    {
      "q": "Deux navires à moteur se croisent. Tu vois l'autre sur ton <b>tribord</b>. Tu dois :",
      "choices": [
        "Garder ta route",
        "Accélérer pour passer devant",
        "T'écarter, en passant derrière lui",
        "Couper ton moteur"
      ],
      "answer": 2,
      "explain": "En croisement, celui qui voit l'autre sur son tribord s'écarte. Face à face, chacun vient sur tribord."
    }
  ]
};
