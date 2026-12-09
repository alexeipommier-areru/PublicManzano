// Données des graphiques « tour par tour » (visuel 'tours'). Une série = { nom_de_donnee: [valeur au tour 0, tour 1, …] }.
// EXEMPLE INVENTÉ pour le modèle. Pour un vrai épisode, Claude remplit ce fichier avec les moyennes des parties de test.
const T = 70, serie = (f) => Array.from({ length: T + 1 }, (_, t) => Math.round(f(t) * 10) / 10);
export const TOURS = {
  duc_a: { pop: serie((t) => 8 + 27 * Math.min(1, t / 55)), moral: serie((t) => 55 - 10 * Math.min(1, t / 40)) },
  duc_b: { pop: serie((t) => 8 + 2 * Math.min(1, t / 15)), moral: serie((t) => 60 + 32 * Math.min(1, t / 15)) },
};
export const COURBES = {};   // courbes d'apprentissage par génération (visuel 'courbes', voir épisode 5)
export const MORAL = {};
