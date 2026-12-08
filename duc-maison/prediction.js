// ============================================================================
//  PRÉDICTION de l'étape 1, AVANT l'entraînement.
//  On essaie toutes les règles simples (salaire, seuil de repos, salaire des derniers tours)
//  sur les cités de TEST et on garde la meilleure. Le Duc maison devrait au moins la retrouver.
//  Usage : node prediction.js [--etape 1]
// ============================================================================
"use strict";
var fs = require("fs"), path = require("path");
var C = require("./commun.js"), R = require("./regles_simples.js");
var n = 1, mode = null; process.argv.forEach(function (a, i) { if (a === "--etape") n = +process.argv[i + 1]; if (a === "--mode") mode = process.argv[i + 1]; });
var etape = C.chargerEtape(n);
if (mode) { etape.partie.mode = mode; } mode = etape.partie.mode;
if (n >= 2) { require("./prediction2.js")(etape, n, mode); return; }
var cites = C.jeuDeCites(etape, C.JEUX.test, 30), GRAINES = [1, 2, 3, 4, 5];
function evaluer(p) {
  var s = 0, k = 0;
  cites.forEach(function (c) { var cfg = C.configPour(etape, c);
    GRAINES.forEach(function (g) { s += C.jouer(cfg, g, R.regle(p)).score; k++; }); });
  return s / k;
}
var res = [];
[0, 0.5, 1, 1.5, 2, 2.5, 3, 4].forEach(function (sal) {
  for (var seuil = 0; seuil <= 90; seuil += 10)
    [0, 1, 2, 3, 4].forEach(function (ft) {
      [0].forEach(function (fs_) { res.push({ salaire: sal, seuil: seuil, fin_tours: ft, fin_salaire: fs_, score: evaluer({ salaire: sal, seuil: seuil, fin_tours: ft, fin_salaire: fs_ }) }); });
    });
});
res.sort(function (a, b) { return b.score - a.score; });
var sansFin = res.filter(function (r) { return r.fin_tours === 0; });
var refs = Object.keys(R.REFERENCES).map(function (k) {
  var s = 0, m = 0; cites.forEach(function (c) { var cfg = C.configPour(etape, c);
    GRAINES.forEach(function (g) { s += C.jouer(cfg, g, R.REFERENCES[k]).score; m++; }); });
  return { nom: k, score: s / m };
});
var r1 = function (x) { return Math.round(x * 10) / 10; };
var L = ["# Prédiction de l'étape " + n + " (avant entraînement)", "",
  "Calculée le " + new Date().toISOString().slice(0, 10) + " en essayant " + res.length + " règles simples sur les 30 cités de test × 5 graines.", "",
  "## Meilleure règle trouvée", "",
  "- Salaire : **" + res[0].salaire + "**, repos quand l'énergie passe sous **" + res[0].seuil + "**" +
  (res[0].fin_tours ? ", puis salaire **" + res[0].fin_salaire + "** les **" + res[0].fin_tours + "** derniers tours" : ""),
  "- Or moyen au trésor en fin de partie : **" + r1(res[0].score) + "**", "",
  "Meilleure règle **sans** changement en fin de partie : salaire " + sansFin[0].salaire + ", repos sous " + sansFin[0].seuil + " d'énergie, or moyen " + r1(sansFin[0].score) + ".", "",
  "## Les 10 meilleures règles", "", "| Salaire | Repos sous | Derniers tours à salaire 0 | Or moyen |", "|---|---|---|---|"];
res.slice(0, 10).forEach(function (r) { L.push("| " + r.salaire + " | " + r.seuil + " | " + r.fin_tours + " | " + r1(r.score) + " |"); });
L.push("", "## Dirigeants de référence", "", "| Dirigeant | Or moyen |", "|---|---|");
refs.forEach(function (r) { L.push("| " + r.nom + " | " + r1(r.score) + " |"); });
L.push("", "**Ce qu'on attend du Duc maison** : au moins " + r1(res[0].score) + " d'or en moyenne sur ces mêmes cités. S'il fait mieux, c'est qu'il a trouvé plus fin qu'une règle fixe (par exemple adapter le repos à chaque habitant ou le salaire au moral).");
fs.mkdirSync(path.join(__dirname, "resultats"), { recursive: true });
fs.writeFileSync(path.join(__dirname, "resultats", "prediction-etape" + n + ".md"), L.join("\n") + "\n");
fs.writeFileSync(path.join(__dirname, "resultats", "prediction-etape" + n + ".json"), JSON.stringify({ meilleure: res[0], sans_fin: sansFin[0], references: refs }, null, 1));
console.log(L.join("\n"));
