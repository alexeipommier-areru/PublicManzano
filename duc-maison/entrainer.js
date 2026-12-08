// ============================================================================
//  Duc maison : ENTRAÎNEMENT PAR ÉVOLUTION
//  Usage : node entrainer.js --etape 1 [--cerveau reseau|formule] [--generations 40]
//          [--population 100] [--cites 12] [--graines 2] [--graine 1] [--coeurs N] [--depart fichier.json]
//  Les poids sont figés pendant une partie ; ils ne changent qu'entre deux générations
//  (sélection des meilleurs + petites mutations). Plusieurs cités, score moyenné.
// ============================================================================
"use strict";
var wt = require("worker_threads"), os = require("os"), fs = require("fs"), path = require("path");
var C = require("./commun.js"), B = require("./cerveau.js"), RS = require("./regles_simples.js");

// ---------------------------------------------------------------- évaluation (aussi dans les ouvriers)
var cacheRef = {};
function reference(etape, cite, g) {   // score du dirigeant « prudent » sur la même cité et la même graine
  var k = cite.id + ":" + g;
  if (cacheRef[k] == null) cacheRef[k] = C.jouer(C.configPour(etape, cite), g, RS.pour(etape._etape.numero).references["prudent (référence)"]).score;
  return cacheRef[k];
}
function evaluer(etape, cerveau, cites, graines) {
  var lev = etape._etape.leviers, s = 0, brut = 0, n = 0;
  cites.forEach(function (cite) {
    var cfg = C.configPour(etape, cite);
    graines.forEach(function (g) {
      var r = C.jouer(cfg, g, function (e) { return B.decider(cerveau, e, lev); }).score;
      s += r / Math.max(10, reference(etape, cite, g)); brut += r; n++;
    });
  });
  return { note: s / n, brut: brut / n };
}

if (!wt.isMainThread) {
  var etapeO = wt.workerData.etape;
  wt.parentPort.on("message", function (m) {
    var res = m.lot.map(function (o) { var c = B.depuisJSON(o.cerveau); return evaluer(etapeO, c, m.cites, m.graines); });
    wt.parentPort.postMessage({ id: m.id, res: res });
  });
  return;
}

// ---------------------------------------------------------------- programme principal
var A = { etape: 1, cerveau: "reseau", generations: 40, population: 100, cites: 12, graines: 2, graine: 1,
          coeurs: Math.max(1, os.cpus().length - 1), elites: 10, tournoi: 4, depart: null, nom: null, lancement: null, mode: null,
          patience: 0, gain_min: 0.01 };   // patience N : arrêt si la validation ne gagne pas gain_min (1 %) en N générations (0 = jamais)
process.argv.slice(2).forEach(function (a, i, l) { if (a.indexOf("--") === 0) { var k = a.slice(2), v = l[i + 1];
  A[k] = isNaN(+v) || v === "" ? v : +v; } });
var etape = C.chargerEtape(A.etape);
if (A.mode) { etape.partie.mode = A.mode; etape._etape.objectif = A.mode; }
var RSE = RS.pour(A.etape);
var objectif = etape.partie.mode, d8 = new Date(), pad = function (x) { return ("0" + x).slice(-2); };
var date = d8.getFullYear() + "-" + pad(d8.getMonth() + 1) + "-" + pad(d8.getDate()) + "_" + pad(d8.getHours()) + "h" + pad(d8.getMinutes());
var nom = A.nom || ("etape" + A.etape + "-" + objectif + "-" + A.cerveau + "-g" + A.graine + "-" + A.generations + "gen");
var lancement = A.lancement || date;
var dossier = path.join(__dirname, "resultats", lancement, nom);
fs.mkdirSync(dossier, { recursive: true });
var r = C.hasard(A.graine * 104729 + 1);

var ouvriers = [], attente = {}, prochainId = 1;
for (var w = 0; w < A.coeurs; w++) {
  var o = new wt.Worker(__filename, { workerData: { etape: etape } });
  o.on("message", function (m) { attente[m.id](m.res); delete attente[m.id]; });
  ouvriers.push(o);
}
function evaluerTous(pop, cites, graines) {
  var taille = Math.ceil(pop.length / ouvriers.length), promesses = [];
  ouvriers.forEach(function (o, i) {
    var lot = pop.slice(i * taille, (i + 1) * taille); if (!lot.length) return;
    var id = prochainId++;
    promesses.push(new Promise(function (ok) { attente[id] = ok; }));
    o.postMessage({ id: id, lot: lot.map(function (c) { return { cerveau: B.versJSON(c) }; }), cites: cites, graines: graines });
  });
  return Promise.all(promesses).then(function (l) { return [].concat.apply([], l); });
}
function muter(c, sigma) {
  var n = B.creer(c.type, c.cachees); n.poids = Float64Array.from(c.poids);
  for (var i = 0; i < n.poids.length; i++) if (r() < 0.1) n.poids[i] += B.gauss(r) * sigma;
  return n;
}

var GR_TRAIN = []; for (var g = 1; g <= A.graines; g++) GR_TRAIN.push(g);
var VALID = C.jeuDeCites(etape, C.JEUX.validation, 20), GR_VALID = [101, 102];
var TEST = C.jeuDeCites(etape, C.JEUX.test, 30), GR_TEST = [1, 2, 3, 4, 5];

function minutes(ms) { var s = Math.round(ms / 1000); return Math.floor(s / 60) + " min " + (s % 60) + " s"; }

(async function () {
  var t0 = Date.now();
  console.log("Étape " + A.etape + " (" + etape._etape.nom + "), objectif « " + objectif + " », cerveau " + A.cerveau +
              ", " + A.population + " individus, " + A.generations + " générations, " + A.cites + " cités × " + A.graines + " graines, " + A.coeurs + " cœurs.");
  var pop = [];
  if (A.depart) {   // repartir d'un Duc déjà entraîné (étape précédente, autre taille...)
    var dep = B.depuisJSON(JSON.parse(fs.readFileSync(A.depart, "utf8")));
    pop.push(dep); while (pop.length < A.population) pop.push(muter(dep, 0.1));
  } else for (var i = 0; i < A.population; i++) pop.push(B.aleatoire(A.cerveau, r));

  var courbe = ["generation,meilleure_note,note_moyenne,or_moyen_meilleur,validation_champion"], champion = null, champVal = -Infinity, premier = null;
  var debutCites = C.JEUX.entrainement, refVal = -Infinity, genRef = 0, arret = null, genFin = A.generations;
  for (var gen = 0; gen <= A.generations; gen++) {
    if (gen > 0 && gen % 20 === 0) debutCites += Math.round(A.cites / 3);   // on renouvelle une partie des cités
    var cites = C.jeuDeCites(etape, debutCites, A.cites);
    var notes = await evaluerTous(pop, cites, GR_TRAIN);
    var ordre = pop.map(function (c, i) { return i; }).sort(function (a, b) { return notes[b].note - notes[a].note; });
    var meil = notes[ordre[0]], moyN = notes.reduce(function (s, x) { return s + x.note; }, 0) / notes.length;
    if (gen === 0) premier = pop[ordre[0]];
    if (gen % 5 === 0 || gen === A.generations) {   // validation sur des cités jamais vues
      var top = ordre.slice(0, 5).map(function (i) { return pop[i]; });
      var v = await evaluerTous(top, VALID, GR_VALID);
      v.forEach(function (x, i) { if (x.note > champVal) { champVal = x.note; champion = top[i]; } });
      if (refVal === -Infinity || champVal > refVal + Math.abs(refVal) * A.gain_min) { refVal = champVal; genRef = gen; }
      else if (A.patience > 0 && gen - genRef >= A.patience && gen < A.generations) {
        arret = "plus de progrès de " + Math.round(A.gain_min * 100) + " % depuis la génération " + genRef + " (patience " + A.patience + ")"; genFin = gen;
      }
    }
    courbe.push([gen, meil.note.toFixed(3), moyN.toFixed(3), meil.brut.toFixed(1), champVal.toFixed(3)].join(","));
    if (gen % 5 === 0 || gen === A.generations)
      console.log("génération " + gen + " : meilleure note " + meil.note.toFixed(2) + " (or " + Math.round(meil.brut) + "), validation du champion " + champVal.toFixed(2) + "  [" + minutes(Date.now() - t0) + "]");
    if (arret) console.log("Arrêt anticipé à la génération " + gen + " : " + arret + ".");
    if (gen === A.generations || arret) break;
    // nouvelle génération : élites + enfants mutés de parents tirés par tournoi
    var sigma = 0.1 - 0.08 * gen / A.generations, nv = ordre.slice(0, A.elites).map(function (i) { return pop[i]; });
    while (nv.length < A.population) {
      var b = -1; for (var t = 0; t < A.tournoi; t++) { var c = Math.floor(r() * pop.length); if (b < 0 || notes[c].note > notes[b].note) b = c; }
      nv.push(muter(pop[b], sigma));
    }
    pop = nv;
  }
  fs.writeFileSync(path.join(dossier, "courbe.csv"), courbe.join("\n") + "\n");
  fs.writeFileSync(path.join(dossier, "duc.json"), JSON.stringify(B.versJSON(champion, { etape: A.etape, objectif: objectif, nom: nom, validation: champVal, date: new Date().toISOString() })));
  fs.writeFileSync(path.join(dossier, "duc-generation0.json"), JSON.stringify(B.versJSON(premier, { etape: A.etape, objectif: objectif, nom: nom + " (génération 0)" })));

  // ---------------------------------------------------------------- test final et parties pour la visionneuse
  console.log("Test sur 30 cités jamais vues × 5 graines...");
  var pred = null; [("prediction-etape" + A.etape + "-" + objectif + ".json"), ("prediction-etape" + A.etape + ".json")].forEach(function (f) { if (pred) return;
    try { var j = JSON.parse(fs.readFileSync(path.join(__dirname, "resultats", f), "utf8")); if (!j.mode || j.mode === objectif) pred = j.meilleure; } catch (e) {} });
  var dirigeants = [{ nom: "Duc maison (" + A.cerveau + ")", cle: "duc", f: function (e, d) { return B.decider(champion, e, etape._etape.leviers, d); } },
                    { nom: "Duc génération 0", cle: "gen0", f: function (e, d) { return B.decider(premier, e, etape._etape.leviers, d); } }];
  if (pred) dirigeants.push({ nom: "Meilleure règle simple (prédiction)", cle: "prediction", f: RSE.regle(pred) });
  Object.keys(RSE.references).forEach(function (k) { dirigeants.push({ nom: k, cle: k, f: RSE.references[k] }); });
  var tableau = dirigeants.map(function (d) {
    var l = []; TEST.forEach(function (cite) { var cfg = C.configPour(etape, cite);
      GR_TEST.forEach(function (g) { var x = C.jouer(cfg, g, function (e) { return d.f(e); }); l.push({ cite: cite, graine: g, score: x.score, partis: x.etat.compteurs.partis }); }); });
    var sc = l.map(function (x) { return x.score; }).sort(function (a, b) { return a - b; });
    return { nom: d.nom, cle: d.cle, f: d.f, parties: l, moyenne: sc.reduce(function (s, x) { return s + x; }, 0) / sc.length,
             pire10: sc.slice(0, Math.ceil(sc.length / 10)).reduce(function (s, x) { return s + x; }, 0) / Math.ceil(sc.length / 10),
             partis: l.reduce(function (s, x) { return s + x.partis; }, 0) / l.length };
  });
  // parties gardées : meilleure, médiane et pire du Duc ; les mêmes cités pour les autres dirigeants
  // parties gardées : 3 cités de test FIXES (la plus petite, une moyenne, la plus grande), graine 1,
  // les mêmes pour tous les entraînements : on peut comparer deux Ducs d'entraînements différents.
  var parTaille = TEST.slice().sort(function (a, b) { return a.depart.habitants - b.depart.habitants || (a.id < b.id ? -1 : 1); });
  var choisies = [["petite", { cite: parTaille[0], graine: 1 }], ["moyenne", { cite: parTaille[15], graine: 1 }], ["grande", { cite: parTaille[29], graine: 1 }]];
  var parties = [];
  choisies.forEach(function (ch) {
    tableau.forEach(function (d) {
      if (["duc", "gen0", "prediction", "prudent (référence)"].indexOf(d.cle) < 0) return;
      var cfg = C.configPour(etape, ch[1].cite);
      var x = C.jouer(cfg, ch[1].graine, function (e) { return d.f(e, true); }, true);
      var fp = C.fichierPartie(etape, ch[1].cite, ch[1].graine, { nom: d.nom, cle: d.cle, entrainement: nom }, x);
      fp.titre = d.nom + " · cité " + ch[0] + " (" + ch[1].cite.depart.habitants + " hab.)";
      fp.lancement = lancement; fp.entrainement = nom; fp.cle_cite = ch[1].cite.id + "/" + ch[1].graine;
      fp.groupe = "Étape " + A.etape + " · " + lancement + " · " + nom;
      parties.push(fp);
    });
  });
  fs.writeFileSync(path.join(dossier, "parties.json"), JSON.stringify(parties));
  var r1 = function (x) { return Math.round(x * 10) / 10; };
  var L = ["# Entraînement " + nom, "", "- Étape " + A.etape + " : " + etape._etape.nom, "- Cerveau : " + A.cerveau + ", " + A.population + " individus, " + (arret ? genFin + " générations sur " + A.generations + " (arrêt anticipé : " + arret + ")" : A.generations + " générations"),
           "- Durée : " + minutes(Date.now() - t0), "", "## Test (30 cités jamais vues × 5 graines)", "",
           "| Dirigeant | Or moyen | Moyenne des 10 % pires parties | Habitants partis (moyenne) |", "|---|---|---|---|"];
  tableau.forEach(function (d) { L.push("| " + d.nom + " | " + r1(d.moyenne) + " | " + r1(d.pire10) + " | " + r1(d.partis) + " |"); });
  fs.writeFileSync(path.join(dossier, "rapport.md"), L.join("\n") + "\n");
  fs.writeFileSync(path.join(dossier, "resume.json"), JSON.stringify({ nom: nom, lancement: lancement, graine: A.graine, etape: A.etape, cerveau: A.cerveau, generations: A.generations, generations_faites: genFin, arret: arret, population: A.population,
    courbe: courbe.slice(1).map(function (l) { var v = l.split(","); return { gen: +v[0], meilleure: +v[1], moyenne: +v[2], or: +v[3], validation: +v[4] }; }),
    test: tableau.map(function (d) { return { nom: d.nom, moyenne: r1(d.moyenne), pire10: r1(d.pire10), partis: r1(d.partis) }; }) }));
  console.log(L.slice(6).join("\n"));
  ouvriers.forEach(function (o) { o.terminate(); });
  require("./donnees_visionneuse.js").construire();
  console.log("Résultats : " + dossier);
})();
