// ============================================================================
//  ÉPISODE 9 (9:16) : le Duc « mixte », riche ET heureux ? Seul fichier à modifier pour le texte ou le rythme. « | » = retour à la ligne.
//  Données réelles : étape 4.4 (durée cachée), 20 cités de validation × 2 parties (resultats/mixte/mixte-g1).
//  - tours : séries 'es_or', 'es_moral', 'mixte', 'regle' ; données 'pop' | 'moral' | 'tresor' (tours 0..70)
// ============================================================================
export const SCENES = [
  { duree: 5, visuel: 'jeu', jeu: 'ville_or_proche', zoom: [1.0, 1.1],
    texte: 'Riche ou heureux ?|Et pourquoi pas|les deux ?' },

  { duree: 4, visuel: 'titre',
    texte: 'Le Duc maison', sous_texte: 'Épisode 9 · Riche et heureux' },

  { duree: 8, visuel: 'duojeu', jeux: ['ville_or', 'ville_moral'],
    texte: 'Deux Ducs, deux extrêmes :',
    noms: ['Duc « or »', 'Duc « moral »'],
    details: ['1 785 or · moral 46', '96 or · moral 91'] },

  { duree: 7, visuel: 'texte',
    texte: 'Nouveau but :|moitié or,|moitié moral.',
    sous_texte: '100 points =|aussi riche que le Duc « or »|ET aussi heureux que le Duc « moral ».' },

  { duree: 7, visuel: 'texte',
    texte: 'Au départ :|50 Ducs « or »,|50 Ducs « moral ».',
    sous_texte: 'Et des enfants|qui ont un parent de chaque.' },

  { duree: 7, visuel: 'texte',
    texte: 'Chaque réglage|vient du père|ou de la mère.',
    sous_texte: 'Un vrai mélange des deux cerveaux.|150 générations.' },

  { duree: 10, visuel: 'barres', min: 0, max: 100,
    texte: 'Points « riche et heureux » :',
    barres: [
      { nom: 'Ma règle', valeur: 60, repere: true },
      { nom: 'Duc « moral »', valeur: 53 },
      { nom: 'Duc « or »', valeur: 75 },
      { nom: 'Duc mixte', valeur: 78, duc: true }],
    conclusion: 'Le mixte gagne…|de peu.' },

  { duree: 4, visuel: 'texte',
    texte: 'Mais de qui|tient-il ?' },

  { duree: 8, visuel: 'texte',
    texte: '89 % de ses réglages|ressemblent|au Duc « or ».',
    sous_texte: 'La famille « moral »|a disparu en route.' },

  { duree: 9, visuel: 'texte',
    texte: 'Pourquoi ?',
    sous_texte: 'Hameau heureux mais pauvre :|53 points.|Grande ville riche :|75 points.|L’évolution garde|ce qui marche déjà.' },

  { duree: 10, visuel: 'tours', donnee: 'moral', series: ['es_or', 'mixte'], nouvelles: ['mixte'], noms: ['Duc « or »', 'Duc mixte'], max: 100, graduations: [0, 25, 50, 75, 100], T: 70,
    texte: 'Le moral,|tour par tour :',
    conclusion: 'Un peu plus heureux,|tout le long.' },

  { duree: 9, visuel: 'cartes',
    texte: 'Ce qui a changé :',
    cartes: [
      { titre: 'Duc « or »', lignes: ['salaire 2,5 · moral 49', '1,7 départ par partie'] },
      { titre: 'Duc mixte', lignes: ['+ salaire 2,7 · moral 55', '+ 0,4 départ par partie'] }] },

  { duree: 8, visuel: 'texte',
    texte: 'Pas un nouveau|chemin :|l’ancien, adouci.',
    sous_texte: '2 % d’or en moins,|4 fois moins de départs.' },

  { duree: 8, visuel: 'texte',
    texte: 'Mettre deux caractères|ensemble ne suffit pas|à les mélanger.',
    sous_texte: 'Le plus fort prend toute la place.|C’est le but qui l’a rendu plus doux.' },

  { duree: 5, visuel: 'fin', jeu: 'ville_or',
    texte: 'À suivre', sous_texte: 'Merci d’avoir regardé' },
];

export const STYLE = { papier: '#f4efe4', encre: '#2b2418', doux: '#7a6e5c', accent: '#8a3b12', or: '#c99a1e', vert: '#3f7a3a', bleu: '#3c6fb0', rouge: '#b23a3a' };
