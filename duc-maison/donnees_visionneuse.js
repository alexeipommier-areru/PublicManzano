// Rassemble tous les résultats dans visionneuse-donnees.js (lu par visionneuse.html, sans serveur)
// et écrit resultats/LISEZ-MOI-RESULTATS.md (un tableau de tous les lancements, le plus récent en haut).
"use strict";
var fs = require("fs"), path = require("path");
function dossiersEntrainement(rac) {   // resultats/<lancement>/<entrainement>/resume.json (et l'ancien format resultats/<entrainement>/)
  var l = [];
  if (!fs.existsSync(rac)) return l;
  fs.readdirSync(rac).forEach(function (d) {
    var p = path.join(rac, d); if (!fs.statSync(p).isDirectory()) return;
    if (fs.existsSync(path.join(p, "resume.json"))) { l.push({ lancement: "(ancien)", dossier: p }); return; }
    fs.readdirSync(p).forEach(function (e) { var q = path.join(p, e);
      if (fs.statSync(q).isDirectory() && fs.existsSync(path.join(q, "resume.json"))) l.push({ lancement: d, dossier: q }); });
  });
  return l;
}
function construire() {
  var rac = path.join(__dirname, "resultats"), ent = [], parties = [];
  dossiersEntrainement(rac).forEach(function (x) {
    try { var r = JSON.parse(fs.readFileSync(path.join(x.dossier, "resume.json"), "utf8")); r.lancement = r.lancement || x.lancement; r.chemin = path.relative(rac, x.dossier); ent.push(r); } catch (e) {}
    try { JSON.parse(fs.readFileSync(path.join(x.dossier, "parties.json"), "utf8")).forEach(function (p) {
      p.lancement = p.lancement || x.lancement; p.entrainement = p.entrainement || path.basename(x.dossier);
      p.groupe = "Étape " + (p.etape._etape || {}).numero + " · " + p.lancement + " · " + p.entrainement; parties.push(p); }); } catch (e) {}
  });
  ent.sort(function (a, b) { return a.lancement < b.lancement ? 1 : a.lancement > b.lancement ? -1 : (a.nom < b.nom ? -1 : 1); });
  fs.writeFileSync(path.join(__dirname, "visionneuse-donnees.js"),
    "// Généré automatiquement par donnees_visionneuse.js\nvar DONNEES_DUC = " + JSON.stringify({ entrainements: ent, parties: parties }) + ";\n");
  if (!fs.existsSync(rac)) return;
  var pred = null; try { pred = JSON.parse(fs.readFileSync(path.join(rac, "prediction-etape1.json"), "utf8")).meilleure; } catch (e) {}
  var L = ["# Résultats du Duc maison", "", "Mis à jour automatiquement après chaque entraînement. Le lancement le plus récent est en haut.", "",
           "**Ce qui compte** : la colonne « Or moyen du Duc » (sur 30 cités jamais vues) comparée à la règle à la main" + (pred ? " (**" + Math.round(pred.score) + " or**, salaire " + pred.salaire + ", repos sous " + pred.seuil + " d'énergie)" : "") + ".",
           "Un lancement « 60gen » est un essai court ; « 200gen » est un entraînement complet. Les lignes « (ancien) » sont les résultats faits avec la première version du paquet (dossiers rangés directement dans resultats\\) : ils restent valables, on peut les déplacer dans un dossier daté à la main.", "",
           "| Lancement | Entraînement | Cerveau | Générations | Or moyen du Duc | 10 % pires | Habitants partis | Dossier |", "|---|---|---|---|---|---|---|---|"];
  ent.forEach(function (e) { var t = (e.test || [])[0] || {};
    L.push("| " + e.lancement + " | " + e.nom + " | " + e.cerveau + " | " + e.generations + " | **" + t.moyenne + "** | " + t.pire10 + " | " + t.partis + " | resultats/" + e.chemin.replace(/\\/g, "/") + " |"); });
  L.push("", "Dans chaque dossier : rapport.md (scores du test), duc.json (le Duc entraîné, à garder), courbe.csv (progression), parties.json (parties pour la visionneuse).",
         "Pour revoir les parties : 4-Visionneuse.bat.");
  fs.writeFileSync(path.join(rac, "LISEZ-MOI-RESULTATS.md"), L.join("\n") + "\n");
}
module.exports = { construire: construire };
if (require.main === module) construire();
