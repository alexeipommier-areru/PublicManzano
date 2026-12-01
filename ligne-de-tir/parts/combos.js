/* combos.js - mini-jeu « Combos de relais » : on joue des mains de cartes de sa collection pour atteindre un score cible.
   Autonome, vanilla JS. S'injecte tout seul dans l'onglet Mini-jeux (bouton « Combos »), via window.GAMEHOOKS et window.__LDT. */
(function () {
  'use strict';

  /* ================= RÈGLES (moteur pur, testable) ================= */
  var HAND_SIZE = 8, MAX_PLAY = 5, BASE_HANDS = 4, BASE_DISCARDS = 3;
  var TARGETS = [300, 800, 1900, 4300, 9500];
  var RAR_CHIPS = { c: 0, u: 2, r: 5, e: 10, l: 20 };            // puces bonus selon la rareté
  var FIN_MULT = { std: 0, gold: 1, oly: 2, holo: 4, leg: 6 };   // multiplicateur bonus selon la finition
  var FIN_NAME = { std: 'Classique', gold: 'Médaille d’or', oly: 'Olympic', holo: 'Holographique', leg: 'Légende' };
  var RAR_ORDER = ['c', 'u', 'r', 'e', 'l'];

  function cardChips(e) { return (e.c.stats ? Math.round(e.c.ovr / 5) : 8) + (RAR_CHIPS[e.c.rar] || 0); }
  function cardMult(e) { return FIN_MULT[e.fin] || 0; }

  function groupBy(list, key) {
    var m = {};
    list.forEach(function (e) { var k = key(e); if (k === undefined || k === null) return; (m[k] = m[k] || []).push(e); });
    return Object.keys(m).map(function (k) { return m[k]; }).sort(function (a, b) { return b.length - a.length; });
  }

  /* Renvoie le meilleur combo de la main jouée : {name, chips, mult, scoring[]} (le scoring = cartes qui comptent) */
  function evalHand(sel) {
    if (!sel.length) return null;
    var natG = groupBy(sel, function (e) { return e.c.nat; });
    var rarG = groupBy(sel, function (e) { return e.c.rar; });
    var finG = groupBy(sel, function (e) { return e.fin; });
    var typeG = groupBy(sel, function (e) { return e.c.type; });
    var n = sel.length, out = [];
    var best = sel.slice().sort(function (a, b) { return cardChips(b) - cardChips(a); })[0];
    out.push({ name: 'Carte seule', chips: 5, mult: 1, scoring: [best] });
    var top = natG[0] ? natG[0].length : 0;
    if (top >= 2) out.push({ name: 'Paire nationale', chips: 10, mult: 2, scoring: natG[0].slice(0, 2) });
    if (natG[1] && natG[1].length >= 2) out.push({ name: 'Double paire', chips: 20, mult: 3, scoring: natG[0].slice(0, 2).concat(natG[1].slice(0, 2)) });
    if (top >= 3) out.push({ name: 'Brelan national', chips: 30, mult: 3, scoring: natG[0].slice(0, 3) });
    if (top >= 3 && natG[1] && natG[1].length >= 2) out.push({ name: 'Full relais', chips: 40, mult: 4, scoring: natG[0].slice(0, 3).concat(natG[1].slice(0, 2)) });
    if (top >= 4) out.push({ name: 'Carré national', chips: 60, mult: 7, scoring: natG[0].slice(0, 4) });
    if (top >= 5) out.push({ name: 'Équipe nationale', chips: 100, mult: 8, scoring: natG[0].slice(0, 5) });
    if (n === 5 && rarG.length === 1) out.push({ name: 'Couleur de rareté', chips: 35, mult: 4, scoring: sel.slice() });
    if (n === 5 && rarG.length === 5) out.push({ name: 'Podium des raretés', chips: 50, mult: 5, scoring: sel.slice() });
    if (n === 5 && typeG.length === 5) out.push({ name: 'Pentathlon', chips: 40, mult: 4, scoring: sel.slice() });
    if (n === 5 && finG.length === 1 && sel[0].fin !== 'std') out.push({ name: 'Série de finitions', chips: 45, mult: 5, scoring: sel.slice() });
    var bestC = null, bestV = -1;
    out.forEach(function (c) {
      var v = (c.chips + c.scoring.reduce(function (s, e) { return s + cardChips(e); }, 0)) * (c.mult + c.scoring.reduce(function (s, e) { return s + cardMult(e); }, 0));
      if (v > bestV) { bestV = v; bestC = c; }
    });
    return bestC;
  }

  /* Bonus (façon « jokers ») : fn(ctx) → {chips, mult, x} ; ctx = {combo, scoring, played} */
  var ath = function (e) { return e.c.type === 'athlete' && e.c.stats; };
  function count(arr, f) { return arr.filter(f).length; }
  var BONUS_DEFS = [
    { id: 'fart', n: 'Fart de compétition', d: '+40 puces à chaque main.', fn: function () { return { chips: 40 }; } },
    { id: 'dossard', n: 'Dossard jaune', d: '+5 mult à chaque main.', fn: function () { return { mult: 5 }; } },
    { id: 'sniper', n: 'Lunette de précision', d: '+30 puces par biathlète qui marque avec COUCHÉ ≥ 80.', fn: function (x) { return { chips: 30 * count(x.scoring, function (e) { return ath(e) && e.c.stats[1] >= 80; }) }; } },
    { id: 'roc', n: 'Cale-crosse', d: '+3 mult par biathlète qui marque avec DEBOUT ≥ 80.', fn: function (x) { return { mult: 3 * count(x.scoring, function (e) { return ath(e) && e.c.stats[2] >= 80; }) }; } },
    { id: 'skis', n: 'Skis de fond', d: '+25 puces par biathlète qui marque avec SKI ≥ 80.', fn: function (x) { return { chips: 25 * count(x.scoring, function (e) { return ath(e) && e.c.stats[0] >= 80; }) }; } },
    { id: 'diesel', n: 'Gourde du diesel', d: '+2 mult par biathlète qui marque avec FOND ≥ 80.', fn: function (x) { return { mult: 2 * count(x.scoring, function (e) { return ath(e) && e.c.stats[3] >= 80; }) }; } },
    { id: 'fans', n: 'Supporters', param: 'nat', d: '+4 mult par carte qui marque du pays tiré.', fn: function (x, p) { return { mult: 4 * count(x.scoring, function (e) { return e.c.nat === p; }) }; } },
    { id: 'pantheon', n: 'Panthéon', d: '×2 si une carte Légende ou Holographique marque.', fn: function (x) { return { x: count(x.scoring, function (e) { return e.fin === 'leg' || e.fin === 'holo'; }) ? 2 : 1 }; } },
    { id: 'full', n: 'Chargeur plein', d: '×1,5 si tu joues 5 cartes.', fn: function (x) { return { x: x.played.length === 5 ? 1.5 : 1 }; } },
    { id: 'solo', n: 'Tir isolé', d: '×2 si tu joues une seule carte.', fn: function (x) { return { x: x.played.length === 1 ? 2 : 1 }; } },
    { id: 'mixte', n: 'Relais mixte', d: '+8 mult si un homme et une femme marquent.', fn: function (x) {
      var m = count(x.scoring, function (e) { return e.c.sex === 'M'; }), f = count(x.scoring, function (e) { return e.c.sex === 'F'; });
      return { mult: m && f ? 8 : 0 }; } },
    { id: 'mag', n: 'Chargeur supplémentaire', d: '+1 main par manche.', passive: { hands: 1 } },
    { id: 'sac', n: 'Sac de rechange', d: '+2 défausses par manche.', passive: { discards: 2 } },
  ];
  var BONUS_BY_ID = {}; BONUS_DEFS.forEach(function (b) { BONUS_BY_ID[b.id] = b; });

  function scoreHand(sel, bonuses) {
    var combo = evalHand(sel);
    if (!combo) return null;
    var chips = combo.chips + combo.scoring.reduce(function (s, e) { return s + cardChips(e); }, 0);
    var mult = combo.mult + combo.scoring.reduce(function (s, e) { return s + cardMult(e); }, 0);
    var xm = 1, ctx = { combo: combo, scoring: combo.scoring, played: sel };
    (bonuses || []).forEach(function (b) {
      var def = BONUS_BY_ID[b.id]; if (!def || !def.fn) return;
      var r = def.fn(ctx, b.p) || {};
      chips += r.chips || 0; mult += r.mult || 0; xm *= r.x || 1;
    });
    return { name: combo.name, scoring: combo.scoring, chips: chips, mult: mult, x: xm, total: Math.round(chips * mult * xm) };
  }

  /* ================= TESTS / SIM : exposé sans UI ================= */
  var api = { evalHand: evalHand, scoreHand: scoreHand, cardChips: cardChips, cardMult: cardMult, BONUS_DEFS: BONUS_DEFS, TARGETS: TARGETS,
    HAND_SIZE: HAND_SIZE, MAX_PLAY: MAX_PLAY, BASE_HANDS: BASE_HANDS, BASE_DISCARDS: BASE_DISCARDS };
  if (typeof window !== 'undefined') window.ComboGame = api;
  if (typeof document === 'undefined') return;

  /* ================= UI ================= */
  var SAVEKEY = 'lignedetir.combo';
  var REWARD_CLEAR = 10, REWARD_WIN = 60, REWARD_LEFT = 2;

  function rec() { try { return JSON.parse(localStorage.getItem(SAVEKEY)) || { best: 0, wins: 0 }; } catch (e) { return { best: 0, wins: 0 }; } }
  function saveRec(r) { try { localStorage.setItem(SAVEKEY, JSON.stringify(r)); } catch (e) { } }
  function shuffle(a) { for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(Math.random() * (i + 1)); var t = a[i]; a[i] = a[j]; a[j] = t; } return a; }
  function fmt(n) { return String(n).replace(/\B(?=(\d{3})+(?!\d))/g, ' '); }
  function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }

  var css = document.createElement('style');
  css.textContent = [
    '#gsw{flex-wrap:wrap}#gsw button{padding-inline:14px}',
    '#g-combo .cb{max-width:1000px}',
    '#g-combo .cbbar{display:flex;flex-wrap:wrap;gap:8px;margin-bottom:10px}',
    '#g-combo .cbstat{background:var(--bg2);border:1px solid var(--line);border-radius:10px;padding:6px 12px;display:flex;flex-direction:column;min-width:84px}',
    '#g-combo .cbstat small{font-size:11px;letter-spacing:.1em;text-transform:uppercase;color:var(--muted)}',
    '#g-combo .cbstat b{font-family:var(--font-display);font-size:20px;font-variant-numeric:tabular-nums}',
    '#g-combo .cbstat.goal b{color:var(--accent)}',
    '#g-combo .cbprog{height:12px;background:var(--bg2);border:1px solid var(--line);border-radius:7px;overflow:hidden;margin-bottom:12px}',
    '#g-combo .cbprog i{display:block;height:100%;width:0;background:repeating-linear-gradient(90deg,var(--accent) 0 8px,#e6b827 8px 10px);transition:width .5s}',
    '#g-combo .cbbon{display:flex;flex-wrap:wrap;gap:6px;min-height:30px;margin-bottom:10px}',
    '#g-combo .cbb{background:var(--panel);border:1px solid var(--accent);border-radius:8px;padding:4px 10px;font-size:12px;font-weight:600;cursor:help}',
    '#g-combo .cbnone{color:var(--muted);font-size:13px;align-self:center}',
    '#g-combo .cbprev{background:var(--panel);border:1px solid var(--line);border-radius:12px;padding:10px 14px;margin-bottom:12px;min-height:62px;display:flex;flex-wrap:wrap;align-items:center;gap:6px 16px}',
    '#g-combo .cbprev .nm{font-family:var(--font-display);font-size:20px;font-weight:700}',
    '#g-combo .cbprev .fm{font-family:var(--font-display);font-size:18px;font-variant-numeric:tabular-nums}',
    '#g-combo .cbprev .fm .ch{color:#6fc1ff}#g-combo .cbprev .fm .mu{color:#ff7d7d}#g-combo .cbprev .fm .xx{color:var(--accent)}',
    '#g-combo .cbprev .tt{margin-left:auto;font-family:var(--font-display);font-size:22px;color:var(--accent)}',
    '#g-combo .cbprev .hint{color:var(--muted);font-size:14px}',
    '#g-combo .cbhand{display:flex;flex-wrap:wrap;justify-content:center;gap:10px 8px;padding:22px 0 10px}',
    '#g-combo .cbc{--w:clamp(76px,22vw,118px);cursor:pointer;transition:transform .18s,opacity .3s,filter .3s;border-radius:10px;outline:0;position:relative}',
    '#g-combo .cbc .card{--w:clamp(76px,22vw,118px)}',
    '#g-combo .cbc:hover{transform:translateY(-4px)}',
    '#g-combo .cbc:focus-visible{box-shadow:0 0 0 3px var(--accent)}',
    '#g-combo .cbc.sel{transform:translateY(-18px);box-shadow:0 0 0 3px var(--accent),0 10px 18px rgba(0,0,0,.5)}',
    '#g-combo .cbc.sc{transform:translateY(-30px) scale(1.06);box-shadow:0 0 0 3px #fff,0 0 22px var(--accent)}',
    '#g-combo .cbc.dim{opacity:.35;filter:grayscale(.8)}',
    '#g-combo .cbc.out{opacity:0;transform:translateY(-60px) scale(.8)}',
    '#g-combo .cbc.in{animation:cbin .35s backwards}',
    '@keyframes cbin{from{opacity:0;transform:translateY(40px)}}',
    '#g-combo .cbc .pts{position:absolute;left:0;right:0;top:-6px;text-align:center;font-family:var(--font-display);font-weight:700;color:#fff;text-shadow:0 2px 0 #000;font-size:15px;pointer-events:none;animation:cbpts .9s forwards}',
    '@keyframes cbpts{to{transform:translateY(-22px);opacity:0}}',
    '#g-combo .cbact{display:flex;flex-wrap:wrap;gap:10px;justify-content:center;margin-top:8px}',
    '#g-combo .cbact button{min-width:140px}',
    '#g-combo .cbpanel{background:var(--panel);border:1px solid var(--line);border-radius:14px;padding:20px;text-align:center}',
    '#g-combo .cbpanel h3{font-size:24px;margin-bottom:8px}',
    '#g-combo .cbpanel p{color:var(--muted);line-height:1.5;margin:6px auto;max-width:56ch}',
    '#g-combo .cbpick{display:grid;grid-template-columns:repeat(auto-fit,minmax(200px,1fr));gap:12px;margin:16px 0}',
    '#g-combo .cbopt{background:var(--bg2);border:1px solid var(--accent);border-radius:12px;padding:14px;text-align:left;display:flex;flex-direction:column;gap:6px}',
    '#g-combo .cbopt:hover,#g-combo .cbopt:focus-visible{background:#1d2c4a}',
    '#g-combo .cbopt b{font-family:var(--font-display);font-size:18px}',
    '#g-combo .cbopt span{color:var(--muted);font-size:14px;line-height:1.4}',
    '#g-combo details{margin-top:18px;background:var(--bg2);border:1px solid var(--line);border-radius:10px;padding:10px 14px;text-align:left}',
    '#g-combo details summary{cursor:pointer;font-weight:600}',
    '#g-combo details table{width:100%;border-collapse:collapse;margin-top:8px;font-size:13px}',
    '#g-combo details td,#g-combo details th{padding:4px 6px;border-bottom:1px solid var(--line);text-align:left}',
    '#g-combo details p{max-width:none;text-align:left;font-size:13px}',
    '@media (prefers-reduced-motion:reduce){#g-combo *{animation:none!important;transition:none!important}}',
  ].join('\n');
  document.head.appendChild(css);

  var gsw = document.getElementById('gsw'), range = document.getElementById('v-range');
  if (!gsw || !range) return;
  var btn = document.createElement('button'); btn.dataset.g = 'combo'; btn.setAttribute('aria-pressed', 'false'); btn.textContent = 'Combos';
  gsw.appendChild(btn);
  var panel = document.createElement('div'); panel.id = 'g-combo'; panel.hidden = true;
  panel.innerHTML = '<div class="shop-head"><div><div class="eyebrow">Gagne des cartouches</div><h2>Combos de relais</h2>' +
    '<p class="lead">Joue jusqu’à 5 cartes de ta collection par main. Pays, raretés et finitions forment des combos : puces × multiplicateur. Atteins le score cible avant la fin de tes mains, 5 manches de suite.</p></div></div>' +
    '<div class="cb" id="cbRoot"></div>';
  range.appendChild(panel);
  var root = panel.querySelector('#cbRoot');

  var ST = null; // état de la partie
  var busy = false, sortMode = 'valeur';

  function LDT() { return window.__LDT || null; }

  function buildDeck() {
    var L = LDT(), S = L.S(), deck = [];
    L.CARDS.forEach(function (c) {
      var o = S.col[c.id] || {};
      Object.keys(o).forEach(function (f) { var k = Math.min(2, o[f] || 0); for (var i = 0; i < k; i++) deck.push({ c: c, fin: f, uid: c.id + f + i }); });
    });
    return deck;
  }

  function newRun() {
    var deck = buildDeck();
    ST = { phase: 'play', deck: deck, round: 0, bonuses: [], score: 0, hands: 0, disc: 0, draw: [], hand: [], sel: {}, earned: 0, cleared: 0, best: 0, last: null, msg: '' };
    startRound();
  }
  function passive(k) { return ST.bonuses.reduce(function (s, b) { var d = BONUS_BY_ID[b.id]; return s + ((d.passive && d.passive[k]) || 0); }, 0); }
  function startRound() {
    ST.phase = 'play'; ST.score = 0; ST.sel = {}; ST.last = null;
    ST.hands = BASE_HANDS + passive('hands'); ST.disc = BASE_DISCARDS + passive('discards');
    ST.draw = shuffle(ST.deck.slice()); ST.hand = [];
    refill(true);
    render();
  }
  function refill() { while (ST.hand.length < HAND_SIZE && ST.draw.length) { var e = ST.draw.pop(); e.fresh = true; ST.hand.push(e); } }

  function selList() { return ST.hand.filter(function (e) { return ST.sel[e.uid]; }); }
  function sortHand() {
    var f = {
      valeur: function (a, b) { return cardChips(b) - cardChips(a); },
      pays: function (a, b) { return String(a.c.nat || 'ZZZ').localeCompare(String(b.c.nat || 'ZZZ')) || cardChips(b) - cardChips(a); },
      rareté: function (a, b) { return RAR_ORDER.indexOf(b.c.rar) - RAR_ORDER.indexOf(a.c.rar) || cardChips(b) - cardChips(a); },
    }[sortMode];
    ST.hand.sort(f);
  }

  function stat(l, v, cls) { return '<div class="cbstat ' + (cls || '') + '"><small>' + l + '</small><b>' + v + '</b></div>'; }

  function render() {
    if (!LDT()) { root.textContent = 'Le jeu n’est pas encore chargé.'; return; }
    if (!ST) return renderStart();
    if (ST.phase === 'pick') return renderPick();
    if (ST.phase === 'end') return renderEnd();
    renderPlay();
  }

  var RULES = '<details><summary>Voir les combos et le calcul du score</summary>' +
    '<p>Score d’une main = (puces du combo + puces des cartes qui marquent) × (mult du combo + mult des finitions). Une carte rapporte son OVR ÷ 5 en puces, plus un bonus de rareté (Peu commune +2, Rare +5, Épique +10, Légendaire +20). Sa finition ajoute du mult : Médaille d’or +1, Olympic +2, Holographique +4, Légende +6. Seules les cartes du combo marquent.</p>' +
    '<table><tr><th>Combo</th><th>Puces</th><th>Mult</th><th>Condition</th></tr>' +
    '<tr><td>Carte seule</td><td>5</td><td>×1</td><td>la meilleure carte</td></tr>' +
    '<tr><td>Paire nationale</td><td>10</td><td>×2</td><td>2 cartes du même pays</td></tr>' +
    '<tr><td>Double paire</td><td>20</td><td>×3</td><td>2 paires de pays</td></tr>' +
    '<tr><td>Brelan national</td><td>30</td><td>×3</td><td>3 du même pays</td></tr>' +
    '<tr><td>Couleur de rareté</td><td>35</td><td>×4</td><td>5 cartes de même rareté</td></tr>' +
    '<tr><td>Full relais</td><td>40</td><td>×4</td><td>brelan + paire de pays</td></tr>' +
    '<tr><td>Pentathlon</td><td>40</td><td>×4</td><td>5 types de carte différents (biathlète, site, pays, événement, équipement, surprise)</td></tr>' +
    '<tr><td>Série de finitions</td><td>45</td><td>×5</td><td>5 cartes de même finition (hors Classique)</td></tr>' +
    '<tr><td>Podium des raretés</td><td>50</td><td>×5</td><td>5 raretés toutes différentes</td></tr>' +
    '<tr><td>Carré national</td><td>60</td><td>×7</td><td>4 du même pays</td></tr>' +
    '<tr><td>Équipe nationale</td><td>100</td><td>×8</td><td>5 du même pays</td></tr></table>' +
    '<p>Après chaque manche gagnée, choisis 1 bonus parmi 3. Récompense : 10 cartouches par manche gagnée, 2 par main restante, 60 pour la victoire finale. Les cartes viennent de ta collection, chaque finition possédée compte (jusqu’à 2 exemplaires).</p></details>';

  function renderStart() {
    var d = buildDeck(), r = rec();
    var ok = d.length >= 8;
    root.innerHTML = '<div class="cbpanel"><h3>Prêt pour le relais ?</h3>' +
      '<p>Ton paquet : <b>' + d.length + '</b> cartes (une par finition possédée, 2 exemplaires max). ' + (ok ? '' : 'Il en faut au moins 8 : ouvre des boosters pour en gagner.') + '</p>' +
      '<p>' + TARGETS.length + ' manches · objectifs ' + TARGETS.map(fmt).join(', ') + ' · ' + BASE_HANDS + ' mains et ' + BASE_DISCARDS + ' défausses par manche.</p>' +
      (r.best ? '<p>Record : manche ' + r.best + '/' + TARGETS.length + ' · ' + r.wins + ' victoire' + (r.wins > 1 ? 's' : '') + '</p>' : '') +
      '<div class="cbact"><button class="buy" id="cbGo"' + (ok ? '' : ' disabled') + '>Commencer la partie</button></div>' + RULES + '</div>';
    var g = root.querySelector('#cbGo'); if (g) g.onclick = function () { newRun(); };
  }

  function bonusChips() {
    if (!ST.bonuses.length) return '<span class="cbnone">Aucun bonus pour l’instant : tu en gagnes un après chaque manche.</span>';
    return ST.bonuses.map(function (b) { var d = BONUS_BY_ID[b.id]; return '<span class="cbb" title="' + esc(bonusDesc(b)) + '">' + esc(bonusName(b)) + '</span>'; }).join('');
  }
  function natName(k) { var L = LDT(); return (L && window.__LDT && natLabel[k]) || k; }
  var natLabel = { NOR: 'Norvège', FRA: 'France', GER: 'Allemagne', SWE: 'Suède', FIN: 'Finlande', ITA: 'Italie', AUT: 'Autriche', SUI: 'Suisse', CZE: 'Tchéquie', SLO: 'Slovénie', USA: 'États-Unis', CAN: 'Canada' };
  function bonusName(b) { var d = BONUS_BY_ID[b.id]; return d.param ? d.n + ' ' + natName(b.p) : d.n; }
  function bonusDesc(b) { var d = BONUS_BY_ID[b.id]; return d.param ? d.d.replace('du pays tiré', 'de : ' + natName(b.p)) : d.d; }

  function renderPlay() {
    sortHand();
    var pct = Math.min(100, ST.score / TARGETS[ST.round] * 100);
    root.innerHTML = '<div class="cbbar">' +
      stat('Manche', (ST.round + 1) + '/' + TARGETS.length) + stat('Objectif', fmt(TARGETS[ST.round]), 'goal') + stat('Score', '<span id="cbScore">' + fmt(ST.score) + '</span>') +
      stat('Mains', ST.hands) + stat('Défausses', ST.disc) + stat('Pioche', ST.draw.length) + '</div>' +
      '<div class="cbprog"><i id="cbProg" style="width:' + pct + '%"></i></div>' +
      '<div class="cbbon">' + bonusChips() + '</div>' +
      '<div class="cbprev" id="cbPrev" aria-live="polite"></div>' +
      '<div class="cbhand" id="cbHand"></div>' +
      '<div class="cbact"><button class="buy" id="cbPlay">Jouer la main</button><button class="btn2" id="cbDisc">Défausser</button>' +
      '<button class="btn2" id="cbSort"></button></div>' + RULES;
    var hand = root.querySelector('#cbHand'), L = LDT();
    ST.hand.forEach(function (e) {
      var w = document.createElement('div'); w.className = 'cbc' + (ST.sel[e.uid] ? ' sel' : '') + (e.fresh ? ' in' : ''); e.fresh = false;
      w.dataset.uid = e.uid; w.setAttribute('role', 'button'); w.setAttribute('aria-pressed', ST.sel[e.uid] ? 'true' : 'false');
      w.innerHTML = L.cardHTML(e.c, e.fin);
      var inner = w.querySelector('.card'); if (inner) inner.tabIndex = -1;
      w.tabIndex = 0;
      w.onclick = function () { toggle(e, w); };
      w.onkeydown = function (ev) { if (ev.key === 'Enter' || ev.key === ' ') { ev.preventDefault(); toggle(e, w); } };
      hand.appendChild(w);
    });
    root.querySelector('#cbPlay').onclick = playHand;
    root.querySelector('#cbDisc').onclick = discardHand;
    var sb = root.querySelector('#cbSort'); sb.textContent = 'Trier : ' + sortMode;
    sb.onclick = function () { sortMode = { valeur: 'pays', pays: 'rareté', 'rareté': 'valeur' }[sortMode]; renderPlay(); };
    updatePrev();
  }

  function toggle(e, w) {
    if (busy) return;
    if (ST.sel[e.uid]) delete ST.sel[e.uid];
    else { if (Object.keys(ST.sel).length >= MAX_PLAY) { LDT().toast('5 cartes maximum par main'); return; } ST.sel[e.uid] = 1; }
    w.classList.toggle('sel', !!ST.sel[e.uid]); w.setAttribute('aria-pressed', ST.sel[e.uid] ? 'true' : 'false');
    updatePrev();
    try { LDT().sfx.flip(0); } catch (x) { }
  }

  function updatePrev() {
    var s = selList(), p = root.querySelector('#cbPrev'), play = root.querySelector('#cbPlay'), disc = root.querySelector('#cbDisc');
    if (!p) return;
    play.disabled = busy || !s.length || ST.hands < 1; play.textContent = 'Jouer la main' + (s.length ? ' (' + s.length + ')' : '');
    disc.disabled = busy || !s.length || ST.disc < 1; disc.textContent = 'Défausser' + (s.length ? ' (' + s.length + ')' : '');
    if (ST.last && !s.length) { p.innerHTML = ST.last; return; }
    if (!s.length) { p.innerHTML = '<span class="hint">Touche jusqu’à 5 cartes pour former un combo : même pays, même rareté, finitions rares…</span>'; return; }
    var r = scoreHand(s, ST.bonuses);
    p.innerHTML = lineHTML(r);
  }
  function lineHTML(r, tot) {
    return '<span class="nm">' + r.name + '</span><span class="fm"><span class="ch">' + r.chips + '</span> × <span class="mu">' + r.mult + '</span>' +
      (r.x !== 1 ? ' × <span class="xx">' + r.x + '</span>' : '') + '</span><span class="tt">' + (tot ? '+' : '≈ ') + fmt(r.total) + '</span>';
  }

  function playHand() {
    if (busy) return; var s = selList(); if (!s.length || ST.hands < 1) return;
    busy = true; ST.hands--;
    var r = scoreHand(s, ST.bonuses), L = LDT();
    s.forEach(function (e) {
      var w = root.querySelector('.cbc[data-uid="' + e.uid + '"]'); if (!w) return;
      if (r.scoring.indexOf(e) >= 0) {
        w.classList.add('sc'); var pt = document.createElement('div'); pt.className = 'pts'; pt.textContent = '+' + cardChips(e) + (cardMult(e) ? ' ×+' + cardMult(e) : ''); w.appendChild(pt);
      } else w.classList.add('dim');
    });
    root.querySelector('#cbPrev').innerHTML = lineHTML(r, true);
    ST.last = lineHTML(r, true);
    try { L.sfx.flip(Math.min(4, Math.floor(r.mult / 4))); L.sfx.hit(); } catch (x) { }
    countTo(ST.score, ST.score + r.total);
    ST.score += r.total;
    var pr = root.querySelector('#cbProg'); if (pr) pr.style.width = Math.min(100, ST.score / TARGETS[ST.round] * 100) + '%';
    setTimeout(function () {
      s.forEach(function (e) { var w = root.querySelector('.cbc[data-uid="' + e.uid + '"]'); if (w) w.classList.add('out'); });
    }, 950);
    setTimeout(function () {
      ST.hand = ST.hand.filter(function (e) { return !ST.sel[e.uid]; }); ST.sel = {};
      busy = false; afterPlay();
    }, 1250);
  }

  function countTo(a, b) {
    var el = root.querySelector('#cbScore'), t0 = performance.now(), D = 700;
    (function step(t) {
      var k = Math.min(1, (t - t0) / D); if (!el || !el.isConnected) return;
      el.textContent = fmt(Math.round(a + (b - a) * k)); if (k < 1) requestAnimationFrame(step);
    })(t0);
  }

  function discardHand() {
    if (busy) return; var s = selList(); if (!s.length || ST.disc < 1) return;
    ST.disc--; ST.hand = ST.hand.filter(function (e) { return !ST.sel[e.uid]; }); ST.sel = {}; ST.last = null;
    refill(); try { LDT().sfx.tear(); } catch (x) { }
    if (!ST.hand.length) return afterPlay();
    renderPlay();
  }

  function afterPlay() {
    var goal = TARGETS[ST.round];
    if (ST.score >= goal) return roundWon();
    refill();
    if (ST.hands < 1 || !ST.hand.length) return finish(false);
    renderPlay();
  }

  function roundWon() {
    ST.cleared = ST.round + 1; ST.earned += REWARD_CLEAR + ST.hands * REWARD_LEFT;
    try { LDT().sfx.coin(); } catch (x) { }
    if (ST.round + 1 >= TARGETS.length) { ST.earned += REWARD_WIN; return finish(true); }
    ST.offer = offers(); ST.phase = 'pick'; render();
  }

  function offers() {
    var have = {}; ST.bonuses.forEach(function (b) { have[b.id] = 1; });
    var pool = shuffle(BONUS_DEFS.filter(function (d) { return !have[d.id]; })).slice(0, 3);
    var nats = {}; ST.deck.forEach(function (e) { if (e.c.nat) nats[e.c.nat] = (nats[e.c.nat] || 0) + 1; });
    var natList = Object.keys(nats).sort(function (a, b) { return nats[b] - nats[a]; });
    return pool.map(function (d) { var o = { id: d.id }; if (d.param) o.p = natList[Math.floor(Math.random() * Math.min(3, natList.length))] || 'FRA'; return o; });
  }

  function renderPick() {
    root.innerHTML = '<div class="cbpanel"><h3>Manche ' + ST.cleared + ' réussie !</h3>' +
      '<p>Score ' + fmt(ST.score) + ' sur ' + fmt(TARGETS[ST.round]) + '. Choisis un bonus pour la suite.</p>' +
      '<div class="cbpick">' + ST.offer.map(function (b, i) { return '<button class="cbopt" data-i="' + i + '"><b>' + esc(bonusName(b)) + '</b><span>' + esc(bonusDesc(b)) + '</span></button>'; }).join('') + '</div>' +
      '<div class="cbbon" style="justify-content:center">' + bonusChips() + '</div>' +
      '<div class="cbact"><button class="btn2" id="cbSkip">Passer</button></div></div>';
    root.querySelectorAll('.cbopt').forEach(function (b) { b.onclick = function () { ST.bonuses.push(ST.offer[+b.dataset.i]); next(); }; });
    root.querySelector('#cbSkip').onclick = next;
    function next() { ST.round++; startRound(); }
  }

  function finish(won) {
    var r = rec(); var reached = won ? TARGETS.length : ST.cleared;
    if (reached > r.best) r.best = reached; if (won) r.wins++; saveRec(r);
    ST.phase = 'end'; ST.won = won;
    var L = LDT(); if (ST.earned > 0) { try { L.setCoins(ST.earned); L.sfx.coin(); L.toast('+' + ST.earned + ' cartouches · Combos'); } catch (x) { } }
    render();
  }

  function renderEnd() {
    root.innerHTML = '<div class="cbpanel"><h3>' + (ST.won ? 'Victoire au relais !' : 'Manche ' + (ST.round + 1) + ' perdue') + '</h3>' +
      '<p>' + (ST.won ? 'Les ' + TARGETS.length + ' manches sont gagnées.' : 'Score ' + fmt(ST.score) + ' sur ' + fmt(TARGETS[ST.round]) + ' : il t’a manqué ' + fmt(TARGETS[ST.round] - ST.score) + ' points.') + '</p>' +
      '<p>Manches réussies : ' + ST.cleared + '/' + TARGETS.length + ' · Gain : <b>' + ST.earned + ' cartouches</b></p>' +
      '<div class="cbact"><button class="buy" id="cbAgain">Rejouer</button></div></div>';
    root.querySelector('#cbAgain').onclick = function () { ST = null; render(); };
  }

  /* ================= liaison avec la navigation des mini-jeux ================= */
  (window.GAMEHOOKS = window.GAMEHOOKS || []).push(function (g) {
    panel.hidden = g !== 'combo';
    btn.setAttribute('aria-pressed', g === 'combo');
    if (g === 'combo') { busy = false; render(); }
  });
})();
