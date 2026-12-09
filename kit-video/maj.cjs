// ============================================================================
//  Kit vidéo du Duc maison : MISE À JOUR AUTOMATIQUE depuis GitHub
//  Lit manifeste.json sur GitHub (liste des fichiers + empreinte), compare avec les fichiers
//  locaux et télécharge seulement ceux qui ont changé. Ne touche JAMAIS à plans\, sorties\, node_modules\ ni à vos propres épisodes.
//  Usage : node maj.cjs            (vérifie et met à jour)
//          node maj.cjs --silence  (n'affiche rien s'il n'y a rien de neuf ; utilisé par les .bat)
//  La source est dans maj-source.json : { "depot": "proprio/depot", "branche": "...", "dossier": "..." }
// ============================================================================
"use strict";
var fs = require("fs"), path = require("path"), crypto = require("crypto");
var silence = process.argv.indexOf("--silence") >= 0;
function dire(t) { if (!silence) console.log(t); }
var src;
try { src = JSON.parse(fs.readFileSync(path.join(__dirname, "maj-source.json"), "utf8")); }
catch (e) { dire("Pas de maj-source.json : mise à jour automatique désactivée."); process.exit(0); }
if (!src.depot) { dire("Source de mise à jour pas encore configurée."); process.exit(0); }
var base = "https://raw.githubusercontent.com/" + src.depot + "/" + (src.branche || "main") + "/" + (src.dossier ? src.dossier.replace(/\/$/, "") + "/" : "");
var entetes = src.jeton ? { Authorization: "token " + src.jeton } : {};
function empreinte(f) { try { return crypto.createHash("sha256").update(fs.readFileSync(f)).digest("hex"); } catch (e) { return null; } }
function sur(rel) {   // refuse tout chemin qui sort du dossier ou touche aux résultats
  var p = path.normalize(rel);
  return !path.isAbsolute(p) && p.split(path.sep)[0] !== ".." && !/^(plans|sorties|node_modules)([\\/]|$)/.test(p);
}
async function recuperer(rel) {
  var r = await fetch(base + rel + "?t=" + Date.now(), { headers: entetes, signal: AbortSignal.timeout(15000) });
  if (!r.ok) throw new Error(rel + " : HTTP " + r.status);
  return Buffer.from(await r.arrayBuffer());
}
(async function () {
  var man;
  try { man = JSON.parse((await recuperer("manifeste.json")).toString("utf8")); }
  catch (e) { dire("Impossible de joindre GitHub (" + e.message + "). On continue avec les fichiers actuels."); return; }
  var local = null; try { local = JSON.parse(fs.readFileSync(path.join(__dirname, "manifeste.json"), "utf8")).version; } catch (e) {}
  var aFaire = Object.keys(man.fichiers).filter(function (rel) { return sur(rel) && empreinte(path.join(__dirname, rel)) !== man.fichiers[rel]; });
  if (!aFaire.length && !(man.source && JSON.stringify(man.source) !== JSON.stringify(src))) { dire("À jour (version " + man.version + ")."); return; }
  console.log("Mise à jour " + (local || "?") + " -> " + man.version + " : " + aFaire.length + " fichier(s)...");
  for (var i = 0; i < aFaire.length; i++) {
    var rel = aFaire[i], contenu = await recuperer(rel);
    if (crypto.createHash("sha256").update(contenu).digest("hex") !== man.fichiers[rel]) { console.log("  " + rel + " : téléchargement incomplet, ignoré."); continue; }
    var dest = path.join(__dirname, rel);
    fs.mkdirSync(path.dirname(dest), { recursive: true });
    fs.writeFileSync(dest + ".tmp", contenu); fs.renameSync(dest + ".tmp", dest);
    console.log("  " + rel);
  }
  fs.writeFileSync(path.join(__dirname, "manifeste.json"), JSON.stringify(man, null, 1));
  // Le manifeste peut indiquer une nouvelle source (ex. passage d'une branche à main) : on la retient.
  if (man.source && man.source.depot) { fs.writeFileSync(path.join(__dirname, "maj-source.json"), JSON.stringify(man.source) + "\n"); console.log("Les prochaines mises à jour viendront de " + man.source.depot + " (" + man.source.branche + ")."); }
  if (man.nouveautes) console.log("Nouveautés : " + man.nouveautes);
  console.log("Mise à jour terminée.");
})().catch(function (e) { console.log("Mise à jour interrompue : " + e.message); });
