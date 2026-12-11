// ============================================================================
//  ÉPISODE 10 (9:16) : le Duc « équilibré », riche ET heureux pour de vrai ? Seul fichier à modifier pour le texte ou le rythme. « | » = retour à la ligne.
//  Données réelles : étape 4.4 (durée cachée), 20 cités de validation × 2 parties (resultats/equilibre/equilibre-g1).
//  - tours : séries 'es_or', 'es_moral', 'mixte', 'equilibre' ; données 'pop' | 'moral' | 'tresor' (tours 0..70)
// ============================================================================
export const SCENES = [
  { duree: 5, visuel: 'jeu', jeu: 'ville_or_proche', zoom: [1.0, 1.1],
    texte: 'Mon Duc|« riche et heureux »|était surtout…|riche.' },

  { duree: 4, visuel: 'titre',
    texte: 'Le Duc maison', sous_texte: 'Épisode 10 · Les deux à la fois' },

  { duree: 8, visuel: 'texte',
    texte: 'Le problème :|la note.',
    sous_texte: 'Je faisais la moyenne|de l’or et du moral.|Être très bon d’un seul côté|suffisait.' },

  { duree: 9, visuel: 'schema', mode: 'note',
    texte: 'Nouvelle note :|on multiplie.',
    sous_texte: 'Si l’un des deux est faible,|toute la note s’effondre.',
    lignes: [
      { nom: 'Duc « or »', or: 0.99, moral: 0.52, note: 71 },
      { nom: 'Duc « moral »', or: 0.05, moral: 1.0, note: 23 }] },

  { duree: 10, visuel: 'barres', min: 0, max: 100,
    texte: 'Avec cette nouvelle note :',
    barres: [
      { nom: 'Ma règle', valeur: 59, repere: true },
      { nom: 'Duc « moral »', valeur: 23 },
      { nom: 'Duc « or »', valeur: 71 },
      { nom: 'Duc mixte', valeur: 75 }],
    conclusion: 'Le hameau heureux|mais pauvre|ne vaut plus rien.' },

  { duree: 7, visuel: 'schema', mode: 'iles',
    texte: 'Deuxième idée :|deux îles.',
    sous_texte: 'Personne n’est éliminé dès le départ.' },

  { duree: 8, visuel: 'schema', mode: 'iles', ponts: true, legende_mix: 'enfant croisé',
    texte: 'Et un pont.',
    sous_texte: '1 enfant sur 5 a un parent|dans l’autre île.' },

  { duree: 9, visuel: 'schema', mode: 'iles', ponts: true, ponts_debut: 0.3, rattrape: true, rattrape_debut: 1.5, niveaux: [1, 0.35, 0.98],
    texte: 'Surprise :|l’île « moral » rattrape|l’île « or ».',
    conclusion: 'En 25 générations,|grâce aux enfants croisés.' },

  { duree: 10, visuel: 'barres', min: 0, max: 100,
    texte: 'Après 150 générations :',
    barres: [
      { nom: 'Ma règle', valeur: 59, repere: true },
      { nom: 'Duc « or »', valeur: 71 },
      { nom: 'Duc mixte', valeur: 75 },
      { nom: 'Duc équilibré', valeur: 77, duc: true }],
    conclusion: 'Le meilleur.|Encore de peu.' },

  { duree: 10, visuel: 'tours', donnee: 'moral', series: ['mixte', 'equilibre'], nouvelles: ['equilibre'], noms: ['Duc mixte', 'Duc équilibré'], max: 100, graduations: [0, 25, 50, 75, 100], T: 70,
    texte: 'Le moral,|tour par tour :',
    conclusion: 'Plus heureux,|presque tout le temps.' },

  { duree: 9, visuel: 'cartes',
    texte: 'Ce qui a changé :',
    cartes: [
      { titre: 'Duc mixte', lignes: ['salaire 2,7 · moral 53', '1 749 or · 0,4 départ'] },
      { titre: 'Duc équilibré', lignes: ['+ salaire 3 · moral 61', '+ 1 610 or · 0,2 départ'] }] },

  { duree: 7, visuel: 'texte',
    texte: '8 % d’or en moins,|15 % de moral en plus.',
    sous_texte: 'Il paie mieux|et revend plus de grain,|comme le Duc « moral ».' },

  { duree: 8, visuel: 'texte',
    texte: 'Un vrai mélange ?|Pas encore.',
    sous_texte: '74 % de ses réglages|ressemblent au Duc « or ».|Mais il s’en éloigne.' },

  { duree: 8, visuel: 'texte',
    texte: 'Ce qui adoucit,|ce n’est pas|le mélange.|C’est le but.',
    sous_texte: 'Change la note,|le caractère suit.' },

  { duree: 5, visuel: 'fin', jeu: 'ville_or',
    texte: 'À suivre', sous_texte: 'Merci d’avoir regardé' },
];

export const STYLE = { papier: '#f4efe4', encre: '#2b2418', doux: '#7a6e5c', accent: '#8a3b12', or: '#c99a1e', vert: '#3f7a3a', bleu: '#3c6fb0', rouge: '#b23a3a' };
