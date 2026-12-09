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

// ---- Étape 2 et suivantes : nourrir d'abord (avec réserve avant l'hiver), le reste au bois.
// p = { salaire, seuil, ration, prix_n, stock, reserve_hiver, fin_tours, fin_salaire }
function regle2(p) {
  return function (e) {
    var cfg = e.config, S = cfg.saisons, ad = e.habitants.filter(function (h) { return h.statut === "present" && !h.enfant; });
    var n = Math.max(1, e.habitants.filter(function (h) { return h.statut === "present"; }).length);
    var i = Math.floor(e.tour / S.duree) % 4, avantHiver = i === 3 ? 0 : (3 - i) * S.duree - (e.tour % S.duree);
    var conso = n * Math.max(1, p.ration), cible = conso * (p.stock + (avantHiver <= 2 * S.duree ? p.reserve_hiver : 0));
    var rend = (S.liste[i].rendement || {}).cultiver; rend = rend == null ? 1 : rend;
    var dispo = ad.filter(function (h) { return h.energie >= p.seuil; }).sort(function (a, b) { return b.energie - a.energie; });
    var fermiers = rend < 0.5 ? 0 : Math.ceil(Math.max(0, cible - e.cite.nourriture + conso) / Math.max(0.5, 3 * rend));
    var aff = {}, k = 0;
    ad.forEach(function (h) { if (h.energie < p.seuil) aff[h.id] = "repos"; });
    // Étape 3 : une part (p.atelier) des non-fermiers va à l'atelier, tant qu'il reste du bois au-delà du chauffage
    var reste = dispo.length - Math.min(fermiers, dispo.length), nAt = p.atelier ? Math.round(reste * p.atelier) : 0;
    var boisLibre = e.cite.materiaux - (avantHiver <= S.duree ? 0.5 * n * S.duree : 0);
    // Étape 4 : bâtir tant qu'il manque des logements libres (p.batir = nombre visé), 4 bois par logement
    var nB = 0;
    if (p.batir && e.cite.logements != null && e.cite.logements < 900) {
      var libres = Math.floor(e.cite.logements + 1e-9) - n;
      var cB = (cfg.ordres.batir && cfg.ordres.batir.par_unite) || 4;
      nB = Math.min(Math.max(0, p.batir - libres), Math.floor(Math.max(0, boisLibre) / cB), reste);
      boisLibre -= cB * nB; nAt = Math.min(nAt, reste - nB);
    }
    nAt = Math.min(nAt, Math.floor(Math.max(0, boisLibre) / 2));
    dispo.forEach(function (h) { aff[h.id] = k < fermiers ? "cultiver" : (k < fermiers + nB ? "batir" : (k < fermiers + nB + nAt ? "artisanat" : "extraire")); k++; });
    var fin = p.fin_tours && e.tours_max - e.tour <= p.fin_tours;
    return { ordres: { politique: Object.assign({ salaire: fin ? p.fin_salaire : p.salaire, ration: p.ration, prix_nourriture: p.prix_n }, p.prix != null ? { prix: p.prix } : {}), affectations: aff } };
  };
}
module.exports.regle2 = regle2;
module.exports.REFERENCES2 = {
  "aléatoire": aleatoire,
  "toujours au travail": function (e) { var aff = {}, i = 0; e.habitants.forEach(function (h) { if (h.statut === "present" && !h.enfant) aff[h.id] = i++ % 2 ? "cultiver" : "extraire"; });
    return { ordres: { politique: { salaire: 1, ration: 1, prix_nourriture: 1 }, affectations: aff } }; },
  "prudent (référence)": regle2({ salaire: 2, seuil: 40, ration: 1, prix_n: 1, stock: 2, reserve_hiver: 0 })
};

// Choisit les règles adaptées à l'étape
module.exports.pour = function (n) { return n >= 2 ? { regle: regle2, references: module.exports.REFERENCES2 } : { regle: regle, references: REFERENCES }; };
