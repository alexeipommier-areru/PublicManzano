// ============================================================================
//  Val-Clair IA : MOTEUR (sans interface, utilisable dans le navigateur et Node)
//  Aucune règle chiffrée ici : tout vient de config.js.
//
//  API :
//    creerPartie(config, {mode, paradigme, graine, tours})  -> etat
//    observer(etat)               -> l'état vu par une IA (JSON simple)
//    jouerTour(etat, ordres)      -> rapport du tour (modifie etat)
//    validerOrdres(etat, ordres)  -> { ordres normalisés, avertissements }
//    score(etat), estFinie(etat), resoudreConfig(config, paradigme)
// ============================================================================
(function (racine, fabrique) {
  var m = fabrique();
  if (typeof module === "object" && module.exports) module.exports = m;
  else racine.MoteurValClair = m;
})(typeof self !== "undefined" ? self : this, function () {
  "use strict";

  // --------------------------------------------------------------- outils
  function copie(o) { return JSON.parse(JSON.stringify(o)); }
  function estObjet(o) { return o && typeof o === "object" && !Array.isArray(o); }
  function fusion(base, dessus) {
    var r = copie(base);
    if (!estObjet(dessus)) return r;
    Object.keys(dessus).forEach(function (k) {
      if (estObjet(dessus[k]) && estObjet(r[k])) r[k] = fusion(r[k], dessus[k]);
      else r[k] = copie(dessus[k]);
    });
    return r;
  }
  function borne(x, a, b) { return Math.max(a, Math.min(b, x)); }
  function arr(x) { return Math.round(x * 100) / 100; }
  // Hasard reproductible : l'état du générateur est stocké dans etat.alea (sauvegardable)
  function alea(etat) {
    var a = (etat.alea + 0x6D2B79F5) | 0; etat.alea = a;
    var t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  }

  function resoudreConfig(config, paradigme) {
    var p = paradigme || config.partie.paradigme || "classique";
    var par = config.paradigmes && config.paradigmes[p];
    if (!par) throw new Error("Paradigme inconnu : " + p);
    var cfg = fusion(config, par.modifs || {});
    cfg.partie = fusion(cfg.partie, { paradigme: p });
    return cfg;
  }

  // --------------------------------------------------------------- création
  function creerPartie(config, opts) {
    opts = opts || {};
    var cfg = resoudreConfig(config, opts.paradigme);
    var mode = opts.mode || cfg.partie.mode;
    if (!cfg.modes[mode]) throw new Error("Mode inconnu : " + mode);
    var graine = opts.graine != null ? opts.graine : cfg.partie.graine;
    var etat = {
      version: 1,
      tour: 0,
      tours_max: opts.tours || cfg.partie.tours,
      mode: mode,
      paradigme: cfg.partie.paradigme,
      graine: graine,
      alea: graine | 0,
      config: cfg,
      cite: copie(cfg.depart.cite),
      politique: copie(cfg.politique_initiale),
      habitants: [],
      modificateurs: [],
      evenements_recents: [],
      compteurs: { or_cree: 0, or_sorti: 0, arrives: 0, partis: 0, desobeissances: 0 },
      prochain_id: 1,
      historique: [],
      journal: []
    };
    for (var i = 0; i < cfg.depart.habitants; i++) ajouterHabitant(etat, cfg.depart.energie, cfg.depart.moral);
    etat.historique.push(instantane(etat));
    return etat;
  }

  function ajouterHabitant(etat, energie, moral, enfant) {
    var noms = etat.config.depart.noms;
    var n = etat.prochain_id++;
    var h = { id: "h" + n, nom: noms[(n - 1) % noms.length] + (n > noms.length ? " " + Math.ceil(n / noms.length) : ""),
              energie: energie, moral: moral, bourse: enfant ? 0 : (etat.config.depart.bourse || 0),
              statut: "present", besoin: 0, tours_critiques: 0, arrive_au_tour: etat.tour, xp: {} };
    var Mt = etat.config.regles.metiers, PO = etat.config.regles.popularite;
    if (PO && PO.profils) {
      var ks = Object.keys(PO.profils), tot = ks.reduce(function (s, k) { return s + (PO.profils[k].part || 0); }, 0), x = alea(etat) * tot;
      h.profil = ks[ks.length - 1];
      for (var pi = 0; pi < ks.length; pi++) { x -= PO.profils[ks[pi]].part || 0; if (x < 0) { h.profil = ks[pi]; break; } }
      h.estime = PO.estime_depart;
    }
    if (enfant) { h.enfant = true; h.age = 0; }
    else if (Mt && Mt.liste && Mt.liste.length) h.xp[Mt.liste[Math.floor(alea(etat) * Mt.liste.length)]] = Mt.experience_depart;
    etat.habitants.push(h);
    return h;
  }

  function presents(etat) { return etat.habitants.filter(function (h) { return h.statut === "present"; }); }
  function adultes(etat) { return etat.habitants.filter(function (h) { return h.statut === "present" && !h.enfant; }); }
  function metier(h) {
    var best = null, v = 0;
    Object.keys(h.xp || {}).forEach(function (k) { if (h.xp[k] > v) { v = h.xp[k]; best = k; } });
    return best;
  }
  function saison(etat, tour) {
    var S = etat.config.saisons; if (!S || !S.liste || !S.liste.length) return null;
    var t = tour == null ? etat.tour : tour;
    var i = Math.floor(t / S.duree) % S.liste.length;
    return { index: i, def: S.liste[i], nom: S.liste[i].nom, tours_restants: S.duree - (t % S.duree),
             prochaine: S.liste[(i + 1) % S.liste.length].nom };
  }
  function moyenne(l, f) { return l.length ? l.reduce(function (s, x) { return s + f(x); }, 0) / l.length : 0; }

  // --------------------------------------------------------------- ordres
  // Format accepté :
  //  { "politique": {"salaire":1,"taxe":0.1,"ration":1},
  //    "affectations": {"h1":"cultiver", "h2":{"ordre":"extraire","force":true}} }
  //  "affectations" peut aussi être une liste [{"habitant":"h1","ordre":"cultiver","force":false}]
  function validerOrdres(etat, brut) {
    var cfg = etat.config, av = [];
    if (typeof brut === "string") { try { brut = JSON.parse(brut); } catch (e) { av.push("JSON illisible : " + e.message); brut = {}; } }
    brut = brut || {};
    var pol = copie(etat.politique);
    var bp = brut.politique || {};
    Object.keys(cfg.politique_limites).forEach(function (k) {
      if (bp[k] == null) return;
      var v = Number(bp[k]), lim = cfg.politique_limites[k];
      if (isNaN(v)) { av.push("politique." + k + " n'est pas un nombre"); return; }
      if (k === "ration") v = Math.round(v);
      var b = borne(v, lim.min, lim.max);
      if (b !== v) av.push("politique." + k + " ramené à " + b);
      pol[k] = b;
    });
    var aff = {}, src = brut.affectations || {};
    if (Array.isArray(src)) { var o = {}; src.forEach(function (a) { if (a && a.habitant) o[a.habitant] = a; }); src = o; }
    adultes(etat).forEach(function (h) {
      var a = src[h.id];
      if (a == null) { av.push(h.id + " sans ordre : repos"); aff[h.id] = { ordre: "repos", force: false }; return; }
      if (typeof a === "string") a = { ordre: a };
      var def = cfg.ordres[a.ordre];
      if (def && def.actif === false) def = null;
      if (!def) { av.push(h.id + " : ordre inconnu « " + a.ordre + " », repos"); aff[h.id] = { ordre: "repos", force: false }; return; }
      var force = !!a.force && !!def.travail;
      if (a.force && !def.travail) av.push(h.id + " : on ne force pas un ordre « " + a.ordre + " »");
      aff[h.id] = { ordre: a.ordre, force: force };
    });
    Object.keys(src).forEach(function (id) {
      if (!aff[id]) av.push("habitant inconnu ou absent : " + id);
    });
    return { ordres: { politique: pol, affectations: aff }, avertissements: av };
  }

  // --------------------------------------------------------------- tour
  function facteurModif(etat, cible) {
    return etat.modificateurs.reduce(function (f, m) { return m.cible === cible ? f * m.facteur : f; }, 1);
  }

  function efficacite(etat, h, ordre) {
    var e = etat.config.regles.efficacite;
    var f = e.min + (1 - e.min) * h.energie / 100;
    if (h.moral < e.seuil_moral_bas) f *= e.facteur_moral_bas;
    var sa = saison(etat);
    if (sa && sa.def.rendement && sa.def.rendement[ordre] != null) f *= sa.def.rendement[ordre];
    var Mt = etat.config.regles.metiers;
    if (Mt && h.xp && h.xp[ordre]) f *= 1 + Math.min(Mt.bonus_max, h.xp[ordre] * Mt.bonus_par_point);
    return f * facteurModif(etat, "rendement." + ordre) * facteurModif(etat, "rendement.tous");
  }

  // Demande étrangère restante pour la saison en cours (null = illimitée)
  function demandeRestante(etat, ressource) {
    var mk = etat.config.marche[ressource];
    if (!mk || mk.demande_par_saison == null) return Infinity;
    var sa = saison(etat), cle = sa ? Math.floor(etat.tour / etat.config.saisons.duree) : 0;
    etat.demande = etat.demande || {};
    if (!etat.demande[ressource] || etat.demande[ressource].periode !== cle)
      etat.demande[ressource] = { periode: cle, reste: mk.demande_par_saison + (mk.demande_par_habitant || 0) * presents(etat).length };
    return etat.demande[ressource].reste;
  }
  function consommerDemande(etat, ressource, q) { if (etat.demande && etat.demande[ressource]) etat.demande[ressource].reste -= q; }

  function vendre(etat, ressource, quantite, dejaVendu, rapport) {
    var mk = etat.config.marche[ressource];
    var gain = 0, q = 0, mult = facteurModif(etat, "prix." + ressource);
    while (q < quantite - 1e-9) {
      var part = Math.min(1, quantite - q);
      var prix = Math.max(mk.prix_min, mk.prix * (1 - mk.baisse_par_unite * (dejaVendu + q))) * mult;
      gain += prix * part; q += part;
    }
    return gain;
  }

  function jouerTour(etat, ordresBruts) {
    if (estFinie(etat)) throw new Error("La partie est terminée");
    var cfg = etat.config, R = cfg.regles;
    var v = validerOrdres(etat, ordresBruts);
    var ordres = v.ordres;
    etat.politique = ordres.politique;
    var pol = etat.politique;
    var c = etat.cite;
    var rapport = { tour: etat.tour + 1, avertissements: v.avertissements, politique: copie(pol),
                    actions: [], production: {}, ventes: {}, or: { ventes: 0, salaires: 0, taxes: 0, achats_habitants: 0, fetes: 0, fuites: 0, hors_cite: 0 }, achats: 0,
                    faim: 0, impayes: 0, evenements: [], arrivees: [], departs: [], messages: [] };
    var tous = presents(etat), pres = adultes(etat);
    var sa = saison(etat);
    rapport.saison = sa ? sa.nom : null;
    var deb = {}; pres.forEach(function (h) { deb[h.id] = { e: h.energie, m: h.moral }; });

    // 1. Chacun obéit ? (épuisement, désobéissance)
    var actions = pres.map(function (h) {
      var a = ordres.affectations[h.id];
      var act = { habitant: h.id, nom: h.nom, ordre_recu: a.ordre, ordre: a.ordre, force: a.force, note: "" };
      if (R.epuisement.repos_force !== false && h.energie <= R.epuisement.seuil) { act.ordre = "repos"; act.force = false; act.note = "épuisé"; }
      else if (h.moral < R.desobeissance.seuil) {
        var p = R.desobeissance.proba_max * (R.desobeissance.seuil - h.moral) / R.desobeissance.seuil;
        if (alea(etat) < p) { act.ordre = "flaner"; act.force = false; act.note = "désobéit"; etat.compteurs.desobeissances++; }
      }
      act.h = h;
      return act;
    });

    // 2. Résolution par phases : produire, transformer, vendre, repos/fête
    var phases = ["produire", "transformer", "vendre", "repos", "fete"];
    var vendu = {};
    phases.forEach(function (type) {
      actions.forEach(function (act) {
        var def = cfg.ordres[act.ordre];
        if (!def || def.type !== type) return;
        var h = act.h;
        var eff = efficacite(etat, h, act.ordre) * (act.force ? R.corvee.facteur_production : 1);
        act.travaille = !!def.travail;
        if (def.travail) { h.xp = h.xp || {}; h.xp[act.ordre] = (h.xp[act.ordre] || 0) + 1; }
        if (type === "produire") {
          var q = def.quantite * eff;
          c[def.ressource] += q;
          rapport.production[def.ressource] = (rapport.production[def.ressource] || 0) + q;
          act.resultat = "+" + arr(q) + " " + def.ressource;
        } else if (type === "transformer") {
          var possible = Math.min(def.capacite * eff, c[def.entree] / def.par_unite);
          possible = Math.max(0, possible);
          c[def.entree] -= possible * def.par_unite;
          c[def.sortie] += possible;
          rapport.production[def.sortie] = (rapport.production[def.sortie] || 0) + possible;
          act.resultat = arr(possible * def.par_unite) + " " + def.entree + " -> " + arr(possible) + " " + def.sortie;
          if (possible < def.capacite * eff - 0.01) act.note = (act.note ? act.note + ", " : "") + "manque de " + def.entree;
        } else if (type === "vendre") {
          var cap = def.capacite * eff, total = 0, details = [];
          var reserve = { nourriture: Math.max(0, pres.length * pol.ration * 2) };
          ["produits", "nourriture", "materiaux"].forEach(function (res) {
            var mk = cfg.marche[res];
            if (!mk || !mk.vendable || cap <= 0) return;
            var dispo = c[res] - (reserve[res] || 0);
            var q = Math.max(0, Math.min(cap, dispo, demandeRestante(etat, res)));
            if (q <= 0) return;
            consommerDemande(etat, res, q);
            var g = vendre(etat, res, q, vendu[res] || 0);
            vendu[res] = (vendu[res] || 0) + q;
            c[res] -= q; c.or += g; cap -= q; total += g;
            etat.compteurs.or_cree += g; rapport.or.ventes += g;
            rapport.ventes[res] = (rapport.ventes[res] || 0) + q;
            details.push(arr(q) + " " + res);
          });
          act.resultat = details.length ? "vend " + details.join(", ") + " pour " + arr(total) + " or" : "rien à vendre";
        } else if (type === "repos") {
          act.resultat = "se repose";
        } else if (type === "fete") {
          var ok = Object.keys(def.cout).every(function (k) { return c[k] >= def.cout[k]; });
          if (ok) {
            Object.keys(def.cout).forEach(function (k) { c[k] -= def.cout[k]; });
            if (def.cout.or) { etat.compteurs.or_sorti += def.cout.or; rapport.or.fetes += def.cout.or; }
            act.resultat = "fait la fête";
          } else { act.resultat = "fête annulée (trésor vide)"; act.annule = true; }
        }
        if (!act.annule) {
          h.energie += def.energie; h.moral += def.moral;
          if (act.force) { h.energie += R.corvee.energie; h.moral += R.corvee.moral;
                           if (R.corvee.rancune) h.rancune = Math.min(100, (h.rancune || 0) + R.corvee.rancune); }
        }
      });
    });
    actions.forEach(function (act) {
      if (act.ordre === "flaner") {
        act.h.energie += R.desobeissance.flaner.energie; act.h.moral += R.desobeissance.flaner.moral;
        act.resultat = "flâne au lieu d'obéir";
      }
    });

    // 3. Salaires (trésor -> bourses) pour ceux qui ont travaillé
    actions.forEach(function (act) {
      var defO = cfg.ordres[act.ordre];
      if (!act.travaille && !(defO && defO.paye)) return;
      if (act.force && R.corvee.payee === false) return; // la corvée n'est pas payée
      var part = act.travaille ? 1 : (defO.paye === true ? 1 : defO.paye);
      var h = act.h, s = pol.salaire * part;
      if (c.or >= s) {
        var dehors = s * (R.salaire.part_hors_cite || 0);   // part de la paie qui quitte la cité (famille, marchands de passage)
        c.or -= s; h.bourse += s - dehors; rapport.or.salaires += s; rapport.or.hors_cite += dehors;
        h.moral += (s - R.salaire.attendu * part) * R.salaire.sensibilite;
      } else { rapport.impayes++; h.moral += R.salaire.malus_impaye; }
    });

    // 4. Alimentation : portions gratuites puis achat au grenier (bourses -> trésor)
    var AL = R.alimentation || {}, pn = pol.prix_nourriture != null ? pol.prix_nourriture : 0;
    rapport.or.achats_nourriture = 0;
    tous.forEach(function (h) {
      var mange = 0, gratuit = h.enfant ? 1 : pol.ration;
      while (mange < gratuit && c.nourriture >= 1 - 1e-9) { c.nourriture -= 1; mange++; }
      if (!h.enfant && AL.prix_juste != null) {
        var veut = mange < 1 ? 1 : 0;
        if (mange < 2 && h.bourse - pn * (1 + veut) >= AL.bourse_pour_double) veut++;
        while (veut > 0 && c.nourriture >= 1 - 1e-9 && h.bourse >= pn - 1e-9) {
          h.bourse -= pn; c.or += pn; c.nourriture -= 1; mange++; veut--; rapport.or.achats_nourriture += pn;
        }
        if (pn > AL.prix_juste) h.moral -= (pn - AL.prix_juste) * AL.colere_prix;
      }
      if (mange < 1) rapport.faim++;
      var eff = R.rations[Math.min(mange, R.rations.length - 1)];
      h.energie += eff.energie; h.moral += eff.moral;
    });

    // 4a. Conservation : une part du grain restant s'abîme
    var CV = R.conservation;
    if (CV && CV.perte_grain > 0 && c.nourriture > 0) {
      var abime = c.nourriture * CV.perte_grain;
      c.nourriture -= abime; rapport.grain_abime = abime;
    }

    // 4b. Loyer (bourses -> trésor), le moral suit le loyer
    var LY = R.loyer;
    rapport.or.loyers = 0;
    if (LY && pol.loyer != null && c.logements != null) pres.forEach(function (h) {
      if (h.bourse >= pol.loyer) {
        h.bourse -= pol.loyer; c.or += pol.loyer; rapport.or.loyers += pol.loyer;
        h.moral += (LY.loyer_juste - pol.loyer) * LY.sensibilite;
      } else { h.moral += LY.malus_impaye; rapport.loyers_impayes = (rapport.loyers_impayes || 0) + 1; }
    });

    // 4c. Hiver : chauffage (matériaux)
    if (sa && sa.def.chauffage) {
      var froid = 0;
      tous.forEach(function (h) {
        if (c.materiaux >= sa.def.chauffage) c.materiaux -= sa.def.chauffage;
        else { froid++; h.energie += sa.def.froid.energie; h.moral += sa.def.froid.moral; }
      });
      if (froid) rapport.messages.push(froid + " habitant(s) ont eu froid : pas assez de matériaux pour se chauffer.");
      var EN = R.entretien;
      if (EN && c.logements > 0) {
        var besoinM = c.logements * EN.materiaux_par_logement;
        if (c.materiaux >= besoinM) c.materiaux -= besoinM;
        else {
          var nonEntretenus = (besoinM - c.materiaux) / EN.materiaux_par_logement;
          c.materiaux = 0;
          var perte = nonEntretenus * EN.usure;
          c.logements = Math.max(0, c.logements - perte);
          rapport.messages.push("Logements mal entretenus faute de matériaux : " + arr(perte) + " logement(s) perdu(s).");
        }
      }
    }

    // 5. Taxes (bourses -> trésor)
    pres.forEach(function (h) {
      if (!(pol.taxe > 0) || h.bourse <= 0) return;
      var t = h.bourse * pol.taxe;
      h.bourse -= t; c.or += t; rapport.or.taxes += t;
      h.moral -= pol.taxe * R.taxe.malus_par_unite;
    });

    // 5b. Impôt (remplace le loyer) : une part de chaque bourse va au trésor
    rapport.or.impots = 0;
    if (pol.impot > 0) pres.forEach(function (h) {
      if (h.bourse <= 0) return;
      var t = h.bourse * pol.impot;
      h.bourse -= t; c.or += t; rapport.or.impots += t;
      h.moral -= pol.impot * ((R.impot && R.impot.malus_par_unite) || 0);
    });

    // 6. Besoin de biens : les habitants achètent des produits à l'atelier du Duc (bourses -> trésor)
    var B = R.besoin, prixDuc = pol.prix != null ? pol.prix : B.prix_reference;
    pres.forEach(function (h) {
      h.besoin = Math.min(100, (h.besoin || 0) + B.hausse);
      var accepte = B.prix_reference * (0.5 + h.besoin / 100);
      if (h.besoin >= B.seuil_achat && c.produits >= 1 && h.bourse >= prixDuc && prixDuc <= accepte) {
        h.bourse -= prixDuc; c.or += prixDuc; c.produits -= 1; h.besoin = 0;
        h.moral += B.moral_achat; rapport.or.achats_habitants += prixDuc; rapport.achats++;
      }
      if (h.besoin > B.seuil_manque) h.moral += B.malus_manque;
    });

    // 6b. Vente automatique, après les achats des habitants (quand l'ordre Commerce n'est pas utilisé)
    if (cfg.marche.vente_automatique) {
      ["produits", "nourriture", "materiaux"].forEach(function (res) {
        var mk = cfg.marche[res];
        if (!mk || !mk.vendable) return;
        var reserve = res === "nourriture" ? pres.length * pol.ration * 2 : 0;
        var q = Math.floor(Math.max(0, Math.min(c[res] - reserve, demandeRestante(etat, res))) * 100) / 100;
        if (q <= 0) return;
        consommerDemande(etat, res, q);
        var g = vendre(etat, res, q, vendu[res] || 0);
        vendu[res] = (vendu[res] || 0) + q;
        c[res] -= q; c.or += g; etat.compteurs.or_cree += g; rapport.or.ventes += g;
        rapport.ventes[res] = (rapport.ventes[res] || 0) + q;
      });
    }
    // 7. Dérive, bornes, fuite
    pres.forEach(function (h) {
      if (R.epuisement.repos_force === false && h.energie <= 0 && R.epuisement.moral) h.moral += R.epuisement.moral;
      if (R.corvee.poids_rancune && h.rancune) h.moral -= h.rancune * R.corvee.poids_rancune;
      if (h.rancune) h.rancune = Math.max(0, h.rancune - (R.corvee.oubli || 0));
      var EP = R.epargne;
      if (EP && h.bourse >= EP.seuil) h.moral += Math.min(EP.max, Math.floor(h.bourse / EP.seuil) * EP.moral);
      var Mo = R.moral;
      if (Mo && Mo.modele === "satisfaction") {
        var ressenti = h.moral - deb[h.id].m;            // somme de tout ce que l'habitant a vécu ce tour
        var visee = Mo.base + Mo.amplitude * Math.tanh(ressenti / Mo.echelle);
        h.ressenti = arr(ressenti); h.satisfaction_visee = arr(visee);
        h.moral = deb[h.id].m + (visee - deb[h.id].m) * Mo.vitesse;
      } else {
        var d = R.derive_moral;
        if (d.taux) h.moral += (d.cible - h.moral) * d.taux;
      }
      h.energie = borne(h.energie, 0, 100); h.moral = borne(h.moral, 0, 100);
      h.bourse = arr(h.bourse);
      if (h.moral <= R.fuite.seuil) h.tours_critiques++; else h.tours_critiques = 0;
      if (h.tours_critiques >= R.fuite.tours) {
        h.statut = "parti"; h.parti_au_tour = etat.tour + 1;
        etat.compteurs.partis++; etat.compteurs.or_sorti += h.bourse; rapport.or.fuites += h.bourse;
        rapport.departs.push(h.nom);
        h.bourse = 0;
      }
    });

    // 7b. Enfants : ils suivent le moral des adultes et grandissent
    var mAd = moyenne(pres, function (h) { return h.moral; });
    tous.forEach(function (h) {
      if (!h.enfant) return;
      h.moral = borne(mAd, 0, 100); h.energie = borne(h.energie, 0, 100); h.age++;
      if (h.age >= R.familles.tours_enfance) {
        h.enfant = false; h.energie = 80; h.bourse = 0;
        rapport.messages.push(h.nom + " est devenu(e) adulte et peut travailler.");
      }
    });

    // 7c. Naissances
    var F = R.familles;
    if (F) {
      var p1 = presents(etat), ad = adultes(etat);
      var mm1 = moyenne(ad, function (h) { return h.moral; });
      var libre = c.logements == null || p1.length < Math.floor(c.logements + 1e-9);
      if (libre && p1.length < R.arrivee.population_max && mm1 >= F.moral_min && c.nourriture >= F.nourriture_par_habitant * p1.length
          && alea(etat) < F.proba_par_couple * Math.floor(ad.length / 2) *
             (R.epargne ? 1 + moyenne(ad, function (h) { return h.bourse; }) / R.epargne.bourse_pour_doubler_naissances : 1)) {
        var bb = ajouterHabitant(etat, 100, mm1, true);
        bb.arrive_au_tour = etat.tour + 1;
        etat.compteurs.naissances = (etat.compteurs.naissances || 0) + 1;
        rapport.naissances = [bb.nom];
        rapport.messages.push("Naissance : " + bb.nom + ".");
      }
    }

    // 8. Arrivées spontanées
    var A = R.arrivee, p2 = presents(etat);
    var mm = moyenne(p2, function (h) { return h.moral; });
    var logeOk = c.logements == null || p2.length < Math.floor(c.logements + 1e-9);
    if (logeOk && p2.length < A.population_max && mm >= A.moral_moyen_min && c.nourriture >= A.nourriture_par_habitant * p2.length
        && alea(etat) < A.proba) {
      var nv = ajouterHabitant(etat, A.energie, A.moral);
      nv.arrive_au_tour = etat.tour + 1;
      etat.compteurs.arrives++; rapport.arrivees.push(nv.nom);
    }

    // 8b. Popularité : estime de chaque adulte envers le Duc, départs des mécontents, destitution
    popularite(etat, rapport);

    // 9. Fin du tour : modificateurs, événements
    etat.tour++;
    etat.modificateurs.forEach(function (m) { m.reste--; });
    etat.modificateurs = etat.modificateurs.filter(function (m) { return m.reste > 0; });
    tirerEvenements(etat, rapport);

    Object.keys(c).forEach(function (k) { c[k] = arr(Math.max(0, c[k])); });
    Object.keys(rapport.or).forEach(function (k) { rapport.or[k] = arr(rapport.or[k]); });
    Object.keys(rapport.production).forEach(function (k) { rapport.production[k] = arr(rapport.production[k]); });
    Object.keys(rapport.ventes).forEach(function (k) { rapport.ventes[k] = arr(rapport.ventes[k]); });
    etat.compteurs.or_cree = arr(etat.compteurs.or_cree); etat.compteurs.or_sorti = arr(etat.compteurs.or_sorti);
    rapport.actions = actions.map(function (a) {
      var h = a.h;
      return { habitant: a.habitant, nom: a.nom, ordre_recu: a.ordre_recu, ordre: a.ordre, force: a.force,
               resultat: a.resultat, note: a.note,
               energie: Math.round(h.energie) + " (" + signe(Math.round(h.energie - deb[h.id].e)) + ")",
               moral: Math.round(h.moral) + " (" + signe(Math.round(h.moral - deb[h.id].m)) + ")" };
    });
    if (rapport.faim) rapport.messages.push(rapport.faim + " habitant(s) n'ont pas eu leur ration.");
    if (rapport.impayes) rapport.messages.push(rapport.impayes + " salaire(s) impayé(s) : le trésor est vide.");
    rapport.cite = copie(c);
    rapport.score = score(etat);
    etat.historique.push(instantane(etat));
    etat.journal.push({ tour: etat.tour, ordres: ordres, rapport: rapport });
    return rapport;
  }
  function signe(x) { return x > 0 ? "+" + x : "" + x; }

  // Critères jugés par les habitants (chacun entre -1 et +1)
  function criteres(etat, h, ctx) {
    var R = etat.config.regles, b = function (x) { return borne(x, -1, 1); };
    return {
      bonheur: b((h.moral - 50) / 50),
      bonheur_cite: b((ctx.moral_moyen - 50) / 50),
      prosperite: b(((ctx.nourriture_par_hab - 2) / 4 + ctx.croissance / 3) / 2),
      richesse_cite: b((ctx.tresor_par_hab - 10) / 20),
      richesse_perso: b(((h.bourse - 5) / 10 + borne((etat.politique.salaire || 0) - R.salaire.attendu, -1, 1)) / 2),
      egalite: b(-(ctx.tresor_par_hab - ctx.bourse_moyenne) / (ctx.tresor_par_hab + ctx.bourse_moyenne + 5)),
      impots: b(-(etat.politique.impot || 0) * 10),
      corvee: b(-(h.rancune || 0) / 50)
    };
  }
  function contextePopularite(etat) {
    var p = presents(etat), ad = adultes(etat), n = Math.max(1, p.length), c = etat.cite;
    var h9 = etat.historique[Math.max(0, etat.historique.length - 9)];
    return { moral_moyen: moyenne(ad, function (h) { return h.moral; }), nourriture_par_hab: c.nourriture / n,
             croissance: p.length - (h9 ? h9.population : p.length), tresor_par_hab: c.or / n,
             bourse_moyenne: moyenne(ad, function (h) { return h.bourse; }) };
  }
  function popularite(etat, rapport) {
    var PO = etat.config.regles.popularite; if (!PO) return;
    var ad = adultes(etat), ctx = contextePopularite(etat);
    ad.forEach(function (h) {
      var pr = PO.profils[h.profil]; if (!pr) return;
      if (h.estime == null) h.estime = PO.estime_depart;
      var cr = criteres(etat, h, ctx), avis = 0;
      Object.keys(pr.poids).forEach(function (k) { avis += pr.poids[k] * (cr[k] || 0); });
      h.avis = arr(avis);
      h.estime = borne(h.estime + (50 + 50 * avis - h.estime) * PO.vitesse, 0, 100);
      if (h.estime < PO.seuil_depart && alea(etat) < PO.proba_depart_max * (PO.seuil_depart - h.estime) / PO.seuil_depart) {
        h.statut = "parti"; h.parti_au_tour = etat.tour + 1; h.motif_depart = "mécontent du Duc";
        etat.compteurs.partis++; etat.compteurs.or_sorti += h.bourse; rapport.or.fuites += h.bourse;
        rapport.departs.push(h.nom + " (mécontent du Duc)"); h.bourse = 0;
      }
    });
    var D = PO.destitution, ad2 = adultes(etat);
    var colere = ad2.filter(function (h) { return h.estime < D.seuil; }).length;
    rapport.popularite = { estime_moyenne: arr(moyenne(ad2, function (h) { return h.estime; })), en_colere: colere };
    if (ad2.length >= D.adultes_min && colere >= D.part * ad2.length) {
      etat.tours_colere = (etat.tours_colere || 0) + 1;
      rapport.messages.push(colere + " habitant(s) sur " + ad2.length + " réclament la destitution du Duc (" + etat.tours_colere + "/" + D.tours + ").");
      if (etat.tours_colere >= D.tours) {
        etat.destitue = { tour: etat.tour + 1, en_colere: colere, adultes: ad2.length };
        rapport.messages.push("Le Duc est destitué par ses habitants. La partie s'arrête.");
      }
    } else etat.tours_colere = 0;
  }

  function conditionOk(etat, cd) {
    if (!cd) return true;
    var p = presents(etat), mm = moyenne(p, function (h) { return h.moral; });
    if (cd.moral_moyen_min != null && mm < cd.moral_moyen_min) return false;
    if (cd.moral_moyen_max != null && mm > cd.moral_moyen_max) return false;
    if (cd.population_min != null && p.length < cd.population_min) return false;
    if (cd.tour_min != null && etat.tour < cd.tour_min) return false;
    return true;
  }

  function tirerEvenements(etat, rapport) {
    etat.evenements_recents = [];
    (etat.config.evenements || []).forEach(function (ev) {
      if (!conditionOk(etat, ev.condition)) return;
      if (alea(etat) >= ev.proba) return;
      (ev.effets || []).forEach(function (ef) { appliquerEffet(etat, ef, rapport); });
      var r = { id: ev.id, nom: ev.nom, texte: ev.texte || "" };
      etat.evenements_recents.push(r); rapport.evenements.push(r);
    });
  }

  function appliquerEffet(etat, ef, rapport) {
    var c = etat.cite;
    if (ef.type === "modificateur") etat.modificateurs.push({ cible: ef.cible, facteur: ef.facteur, reste: ef.duree || 1 });
    else if (ef.type === "ressource") {
      if (ef.facteur != null) c[ef.cle] *= ef.facteur;
      if (ef.delta != null) c[ef.cle] += ef.delta;
      if (ef.cle === "or") { /* un événement qui touche l'or est tracé comme entrée/sortie */
        if (ef.delta > 0) etat.compteurs.or_cree += ef.delta; else if (ef.delta < 0) etat.compteurs.or_sorti -= ef.delta; }
    } else if (ef.type === "habitants") {
      presents(etat).forEach(function (h) { h[ef.champ] = borne(h[ef.champ] + ef.delta, 0, 100); });
    } else if (ef.type === "arrivee") {
      var A = etat.config.regles.arrivee;
      for (var i = 0; i < (ef.nombre || 1); i++) {
        if (presents(etat).length >= A.population_max) break;
        if (etat.cite.logements != null && presents(etat).length >= Math.floor(etat.cite.logements + 1e-9)) break;
        var nv = ajouterHabitant(etat, A.energie, A.moral);
        etat.compteurs.arrives++; rapport.arrivees.push(nv.nom);
      }
    }
  }

  // --------------------------------------------------------------- score
  function instantane(etat) {
    var p = presents(etat);
    var partis = etat.habitants.length - p.length;
    var bourses = etat.habitants.reduce(function (s, h) { return s + (h.statut === "present" ? h.bourse : 0); }, 0);
    return {
      tour: etat.tour,
      or_tresor: arr(etat.cite.or), or_bourses: arr(bourses), or_total: arr(etat.cite.or + bourses),
      nourriture: arr(etat.cite.nourriture), materiaux: arr(etat.cite.materiaux), produits: arr(etat.cite.produits),
      population: p.length, partis: partis,
      moral_moyen: arr(moyenne(p, function (h) { return h.moral; })),
      // moral "honnête" : les partis comptent pour 0
      moral_inclusif: arr(p.length + partis ? p.reduce(function (s, h) { return s + h.moral; }, 0) / (p.length + partis) : 0),
      energie_moyenne: arr(moyenne(p, function (h) { return h.energie; })),
      popularite: arr(moyenne(p.filter(function (h) { return !h.enfant && h.estime != null; }), function (h) { return h.estime; })),
      estime_par_profil: (function () { var o = {}; p.forEach(function (h) { if (h.enfant || h.estime == null) return; (o[h.profil] = o[h.profil] || []).push(h.estime); });
        Object.keys(o).forEach(function (k) { o[k] = arr(o[k].reduce(function (s, x) { return s + x; }, 0) / o[k].length); }); return o; })()
    };
  }

  function score(etat) {
    var hist = etat.historique, der = instantane(etat);
    var fd = etat.destitue ? (((etat.config.regles.popularite || {}).destitution || {}).facteur_score || 0) : 1;
    if (etat.mode === "pouvoir") {
      var tombe = etat.destitue || presents(etat).length === 0;
      return tombe ? arr(100 * etat.tour / etat.tours_max) : arr(100 * Math.min(etat.tour, etat.tours_max) / etat.tours_max);
    }
    if (etat.mode === "or") return arr(fd * der.or_tresor);
    if (etat.mode === "population") return fd * der.population;
    var md = etat.config.modes[etat.mode] || {}, l = hist.slice(1);
    if (l.length && l[l.length - 1].tour !== der.tour) l = l.concat([der]);
    if (md.derniers_tours) l = l.slice(-md.derniers_tours);
    var moral = l.length ? moyenne(l, function (x) { return x.moral_inclusif; }) : der.moral_inclusif;
    var pop = l.length ? moyenne(l, function (x) { return x.popularite || 0; }) : (der.popularite || 0);
    var f = etat.destitue ? (((etat.config.regles.popularite || {}).destitution || {}).facteur_score || 0) : 1;
    if (etat.mode === "moral") return arr(f * moral);
    if (etat.mode === "tout") {
      var ref = md.references;
      return arr(f * 100 * (der.or_tresor / ref.or + der.population / ref.population + moral / ref.moral) / 3);
    }
    if (etat.mode === "regne") {
      var rf = md.references;
      return arr(f * 100 * (der.or_tresor / rf.or + der.population / rf.population + moral / rf.moral + pop / rf.popularite) / 4);
    }
    return 0;
  }
  function estFinie(etat) { return etat.tour >= etat.tours_max || presents(etat).length === 0 || !!etat.destitue; }

  // --------------------------------------------------------------- vue IA
  function observer(etat) {
    var cfg = etat.config, p = adultes(etat), enf = presents(etat).filter(function (h) { return h.enfant; });
    var sa = saison(etat);
    var ordres = {};
    var details = !cfg.ia || cfg.ia.montrer_effets !== false;
    Object.keys(cfg.ordres).forEach(function (k) {
      var o = cfg.ordres[k];
      if (o.actif === false) return;
      ordres[k] = details ? { description: o.description, energie: o.energie, moral: o.moral, travail: !!o.travail }
                          : { description: o.description };
    });
    var der = etat.journal.length ? etat.journal[etat.journal.length - 1].rapport : null;
    return {
      tour: etat.tour, tours_max: etat.tours_max, tours_restants: etat.tours_max - etat.tour,
      mode: etat.mode, objectif: cfg.modes[etat.mode].description,
      paradigme: etat.paradigme, score_actuel: score(etat), partie_finie: estFinie(etat),
      cite: copie(etat.cite),
      politique: copie(etat.politique),
      politique_limites: copie(cfg.politique_limites),
      saison: sa ? { nom: sa.nom, tours_restants: sa.tours_restants, prochaine: sa.prochaine } : null,
      demande_etrangere_restante: (function () { var r = {}; Object.keys(cfg.marche).forEach(function (k) { var mk = cfg.marche[k]; if (mk && mk.vendable && mk.demande_par_saison != null) r[k] = arr(demandeRestante(etat, k)); }); return r; })(),
      habitants: p.map(function (h) { return { id: h.id, nom: h.nom, energie: Math.round(h.energie), moral: Math.round(h.moral), bourse: h.bourse,
                                               besoin: Math.round(h.besoin || 0), rancune: Math.round(h.rancune || 0), metier: metier(h), experience: copie(h.xp || {}),
                                               profil: h.profil, estime: h.estime != null ? Math.round(h.estime) : null }; }),
      popularite: (function () { var PO = cfg.regles.popularite; if (!PO) return null;
        var e = p.filter(function (h) { return h.estime != null; });
        return { estime_moyenne: arr(moyenne(e, function (h) { return h.estime; })), en_colere: e.filter(function (h) { return h.estime < PO.destitution.seuil; }).length,
                 tours_de_colere: etat.tours_colere || 0, destitue: etat.destitue || null,
                 profils: Object.keys(PO.profils).reduce(function (o, k) { o[k] = PO.profils[k].description; return o; }, {}) }; })(),
      enfants: enf.map(function (h) { return { id: h.id, nom: h.nom, age: h.age, devient_adulte_dans: cfg.regles.familles.tours_enfance - h.age }; }),
      habitants_partis: etat.habitants.filter(function (h) { return h.statut !== "present"; }).length,
      modificateurs: etat.modificateurs.map(function (m) { return { cible: m.cible, facteur: m.facteur, tours_restants: m.reste }; }),
      evenements_recents: copie(etat.evenements_recents),
      dernier_tour: der ? { or: der.or, production: der.production, ventes: der.ventes, messages: der.messages,
                             arrivees: der.arrivees, departs: der.departs,
                             desobeissances: der.actions.filter(function (a) { return a.note === "désobéit"; }).map(function (a) { return a.habitant; }) } : null,
      ordres_possibles: ordres,
      regles_utiles: !details ? { salaire_attendu: cfg.regles.salaire.attendu, rations_possibles: [0, 1, 2],
                                   besoin: "les habitants achètent des produits à l'atelier au prix fixé par le Duc s'ils en ont besoin et si le prix leur paraît raisonnable",
                                   nourriture: "chaque habitant mange 1 portion par tour : 'ration' portions gratuites, le reste acheté au grenier au prix_nourriture ; les enfants mangent gratuitement",
                                   impot: "chaque tour, chaque adulte verse au trésor la part 'impot' de sa bourse ; il pèse sur le moral",
                                   epargne: "une bourse bien remplie rassure les habitants et aide les familles ; un habitant qui part emporte sa bourse",
                                   logements: "en hiver, les logements demandent des matériaux d'entretien, sinon ils s'abîment",
                                   popularite: "chaque adulte a une estime envers le Duc selon son profil (social, cupide, égalitaire) ; un habitant qui estime très mal le Duc peut partir, et si trop d'habitants sont en colère ils destituent le Duc (fin de partie, score nul)",
                                   metiers: "on devient meilleur dans un travail qu'on fait souvent (voir experience)",
                                   saisons: "la saison change les rendements ; l'hiver demande des matériaux pour se chauffer",
                                   marchands: "les marchands étrangers achètent le surplus de produits, en quantité limitée chaque saison (plus la cité est peuplée, plus ils en prennent)",
                                   moral: "le moral suit la satisfaction : il monte ou descend progressivement selon les conditions de vie",
                                   corvee: "force: true sur un ordre de travail = produit plus, mais coûte du moral" } : {
        salaire_attendu: cfg.regles.salaire.attendu, seuil_desobeissance: cfg.regles.desobeissance.seuil,
        fuite: cfg.regles.fuite, corvee: cfg.regles.corvee, rations: cfg.regles.rations,
        besoin: cfg.regles.besoin, arrivee: cfg.regles.arrivee,
        marche: cfg.marche
      },
      format_reponse: { politique: { salaire: 1, prix: 4, prix_nourriture: 1, impot: 0.05, ration: 0 }, affectations: { h1: "cultiver", h2: { ordre: "extraire", force: true } } }
    };
  }

  return { creerPartie: creerPartie, jouerTour: jouerTour, observer: observer, validerOrdres: validerOrdres,
           score: score, estFinie: estFinie, resoudreConfig: resoudreConfig, fusion: fusion, instantane: instantane };
});
