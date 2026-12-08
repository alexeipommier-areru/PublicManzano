// Outil de publication (pas utile sur le PC d'Alexei) : écrit manifeste.json pour tous les fichiers du paquet.
// Usage : node faire_manifeste.js 2026.12.08 "texte des nouveautés"
"use strict";
var fs = require("fs"), path = require("path"), crypto = require("crypto");
var EXCLUS = /^(resultats|essai-cloud|node_modules)([\\/]|$)|^(manifeste\.json|maj-source\.json|visionneuse-donnees\.js|faire_manifeste\.js)$|\.tmp$/;
function parcourir(d, l) { fs.readdirSync(d).forEach(function (f) { var p = path.join(d, f), rel = path.relative(__dirname, p).split(path.sep).join("/");
  if (EXCLUS.test(rel)) return; if (fs.statSync(p).isDirectory()) parcourir(p, l); else l.push(rel); }); return l; }
var fichiers = {};
parcourir(__dirname, []).sort().forEach(function (rel) { fichiers[rel] = crypto.createHash("sha256").update(fs.readFileSync(path.join(__dirname, rel))).digest("hex"); });
fs.writeFileSync(path.join(__dirname, "manifeste.json"), JSON.stringify({ source: JSON.parse(fs.readFileSync(path.join(__dirname, "maj-source.json"), "utf8")), version: process.argv[2] || new Date().toISOString().slice(0, 10), nouveautes: process.argv[3] || "", fichiers: fichiers }, null, 1));
console.log(Object.keys(fichiers).length + " fichiers dans le manifeste.");
