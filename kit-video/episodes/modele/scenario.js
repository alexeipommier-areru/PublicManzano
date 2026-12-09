// ============================================================================
//  MODÈLE DE SCÉNARIO : un exemple de chaque type de scène. Copiez ce dossier pour un nouvel épisode.
//  Le seul fichier à modifier pour le texte ou le rythme. « | » = retour à la ligne.
//  La vidéo dure la somme des durées (en secondes). Détail de chaque type : CATALOGUE-SCENES.md
// ============================================================================
export const SCENES = [
  // Plan filmé du jeu (dossier plans/), avec une légende en bas. zoom : [début, fin] (travelling avant).
  { duree: 5, visuel: 'jeu', jeu: 'maisons_ete', zoom: [1.0, 1.1],
    texte: 'Une question|qui accroche.' },

  // Carton de titre, fond sombre.
  { duree: 4, visuel: 'titre',
    texte: 'Le Duc maison', sous_texte: 'Épisode N · Titre' },

  // Texte seul, fond papier : une phrase forte + une explication.
  { duree: 6, visuel: 'texte',
    texte: 'Une idée|par scène.',
    sous_texte: 'Le sous-texte explique|en une ou deux lignes.' },

  // Barres horizontales. repere: true = la référence (trait pointillé), duc: true = couleur mise en avant.
  { duree: 10, visuel: 'barres', min: 0, max: 100,
    texte: 'Une comparaison :',
    barres: [
      { nom: 'Ma règle', valeur: 74, repere: true },
      { nom: 'Le Duc A', valeur: 43 },
      { nom: 'Le Duc B', valeur: 92, duc: true }],
    conclusion: 'La phrase|à retenir.' },

  // Une grandeur tour par tour pour 1 ou 2 séries de donnees.js > TOURS. T = dernier tour affiché.
  // nouvelles : séries qui se dessinent pendant la scène (les autres sont déjà là). zone / zone_nom : bande des N derniers tours.
  { duree: 10, visuel: 'tours', donnee: 'pop', series: ['duc_a', 'duc_b'], nouvelles: ['duc_a', 'duc_b'], noms: ['Duc A', 'Duc B'],
    max: 40, graduations: [0, 10, 20, 30, 40], T: 70, zone: 20, zone_nom: 'les 20 derniers tours',
    texte: 'Leurs habitants :',
    conclusion: 'Ce que montre|la courbe.' },

  // Deux ou trois cartes qui arrivent l'une après l'autre.
  { duree: 8, visuel: 'cartes',
    texte: 'Deux Ducs :',
    cartes: [
      { titre: 'Duc A', lignes: ['grande ville', 'moral 43'] },
      { titre: 'Duc B', lignes: ['petit hameau', 'moral 92'] }] },

  // Deux plans filmés du jeu l'un au-dessus de l'autre.
  { duree: 8, visuel: 'duojeu', jeux: ['ville_or', 'ville_moral'],
    texte: 'Au tour 70 :',
    noms: ['Duc A', 'Duc B'],
    details: ['35 habitants', '10 habitants'] },

  // Un grand nombre (le score de ma règle par ex.).
  { duree: 6, visuel: 'regle', valeur: 1164,
    texte: 'Ma règle ?', sous_texte: 'ce qu’elle fait, en une ligne' },

  // Schéma de l'apprentissage. phase : jouer | classer | garder | enfants | boucle | secousse | iles | es
  { duree: 9, visuel: 'generation', phase: 'es',
    texte: 'Les stratégies|d’évolution',
    sous_texte: 'On essaie 100 variantes d’un seul Duc|et on suit la direction qui marche.' },

  // Schéma du cerveau. mode : entrees | sorties | formule | reseau
  { duree: 8, visuel: 'cerveau', mode: 'reseau',
    texte: 'Le cerveau du Duc', sous_texte: '51 entrées, 16 neurones, 13 décisions' },

  // Carton de fin sur un plan du jeu.
  { duree: 5, visuel: 'fin', jeu: 'nuit',
    texte: 'À suivre', sous_texte: 'Merci d’avoir regardé' },
];

// Couleurs (facultatif : sans STYLE, le moteur prend celles-ci).
export const STYLE = { papier: '#f4efe4', encre: '#2b2418', doux: '#7a6e5c', accent: '#8a3b12', or: '#c99a1e', vert: '#3f7a3a', bleu: '#3c6fb0', rouge: '#b23a3a' };
