// ============================================================================
//  Duc maison : outils communs (chargement des étapes, cités, parties)
// ============================================================================
"use strict";
var fs = require("fs"), path = require("path");

function trouver(nom) {   // moteur.js et config.js : dans ce dossier ou le dossier parent
  var a = path.join(__dirname, nom), b = path.join(__dirname, "..", nom);
  return fs.existsSync(a) ? a : b;
}
var M = require(trouver("moteur.js"));
var CONFIG = require(trouver("config.js"));

function chargerEtape(n) {
  return JSON.parse(fs.readFileSync(path.join(__dirname, "etapes", "etape" + n + ".json"), "utf8"));
}

// Hasard reproductible (mulberry32)
function hasard(graine) {
  var a = graine | 0;
  return function () {
    a = (a + 0x6D2B79F5) | 0; var t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

// Générateur de cités : renvoie un petit objet "depart" à fusionner par-dessus l'étape.
// Les plages sont dans l'étape (_etape.cites) ; sinon ces valeurs par défaut.
var PLAGES_DEFAUT = { habitants: [3, 12], or: [0, 40], energie: [50, 90], moral: [40, 75] };
function genererCite(etape, graine) {
  var P = Object.assign({}, PLAGES_DEFAUT, (etape._etape && etape._etape.cites) || {}), r = hasard(graine * 7919 + 13);
  var entre = function (p, entier) { var x = p[0] + r() * (p[1] - p[0]); return entier ? Math.round(x) : Math.round(x); };
  var c = { id: "c" + graine, depart: { habitants: entre(P.habitants, true), energie: entre(P.energie), moral: entre(P.moral),
                                       cite: { or: entre(P.or) } } };
  // tirages ajoutés APRÈS les autres : les cités des étapes précédentes restent identiques
  if (P.nourriture_par_hab) c.depart.cite.nourriture = Math.round(c.depart.habitants * (P.nourriture_par_hab[0] + r() * (P.nourriture_par_hab[1] - P.nourriture_par_hab[0])));
  if (P.logements_libres != null) c.depart.cite.logements = c.depart.habitants + P.logements_libres;   // étape 4 : logements comptés
  return c;
}
function jeuDeCites(etape, debut, nombre) { var l = []; for (var i = 0; i < nombre; i++) l.push(genererCite(etape, debut + i)); return l; }

// Les trois jeux de cités (graines séparées : jamais les mêmes cités)
var JEUX = { entrainement: 1000, validation: 500000, test: 900000 };

function configPour(etape, cite) { return M.fusion(M.fusion(CONFIG, etape), { depart: cite.depart }); }

// Joue une partie complète. decider(etat) -> { ordres, trace } ; trace est gardée pour la visionneuse.
function jouer(cfg, graine, decider, garder) {
  var e = M.creerPartie(cfg, { graine: graine, mode: cfg.partie.mode });
  var ordres = [], traces = [];
  while (!M.estFinie(e)) {
    var d = decider(e);
    if (garder) { ordres.push(d.ordres); traces.push(d.trace || null); }
    M.jouerTour(e, d.ordres);
  }
  return { etat: e, score: M.score(e), ordres: ordres, traces: traces };
}

// Fichier de partie pour la visionneuse : assez pour la rejouer à l'identique avec moteur.js
function fichierPartie(etape, cite, graine, dirigeant, res) {
  var f = M.instantane(res.etat);
  return { format: "val-clair-partie-duc", version: 1, etape: etape, cite: cite, graine: graine,
           mode: etape.partie.mode, dirigeant: dirigeant, score: res.score,
           resume: { or: f.or_tresor, population: f.population, partis: f.partis, moral: f.moral_moyen, tours: res.etat.tour },
           ordres: res.ordres, traces: res.traces };
}

module.exports = { M: M, CONFIG: CONFIG, chargerEtape: chargerEtape, hasard: hasard, genererCite: genererCite,
                   jeuDeCites: jeuDeCites, JEUX: JEUX, configPour: configPour, jouer: jouer, fichierPartie: fichierPartie };
