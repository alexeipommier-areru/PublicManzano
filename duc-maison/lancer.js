// ============================================================================
//  Duc maison : MENU DE LANCEMENT
//  Demande l'étape, l'objectif et la durée, puis lance la prédiction (si besoin) et les entraînements.
//  Les étapes viennent du dossier etapes\ : une nouvelle étape apparaît toute seule après une mise à jour.
//  Sans menu : node lancer.js --etape 2 --mode or --duree court
// ============================================================================
"use strict";
var fs = require("fs"), path = require("path"), cp = require("child_process"), readline = require("readline");
var A = {}; process.argv.slice(2).forEach(function (a, i, l) { if (a.indexOf("--") === 0) A[a.slice(2)] = l[i + 1]; });
var etapes = fs.readdirSync(path.join(__dirname, "etapes")).map(function (f) { var m = /^etape(\d+(?:\.\d+)?)\.json$/.exec(f); return m ? +m[1] : null; })
  .filter(function (x) { return x != null; }).sort(function (a, b) { return a - b; })
  .map(function (n) { var e = JSON.parse(fs.readFileSync(path.join(__dirname, "etapes", "etape" + n + ".json"), "utf8"));
    return { n: n, nom: e._etape.nom, description: e._etape.description, objectifs: e._etape.objectifs || [e.partie.mode] }; });
var NOMS_OBJ = { or: "S'enrichir (or du trésor à la fin)", moral: "Rendre heureux (moral moyen des 30 derniers tours)", population: "Faire grandir (habitants à la fin)" };
var DUREES = { court: { nom: "Court : 60 générations, réseau + formule (quelques minutes)", gen: 60, graines: [1] },
               complet: { nom: "Complet : 200 générations, 3 graines, réseau + formule (30 à 90 minutes)", gen: 200, graines: [1, 2, 3] },
               long: { nom: "Long : jusqu'à 1000 générations, 3 graines, réseau + formule (arrêt si plus de progrès depuis 150 générations)", gen: 1000, graines: [1, 2, 3], patience: 150 } };
var rl = readline.createInterface({ input: process.stdin, output: process.stdout });
function question(titre, choix) {   // choix = [{ cle, texte }]
  return new Promise(function (ok) {
    if (choix.length === 1) { console.log(titre + " " + choix[0].texte); return ok(choix[0].cle); }
    console.log("\n" + titre); choix.forEach(function (c, i) { console.log("  " + (i + 1) + ". " + c.texte); });
    (function demander() { rl.question("Ton choix (1-" + choix.length + ") : ", function (r) { var i = parseInt(r, 10) - 1;
      if (i >= 0 && i < choix.length) ok(choix[i].cle); else demander(); }); })();
  });
}
function lancer(args) { var r = cp.spawnSync(process.execPath, args, { cwd: __dirname, stdio: "inherit" }); return r.status === 0; }
(async function () {
  console.log("=== Duc maison ===");
  var n = A.etape ? +A.etape : await question("Quelle étape ?", etapes.map(function (e) { return { cle: e.n, texte: "Étape " + e.n + " : " + e.nom + " — " + e.description }; }));
  var et = etapes.filter(function (e) { return e.n === n; })[0];
  if (!et) { console.log("Étape inconnue."); process.exit(1); }
  var mode = A.mode || await question("Quel objectif pour le Duc ?", et.objectifs.map(function (o) { return { cle: o, texte: NOMS_OBJ[o] || o }; }));
  var duree = A.duree || await question("Quelle durée ?", Object.keys(DUREES).map(function (k) { return { cle: k, texte: DUREES[k].nom }; }));
  rl.close();
  var D = DUREES[duree], d = new Date(), p = function (x) { return ("0" + x).slice(-2); };
  var lancement = d.getFullYear() + "-" + p(d.getMonth() + 1) + "-" + p(d.getDate()) + "_" + p(d.getHours()) + "h" + p(d.getMinutes()) + "_etape" + n + "-" + mode + "-" + duree;
  var pred = n === 1 ? "prediction-etape1.json" : "prediction-etape" + n + "-" + mode + ".json";
  if (!fs.existsSync(path.join(__dirname, "resultats", pred))) { console.log("\nPrédiction (règle calculée à la main) pour comparer..."); lancer(["prediction.js", "--etape", n, "--mode", mode]); }
  D.graines.forEach(function (g) { ["reseau", "formule"].forEach(function (c) {
    console.log("\n--- Entraînement : étape " + n + ", objectif " + mode + ", " + c + ", graine " + g + " ---");
    lancer(["entrainer.js", "--etape", n, "--mode", mode, "--cerveau", c, "--generations", D.gen, "--graine", g, "--lancement", lancement].concat(D.patience ? ["--patience", D.patience] : []));
  }); });
  console.log("\nTerminé. Résultats : resultats\\" + lancement);
  if (process.platform === "win32") { cp.exec('start "" "resultats\\LISEZ-MOI-RESULTATS.md"', { cwd: __dirname }); cp.exec('start "" "visionneuse.html"', { cwd: __dirname }); }
})();
