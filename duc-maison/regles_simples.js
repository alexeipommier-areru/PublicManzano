// ============================================================================
//  Dirigeants « à règle simple » de l'étape 1 : références et prédiction à la main.
//  Une règle = salaire fixe, repos si énergie < seuil, et (option) un autre salaire les k derniers tours.
// ============================================================================
"use strict";
function regle(p) {   // p = { salaire, seuil, fin_tours, fin_salaire }
  return function (e) {
    var fin = p.fin_tours && e.tours_max - e.tour <= p.fin_tours;
    var aff = {};
    e.habitants.forEach(function (h) {
      if (h.statut === "present" && !h.enfant) aff[h.id] = h.energie < p.seuil ? "repos" : "extraire";
    });
    return { ordres: { politique: { salaire: fin ? p.fin_salaire : p.salaire }, affectations: aff } };
  };
}
function aleatoire(e) {
  var aff = {}, k = e.tour * 31 + 7;
  e.habitants.forEach(function (h, i) { if (h.statut === "present") { k = (k * 1103515245 + 12345 + i) >>> 0; aff[h.id] = (k >>> 16) % 2 ? "repos" : "extraire"; } });
  return { ordres: { politique: { salaire: ((k >>> 8) % 6) }, affectations: aff } };
}
var REFERENCES = {
  "aléatoire":            aleatoire,
  "toujours au travail":  regle({ salaire: 1, seuil: 0 }),
  "prudent (référence)":  regle({ salaire: 2, seuil: 40 })
};
module.exports = { regle: regle, REFERENCES: REFERENCES };
