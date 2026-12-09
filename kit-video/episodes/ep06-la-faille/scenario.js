// ============================================================================
//  ÉPISODE 6 (9:16) : la faille. Seul fichier à modifier pour le texte ou le rythme. « | » = retour à la ligne.
//  - tours : une grandeur tour par tour (donnee 'pop' | 'tresor'), séries 'es_or' (but : or au dernier tour)
//    et 'es_or20' (but : or moyen des 20 derniers tours) — données réelles, donnees.js
//  La vidéo dure la somme des durées (node duc7v/duree.mjs avant le rendu).
// ============================================================================
export const SCENES = [
  { duree: 5, visuel: 'jeu', jeu: 'depart_groupe', zoom: [1.0, 1.1],
    texte: 'Mon meilleur Duc…|a triché.' },

  { duree: 4, visuel: 'titre',
    texte: 'Le Duc maison', sous_texte: 'Épisode 6 · La faille' },

  { duree: 5, visuel: 'texte',
    texte: 'Son but :|l’or au DERNIER tour.',
    sous_texte: 'Rien d’autre ne compte.' },

  { duree: 10, visuel: 'tours', donnee: 'pop', series: ['es_or'], noms: ['Duc évolutif'], max: 30, graduations: [0, 10, 20, 30],
    texte: 'Ses habitants,|tour par tour :', sous_texte: 'moyenne sur 30 cités jamais vues',
    conclusion: '28 habitants… puis 17.|10 départs en 2 tours.' },

  { duree: 9, visuel: 'tours', donnee: 'tresor', series: ['es_or'], noms: ['Duc évolutif'], max: 2000, graduations: [0, 500, 1000, 1500, 2000],
    texte: 'Et son trésor :',
    conclusion: '+300 or|dans les 3 derniers tours.' },

  { duree: 6, visuel: 'texte',
    texte: 'Après le dernier tour,|plus rien ne compte.',
    sous_texte: 'Il vide les poches de la cité…|et tant pis pour demain.' },

  { duree: 5, visuel: 'texte',
    texte: 'Ce n’est pas un bug.',
    sous_texte: 'C’est le but qui était mal écrit.' },

  { duree: 8, visuel: 'cartes',
    texte: 'On change le but :',
    cartes: [
      { titre: 'Avant', lignes: ['l’or au dernier tour'] },
      { titre: 'Maintenant', lignes: ['l’or moyen', 'des 20 derniers tours'] }] },

  { duree: 6, visuel: 'regle', valeur: 1164,
    texte: 'Ma règle avec ce but ?', sous_texte: 'elle coupe encore le salaire à la fin' },

  { duree: 9, visuel: 'barres', min: 900, max: 1600,
    texte: 'Avec le nouveau but,|150 générations :',
    barres: [
      { nom: 'Ma règle', valeur: 1164, repere: true },
      { nom: 'L’ancien Duc évolutif', valeur: 1322 },
      { nom: 'Le Duc évolutif réentraîné', valeur: 1425, duc: true }],
    conclusion: '+22 %|sur ma règle.' },

  { duree: 11, visuel: 'tours', donnee: 'pop', series: ['es_or', 'es_or20'], nouvelles: ['es_or20'], noms: ['ancien but', 'nouveau but'], max: 30, graduations: [0, 10, 20, 30],
    zone: 20, zone_nom: 'les 20 tours qui comptent',
    texte: 'Et ses habitants ?',
    conclusion: 'Moins de départs à la fin…|mais une cité plus petite.' },

  { duree: 6, visuel: 'texte',
    texte: 'Il triche moins…|mais il triche encore.',
    sous_texte: '6 départs dans les 5 derniers tours,|au lieu de 10.' },

  { duree: 7, visuel: 'texte',
    texte: 'Pourquoi ?',
    sous_texte: 'Les derniers tours comptent aussi.|Tant qu’il y a une fin,|il y a un « après » qui ne compte pas.' },

  { duree: 6, visuel: 'texte',
    texte: 'Autre idée :|cacher la fin.',
    sous_texte: 'La partie s’arrête entre le tour 70 et le 90.|On lui annonce 80.' },

  { duree: 9, visuel: 'barres', min: 1000, max: 2300,
    texte: 'Fin cachée, but : l’or',
    barres: [
      { nom: 'Ma règle', valeur: 1499, repere: true },
      { nom: 'Le Duc évolutif', valeur: 2169, duc: true }],
    conclusion: 'Il gagne…|mais il triche encore.' },

  { duree: 7, visuel: 'texte',
    texte: 'Il parie|sur le tour 80.',
    sous_texte: 'Ses habitants partent aux tours 81 à 84.|Si la partie continue,|une cité vidée ne lui coûte presque rien.' },

  { duree: 6, visuel: 'texte',
    texte: 'Dernière idée :|ne rien annoncer.',
    sous_texte: 'Aucune date.|Le Duc ne sait rien de la fin.' },

  { duree: 11, visuel: 'barres', min: 600, max: 2300,
    texte: 'Sans aucune date :',
    barres: [
      { nom: 'Ma règle', valeur: 1428, repere: true },
      { nom: 'Le Duc d’avant, sans sa date', valeur: 881 },
      { nom: 'Le Duc réentraîné', valeur: 2103, duc: true }],
    conclusion: '2 départs.|Il ne triche plus.' },

  { duree: 7, visuel: 'texte',
    texte: 'La triche|ne rapportait|que 3 %.',
    sous_texte: '2 103 or honnêtes contre 2 169,|et 33 habitants au lieu de 20.' },

  { duree: 6, visuel: 'texte',
    texte: 'Un but flou|donne|un Duc tricheur.',
    sous_texte: 'Un but précis, sans date à exploiter,|donne un Duc honnête.' },

  { duree: 5, visuel: 'fin', jeu: 'maisons_ete',
    texte: 'Prochain épisode', sous_texte: 'Le Duc « moral »' },
];

// Couleurs (une seule couleur d'accent)
export const STYLE = { papier: '#f4efe4', encre: '#2b2418', doux: '#7a6e5c', accent: '#8a3b12', or: '#c99a1e', vert: '#3f7a3a', bleu: '#3c6fb0', rouge: '#b23a3a' };
