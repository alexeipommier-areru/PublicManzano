// ============================================================================
//  ÉPISODE 7 (9:16) : zoom sur les stratégies d'évolution. Seul fichier à modifier pour le texte ou le rythme. « | » = retour à la ligne.
//  Données réelles : resultats/zoomES (150 générations, test sur 30 cités jamais vues × 5 graines).
//  La vidéo dure la somme des durées (node duc8v/duree.mjs avant le rendu).
// ============================================================================
export const SCENES = [
  { duree: 5, visuel: 'jeu', jeu: 'maisons_ete', zoom: [1.0, 1.1],
    texte: 'Le Duc évolutif|a battu tout le monde.|Coup de chance ?' },

  { duree: 4, visuel: 'titre',
    texte: 'Le Duc maison', sous_texte: 'Épisode 7 · Zoom sur les|stratégies d’évolution' },

  { duree: 9, visuel: 'generation', phase: 'es',
    texte: 'Rappel : les stratégies|d’évolution',
    sous_texte: 'On essaie 100 variantes d’un seul Duc|et on suit la direction qui marche.' },

  { duree: 5, visuel: 'texte',
    texte: 'Pour vérifier,|on recommence.',
    sous_texte: 'Même étape, 150 générations,|mais un autre hasard.' },

  { duree: 11, visuel: 'barres', min: 1300, max: 2100,
    texte: 'Étape 4.2, 3 essais :',
    barres: [
      { nom: 'Ma règle', valeur: 1555, repere: true },
      { nom: 'Duc classique', valeur: 1572 },
      { nom: 'Stratégies d’évolution, essai 1', valeur: 1918, duc: true },
      { nom: 'Stratégies d’évolution, essai 2', valeur: 1862, duc: true },
      { nom: 'Stratégies d’évolution, essai 3', valeur: 2054, duc: true }],
    conclusion: '3 sur 3.|Pas de la chance.' },

  { duree: 6, visuel: 'texte',
    texte: 'Et tous ne trichent pas.',
    sous_texte: 'Essai 1 : 11 départs.|Essais 2 et 3 : 5 à 6 départs.' },

  { duree: 5, visuel: 'texte',
    texte: 'Et si on part|de zéro ?',
    sous_texte: 'Un Duc tiré au hasard,|sur une étape plus simple.' },

  { duree: 9, visuel: 'barres', min: 0, max: 520,
    texte: 'Étape 2.2, depuis zéro :',
    barres: [
      { nom: 'Ma règle', valeur: 506, repere: true },
      { nom: 'Duc classique', valeur: 286 },
      { nom: 'Stratégies d’évolution', valeur: 4, duc: true }],
    conclusion: 'Les stratégies d’évolution|ne bougent pas.' },

  { duree: 8, visuel: 'texte',
    texte: 'Pourquoi ?',
    sous_texte: 'Un Duc au hasard ne fait rien d’utile.|Toutes ses variantes font… rien.|Pas de différence, pas de boussole.' },

  { duree: 6, visuel: 'texte',
    texte: 'On lui donne|une ébauche.',
    sous_texte: 'le meilleur de 100 Ducs|tirés au hasard' },

  { duree: 11, visuel: 'barres', min: 0, max: 520,
    texte: 'Étape 2.2, avec ébauche :',
    barres: [
      { nom: 'Ma règle', valeur: 506, repere: true },
      { nom: 'Duc classique', valeur: 286 },
      { nom: 'Stratégies d’évolution, depuis zéro', valeur: 4 },
      { nom: 'Stratégies d’évolution, avec ébauche', valeur: 481, duc: true }],
    conclusion: 'Presque|ma règle.' },

  { duree: 7, visuel: 'texte',
    texte: 'Les stratégies|d’évolution|ne créent rien|à partir de rien.',
    sous_texte: 'Elles perfectionnent.|Comme un artisan, il leur faut une ébauche.' },

  { duree: 5, visuel: 'fin', jeu: 'nuit',
    texte: 'À suivre', sous_texte: 'Merci d’avoir regardé' },
];
export const STYLE = { papier: '#f4efe4', encre: '#2b2418', doux: '#7a6e5c', accent: '#8a3b12', or: '#c99a1e', vert: '#3f7a3a', bleu: '#3c6fb0', rouge: '#b23a3a' };
