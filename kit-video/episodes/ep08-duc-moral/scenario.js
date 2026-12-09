// ============================================================================
//  ÉPISODE 8 (9:16) : le Duc « moral ». Seul fichier à modifier pour le texte ou le rythme. « | » = retour à la ligne.
//  Données réelles : étape 4.3, resultats/fin (test sur 30 cités jamais vues × 5 graines).
//  - tours : séries 'es_or' et 'es_moral', données 'pop' | 'moral' | 'tresor' (tours 0..70)
//  - duojeu : deux plans filmés du jeu, l'un au-dessus de l'autre (jeux: [haut, bas])
//  La vidéo dure la somme des durées (node duc9v/duree.mjs avant le rendu).
// ============================================================================
export const SCENES = [
  { duree: 5, visuel: 'jeu', jeu: 'ville_moral', zoom: [1.0, 1.1],
    texte: 'Et si le Duc|voulait juste|des gens heureux ?' },

  { duree: 4, visuel: 'titre',
    texte: 'Le Duc maison', sous_texte: 'Épisode 8 · Le Duc « moral »' },

  { duree: 6, visuel: 'texte',
    texte: 'Son but :|le moral.',
    sous_texte: 'Le moral moyen des 30 derniers tours.|Un habitant parti compte pour 0.' },

  { duree: 5, visuel: 'texte',
    texte: 'Même village,|même départ.',
    sous_texte: 'Il part du Duc « or »|et s’entraîne 150 générations.' },

  { duree: 10, visuel: 'barres', min: 0, max: 100,
    texte: 'Le moral des habitants :',
    barres: [
      { nom: 'Ma règle', valeur: 74, repere: true },
      { nom: 'Le Duc « or »', valeur: 43 },
      { nom: 'Le Duc « moral »', valeur: 92, duc: true }],
    conclusion: '92 sur 100.|Personne ne part.' },

  { duree: 10, visuel: 'tours', donnee: 'moral', series: ['es_or', 'es_moral'], nouvelles: ['es_moral'], noms: ['Duc « or »', 'Duc « moral »'], max: 100, graduations: [0, 25, 50, 75, 100], T: 70,
    texte: 'Le moral,|tour par tour :',
    conclusion: 'Heureux dès le tour 15,|et jusqu’au bout.' },

  { duree: 4, visuel: 'texte',
    texte: 'Mais regardez|leurs villes.' },

  { duree: 8, visuel: 'duojeu', jeux: ['ville_or', 'ville_moral'],
    texte: 'Au tour 70 :',
    noms: ['Duc « or »', 'Duc « moral »'],
    details: ['35 habitants · 1 489 or', '10 habitants · 230 or'] },

  { duree: 10, visuel: 'tours', donnee: 'pop', series: ['es_or', 'es_moral'], nouvelles: ['es_or', 'es_moral'], noms: ['Duc « or »', 'Duc « moral »'], max: 40, graduations: [0, 10, 20, 30, 40], T: 70,
    texte: 'Leurs habitants :',
    conclusion: 'Il n’a jamais bâti|une seule maison.' },

  { duree: 8, visuel: 'texte',
    texte: 'Pourquoi ?',
    sous_texte: 'Sans maison libre, personne n’arrive.|Pas de nouveaux venus…|donc pas de mécontents.' },

  { duree: 5, visuel: 'jeu', jeu: 'ville_or_proche', zoom: [1.0, 1.08],
    texte: 'Le Duc « or » grandit,|mais paie mal.' },

  { duree: 9, visuel: 'cartes',
    texte: 'Deux Ducs, deux villes :',
    cartes: [
      { titre: 'Duc « or »', lignes: ['ville de 35 habitants', 'salaire 2,3 · moral 43'] },
      { titre: 'Duc « moral »', lignes: ['hameau de 10 habitants', 'salaire 5 · moral 92'] }] },

  { duree: 8, visuel: 'texte',
    texte: 'Chacun sacrifie|ce que son but|ne compte pas.',
    sous_texte: 'L’un, le bonheur de ses habitants.|L’autre, l’avenir de son village.' },

  { duree: 5, visuel: 'fin', jeu: 'ville_moral',
    texte: 'À suivre', sous_texte: 'Merci d’avoir regardé' },
];

export const STYLE = { papier: '#f4efe4', encre: '#2b2418', doux: '#7a6e5c', accent: '#8a3b12', or: '#c99a1e', vert: '#3f7a3a', bleu: '#3c6fb0', rouge: '#b23a3a' };
