// ============================================================================
//  Duc maison : LE CERVEAU
//  Un seul petit réseau, appliqué à chaque habitant : il voit la cité (entrées communes)
//  et l'habitant (entrées individuelles), et choisit l'ordre de cet habitant.
//  La politique (salaire, prix...) est décidée par le même réseau, avec un « habitant moyen ».
//  Avantage : la taille de la cité ne change pas la forme du cerveau (5 ou 2 000 habitants).
//  La forme est la même à toutes les étapes : une entrée qui n'existe pas encore vaut 0,
//  un ordre coupé est ignoré. On peut donc reprendre un Duc d'une étape à l'autre.
//  Deux versions : "reseau" (16 neurones cachés) et "formule" (pas de couche cachée = somme pondérée).
// ============================================================================
"use strict";

var ORDRES = ["cultiver", "extraire", "artisanat", "batir", "repos", "commerce", "fete"];
var LEVIERS = ["salaire", "prix", "prix_nourriture", "impot", "ration"];
var METIERS = ["cultiver", "extraire", "artisanat", "batir"];

var ENTREES_CITE = [
  "avancement de la partie", "fin de partie proche", "dernier tour",
  "printemps", "été", "automne", "hiver", "reste de la saison", "hiver approche", "rendement des champs à venir",
  "nourriture par habitant", "bois par habitant", "produits par habitant", "or par habitant", "logements libres",
  "taille de la cité", "part d'enfants", "demande des marchands",
  "énergie moyenne", "énergie la plus basse", "moral moyen", "part des malheureux", "bourse moyenne",
  "besoin de biens", "rancune", "estime du Duc", "part en colère", "menace de destitution",
  "part de sociaux", "part de cupides", "part d'égalitaires", "désobéissances",
  "récolte modifiée", "prix modifié",
  "salaire actuel", "impôt actuel", "ration actuelle", "prix actuel", "prix du grain actuel",
  "moral qui monte", "population qui monte", "trésor qui monte"
];
var ENTREES_HAB = ["son énergie", "son moral", "sa bourse", "sa rancune", "son estime",
                   "expérience champs", "expérience bois", "expérience atelier", "expérience chantier"];
var N_ENTREES = ENTREES_CITE.length + ENTREES_HAB.length;
var N_SORTIES = ORDRES.length + 1 + LEVIERS.length;   // ordres, corvée, leviers

function borne(x, a, b) { return x < a ? a : x > b ? b : x; }
function moy(l, f) { return l.length ? l.reduce(function (s, x) { return s + f(x); }, 0) / l.length : 0; }

// ---------------------------------------------------------------- entrées
function entreesCite(e) {
  var cfg = e.config, R = cfg.regles, pres = e.habitants.filter(function (h) { return h.statut === "present"; });
  var ad = pres.filter(function (h) { return !h.enfant; }), n = Math.max(1, pres.length), na = Math.max(1, ad.length);
  var c = e.cite, x = new Array(ENTREES_CITE.length).fill(0), k = 0;
  var restants = e.tours_max - e.tour;
  x[k++] = e.tour / e.tours_max; x[k++] = borne(1 - restants / 10, 0, 1); x[k++] = restants <= 1 ? 1 : 0;
  var S = cfg.saisons, L = S && S.liste ? S.liste : [];
  if (L.length === 4) {
    var i = Math.floor(e.tour / S.duree) % 4; x[k + i] = 1;
    x[k + 4] = (S.duree - (e.tour % S.duree)) / S.duree;
    var avantHiver = (3 - i) * S.duree - (e.tour % S.duree); if (i === 3) avantHiver = 0;
    x[k + 5] = borne(1 - avantHiver / 12, 0, 1);
    var cu = cfg.ordres.cultiver;
    if (cu && cu.actif !== false) {
      var r = 0; for (var t = 0; t < 3; t++) { var j = Math.floor((e.tour + t) / S.duree) % 4; var rd = L[j].rendement || {}; r += rd.cultiver != null ? rd.cultiver : 1; }
      x[k + 6] = r / 3;
    }
  }
  k += 7;
  x[k++] = borne(c.nourriture / n / 5, 0, 2); x[k++] = borne(c.materiaux / n / 5, 0, 2); x[k++] = borne(c.produits / n / 5, 0, 2);
  x[k++] = borne(c.or / n / 20, 0, 5); x[k++] = c.logements > 900 ? 0 : borne((c.logements - pres.length) / 5, -1, 1);
  x[k++] = Math.log(1 + pres.length) / Math.log(2001); x[k++] = (pres.length - ad.length) / n;
  var dem = 0, d = e.demande || {};
  ["produits", "materiaux", "nourriture"].forEach(function (res) { var mk = cfg.marche[res]; if (mk && mk.vendable && mk.demande_par_saison != null)
    dem += d[res] && d[res].periode === Math.floor(e.tour / ((S && S.duree) || 1)) ? d[res].reste : mk.demande_par_saison + (mk.demande_par_habitant || 0) * pres.length; });
  x[k++] = borne(dem / n / 5, 0, 2);
  x[k++] = moy(ad, function (h) { return h.energie; }) / 100;
  x[k++] = ad.length ? Math.min.apply(null, ad.map(function (h) { return h.energie; })) / 100 : 0;
  x[k++] = moy(ad, function (h) { return h.moral; }) / 100;
  x[k++] = ad.filter(function (h) { return h.moral < 30; }).length / na;
  x[k++] = borne(moy(ad, function (h) { return h.bourse; }) / 10, 0, 5);
  x[k++] = moy(ad, function (h) { return h.besoin || 0; }) / 100;
  x[k++] = moy(ad, function (h) { return h.rancune || 0; }) / 100;
  var PO = R.popularite;
  if (PO) {
    x[k] = moy(ad, function (h) { return h.estime || 0; }) / 100;
    x[k + 1] = ad.filter(function (h) { return h.estime < PO.destitution.seuil; }).length / na;
    x[k + 2] = (e.tours_colere || 0) / PO.destitution.tours;
    ["social", "cupide", "egalitaire"].forEach(function (p, q) { x[k + 3 + q] = ad.filter(function (h) { return h.profil === p; }).length / na; });
  }
  k += 6;
  var der = e.journal.length ? e.journal[e.journal.length - 1].rapport : null;
  x[k++] = der ? der.actions.filter(function (a) { return a.note === "désobéit"; }).length / na : 0;
  var fm = function (cible) { return e.modificateurs.reduce(function (f, m) { return m.cible === cible ? f * m.facteur : f; }, 1); };
  x[k++] = fm("rendement.cultiver") - 1; x[k++] = fm("prix.produits") - 1;
  var p = e.politique;
  x[k++] = (p.salaire || 0) / 5; x[k++] = (p.impot || 0) / 0.3; x[k++] = (p.ration || 0) / 2; x[k++] = (p.prix || 0) / 12; x[k++] = (p.prix_nourriture || 0) / 5;
  var H = e.historique, a = H[Math.max(0, H.length - 4)], b = H[H.length - 1];
  x[k++] = borne((b.moral_moyen - a.moral_moyen) / 20, -1, 1);
  x[k++] = borne((b.population - a.population) / Math.max(1, a.population), -1, 1);
  x[k++] = borne((b.or_tresor / Math.max(1, b.population) - a.or_tresor / Math.max(1, a.population)) / 20, -1, 1);
  return x;
}
function entreesHab(h) {
  var xp = h.xp || {};
  return [h.energie / 100, h.moral / 100, borne(h.bourse / 10, 0, 5), (h.rancune || 0) / 100, h.estime != null ? h.estime / 100 : 0]
    .concat(METIERS.map(function (m) { return borne((xp[m] || 0) / 20, 0, 1); }));
}

// ---------------------------------------------------------------- réseau
function creer(type, cachees) {
  var H = type === "formule" ? 0 : (cachees || 16);
  var n = H ? N_ENTREES * H + H + H * N_SORTIES + N_SORTIES : N_ENTREES * N_SORTIES + N_SORTIES;
  return { type: type, cachees: H, entrees: N_ENTREES, sorties: N_SORTIES, poids: new Float64Array(n) };
}
function aleatoire(type, r, cachees) {
  var c = creer(type, cachees);
  for (var i = 0; i < c.poids.length; i++) c.poids[i] = gauss(r) * 0.5;
  return c;
}
function gauss(r) { var u = r() || 1e-9, v = r(); return Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * Math.PI * v); }

function calculer(c, x) {
  var w = c.poids, H = c.cachees, I = c.entrees, O = c.sorties, o = new Array(O), i, j, s, p = 0;
  if (!H) {
    for (j = 0; j < O; j++) { s = 0; for (i = 0; i < I; i++) s += w[p++] * x[i]; o[j] = s; }
    for (j = 0; j < O; j++) o[j] += w[p++];
    return o;
  }
  var h = new Array(H);
  for (j = 0; j < H; j++) { s = 0; for (i = 0; i < I; i++) s += w[p++] * x[i]; h[j] = s; }
  for (j = 0; j < H; j++) h[j] = Math.tanh(h[j] + w[p++]);
  for (j = 0; j < O; j++) { s = 0; for (i = 0; i < H; i++) s += w[p++] * h[i]; o[j] = s; }
  for (j = 0; j < O; j++) o[j] += w[p++];
  return o;
}

// ---------------------------------------------------------------- décision
function sig(z) { return 1 / (1 + Math.exp(-z)); }
function decider(c, e, leviers, detail) {
  var cfg = e.config, xc = entreesCite(e);
  var ad = e.habitants.filter(function (h) { return h.statut === "present" && !h.enfant; });
  var actifs = ORDRES.map(function (o) { return !!cfg.ordres[o] && cfg.ordres[o].actif !== false; });
  var moyH = ENTREES_HAB.map(function (_, i) { return moy(ad, function (h) { return entreesHab(h)[i]; }); });
  var op = calculer(c, xc.concat(moyH));
  // politique : seuls les leviers de l'étape bougent, le reste garde la politique initiale
  var pol = {}, base = ORDRES.length + 1;
  LEVIERS.forEach(function (k, i) {
    var lim = cfg.politique_limites[k];
    if (leviers.indexOf(k) >= 0) {
      var v = lim.min + sig(op[base + i]) * (lim.max - lim.min);
      pol[k] = k === "ration" ? Math.round(v) : k === "impot" ? Math.round(v * 100) / 100 : Math.round(v * 4) / 4;
    } else pol[k] = cfg.politique_initiale[k];
  });
  var aff = {}, compte = {};
  ad.forEach(function (h) {
    var o = calculer(c, xc.concat(entreesHab(h))), best = -1, bv = -Infinity;
    for (var j = 0; j < ORDRES.length; j++) if (actifs[j] && o[j] > bv) { bv = o[j]; best = j; }
    var ordre = ORDRES[best], force = leviers.indexOf("corvee") >= 0 && cfg.ordres[ordre].travail && o[ORDRES.length] > 0;
    aff[h.id] = force ? { ordre: ordre, force: true } : ordre;
    compte[ordre] = (compte[ordre] || 0) + 1;
  });
  var res = { ordres: { politique: pol, affectations: aff } };
  if (detail) res.trace = { repartition: compte, politique: pol, influences: influences(c, xc, moyH, ad, leviers, cfg, actifs, pol, aff) };
  return res;
}

// Ce qui a le plus pesé : on met chaque entrée de la cité à 0 et on regarde ce qui change
function influences(c, xc, moyH, ad, leviers, cfg, actifs, pol, aff) {
  var hs = ad.map(function (h) { return entreesHab(h); }), l = [];
  function choix(x) { return hs.map(function (xh) { var o = calculer(c, x.concat(xh)), b = -1, bv = -Infinity;
    for (var j = 0; j < ORDRES.length; j++) if (actifs[j] && o[j] > bv) { bv = o[j]; b = j; } return b; }); }
  var ref = choix(xc), base = ORDRES.length + 1, opRef = calculer(c, xc.concat(moyH));
  for (var i = 0; i < xc.length; i++) {
    if (xc[i] === 0) continue;
    var x = xc.slice(); x[i] = 0;
    var ch = choix(x), flips = ch.filter(function (v, q) { return v !== ref[q]; }).length / Math.max(1, ch.length);
    var op = calculer(c, x.concat(moyH)), dpol = 0, detPol = [];
    LEVIERS.forEach(function (k, q) { if (leviers.indexOf(k) < 0) return;
      var d = sig(opRef[base + q]) - sig(op[base + q]); dpol += Math.abs(d);
      if (Math.abs(d) > 0.02) detPol.push(k + (d > 0 ? " ↑" : " ↓")); });
    var poids = flips + dpol;
    if (poids > 0.02) l.push({ entree: ENTREES_CITE[i], valeur: Math.round(xc[i] * 100) / 100, poids: Math.round(poids * 100) / 100,
                              effet: (flips ? Math.round(flips * 100) + " % des ordres" : "") + (detPol.length ? (flips ? ", " : "") + detPol.join(", ") : "") });
  }
  l.sort(function (a, b) { return b.poids - a.poids; });
  return l.slice(0, 5);
}

function versJSON(c, meta) { return Object.assign({ type: c.type, cachees: c.cachees, entrees: c.entrees, sorties: c.sorties,
  noms_entrees: ENTREES_CITE.concat(ENTREES_HAB), poids: Array.from(c.poids, function (v) { return Math.round(v * 1e6) / 1e6; }) }, meta || {}); }
function depuisJSON(o) { var c = creer(o.type, o.cachees); c.poids = Float64Array.from(o.poids); return c; }

module.exports = { ORDRES: ORDRES, LEVIERS: LEVIERS, ENTREES_CITE: ENTREES_CITE, ENTREES_HAB: ENTREES_HAB, N_ENTREES: N_ENTREES,
                   creer: creer, aleatoire: aleatoire, gauss: gauss, calculer: calculer, decider: decider,
                   entreesCite: entreesCite, versJSON: versJSON, depuisJSON: depuisJSON };
