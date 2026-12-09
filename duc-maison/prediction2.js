// ============================================================================
//  PRÉDICTION des étapes 2 et suivantes (appelé par prediction.js).
//  Trop de combinaisons pour tout essayer : on part d'une règle raisonnable et on améliore
//  un réglage à la fois (3 passes), sur les 30 cités de test × 2 graines, puis on mesure
//  la meilleure sur 5 graines.
// ============================================================================
"use strict";
var fs = require("fs"), path = require("path");
var C = require("./commun.js"), R = require("./regles_simples.js");
var GRILLE = {
  salaire: [0, 1, 1.5, 2, 2.5, 3], seuil: [30, 40, 50, 60, 70, 80, 90], ration: [0, 1, 2], prix_n: [0, 0.5, 1, 1.5, 2, 3],
  stock: [0.5, 1, 2, 3, 5], reserve_hiver: [0, 2, 4, 6, 9], fin_tours: [0, 2, 4]
};
var NOMS = { salaire: "Salaire", seuil: "Repos sous (énergie)", ration: "Ration gratuite", prix_n: "Prix du grain",
             stock: "Stock de grain visé (tours)", reserve_hiver: "Réserve en plus avant l'hiver (tours)", fin_tours: "Derniers tours à salaire 0" };
module.exports = function (etape, n, mode) {
  var cites = C.jeuDeCites(etape, C.JEUX.test, 30);
  var cache = {};
  function evaluer(p, graines) {
    var k = JSON.stringify(p) + graines.join(","); if (cache[k] != null) return cache[k];
    var s = 0, m = 0, partis = 0;
    cites.forEach(function (c) { var cfg = C.configPour(etape, c);
      graines.forEach(function (g) { var r = C.jouer(cfg, g, R.regle2(p)); s += r.score; partis += r.etat.compteurs.partis; m++; }); });
    return (cache[k] = { score: s / m, partis: partis / m });
  }
  var DEPARTS = [{ salaire: 2, seuil: 70, ration: 1, prix_n: 1, stock: 2, reserve_hiver: 4, fin_tours: 0, fin_salaire: 0 },
                 { salaire: 1, seuil: 50, ration: 0, prix_n: 0, stock: 1, reserve_hiver: 0, fin_tours: 0, fin_salaire: 0 },
                 { salaire: 3, seuil: 80, ration: 2, prix_n: 2, stock: 3, reserve_hiver: 6, fin_tours: 0, fin_salaire: 0 },
                 { salaire: 0, seuil: 90, ration: 2, prix_n: 0, stock: 1, reserve_hiver: 4, fin_tours: 0, fin_salaire: 0 }];
  var atelier = !(etape.ordres && etape.ordres.artisanat && etape.ordres.artisanat.actif === false);
  if (atelier) { GRILLE.atelier = [0, 0.25, 0.5, 0.75, 1]; GRILLE.prix = [2, 3, 4, 5, 6, 8];
    NOMS.atelier = "Part des non-fermiers à l'atelier"; NOMS.prix = "Prix des produits de l'atelier";
    DEPARTS.forEach(function (d, i) { d.atelier = [0.5, 0, 1, 0.25][i]; d.prix = [4, 3, 6, 5][i]; }); }
  var batir = etape.ordres && etape.ordres.batir && etape.ordres.batir.actif === true;
  if (batir) { GRILLE.batir = [0, 1, 2, 3, 5]; NOMS.batir = "Logements libres visés (bâtir)";
    DEPARTS.forEach(function (d, i) { d.batir = [1, 0, 3, 2][i]; }); }
  // Points de départ en plus : les meilleures règles déjà trouvées aux autres étapes (même objectif)
  try { fs.readdirSync(path.join(__dirname, "resultats")).forEach(function (f) {
    if (!/^prediction-etape[\d.]+-/.test(f) || f.indexOf("-" + mode + ".json") < 0 || f === "prediction-etape" + n + "-" + mode + ".json") return;
    var m = JSON.parse(fs.readFileSync(path.join(__dirname, "resultats", f), "utf8")).meilleure; if (!m) return;
    var d = Object.assign({}, DEPARTS[0]); Object.keys(GRILLE).forEach(function (k) { if (m[k] != null) d[k] = m[k]; }); DEPARTS.push(d); }); } catch (e) {}
  var essais = 0, gagnant = null, gagnantSc = -Infinity;
  DEPARTS.forEach(function (dep) {
  var p = dep, meil = evaluer(p, [1, 2]).score;
  for (var passe = 0; passe < 5; passe++) {
    var change = false;
    Object.keys(GRILLE).forEach(function (cle) {
      GRILLE[cle].forEach(function (v) {
        if (v === p[cle]) return;
        var q = Object.assign({}, p); q[cle] = v; essais++;
        var sc = evaluer(q, [1, 2]).score;
        if (sc > meil + 1e-9) { meil = sc; p = q; change = true; }
      });
    });
    if (!change) break;
  }
  if (meil > gagnantSc) { gagnantSc = meil; gagnant = p; }
  });
  var p = gagnant;
  var fin = evaluer(p, [1, 2, 3, 4, 5]);
  var refs = Object.keys(R.REFERENCES2).map(function (k) {
    var s = 0, m = 0; cites.forEach(function (c) { var cfg = C.configPour(etape, c);
      [1, 2, 3, 4, 5].forEach(function (g) { s += C.jouer(cfg, g, R.REFERENCES2[k]).score; m++; }); });
    return { nom: k, score: s / m };
  });
  var r1 = function (x) { return Math.round(x * 10) / 10; }, unite = mode === "or" ? "or" : mode === "moral" ? "de moral" : "";
  var L = ["# Prédiction de l'étape " + n + " · objectif « " + mode + " » (avant entraînement)", "",
    "Calculée le " + new Date().toISOString().slice(0, 10) + " : " + essais + " règles essayées sur les 30 cités de test, en améliorant un réglage à la fois.", "",
    "## Meilleure règle trouvée", "", "| Réglage | Valeur |", "|---|---|"];
  Object.keys(GRILLE).forEach(function (k) { L.push("| " + NOMS[k] + " | " + p[k] + " |"); });
  L.push("", "Score moyen (30 cités × 5 graines) : **" + r1(fin.score) + " " + unite + "**, habitants partis : " + r1(fin.partis) + ".", "",
         "## Dirigeants de référence", "", "| Dirigeant | Score |", "|---|---|");
  refs.forEach(function (r) { L.push("| " + r.nom + " | " + r1(r.score) + " |"); });
  L.push("", "**Ce qu'on attend du Duc maison** : au moins " + r1(fin.score) + ". Cette règle suit les saisons (réserve avant l'hiver) : le Duc doit apprendre la même anticipation.");
  var meilleure = Object.assign({}, p, { score: fin.score });
  fs.mkdirSync(path.join(__dirname, "resultats"), { recursive: true });
  var base = path.join(__dirname, "resultats", "prediction-etape" + n + "-" + mode);
  fs.writeFileSync(base + ".md", L.join("\n") + "\n");
  fs.writeFileSync(base + ".json", JSON.stringify({ mode: mode, meilleure: meilleure, references: refs }, null, 1));
  console.log(L.join("\n"));
};
