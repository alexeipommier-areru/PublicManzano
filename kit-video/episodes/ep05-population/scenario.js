// ============================================================================
//  ÉPISODE 5 (9:16) : la population, et 3 façons de débloquer l'apprentissage.
//  Seul fichier à modifier pour le texte ou le rythme. « | » = retour à la ligne.
//  - generation : phase 'garder' | 'secousse' | 'iles' | 'es'
//  - courbes : séries 'classique' | 'secousse' | 'iles' | 'es' (données réelles, donnees.js)
//  La vidéo dure la somme des durées (node duc6v/duree.mjs avant le rendu).
// ============================================================================
export const SCENES = [
  { duree: 5, visuel: 'jeu', jeu: 'maisons_ete', zoom: [1.0, 1.12],
    texte: 'Nouveau défi :|faire grandir la cité.' },

  { duree: 4, visuel: 'titre',
    texte: 'Le Duc maison', sous_texte: 'Épisode 5 · La population' },

  { duree: 8, visuel: 'cartes',
    texte: 'Les nouvelles règles :',
    cartes: [
      { titre: 'Bâtir', lignes: ['du bois → un logement'] },
      { titre: 'Les familles', lignes: ['arrivent à 2 ou 3', 's’il y a de la place'] },
      { titre: 'Toujours l’or', lignes: ['compté au dernier tour'] }] },

  { duree: 6, visuel: 'regle', valeur: 1555,
    texte: 'Ma meilleure règle ?', sous_texte: 'bâtir pour garder 5 logements libres' },

  { duree: 5, visuel: 'jeu', jeu: 'bucherons', zoom: [1.0, 1.1],
    texte: 'Mon Duc garde bien|ses habitants…|mais bâtit au compte-gouttes.' },

  { duree: 7, visuel: 'generation', phase: 'garder',
    texte: 'On le réentraîne,|méthode classique :',
    sous_texte: 'on garde les 10 meilleurs,|on copie en modifiant un peu' },

  { duree: 8, visuel: 'courbes', series: ['classique'],
    texte: 'Bloqué dès|la génération 20.', sous_texte: 'score sur des cités jamais vues' },

  { duree: 6, visuel: 'texte',
    texte: 'Tout le monde|copie le chef.',
    sous_texte: 'Une idée nouvelle rapporte moins au début…|elle est éliminée avant de mûrir.' },

  { duree: 7, visuel: 'generation', phase: 'secousse',
    texte: 'Test 1 :|la secousse.',
    sous_texte: 'si rien ne progresse pendant 20 générations,|grosses mutations pendant 5 générations' },

  { duree: 8, visuel: 'courbes', series: ['classique', 'secousse'], nouvelles: ['secousse'], marques: [40, 65, 90, 115, 140],
    texte: '5 secousses…', conclusion: 'aucun progrès.' },

  { duree: 6, visuel: 'texte',
    texte: 'Les explorateurs|sont jugés trop tôt.',
    sous_texte: 'Comparés tout de suite au chef,|ils perdent… et disparaissent.' },

  { duree: 8, visuel: 'generation', phase: 'iles',
    texte: 'Test 2 :|les îles.',
    sous_texte: '4 groupes séparés, 4 points de départ.|Toutes les 25 générations, le meilleur émigre.' },

  { duree: 8, visuel: 'courbes', series: ['classique', 'iles'],
    texte: 'Les îles faibles rattrapent…', conclusion: 'mais personne ne fait mieux.' },

  { duree: 6, visuel: 'texte',
    texte: 'Le meilleur a imposé|sa vision…',
    sous_texte: '…mais personne n’a cherché à innover.' },

  { duree: 9, visuel: 'generation', phase: 'es',
    texte: 'Test 3 :|les stratégies|d’évolution.',
    sous_texte: 'Un Duc au centre, 100 variantes autour.|On regarde TOUTES les variantes|pour savoir dans quelle direction avancer.' },

  { duree: 9, visuel: 'courbes', series: ['classique', 'secousse', 'iles', 'es'],
    texte: 'Ça monte|presque à chaque fois.' },

  { duree: 5, visuel: 'texte',
    texte: 'Même les ratés|servent de boussole.' },

  { duree: 10, visuel: 'barres', min: 1300, max: 2000,
    texte: 'Or gagné sur 30 cités|jamais vues :',
    barres: [
      { nom: 'Ma règle', valeur: 1555, repere: true },
      { nom: 'Classique', valeur: 1572 },
      { nom: 'Secousses', valeur: 1572 },
      { nom: 'Îles', valeur: 1535 },
      { nom: 'Stratégies d’évolution', valeur: 1918, duc: true }],
    conclusion: '+23 %|sur ma règle.' },

  { duree: 7, visuel: 'texte',
    texte: 'Ce qu’il a appris :',
    sous_texte: '50 % de familles en plus,|deux fois plus de naissances,|et il bâtit davantage.' },

  { duree: 6, visuel: 'jeu', jeu: 'depart_groupe', zoom: [1.0, 1.1],
    texte: 'Mais dans les derniers tours…|il presse tout le monde.' },

  { duree: 6, visuel: 'texte',
    texte: 'Il fait grandir sa cité…|tant que ça rapporte.',
    sous_texte: 'L’or compte au dernier tour. Pas les habitants.' },

  { duree: 5, visuel: 'fin', jeu: 'nuit',
    texte: 'Le Duc maison', sous_texte: 'À suivre…' },
];

// Couleurs (une seule couleur d'accent)
export const STYLE = { papier: '#f4efe4', encre: '#2b2418', doux: '#7a6e5c', accent: '#8a3b12', or: '#c99a1e', vert: '#3f7a3a', bleu: '#3c6fb0', rouge: '#b23a3a' };
