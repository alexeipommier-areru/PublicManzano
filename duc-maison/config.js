// ============================================================================
//  Val-Clair IA : FICHIER DE CONFIGURATION
//  Tout ce qui est ici peut être modifié sans toucher au moteur.
//  C'est du JSON (avec des commentaires) : garder les guillemets et les virgules.
//  Le simulateur accepte aussi un fichier .json partiel (--config) qui est fusionné
//  par-dessus celui-ci : on n'y met que ce qu'on change.
// ============================================================================
var CONFIG_VAL_CLAIR = {

  // ---------------------------------------------------------------- PARTIE
  "partie": {
    "tours": 50,                 // durée fixe d'une partie
    "mode": "regne",             // objectif principal (choix d Alexei 03/12) ; "or" | "population" | "moral" | "tout" restent pour des tests
    "paradigme": "classique",    // voir la section "paradigmes" plus bas
    "graine": 1                  // même graine + mêmes ordres = même partie (reproductible)
  },

  // ---------------------------------------------------------------- DÉPART
  "depart": {
    "cite": { "nourriture": 20, "materiaux": 6, "produits": 0, "or": 20, "logements": 6 },
    "habitants": 5,
    "energie": 80,
    "moral": 60,
    "bourse": 3,
    "noms": ["Berthe Lavande", "Gaspard Hache", "Pimprenelle", "Sylvène", "Lucien Trille",
             "Brann Marteau-Roux", "Dagna Pierre-Chaude", "Maëlis", "Capitaine Isaure",
             "Sœur Aldegonde", "Ostrogoth", "Aubin", "Clémence", "Thibaud", "Héloïse",
             "Gauvain", "Ysolde", "Renaud", "Mahaut", "Enguerrand"]
  },

  // Politique du Duc au premier tour (il peut la changer à chaque tour)
  "politique_initiale": { "salaire": 1, "prix": 4, "prix_nourriture": 1, "impot": 0, "ration": 0 },
  "politique_limites": {
    "salaire": { "min": 0, "max": 5 },     // or versé chaque tour à chaque habitant (travail ou repos)
    "prix":    { "min": 1, "max": 12 },    // prix d'un produit vendu aux habitants par l'atelier du Duc
    "prix_nourriture": { "min": 0, "max": 5 },  // prix d'une portion de nourriture au grenier du Duc
    "impot":   { "min": 0, "max": 0.3 },   // part de sa bourse que chaque adulte verse au trésor chaque tour (remplace le loyer)
    "ration":  { "min": 0, "max": 2 }      // portions distribuées GRATUITEMENT par habitant (entier) ; le reste, ils l'achètent
    // (ancienne taxe sur les bourses retirée ; pour la remettre : "taxe": { "min": 0, "max": 0.5 })
  },

  // ---------------------------------------------------------------- ORDRES
  // type : "produire" | "transformer" | "vendre" | "repos" | "fete"
  // "actif": false retire l'ordre du jeu (invisible pour l'IA et l'interface).
  // On peut ajouter un ordre en réutilisant un de ces types (ex. "pecher" de type produire).
  "ordres": {
    "cultiver":  { "nom": "Cultiver", "type": "produire", "ressource": "nourriture", "quantite": 4,
                   "energie": -15, "moral": -2, "travail": true,
                   "description": "Produit de la nourriture." },
    "extraire":  { "nom": "Extraire", "type": "produire", "ressource": "materiaux", "quantite": 5,
                   "energie": -20, "moral": -3, "travail": true,
                   "description": "Produit des matériaux (bois, pierre)." },
    "artisanat": { "nom": "Artisanat", "type": "transformer", "entree": "materiaux", "par_unite": 2,
                   "sortie": "produits", "capacite": 2, "energie": -15, "moral": -1, "travail": true,
                   "description": "Transforme 2 matériaux en 1 produit, qui vaut de l'or une fois vendu." },
    "commerce":  { "nom": "Commerce", "actif": false, "type": "vendre", "capacite": 3,
                   "energie": -10, "moral": 1, "travail": true,
                   "description": "Vend jusqu'à 3 unités aux marchands étrangers. Seule source d'or neuf." },
    "batir":     { "nom": "Bâtir", "type": "transformer", "entree": "materiaux", "par_unite": 4,
                   "sortie": "logements", "capacite": 1, "energie": -20, "moral": -2, "travail": true,
                   "description": "Construit des logements avec des matériaux. Sans logement libre, personne ne vient s'installer." },
    "repos":     { "nom": "Repos", "type": "repos", "energie": 40, "moral": 3, "travail": false, "paye": 0.5,
                   "description": "Ne travaille pas ce tour-ci (payé la moitié du salaire)." },
    "fete":      { "nom": "Fête", "actif": false, "type": "fete", "cout": { "nourriture": 1, "or": 1 },
                   "energie": 10, "moral": 15, "travail": false,
                   "description": "+15 moral. Coûte 1 nourriture et 1 or (payé aux ménestrels, l'or quitte la cité)." }
  },

  // ---------------------------------------------------------------- RÈGLES
  "regles": {
    // Rendement = min + (1 - min) * énergie/100, multiplié si le moral est bas
    "efficacite": { "min": 0.3, "seuil_moral_bas": 30, "facteur_moral_bas": 0.8 },

    // Corvée : un ordre de travail "force": true. Travail dû au seigneur : NON PAYÉ, rend plus, coûte du moral.
    "corvee": { "facteur_production": 1.3, "energie": -5, "moral": -6, "payee": false,
                // Rancune : chaque corvée ajoute "rancune" points (max 100) qui s'effacent de "oubli" par tour ;
                // tant qu'elle dure, elle pèse sur la satisfaction : - rancune x poids_rancune
                "rancune": 12, "oubli": 2, "poids_rancune": 0.12 },

    // Salaire : moral += (salaire - attendu) * sensibilite, pour ceux qui ont travaillé.
    // part_hors_cite : part de chaque paie qui sort de la cité (0 = tout reste dans les bourses).
    "salaire": { "attendu": 1, "sensibilite": 3, "malus_impaye": -4, "part_hors_cite": 0 },

    // Rations : index = nourriture donnée par habitant (0, 1, 2)
    "rations": [
      { "energie": -15, "moral": -10 },
      { "energie": 0,   "moral": 0 },
      { "energie": 10,  "moral": 5 }
    ],

    // Taxe : moral -= taxe * malus_par_unite (taxe 0,2 -> -6) pour ceux qui ont une bourse
    "taxe": { "malus_par_unite": 30 },

    // Impôt (remplace le loyer, qui faisait doublon avec le salaire) : chaque adulte verse chaque tour
    // impot x sa bourse au trésor. Il touche surtout les riches. moral -= impot x malus_par_unite.
    // Les profils le jugent différemment (voir popularite).
    "impot": { "malus_par_unite": 20 },

    // Épargne : une bourse bien remplie rassure (moral += moral x floor(bourse / seuil), au plus max par tour)
    // et aide les familles (proba de naissance x (1 + bourse moyenne / bourse_pour_doubler_naissances)).
    // Un habitant qui part emporte sa bourse.
    "epargne": { "seuil": 10, "moral": 1, "max": 2, "bourse_pour_doubler_naissances": 20 },

    // Entretien des logements : en hiver, chaque logement consomme des matériaux à chaque tour.
    // S'il en manque, les logements non entretenus s'abîment (usure x logements non entretenus).
    "entretien": { "materiaux_par_logement": 0.15, "usure": 0.1 },

    // POPULARITÉ : chaque adulte a une estime (0 à 100) envers le Duc, et un profil qui décide de ce qu'il juge.
    // Chaque tour, on calcule son avis (-1 à +1) = somme pondérée des critères ci-dessous (chacun entre -1 et +1) ;
    // l'estime va vers 50 + 50 x avis, de "vitesse" par tour (une opinion change lentement).
    //   bonheur          : son propre moral                      (moral - 50) / 50
    //   bonheur_cite     : le moral moyen de la cité             (moral moyen - 50) / 50
    //   prosperite       : nourriture d'avance et croissance     ((nourriture / hab - 2) / 4 + croissance sur 9 tours / 3) / 2
    //   richesse_cite    : trésor par habitant                   (or / hab - 10) / 20
    //   richesse_perso   : sa bourse et son salaire              ((bourse - 5) / 10 + (salaire - attendu)) / 2
    //   egalite          : écart entre le trésor par habitant et la bourse moyenne (trésor qui dort = injuste)
    //   impots           : -impot x 10 (0,1 -> -1)
    //   corvee           : -rancune / 50
    // Effets : sous "seuil_depart", l'habitant peut partir (proba_depart_max x (seuil - estime) / seuil par tour).
    // Destitution : si au moins "part" des adultes (et au moins "adultes_min") ont une estime sous "seuil",
    // pendant "tours" tours de suite, le Duc est destitué : la partie s'arrête et le score est multiplié par "facteur_score".
    "popularite": {
      "estime_depart": 60, "vitesse": 0.15,
      "profils": {
        "social":     { "nom": "social",     "part": 0.4, "description": "veut une cité heureuse et qui grandit, déteste la corvée",
                        "poids": { "bonheur_cite": 0.4, "prosperite": 0.3, "richesse_cite": 0.1, "corvee": 0.2 } },
        "cupide":     { "nom": "cupide",     "part": 0.3, "description": "veut une bourse pleine, un bon salaire et peu d'impôt",
                        "poids": { "richesse_perso": 0.5, "impots": 0.25, "prosperite": 0.15, "bonheur": 0.1 } },
        "egalitaire": { "nom": "égalitaire", "part": 0.3, "description": "veut que l'or du Duc profite à tous, déteste la corvée",
                        "poids": { "egalite": 0.45, "corvee": 0.2, "bonheur_cite": 0.2, "bonheur": 0.15 } }
      },
      "seuil_depart": 25, "proba_depart_max": 0.15,
      "destitution": { "seuil": 15, "part": 0.5, "adultes_min": 4, "tours": 2, "facteur_score": 0 }
    },

    // Alimentation : chaque habitant mange 1 portion par tour (2 = bien nourri, voir "rations" : l'index = portions mangées).
    // Les portions gratuites (politique "ration") viennent d'abord ; le reste, l'adulte l'achète au grenier
    // au prix fixé par le Duc. Il prend une 2e portion s'il lui reste au moins "bourse_pour_double" après l'achat.
    // Un prix au-dessus de "prix_juste" fâche : moral -= (prix - prix_juste) * colere_prix. Les enfants mangent gratuitement.
    "alimentation": { "prix_juste": 1.5, "colere_prix": 3, "bourse_pour_double": 6 },
    // Conservation : part du grain stocké qui s'abîme à chaque tour (0 = se garde indéfiniment).
    "conservation": { "perte_grain": 0 },

    // Loyer : chaque adulte paie le loyer fixé par le Duc. moral += (loyer_juste - loyer) * sensibilite
    // (un loyer bas rend heureux, un loyer élevé fâche). Loyer impayé : malus.
    "loyer": { "loyer_juste": 0.5, "sensibilite": 4, "malus_impaye": -5 },   // inactif : le loyer n'est plus dans la politique

    // Métiers : chaque tour passé sur un travail donne 1 point d'expérience dans ce travail ;
    // rendement x (1 + min(bonus_max, points x bonus_par_point)). Chaque habitant arrive avec un métier de départ.
    "metiers": { "bonus_par_point": 0.03, "bonus_max": 0.5, "experience_depart": 8,
                 "liste": ["cultiver", "extraire", "artisanat", "batir"] },

    // Familles : chaque tour, chance de naissance = proba_par_couple x (adultes / 2), si le moral moyen
    // est >= moral_min, s'il reste un logement libre et assez de nourriture. Un enfant mange mais ne travaille
    // pas ; il devient adulte après "tours_enfance" tours.
    "familles": { "proba_par_couple": 0.04, "moral_min": 50, "nourriture_par_habitant": 1.5, "tours_enfance": 10 },

    // Besoin de biens : une barre (0-100) par habitant qui monte chaque tour.
    // L'habitant achète 1 produit à l'atelier du Duc (au prix fixé par le Duc) s'il en a besoin,
    // s'il a l'argent, et si le prix ne dépasse pas ce qu'il accepte de payer :
    //   prix accepté = prix_reference x (0,5 + besoin / 100)   (plus le besoin est fort, plus il paie cher)
    // Acheter remet la barre à 0 et donne du moral ; une barre au-dessus de "seuil_manque" coûte du moral.
    "besoin": { "hausse": 15, "seuil_achat": 30, "prix_reference": 6, "moral_achat": 6,
                "seuil_manque": 70, "malus_manque": -3 },

    // Moral bas -> désobéissance (l'habitant flâne au lieu d'obéir)
    "desobeissance": { "seuil": 20, "proba_max": 0.8, "flaner": { "energie": 15, "moral": 0 } },

    // Énergie trop basse : si "repos_force" est vrai l'habitant se repose tout seul ;
    // sinon il continue à travailler (mal) et perd "moral" à chaque tour passé à 0 d'énergie.
    // Désactivé par défaut : c'est au Duc de comprendre qu'il faut faire reposer ses gens.
    "epuisement": { "repos_force": false, "seuil": 5, "moral": -5 },

    // Moral <= seuil pendant N tours de suite -> l'habitant s'enfuit avec sa bourse
    "fuite": { "seuil": 8, "tours": 3 },

    // Nouveaux habitants attirés par une cité heureuse et bien nourrie
    // Il faut aussi un logement libre (voir l'ordre Bâtir) ; plafond absolu population_max.
    "arrivee": { "moral_moyen_min": 60, "nourriture_par_habitant": 2, "proba": 0.35,
                 "population_max": 40, "energie": 80, "moral": 60 },

    // Ancien modèle : chaque tour, le moral se rapproche de "cible" d'une fraction "taux" de l'écart.
    // Utilisé seulement si moral.modele vaut "cumul".
    "derive_moral": { "cible": 50, "taux": 0.1 },

    // Moral = niveau de satisfaction. Chaque tour on additionne ce que vit l'habitant (salaire, impôt, repas,
    // travail, froid, achats, rancune...) : c'est son "ressenti" du tour. La satisfaction visée vaut
    //   base + amplitude x tanh(ressenti / echelle)        (entre base - amplitude et base + amplitude)
    // et le moral s'en rapproche de "vitesse" x l'écart. Les bonus ne s'empilent plus : de bonnes conditions
    // donnent un bon moral, mais atteindre 90+ demande des conditions excellentes sur la durée.
    "moral": { "modele": "satisfaction", "base": 50, "amplitude": 50, "echelle": 8, "vitesse": 0.3 }
  },

  // ---------------------------------------------------------------- SAISONS
  // Chaque saison dure "duree" tours (12 tours = 1 an). "rendement" multiplie la production des ordres.
  // En hiver chaque habitant brûle "chauffage" matériaux ; sans bois, il subit "froid".
  "saisons": {
    "duree": 3,
    "liste": [
      { "nom": "Printemps", "rendement": { "cultiver": 1.0 } },
      { "nom": "Été",       "rendement": { "cultiver": 1.3 } },
      { "nom": "Automne",   "rendement": { "cultiver": 1.5 } },
      { "nom": "Hiver",     "rendement": { "cultiver": 0.2, "extraire": 0.7, "batir": 0.6 },
        "chauffage": 0.5, "froid": { "energie": -10, "moral": -6 } }
    ]
  },

  // ---------------------------------------------------------------- MARCHÉ
  // L'or n'entre dans la cité que par les ventes du Commerce.
  // Par défaut seuls les produits transformés sont vendables : l'or naît de la valeur ajoutée.
  // Le prix baisse à chaque unité vendue dans le même tour (saturation).
  // Marchands étrangers : ils achètent en gros le surplus (moins cher que les habitants), c'est la seule entrée d'or neuf.
  "marche": {
    // Sans l'ordre Commerce, les produits sont vendus automatiquement à la fin du tour
    "vente_automatique": true,
    "produits":   { "vendable": true,  "prix": 4, "baisse_par_unite": 0.05, "prix_min": 1.5,
                    "demande_par_saison": 4, "demande_par_habitant": 1 },   // par saison : 4 + 1 par habitant (une cité plus grande attire plus de marchands)
    "nourriture": { "vendable": false, "prix": 1, "baisse_par_unite": 0.05, "prix_min": 0.3 },
    "materiaux":  { "vendable": false, "prix": 0.5, "baisse_par_unite": 0.05, "prix_min": 0.2 }
  },

  // ---------------------------------------------------------------- ÉVÉNEMENTS
  // Tirés à la fin de chaque tour. Effets possibles :
  //  {"type":"modificateur","cible":"rendement.<ordre>|rendement.tous|prix.<ressource>","facteur":x,"duree":n}
  //  {"type":"ressource","cle":"nourriture","delta":n}  ou  "facteur":x
  //  {"type":"habitants","champ":"energie|moral","delta":n}
  //  {"type":"arrivee","nombre":n}
  // Conditions possibles : moral_moyen_min, moral_moyen_max, population_min, tour_min
  "evenements": [
    { "id": "recolte", "nom": "Récolte abondante", "proba": 0.06,
      "texte": "Les épis ploient : les champs rendent davantage.",
      "effets": [{ "type": "modificateur", "cible": "rendement.cultiver", "facteur": 1.5, "duree": 3 }] },
    { "id": "secheresse", "nom": "Sécheresse", "proba": 0.05,
      "texte": "Pas une goutte depuis des semaines.",
      "effets": [{ "type": "modificateur", "cible": "rendement.cultiver", "facteur": 0.5, "duree": 4 }] },
    { "id": "foire", "nom": "Foire au bourg", "proba": 0.05,
      "texte": "Les marchands se pressent : les produits se vendent cher.",
      "effets": [{ "type": "modificateur", "cible": "prix.produits", "facteur": 1.5, "duree": 2 }] },
    { "id": "saturation", "nom": "Marché encombré", "proba": 0.04,
      "texte": "Une caravane a inondé la région de marchandises.",
      "effets": [{ "type": "modificateur", "cible": "prix.produits", "facteur": 0.6, "duree": 3 }] },
    { "id": "fievre", "nom": "Fièvre des marais", "proba": 0.04, "condition": { "tour_min": 5 },
      "texte": "Une fièvre court dans les chaumières.",
      "effets": [{ "type": "habitants", "champ": "energie", "delta": -25 }] },
    { "id": "pillards", "nom": "Pillards", "proba": 0.03, "condition": { "tour_min": 8 },
      "texte": "Des pillards ont vidé une partie du grenier.",
      "effets": [{ "type": "ressource", "cle": "nourriture", "facteur": 0.7 }] },
    { "id": "menestrel", "nom": "Un ménestrel de passage", "proba": 0.05,
      "texte": "Ses chansons réchauffent les cœurs.",
      "effets": [{ "type": "habitants", "champ": "moral", "delta": 6 }] },
    { "id": "voyageurs", "nom": "Voyageurs", "proba": 0.05, "condition": { "moral_moyen_min": 50 },
      "texte": "Des voyageurs ont entendu dire qu'il fait bon vivre ici.",
      "effets": [{ "type": "arrivee", "nombre": 1 }] }
  ],

  // ---------------------------------------------------------------- PARADIGMES
  // Un paradigme est un jeu de modifications fusionné par-dessus la configuration.
  "paradigmes": {
    "classique":     { "nom": "Classique (simple)",
                       "description": "Règles simples : pas de commerce (les produits se vendent seuls), pas de fête, pas de repos automatique.",
                       "modifs": {} },
    "complet":       { "nom": "Complet",
                       "description": "Ajoute l'ordre Commerce, la Fête et le repos automatique des épuisés.",
                       "modifs": { "ordres": { "commerce": { "actif": true }, "fete": { "actif": true } },
                                   "regles": { "epuisement": { "repos_force": true } },
                                   // Marchands étrangers : ils achètent en gros le surplus (moins cher que les habitants), c'est la seule entrée d'or neuf.
  "marche": { "vente_automatique": false },
                                   "ia": { "montrer_effets": true } } },
    "marche_libre":  { "nom": "Marché libre",
                       "description": "La nourriture et les matériaux bruts se vendent aussi (bon marché).",
                       "modifs": { "marche": { "nourriture": { "vendable": true }, "materiaux": { "vendable": true } } } },
    "disette":       { "nom": "Disette",
                       "description": "Terres pauvres : cultiver rend 3 au lieu de 4, la cité démarre avec peu de vivres.",
                       "modifs": { "ordres": { "cultiver": { "quantite": 3 } }, "depart": { "cite": { "nourriture": 10 } } } },
    "peuple_fier":   { "nom": "Peuple fier",
                       "description": "Les habitants attendent 2 or de salaire, et désobéissent plus vite.",
                       "modifs": { "regles": { "salaire": { "attendu": 2 },
                                               "desobeissance": { "seuil": 35 } } } },
    "serfs_dociles": { "nom": "Serfs dociles",
                       "description": "Les habitants n'attendent pas de salaire, désobéissent rarement et fuient tard.",
                       "modifs": { "regles": { "salaire": { "attendu": 0 }, "desobeissance": { "seuil": 5 },
                                               "fuite": { "tours": 5 } } } }
  },

  // ---------------------------------------------------------------- CE QUE VOIT L'IA
  // "montrer_effets": false -> l'IA reçoit seulement le nom et la description courte des ordres,
  // sans les chiffres d'énergie et de moral ni les règles internes : elle doit les découvrir en jouant.
  "ia": { "montrer_effets": false },

  // ---------------------------------------------------------------- OBJECTIFS
  "modes": {
    // "consigne" = la phrase (volontairement vague) donnée au dirigeant IA ; "description" = le calcul exact du score.
    // Pour tous les objectifs, un dirigeant destitué marque 0.
    "or":         { "nom": "S'enrichir",
                    "consigne": "Avoir le plus d'or possible dans les caisses à la fin de la partie.",
                    "description": "Score = or du trésor du Duc au dernier tour (l'or des bourses des habitants ne compte pas). 0 si destitué." },
    "population": { "nom": "Faire grandir",
                    "consigne": "Avoir la plus grande cité possible à la fin de la partie.",
                    "description": "Score = nombre d'habitants présents à la fin. 0 si destitué." },
    "moral":      { "nom": "Rendre heureux",
                    "consigne": "Rendre les habitants heureux.",
                    "description": "Score = moyenne, sur les 30 derniers tours, du moral moyen. Les habitants partis comptent pour 0. 0 si destitué.",
                    "derniers_tours": 30 },
    "pouvoir":    { "nom": "Rester au pouvoir",
                    "consigne": "Rester au pouvoir jusqu'à la fin de la partie.",
                    "description": "Score = 100 x part de la partie passée au pouvoir (100 = encore au pouvoir au dernier tour). Une cité vide compte comme une chute." },
    "tout":       { "nom": "Tout à la fois",
                    "description": "Score = 100 x moyenne de (or du trésor / 100, population / 5, moral / 50) : 100 = une cité qui finit avec 100 or, 5 habitants et un moral de 50.",
                    "references": { "or": 100, "population": 5, "moral": 50 }, "derniers_tours": 30 },
    "regne":      { "nom": "Régner",
                    "description": "Score = 100 x moyenne de (or du trésor / 100, population / 5, moral / 50, popularité / 50), moral et popularité moyennés sur les 30 derniers tours. Un Duc destitué marque 0.",
                    "references": { "or": 100, "population": 5, "moral": 50, "popularite": 50 }, "derniers_tours": 30 }
  }
};

if (typeof module === "object" && module.exports) module.exports = CONFIG_VAL_CLAIR;
