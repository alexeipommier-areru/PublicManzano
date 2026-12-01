(function () {
'use strict';
var ID = 'bouees';
var W = 720, H = 520;          // canvas logique
var WORLD = 3000;              // monde 3000 x 3000 unités (1 unité ≈ 1 m)
var KN = 10;                   // 1 nœud = 10 unités/s (vitesse accélérée pour jouer)
var R_CAP = 150, R_TOUCH = 12; // rayon de suivi de la bouée / contact
var ZOOMS = [2.5, 4, 5.5];
var D2R = Math.PI / 180;

var LEVELS = [
  { n: 1, name: 'Le bord de travers', twd: 270, tws: 12, shifts: false, current: 0, par: 55,
    start: { x: 1300, y: 2500, h: 0 },
    buoys: [{ x: 1500, y: 1500, side: 'tribord' }, { x: 1700, y: 2300, side: 'babord' }] },
  { n: 2, name: 'La bouée au vent', twd: 0, tws: 12, shifts: false, current: 0, par: 90,
    start: { x: 1500, y: 2550, h: 45 },
    buoys: [{ x: 1500, y: 1700, side: 'babord' }, { x: 1500, y: 2300, side: 'babord' }] },
  { n: 3, name: 'Le triangle olympique', twd: 0, tws: 12, shifts: true, current: 0.6, par: 190,
    start: { x: 1200, y: 2650, h: 45 },
    buoys: [{ x: 1500, y: 1700, side: 'tribord' }, { x: 2250, y: 2200, side: 'tribord' },
            { x: 1500, y: 2700, side: 'tribord' }, { x: 1500, y: 2150, side: 'tribord' }] }
];

function clamp(v, a, b) { return Math.max(a, Math.min(b, v)); }
function fmt(t) { var m = Math.floor(t / 60), s = t - m * 60; return m + ':' + (s < 10 ? '0' : '') + s.toFixed(1); }

/* ---------- Simulation (sans DOM, testable) ---------- */
function newSim(api, lvl, rng) {
  var L = LEVELS[lvl];
  var S = api.sail;
  var s = {
    lvl: lvl, L: L, rng: rng || Math.random,
    status: 'ready', t: 0, pen: 0,
    x: L.start.x, y: L.start.y, h: L.start.h, v: 2, rud: 0,
    twd: L.twd, twdTarget: L.twd, tws: L.tws, nextShift: 15 + (rng || Math.random)() * 10,
    boom: 40, i: 0, arc: 0, lastAng: null, wrongShown: false, wrong: 0,
    deadT: 0, deadRun: 0, deadWarned: false, sailErrT: 0,
    tacks: 0, gybes: 0, lastSgn: 0, lastTackT: -9, lastTouch: -9,
    events: [], trail: [], trailT: 0, flap: false, opt: 0, awa: 0, aws: 0, twa: 0, stars: 0
  };
  s.twa = S.twa(s.h, s.twd);
  s.lastSgn = s.twa >= 0 ? 1 : -1;
  return s;
}

function stepSim(api, s, dt, inp) {
  if (s.status !== 'playing') return;
  var S = api.sail, L = s.L;
  s.t += dt;
  // vent : bascules
  if (L.shifts) {
    s.nextShift -= dt;
    if (s.nextShift <= 0) {
      var sign = s.rng() < 0.5 ? -1 : 1;
      var delta = (10 + s.rng() * 10) * sign;
      if (Math.abs(s.twdTarget + delta - L.twd) > 28) delta = -delta;
      var before = Math.abs(S.twa(s.h, s.twd));
      var after = Math.abs(S.twa(s.h, S.norm360(s.twdTarget + delta)));
      s.twdTarget = S.norm360(s.twdTarget + delta);
      s.nextShift = 20 + s.rng() * 20;
      s.events.push({ type: after < before ? 'refuse' : 'adonne', delta: delta });
    }
    var dd = S.norm180(s.twdTarget - s.twd);
    s.twd = S.norm360(s.twd + clamp(dd, -2 * dt, 2 * dt));
  }
  // barre
  var tgt = inp.rudder || 0;
  if (tgt !== 0) s.rud += clamp(tgt - s.rud, -2.5 * dt, 2.5 * dt);
  else s.rud -= clamp(s.rud, -1.5 * dt, 1.5 * dt);
  var rate = 12 * s.rud * Math.min(1, 0.3 + s.v / 5.6);
  s.h = S.norm360(s.h + rate * dt);
  // vent et voiles
  var twa = S.twa(s.h, s.twd);
  var ap = S.apparent(s.v, s.h, s.tws, s.twd);
  var opt = Math.abs(S.trim(ap.awa));
  if (inp.auto) s.boom += clamp(opt - s.boom, -60 * dt, 60 * dt);
  else s.boom = clamp(s.boom + (inp.trim || 0) * 30 * dt, 0, 90);
  var err = Math.abs(s.boom - opt);
  var fac = inp.auto ? 1 : Math.max(0.3, 1 - err / 40);
  var dead = Math.abs(twa) < 40;
  var target = dead ? 0 : S.polar(Math.abs(twa), s.tws) * fac;
  var tau = target > s.v ? 4 : 3;
  s.v += (target - s.v) * (1 - Math.exp(-dt / tau));
  s.twa = twa; s.awa = ap.awa; s.aws = ap.aws; s.opt = opt; s.err = err; s.dead = dead;
  s.flap = dead || (!inp.auto && s.boom > opt + 12);
  // déplacement (y vers le bas = sud)
  s.x += Math.sin(s.h * D2R) * s.v * KN * dt + (L.current || 0) * KN * dt;
  s.y -= Math.cos(s.h * D2R) * s.v * KN * dt;
  var m = 60;
  if (s.x < m || s.x > WORLD - m || s.y < m || s.y > WORLD - m) {
    s.x = clamp(s.x, m, WORLD - m); s.y = clamp(s.y, m, WORLD - m);
    if (!s.coastWarn || s.t - s.coastWarn > 4) { s.coastWarn = s.t; s.events.push({ type: 'coast' }); }
  }
  s.trailT += dt;
  if (s.trailT > 0.15) { s.trailT = 0; s.trail.push([s.x, s.y]); if (s.trail.length > 70) s.trail.shift(); }
  // compteurs pédagogiques
  if (dead) {
    s.deadT += dt; s.deadRun += dt;
    if (s.deadRun > 3 && !s.deadWarned) { s.deadWarned = true; s.events.push({ type: 'dead' }); }
  } else { s.deadRun = 0; s.deadWarned = false; }
  if (!inp.auto && err > 15) s.sailErrT += dt;
  var sg = twa >= 0 ? 1 : -1;
  if (sg !== s.lastSgn) {
    if (s.t - s.lastTackT > 1.5) {
      if (Math.abs(twa) < 90) { s.tacks++; s.events.push({ type: 'tack' }); }
      else { s.gybes++; s.events.push({ type: 'gybe' }); }
    }
    s.lastTackT = s.t; s.lastSgn = sg;
  }
  // bouée
  var B = L.buoys[s.i];
  var dx = s.x - B.x, dy = s.y - B.y, d = Math.hypot(dx, dy);
  s.dist = d;
  if (d < R_TOUCH && s.t - s.lastTouch > 2) {
    s.lastTouch = s.t; s.pen += 10; s.events.push({ type: 'touch' });
  }
  if (d < R_CAP) {
    var ang = Math.atan2(-dy, dx) / D2R;     // repère mathématique : anti-horaire = positif
    if (s.lastAng != null) s.arc += S.norm180(ang - s.lastAng);
    s.lastAng = ang;
    var good = B.side === 'babord' ? s.arc >= 90 : s.arc <= -90;
    var bad = B.side === 'babord' ? s.arc <= -90 : s.arc >= 90;
    if (good) {
      s.i++; s.arc = 0; s.lastAng = null; s.wrongShown = false;
      if (s.i >= L.buoys.length) { s.status = 'done'; s.events.push({ type: 'finish' }); }
      else s.events.push({ type: 'buoy', n: s.i });
    } else if (bad && !s.wrongShown) {
      s.wrongShown = true; s.wrong++; s.events.push({ type: 'wrong', side: B.side });
    }
  } else { s.arc = 0; s.lastAng = null; s.wrongShown = false; }
}

/* ---------- Module ---------- */
CSLH.registerModule({
  id: ID,
  render: function (root, api) {
    var h = api.h, S = api.sail, T = api.term;
    var alive = true;

    if (!document.getElementById('bouees-style')) {
      var st = document.createElement('style');
      st.id = 'bouees-style';
      st.textContent =
        '.bouees-pad{display:flex;gap:10px}' +
        '.bouees-pad .btn{flex:1;min-height:68px;font-size:1.2rem;user-select:none;-webkit-user-select:none;-webkit-touch-callout:none;touch-action:none}' +
        '.bouees-sailpad .btn{min-height:52px}' +
        '.bouees-pad .btn.on{background:var(--ink);color:var(--paper)}' +
        '.bouees-live{min-height:6.6em}' +
        '.bouees-game .chip{min-height:44px}' +
        '.bouees-intro>summary,.bouees-instr>summary{cursor:pointer;font-weight:700;min-height:44px;display:flex;align-items:center}' +
        '.bouees-intro,.bouees-instr{border:1px solid var(--line);border-radius:var(--radius);padding:0 12px;background:var(--card)}' +
        '.bouees-intro[open]{padding-bottom:10px}' +
        '.bouees-pad .btn.bouees-pause{flex:0 0 96px;font-size:1rem}' +
        '@media (max-width:600px){' +
          '.bouees-game>.o-sel{order:1}.bouees-game>.o-intro{order:2}.bouees-game>.o-top{order:3}.bouees-game>.o-auto{order:4}' +
          '.bouees-game>.o-cv{order:5}.bouees-game>.o-pad{order:6}.bouees-game>.o-sail{order:7}.bouees-game>.o-live{order:8}' +
          '.bouees-game>.o-status{order:9}.bouees-game>.o-instr{order:10}.bouees-game>.o-end{order:11}' +
          '.bouees-game>.bouees-live{min-height:0;grid-template-columns:1fr}.bouees-game>.bouees-live .bubble{max-width:none}.bouees-game>.bouees-live .avatar,.bouees-game>.bouees-live .bubble .who{display:none}.bouees-live .bubble{padding:8px 12px}' +
          '.bouees-live .bubble>div{font-size:.95rem;line-height:1.3}' +
        '}' +
        '.bouees-status{display:flex;flex-wrap:wrap;gap:6px 18px;font-family:var(--f-mono);font-size:.92rem}' +
        '.bouees-status b{color:var(--accent)}' +
        '.bouees-opt{display:flex;align-items:center;gap:8px;font-weight:600;min-height:44px}' +
        '.bouees-opt input{width:22px;height:22px;accent-color:var(--accent)}' +
        '.bouees-end{border:2px solid var(--accent);background:var(--card);border-radius:var(--radius);padding:16px;display:flex;flex-direction:column;gap:12px}' +
        '.bouees-end h3{font-size:1.7rem;text-transform:uppercase}' +
        '.bouees-stars{font-size:2.2rem;color:var(--accent);letter-spacing:.1em;line-height:1}' +
        '.bouees-big{display:flex;flex-wrap:wrap;gap:6px 22px;font-family:var(--f-mono)}' +
        '.bouees-end ul{margin:0;padding-left:20px}' +
        '.bouees-lock{opacity:.5}' +
        '.bouees-sel{display:flex;flex-wrap:wrap;gap:8px;align-items:center}';
      document.head.appendChild(st);
    }

    /* ===== Section 1 : avant de prendre la barre ===== */
    var s1 = api.section(root, 'Avant de prendre la barre', { lead: 'Les commandes et ce que tu vas apprendre' });
    api.say(s1, 'bruno',
      '<p>Aujourd\'hui, c\'est toi qui barres BiWi, et je commente en direct. Voilà ce qu\'on va travailler :</p>' +
      '<ul><li><b>Barrer</b> : la roue fait tourner le bateau. « ◀ Bâbord » pousse l\'étrave vers la gauche, « Tribord ▶ » vers la droite. Tu relâches : la barre revient au centre.</li>' +
      '<li><b>Trouver la bonne allure</b> : le bateau va vite au ' + T('Travers') + ' ou au ' + T('Largue') + ', moins vite au ' + T('Près') + '.</li>' +
      '<li><b>' + T('Louvoyer') + '</b> : pour atteindre une bouée qui est face au vent, on tire des bords en zigzag.</li>' +
      '<li><b>Contourner une bouée du bon côté</b>, sans la toucher (10 s de pénalité).</li></ul>' +
      '<p>Au clavier : flèches ← → pour la barre, ↑ ↓ pour border et choquer (si le réglage automatique est coupé).</p>');
    api.say(s1, 'marie',
      '<p>Un détail de vocabulaire qui change tout : « laisser une bouée à ' + T('Bâbord') + ' » veut dire que la bouée reste <b>à ta gauche</b> quand tu la contournes. À ' + T('Tribord') + ', elle reste à ta droite. Regarde.</p>');
    var diagBox = h('div', { class: 'panel' });
    var dCanvas = h('canvas', { class: 'stage', style: { maxWidth: '420px', margin: '0 auto' }, 'aria-label': 'Schéma : contourner une bouée en la laissant à bâbord ou à tribord' });
    var dCtx = api.setupCanvas(dCanvas, 360, 240);
    var dSide = 'babord';
    var dCap = h('p', { style: { marginTop: '8px' } });
    var dRow = h('div', { class: 'controls' });
    ['babord', 'tribord'].forEach(function (sd) {
      var b = h('button', { class: 'btn', type: 'button', 'on:click': function () { dSide = sd; drawDiag(); } }, 'Laisser à ' + (sd === 'babord' ? 'bâbord' : 'tribord'));
      b.dataset.sd = sd; dRow.append(b);
    });
    diagBox.append(dRow, h('div', { style: { height: '10px' } }), dCanvas, dCap);
    s1.append(diagBox);
    function drawDiag() {
      var C = api.colors(), c = dCtx, cx = 180, cy = 120, r = 70;
      c.clearRect(0, 0, 360, 240);
      c.fillStyle = C.sea; c.fillRect(0, 0, 360, 240);
      var bab = dSide === 'babord';
      c.strokeStyle = bab ? C.babord : C.tribord; c.lineWidth = 3; c.setLineDash([8, 6]);
      c.beginPath(); c.arc(cx, cy, r, 0, Math.PI * 2); c.stroke(); c.setLineDash([]);
      // flèche de sens de contournement : bâbord = anti-horaire, tribord = horaire
      var a = bab ? -Math.PI / 4 : -3 * Math.PI / 4;
      var px = cx + Math.cos(a) * r, py = cy + Math.sin(a) * r;
      var tang = a + (bab ? -Math.PI / 2 : Math.PI / 2);
      c.fillStyle = bab ? C.babord : C.tribord; c.save(); c.translate(px, py); c.rotate(tang + Math.PI / 2);
      c.beginPath(); c.moveTo(0, -12); c.lineTo(8, 6); c.lineTo(-8, 6); c.closePath(); c.fill(); c.restore();
      // bouée
      c.fillStyle = C.yellow; c.strokeStyle = C.ink; c.lineWidth = 2;
      c.beginPath(); c.arc(cx, cy, 14, 0, Math.PI * 2); c.fill(); c.stroke();
      // BiWi sur le cercle, cap nord, bouée du bon côté
      api.drawBoatTop(c, { x: cx + (bab ? r : -r), y: cy, heading: 0, scale: 0.28, boom: bab ? -20 : 20, genoa: bab ? -22 : 22 });
      c.fillStyle = C.ink; c.font = '700 15px "Source Sans 3", system-ui, sans-serif'; c.textAlign = 'center';
      c.fillText(bab ? 'La bouée est à GAUCHE du bateau' : 'La bouée est à DROITE du bateau', cx, 24);
      dRow.querySelectorAll('.btn').forEach(function (b) { b.classList.toggle('on', b.dataset.sd === dSide); });
      dCap.innerHTML = bab
        ? 'À <b>bâbord</b> (côté rouge) : la bouée reste à gauche. Vu du dessus, tu la contournes en tournant <b>à gauche</b>, dans le sens inverse des aiguilles d\'une montre.'
        : 'À <b>tribord</b> (côté vert) : la bouée reste à droite. Vu du dessus, tu la contournes en tournant <b>à droite</b>, dans le sens des aiguilles d\'une montre.';
    }
    drawDiag();
    api.callout(s1, 'astuce', 'Mnémo : le mot <b>BATTERIE</b> se lit de gauche à droite, <b>BA</b> (bâbord) à gauche, <b>TRI</b> (tribord) à droite. Bâbord = gauche = rouge.');

    /* ===== Section 2 : le plan d'eau ===== */
    var s2 = api.section(root, 'Le plan d\'eau', { lead: 'Baie de Seine stylisée : à toi la barre' });
    var unlocked = clamp(api.store.get('bouees.unlocked', 1), 1, 3);
    var best = api.store.get('bouees.best', {}) || {};
    var lvl = 0, sim, paused = false, zoomI = window.innerWidth < 600 ? 2 : 1, completed2 = false;
    var introBox = h('div', { style: { display: 'flex', flexDirection: 'column', gap: '10px' } });
    var selRow = h('div', { class: 'bouees-sel' });
    var startBtn = h('button', { class: 'btn primary', type: 'button' }, 'Départ');
    var pauseBtn = h('button', { class: 'btn', type: 'button' }, 'Pause');
    var zoomBtn = h('button', { class: 'btn small', type: 'button' }, 'Zoom');
    var autoChk = h('input', { type: 'checkbox', id: 'bouees-auto', checked: true });
    var autoLbl = h('label', { class: 'bouees-opt', for: 'bouees-auto' }, autoChk, 'Réglage des voiles automatique');
    var topRow = h('div', { class: 'controls' }, startBtn, pauseBtn, zoomBtn);
    var statusEl = h('div', { class: 'bouees-status' });
    var liveEl = api.say(null, 'bruno', 'Choisis un niveau puis appuie sur Départ.');
    liveEl.classList.add('bouees-live');
    liveEl.setAttribute('role', 'status'); liveEl.setAttribute('aria-live', 'polite');
    var liveBody = liveEl.querySelector('.bubble > div');
    var canvas = h('canvas', { class: 'stage', 'aria-label': 'Plan d\'eau vu du dessus avec BiWi, les bouées et le vent' });
    var ctx = api.setupCanvas(canvas, W, H);
    var btnL = h('button', { class: 'btn', type: 'button', 'aria-label': 'Barre à bâbord (gauche)' }, '◀ Bâbord');
    var btnR = h('button', { class: 'btn', type: 'button', 'aria-label': 'Barre à tribord (droite)' }, 'Tribord ▶');
    var btnB = h('button', { class: 'btn', type: 'button', 'aria-label': 'Border la bôme' }, 'Border ▲');
    var btnC = h('button', { class: 'btn', type: 'button', 'aria-label': 'Choquer la bôme' }, 'Choquer ▼');
    pauseBtn.classList.add('bouees-pause');
    var pad = h('div', { class: 'bouees-pad' }, btnL, btnR);
    var sailPad = h('div', { class: 'bouees-pad bouees-sailpad' }, btnB, btnC);
    sailPad.style.display = 'none';
    var instr = h('div', { class: 'instr' });
    var instrBox = h('details', { class: 'bouees-instr' }, h('summary', null, 'Instruments'), instr);
    var introDet = h('details', { class: 'bouees-intro', open: '' }, h('summary', null, 'Consigne du niveau'), introBox);
    var iv = {};
    [['cap', 'Cap'], ['vit', 'Vitesse'], ['vent', 'Vent réel'], ['twa', 'Angle au vent'], ['all', 'Allure'], ['am', 'Amures']].forEach(function (p) {
      iv[p[0]] = h('b', null, '–');
      instr.append(h('div', null, h('small', null, p[1]), iv[p[0]]));
    });
    var endBox = h('div', { class: 'bouees-end' });
    endBox.style.display = 'none';
    var game = h('div', { class: 'bouees-game', style: { display: 'flex', flexDirection: 'column', gap: '10px' } },
      selRow, introDet, topRow, autoLbl, statusEl, liveEl, canvas, pad, sailPad, instrBox, endBox);
    [[selRow, 'sel'], [introDet, 'intro'], [topRow, 'top'], [autoLbl, 'auto'], [statusEl, 'status'], [liveEl, 'live'], [canvas, 'cv'], [pad, 'pad'], [sailPad, 'sail'], [instrBox, 'instr'], [endBox, 'end']]
      .forEach(function (p) { p[0].classList.add('o-' + p[1]); });
    s2.append(game);
    /* mobile : Pause dans la rangée de la barre, instruments repliés, taille du texte du canvas */
    var mqNarrow = window.matchMedia ? window.matchMedia('(max-width:600px)') : null;
    function layoutNarrow() {
      var n = !!(mqNarrow && mqNarrow.matches);
      if (n) { if (pauseBtn.parentNode !== pad) pad.insertBefore(pauseBtn, btnR); }
      else if (pauseBtn.parentNode !== topRow) topRow.insertBefore(pauseBtn, zoomBtn);
    }
    var firstLayout = true;
    function onNarrowChange() { layoutNarrow(); }
    layoutNarrow();
    if (mqNarrow && mqNarrow.matches) instrBox.removeAttribute('open'); else instrBox.setAttribute('open', '');
    if (mqNarrow && mqNarrow.addEventListener) mqNarrow.addEventListener('change', onNarrowChange);
    var roC = null;
    if (window.ResizeObserver) {
      roC = new ResizeObserver(function () { var w = canvas.clientWidth; if (w > 0) { kC = w / W; narrow = w < 600; } });
      roC.observe(canvas);
    }

    // entrées
    var held = { key: { L: 0, R: 0, U: 0, D: 0 }, ptr: { L: 0, R: 0, U: 0, D: 0 } };
    function input() {
      var k = held.key, p = held.ptr;
      return { rudder: ((k.R || p.R) ? 1 : 0) - ((k.L || p.L) ? 1 : 0),
               trim: ((k.U || p.U) ? -1 : 0) + ((k.D || p.D) ? 1 : 0), // border = bôme plus dans l'axe = angle plus petit
               auto: autoChk.checked };
    }
    function hold(btn, name) {
      var on = function (e) { e.preventDefault(); held.ptr[name] = 1; btn.classList.add('on'); };
      var off = function () { held.ptr[name] = 0; btn.classList.remove('on'); };
      btn.addEventListener('pointerdown', on);
      btn.addEventListener('pointerup', off);
      btn.addEventListener('pointerleave', off);
      btn.addEventListener('pointercancel', off);
      btn.addEventListener('contextmenu', function (e) { e.preventDefault(); });
      btn.addEventListener('keydown', function (e) { if (e.key === ' ' || e.key === 'Enter') { e.preventDefault(); on(e); } });
      btn.addEventListener('keyup', function (e) { if (e.key === ' ' || e.key === 'Enter') off(); });
    }
    hold(btnL, 'L'); hold(btnR, 'R'); hold(btnB, 'U'); hold(btnC, 'D');
    function releaseAll() {
      ['key', 'ptr'].forEach(function (g) { for (var k in held[g]) held[g][k] = 0; });
      [btnL, btnR, btnB, btnC].forEach(function (b) { b.classList.remove('on'); });
    }
    var KEYS = { ArrowLeft: 'L', ArrowRight: 'R', ArrowUp: 'U', ArrowDown: 'D' };
    function onKeyDown(e) {
      var n = KEYS[e.key]; if (!n) return;
      if (e.target && e.target.tagName === 'TEXTAREA') return;
      if (sim && sim.status === 'playing' && !paused) { e.preventDefault(); held.key[n] = 1; }
    }
    function onKeyUp(e) { var n = KEYS[e.key]; if (n) held.key[n] = 0; }
    window.addEventListener('keydown', onKeyDown);
    window.addEventListener('keyup', onKeyUp);
    window.addEventListener('blur', releaseAll);

    autoChk.addEventListener('change', function () {
      sailPad.style.display = autoChk.checked ? 'none' : 'flex';
      if (!autoChk.checked) say('Voiles en manuel. Le bon réglage change avec l\'allure : plus tu t\'éloignes du vent, plus tu ' + T('Choquer', 'choques') + ' ; plus tu t\'en rapproches, plus tu ' + T('Border', 'bordes') + '. Si la bôme est trop choquée, la voile ' + T('Faseyer', 'faseye') + '.', 8);
      else say('Réglage automatique : je m\'occupe de l\'écoute, tu te concentres sur la barre.', 5);
    });

    // messages de Bruno
    var msgUntil = 0, advText = '', advAt = 0, nowT = 0;
    function say(html, hold) {
      liveBody.innerHTML = html; msgUntil = nowT + (hold || 5); advText = '';
    }
    function setAdvice(html) {
      if (nowT < msgUntil || html === advText) return;
      if (nowT - advAt < 2.5 && advText) return;
      advText = html; advAt = nowT; liveBody.innerHTML = html;
    }
    var ALL_MSG = {
      'debout': 'Face au vent, BiWi s\'arrête et les voiles faseyent. <b>Abats</b> : écarte l\'étrave du vent, vise 45°.',
      'pres-serre': '<b>Près serré</b> : à la limite de la zone morte. Si tu lofes encore, le bateau va s\'arrêter.',
      'pres': '<b>Près (bon plein)</b> : l\'allure idéale pour remonter vers le vent, environ 50 à 60° du vent.',
      'travers': '<b>Travers</b> : le vent vient de côté. Allure facile et rapide, garde ton cap.',
      'largue': '<b>Largue</b> : le vent vient de l\'arrière du travers. C\'est l\'allure la plus rapide de BiWi.',
      'grand-largue': '<b>Grand largue</b> : vent de l\'arrière. Voiles bien choquées, le bateau est stable.',
      'arriere': '<b>Vent arrière</b> : attention, un petit écart de cap peut provoquer un ' + T('Empannage', 'empannage') + ' involontaire. Reste à 10° du vent arrière.'
    };
    function advice(s) {
      var B = s.L.buoys[s.i], A = S.allure(s.twa);
      if (s.status !== 'playing') return '';
      if (!autoChk.checked && s.err > 15) {
        return 'Règle ta bôme : elle est à ' + Math.round(s.boom) + '°, le bon angle est environ <b>' + Math.round(s.opt) + '°</b>. ' +
          (s.boom > s.opt ? 'Tu peux <b>border</b>.' : 'Tu peux <b>choquer</b>.');
      }
      var bearing = S.norm360(Math.atan2(B.x - s.x, -(B.y - s.y)) / D2R);
      var tb = S.twa(bearing, s.twd);
      if (Math.abs(tb) < 45) {
        var base = 'La bouée est dans la zone morte : tu ne peux pas y aller droit. ' + T('Louvoyer') + ' : tire un bord à 45° du vent, puis ' + T('Virement de bord', 'vire de bord') + '. ';
        if (Math.abs(s.twa) < 60 && Math.sign(s.twa) === Math.sign(tb) && Math.abs(s.twa) > 0) return base + 'Tu es sur l\'amure de la bouée : encore un peu de bord avant de virer.';
        return base + (Math.abs(s.twa) < 60 ? 'Le bord actuel t\'écarte de la bouée : tu peux virer.' : 'Lofe pour prendre le près.');
      }
      if (Math.abs(s.twa) < 60 && Math.abs(tb) >= 55 && s.i < s.L.buoys.length) {
        return 'La bouée est maintenant dans l\'axe, hors zone morte : <b>abats</b> pour y aller droit et laisse filer l\'écoute.';
      }
      return 'Tu es au ' + ALL_MSG[A.id];
    }

    function onEvent(e) {
      var s = sim;
      switch (e.type) {
        case 'refuse': say('<b>Le vent refuse !</b> Il passe plus en avant : tu te rapproches de la zone morte pour ce cap. Abats un peu pour garder de la vitesse.', 7); break;
        case 'adonne': say('<b>Le vent adonne !</b> Il passe plus en arrière : tu peux ' + T('Lofer', 'lofer') + ' pour remonter plus vers la bouée.', 7); break;
        case 'dead': say('Tu es face au vent, BiWi s\'arrête. <b>Abats !</b> Tourne la barre pour écarter l\'étrave du vent.', 6); break;
        case 'tack': say('Virement de bord réussi ! Tu as changé d\'amures en passant face au vent.', 4); break;
        case 'gybe': say('Empannage ! Tu as changé d\'amures vent arrière. En vrai, on prévient l\'équipage avant : « Paré à empanner ? ».', 5); break;
        case 'touch': say('Aïe, tu as touché la bouée : <b>+10 s</b> de pénalité. Passe plus large, à une ou deux longueurs de bateau.', 5); break;
        case 'wrong': say('<b>Mauvais côté.</b> Cette bouée se laisse à <b>' + (e.side === 'babord' ? 'bâbord : elle doit rester à ta gauche' : 'tribord : elle doit rester à ta droite') + '</b>. Ressors du cercle et recontourne-la dans le bon sens.', 8); break;
        case 'coast': say('Attention, la côte ! Reste dans le plan d\'eau.', 4); break;
        case 'buoy': {
          var nb = s.L.buoys[s.i];
          say('Bien contournée ! Prochaine cible : ' + (s.i === s.L.buoys.length - 1 ? 'la bouée d\'arrivée' : 'la bouée ' + (s.i + 1)) + ', à laisser à <b>' + nb.side.replace('babord', 'bâbord') + '</b>.', 6); break;
        }
        case 'finish': onFinish(); break;
      }
    }

    /* niveaux */
    function renderSel() {
      selRow.innerHTML = '';
      selRow.append(h('span', { class: 'eyebrow' }, 'Niveau'));
      LEVELS.forEach(function (L, i) {
        var locked = L.n > unlocked;
        var b = h('button', { class: 'chip' + (i === lvl ? ' on' : '') + (locked ? ' bouees-lock' : ''), type: 'button', 'aria-pressed': i === lvl ? 'true' : 'false',
          'on:click': function () { if (!locked) setLevel(i); } }, L.n + '. ' + L.name + (locked ? ' (verrouillé : finis le niveau ' + (L.n - 1) + ')' : ''));
        if (locked) { b.disabled = true; b.setAttribute('aria-disabled', 'true'); b.title = 'Finis d\'abord le niveau ' + (L.n - 1); }
        selRow.append(b);
      });
    }
    function renderIntro() {
      introBox.innerHTML = '';
      var L = LEVELS[lvl];
      if (lvl === 0) {
        api.say(introBox, 'bruno', '<b>Niveau 1.</b> Le vent vient de l\'ouest (270°). Cap au nord, tu l\'as de ' + T('Travers') + ' : c\'est l\'allure la plus simple. Garde ton cap jusqu\'à la bouée 1, laisse-la à <b>tribord</b> (à ta droite), puis redescends vers la bouée 2 en la laissant à <b>bâbord</b>.');
      } else if (lvl === 1) {
        api.say(introBox, 'bruno', '<b>Niveau 2.</b> Le vent vient du nord, et la bouée 1 est à 800 m, pile face au vent. Impossible d\'y aller droit : BiWi s\'arrêterait en ' + T('Zone morte') + '. Il faut ' + T('Louvoyer') + ' : tire un bord à environ 45° du vent, ' + T('Virement de bord', 'vire') + ', et recommence. Laisse la bouée 1 à <b>bâbord</b>.');
      } else {
        api.say(introBox, 'bruno', '<b>Niveau 3.</b> Parcours en triangle : bouée 1 au vent, bouée 2 de largue, bouée 3 sous le vent, puis retour au vent jusqu\'à l\'arrivée. Toutes à laisser à <b>tribord</b>. Et le vent va basculer : je t\'annonce « le vent refuse » (il vient plus de l\'avant) ou « le vent adonne » (il vient plus de l\'arrière).');
        api.say(introBox, 'marie', 'Attention au courant : au Havre, le courant porte vers l\'est à la marée montante. Les petites flèches sur l\'eau te le montrent, BiWi dérive doucement vers la droite de la carte.');
      }
    }
    function setLevel(i) {
      lvl = i; paused = false; releaseAll();
      sim = newSim(api, lvl);
      endBox.style.display = 'none';
      startBtn.textContent = 'Départ'; pauseBtn.textContent = 'Pause'; pauseBtn.disabled = true;
      nowT = 0; msgUntil = 0; advText = '';
      liveBody.innerHTML = 'Prêt ? Appuie sur <b>Départ</b>. Les voiles sont réglées automatiquement (tu peux décocher l\'option).';
      renderSel(); renderIntro(); introDet.open = true;
      initRipples(); trail0();
    }
    function trail0() { sim.trail = []; }
    startBtn.addEventListener('click', function () {
      if (sim.status === 'ready') {
        sim.status = 'playing'; startBtn.textContent = 'Recommencer'; pauseBtn.disabled = false; introDet.open = false;
        say('Top départ ! Garde un œil sur le secteur rouge devant l\'étrave : c\'est la zone morte.', 5);
      } else setLevel(lvl);
      schedule();
    });
    pauseBtn.addEventListener('click', function () { setPause(!paused); });
    function setPause(p) {
      if (!sim || sim.status !== 'playing') { return; }
      paused = p; pauseBtn.textContent = p ? 'Reprendre' : 'Pause'; releaseAll();
    }
    zoomBtn.addEventListener('click', function () { zoomI = (zoomI + 1) % ZOOMS.length; zoomBtn.textContent = 'Zoom ' + ['−', '=', '+'][zoomI]; });
    zoomBtn.textContent = 'Zoom ' + ['−', '=', '+'][zoomI];

    function onFinish() {
      var s = sim, total = s.t + s.pen, L = s.L;
      var stars = 1;
      if (total <= L.par) stars++;
      if (s.pen === 0 && s.deadT <= (lvl === 0 ? 3 : 8) && s.wrong === 0) stars++;
      s.stars = stars;
      var key = String(L.n), prev = best[key];
      var isBest = prev == null || total < prev;
      if (isBest) { best[key] = Math.round(total * 10) / 10; api.store.set('bouees.best', best); }
      if (L.n < 3 && unlocked < L.n + 1) { unlocked = L.n + 1; api.store.set('bouees.unlocked', unlocked); }
      if (L.n === 2 && !completed2) { completed2 = true; api.complete('bouees', 0.7); }
      if (L.n === 3) api.complete('bouees', 1);
      renderSel();
      releaseAll();
      pauseBtn.disabled = true; startBtn.textContent = 'Recommencer';
      // conseils personnalisés
      var tips = [];
      if (s.deadT >= 3) tips.push('Tu as passé <b>' + Math.round(s.deadT) + ' s en zone morte</b> : vise 45° du vent, pas moins.');
      else if (lvl > 0) tips.push('Tu as évité la zone morte : c\'est la clé du louvoyage.');
      if (lvl === 1 || lvl === 2) {
        if (s.tacks > 6) tips.push('Tu as viré <b>' + s.tacks + ' fois</b> : chaque virement fait perdre de la vitesse. Tire des bords plus longs.');
        else if (s.tacks >= 1) tips.push(s.tacks + ' virement' + (s.tacks > 1 ? 's' : '') + ' de bord : juste ce qu\'il faut.');
      }
      if (s.gybes > 0) tips.push('Tu as <b>empanné ' + s.gybes + ' fois</b> : vent arrière, la bôme traverse d\'un coup. Au large, on prévient l\'équipage et on borde la grande voile avant.');
      if (s.pen > 0) tips.push('Tu as touché une bouée (<b>+' + s.pen + ' s</b>) : passe-la à une ou deux longueurs de coque.');
      if (s.wrong > 0) tips.push('Tu t\'es trompé de côté <b>' + s.wrong + ' fois</b> : bâbord = bouée à ta gauche, tribord = à ta droite.');
      if (!autoChk.checked && s.sailErrT > 5) tips.push('Tes voiles étaient mal réglées pendant <b>' + Math.round(s.sailErrT) + ' s</b> : règle la bôme selon l\'allure.');
      if (autoChk.checked && lvl === 2) tips.push('Prochain défi : décoche le réglage automatique et règle toi-même la bôme.');
      if (s.tacks + s.gybes === 0 && s.deadT < 3 && s.pen === 0 && lvl === 0) tips.push('Allure bien tenue, parcours propre : tu as compris le travers.');
      if (total <= L.par) tips.push('Temps sous l\'objectif de ' + fmt(L.par) + ' : excellent.');
      else tips.push('Objectif ' + fmt(L.par) + ' (étoile bonus). Tu peux faire mieux en gardant de la vitesse.');
      endBox.innerHTML = '';
      endBox.append(
        h('h3', null, 'Niveau ' + L.n + ' terminé !'),
        h('div', { class: 'bouees-stars', 'aria-label': stars + ' étoiles sur 3' }, '★'.repeat(stars) + '☆'.repeat(3 - stars)),
        h('div', { class: 'bouees-big' }, h('span', null, 'Chrono ' + fmt(s.t)), h('span', null, 'Pénalités +' + s.pen + ' s'),
          h('span', null, 'Total ' + fmt(total)), h('span', null, 'Record ' + fmt(best[key]) + (isBest ? ' (nouveau !)' : ''))),
        h('div', { class: 'bouees-big' }, h('span', null, 'Zone morte ' + Math.round(s.deadT) + ' s'), h('span', null, 'Virements ' + s.tacks), h('span', null, 'Empannages ' + s.gybes)));
      var tipBox = h('div'); endBox.append(tipBox);
      api.say(tipBox, 'bruno', '<ul>' + tips.map(function (t) { return '<li>' + t + '</li>'; }).join('') + '</ul>');
      var btns = [{ label: 'Rejouer', onClick: function () { setLevel(lvl); } }];
      if (lvl < 2) btns.push({ label: 'Niveau suivant', cls: 'primary', onClick: function () { setLevel(lvl + 1); } });
      api.controls(endBox, btns);
      endBox.style.display = '';
      say('Parcours terminé, bien joué !', 8);
    }

    /* ===== rendu ===== */
    var ripples = [], cam = { x: 0, y: 0 };
    function initRipples() {
      ripples = [];
      for (var i = 0; i < 70; i++) ripples.push({ x: sim.x + (Math.random() - 0.5) * 400, y: sim.y + (Math.random() - 0.5) * 300, l: 5 + Math.random() * 6, p: Math.random() * 6.28 });
    }
    function compassVec(a) { return [Math.sin(a * D2R), -Math.cos(a * D2R)]; }
    var kC = 1, narrow = false;
    function fp(px) { return Math.ceil(Math.max(px, 13 / kC)); }   /* 13 px minimum à l'écran */
    function pillText(c, txt, x, y, C, size) {
      size = fp(size);
      c.font = '700 ' + size + 'px "Source Sans 3", system-ui, sans-serif';
      var w = c.measureText(txt).width + 16;
      c.globalAlpha = 0.88; c.fillStyle = C.card; roundRect(c, x - w / 2, y - size, w, size + 10, 8); c.fill(); c.globalAlpha = 1;
      c.fillStyle = C.ink; c.textAlign = 'center'; c.fillText(txt, x, y);
    }
    function roundRect(c, x, y, w, h2, r) {
      c.beginPath(); c.moveTo(x + r, y); c.arcTo(x + w, y, x + w, y + h2, r); c.arcTo(x + w, y + h2, x, y + h2, r);
      c.arcTo(x, y + h2, x, y, r); c.arcTo(x, y, x + w, y, r); c.closePath();
    }
    function arrow(c, x, y, ang, len, color, wd) {
      var v = compassVec(ang);
      c.strokeStyle = color; c.fillStyle = color; c.lineWidth = wd || 3; c.lineCap = 'round';
      c.beginPath(); c.moveTo(x - v[0] * len / 2, y - v[1] * len / 2); c.lineTo(x + v[0] * len / 2, y + v[1] * len / 2); c.stroke();
      var hx = x + v[0] * len / 2, hy = y + v[1] * len / 2, px = -v[1], py = v[0], hs = Math.max(5, len * 0.28);
      c.beginPath(); c.moveTo(hx + v[0] * hs, hy + v[1] * hs); c.lineTo(hx - v[0] * hs * 0.4 + px * hs * 0.8, hy - v[1] * hs * 0.4 + py * hs * 0.8);
      c.lineTo(hx - v[0] * hs * 0.4 - px * hs * 0.8, hy - v[1] * hs * 0.4 - py * hs * 0.8); c.closePath(); c.fill();
    }
    var tAnim = 0;
    function draw(dt) {
      var s = sim, C = api.colors(), c = ctx, Z = ZOOMS[zoomI];
      tAnim += dt;
      cam.x = s.x; cam.y = s.y;
      var tx = function (x) { return W / 2 + (x - cam.x) * Z; }, ty = function (y) { return H / 2 + (y - cam.y) * Z; };
      // terre puis eau
      c.fillStyle = C.land; c.fillRect(0, 0, W, H);
      c.fillStyle = C.sea; c.fillRect(tx(0), ty(0), WORLD * Z, WORLD * Z);
      c.strokeStyle = C.ink; c.globalAlpha = 0.5; c.lineWidth = 3; c.strokeRect(tx(0), ty(0), WORLD * Z, WORLD * Z); c.globalAlpha = 1;
      // rides dans le sens du vent
      var dv = compassVec(S.norm360(s.twd + 180)), pv = compassVec(S.norm360(s.twd + 90));
      var vw = W / Z + 60, vh = H / Z + 60;
      c.strokeStyle = C.seaDeep; c.lineWidth = 2; c.lineCap = 'round';
      ripples.forEach(function (r) {
        r.x += dv[0] * 4 * dt; r.y += dv[1] * 4 * dt;
        r.x = cam.x + ((((r.x - cam.x + vw / 2) % vw) + vw) % vw) - vw / 2;
        r.y = cam.y + ((((r.y - cam.y + vh / 2) % vh) + vh) % vh) - vh / 2;
        c.globalAlpha = 0.35 + 0.35 * Math.sin(tAnim * 1.5 + r.p);
        var L2 = r.l * Z / 2, px = tx(r.x), py = ty(r.y);
        c.beginPath(); c.moveTo(px - pv[0] * L2, py - pv[1] * L2); c.lineTo(px + pv[0] * L2, py + pv[1] * L2); c.stroke();
      });
      c.globalAlpha = 1;
      // courant
      if (s.L.current) {
        var sp = 150, off = (s.t * s.L.current * KN) % sp;
        c.strokeStyle = C.ink; c.fillStyle = C.ink; c.globalAlpha = 0.3; c.lineWidth = 2;
        var x0 = Math.floor((cam.x - W / 2 / Z) / sp) * sp, y0 = Math.floor((cam.y - H / 2 / Z) / sp) * sp;
        for (var gx = x0; gx < cam.x + W / 2 / Z + sp; gx += sp) for (var gy = y0; gy < cam.y + H / 2 / Z + sp; gy += sp) {
          var px2 = tx(gx + off), py2 = ty(gy);
          c.beginPath(); c.moveTo(px2 - 14, py2); c.lineTo(px2 + 14, py2); c.lineTo(px2 + 8, py2 - 5); c.moveTo(px2 + 14, py2); c.lineTo(px2 + 8, py2 + 5); c.stroke();
        }
        c.globalAlpha = 1;
      }
      // sillage
      if (s.trail.length > 1) {
        c.strokeStyle = C.paper; c.lineWidth = 3; c.lineCap = 'round';
        for (var k = 1; k < s.trail.length; k++) {
          c.globalAlpha = 0.6 * k / s.trail.length;
          c.beginPath(); c.moveTo(tx(s.trail[k - 1][0]), ty(s.trail[k - 1][1])); c.lineTo(tx(s.trail[k][0]), ty(s.trail[k][1])); c.stroke();
        }
        c.globalAlpha = 1;
      }
      // zone morte (secteur ±40° vers le vent)
      var bx = W / 2, by = H / 2, a0 = (s.twd - 90 - 40) * D2R, a1 = (s.twd - 90 + 40) * D2R;
      c.fillStyle = C.babord; c.globalAlpha = 0.16;
      c.beginPath(); c.moveTo(bx, by); c.arc(bx, by, 120, a0, a1); c.closePath(); c.fill();
      c.globalAlpha = 0.5; c.strokeStyle = C.babord; c.lineWidth = 2; c.setLineDash([6, 5]);
      c.beginPath(); c.moveTo(bx, by); c.arc(bx, by, 120, a0, a0); c.moveTo(bx, by); c.lineTo(bx + Math.cos(a0) * 120, by + Math.sin(a0) * 120);
      c.moveTo(bx, by); c.lineTo(bx + Math.cos(a1) * 120, by + Math.sin(a1) * 120); c.stroke(); c.setLineDash([]); c.globalAlpha = 1;
      // bouées
      s.L.buoys.forEach(function (B, i) {
        var px = tx(B.x), py = ty(B.y), next = i === s.i && s.status !== 'done', passed = i < s.i;
        if (px < -R_CAP * Z - 20 || px > W + R_CAP * Z + 20 || py < -R_CAP * Z - 20 || py > H + R_CAP * Z + 20) return;
        if (next) {
          c.strokeStyle = B.side === 'babord' ? C.babord : C.tribord; c.globalAlpha = 0.45; c.lineWidth = 2; c.setLineDash([10, 8]);
          c.beginPath(); c.arc(px, py, R_CAP * Z, 0, 7); c.stroke(); c.setLineDash([]); c.globalAlpha = 1;
          // sens de contournement
          var bab = B.side === 'babord', r2 = 44;
          c.strokeStyle = bab ? C.babord : C.tribord; c.fillStyle = c.strokeStyle; c.lineWidth = 4;
          var sa = bab ? 0 : Math.PI, ea = bab ? -Math.PI * 1.3 : Math.PI * 2.3;
          c.beginPath(); c.arc(px, py, r2, sa, ea, bab); c.stroke();
          var ex = px + Math.cos(ea) * r2, ey = py + Math.sin(ea) * r2, tg = ea + (bab ? -Math.PI / 2 : Math.PI / 2);
          c.beginPath(); c.moveTo(ex + Math.cos(tg) * 12, ey + Math.sin(tg) * 12);
          c.lineTo(ex + Math.cos(tg + 2.2) * 9, ey + Math.sin(tg + 2.2) * 9); c.lineTo(ex + Math.cos(tg - 2.2) * 9, ey + Math.sin(tg - 2.2) * 9); c.closePath(); c.fill();
          var pulse = 1 + 0.12 * Math.sin(tAnim * 5);
          c.strokeStyle = C.accent; c.lineWidth = 3; c.beginPath(); c.arc(px, py, 22 * pulse, 0, 7); c.stroke();
        }
        c.globalAlpha = passed ? 0.45 : 1;
        c.fillStyle = C.yellow; c.strokeStyle = C.ink; c.lineWidth = 3;
        c.beginPath(); c.arc(px, py, 17, 0, 7); c.fill(); c.stroke();
        c.strokeStyle = C.accent; c.lineWidth = 2; c.beginPath(); c.arc(px, py, 12, 0, 7); c.stroke();
        c.fillStyle = C.ink; c.font = '700 ' + fp(17) + 'px "JetBrains Mono", monospace'; c.textAlign = 'center'; c.textBaseline = 'middle';
        c.fillText(String(i + 1), px, py + 1); c.textBaseline = 'alphabetic'; c.globalAlpha = 1;
        if (next) pillText(c, 'à ' + B.side.replace('babord', 'bâbord'), px, py - 56, C, 18);
      });
      // BiWi
      var sgn = s.awa >= 0 ? -1 : 1, bm = sgn * s.boom;
      api.drawBoatTop(c, { x: W / 2, y: H / 2, heading: s.h, scale: 0.1 * Z, boom: bm, genoa: sgn * Math.min(80, s.boom * 1.1),
        mainFlap: s.flap, genoaFlap: s.flap });
      // flèche vers la prochaine bouée
      if (s.status !== 'done') {
        var Bn = s.L.buoys[s.i], bx2 = tx(Bn.x), by2 = ty(Bn.y);
        if (bx2 < 20 || bx2 > W - 20 || by2 < 20 || by2 > H - 20) {
          var ddx = bx2 - W / 2, ddy = by2 - H / 2, kk = Math.min((W / 2 - 40) / Math.abs(ddx || 1e-6), (H / 2 - 40) / Math.abs(ddy || 1e-6));
          var ax = W / 2 + ddx * kk, ay = H / 2 + ddy * kk, aa = Math.atan2(ddy, ddx);
          c.save(); c.translate(ax, ay); c.rotate(aa);
          c.fillStyle = C.yellow; c.strokeStyle = C.ink; c.lineWidth = 3;
          c.beginPath(); c.moveTo(22, 0); c.lineTo(-12, -16); c.lineTo(-12, 16); c.closePath(); c.fill(); c.stroke(); c.restore();
          var lx = clamp(ax - Math.cos(aa) * 52, 60, W - 60), ly = clamp(ay - Math.sin(aa) * 40, 40, H - 24);
          pillText(c, 'Bouée ' + (s.i + 1) + ' · ' + Math.round(s.dist || Math.hypot(Bn.x - s.x, Bn.y - s.y)) + ' m', lx, ly, C, 18);
        }
      }
      // rose du vent
      c.globalAlpha = 0.88; c.fillStyle = C.card; c.beginPath(); c.arc(46, 46, 36, 0, 7); c.fill(); c.globalAlpha = 1;
      c.strokeStyle = C.line; c.lineWidth = 2; c.beginPath(); c.arc(46, 46, 36, 0, 7); c.stroke();
      arrow(c, 46, 40, S.norm360(s.twd + 180), 38, C.accent, 4);
      // chrono (le vent, le chrono et la cible sont aussi dans le bandeau d'état, sous le dessin)
      var tot = s.t + s.pen;
      if (!narrow) pillText(c, fmt(tot) + (s.pen ? '  (+' + s.pen + ' s)' : ''), 170, 34, C, 28);
      // mini-carte
      var MM = 140, mx0 = W - MM - 8, my0 = 8, ms = MM / WORLD;
      c.globalAlpha = 0.92; c.fillStyle = C.sea; c.fillRect(mx0, my0, MM, MM); c.globalAlpha = 1;
      c.strokeStyle = C.ink; c.lineWidth = 2; c.strokeRect(mx0, my0, MM, MM);
      if (s.L.current && !narrow) { c.fillStyle = C.ink; c.globalAlpha = 0.5; c.font = '12px sans-serif'; c.textAlign = 'left'; c.fillText('courant →', mx0 + 4, my0 + MM - 5); c.globalAlpha = 1; }
      s.L.buoys.forEach(function (B, i) {
        var px = mx0 + B.x * ms, py = my0 + B.y * ms, nx = i === s.i && s.status !== 'done';
        c.fillStyle = C.yellow; c.strokeStyle = nx ? C.accent : C.ink; c.lineWidth = nx ? 3 : 1.5;
        c.beginPath(); c.arc(px, py, nx ? 8 : 6, 0, 7); c.fill(); c.stroke();
        if (!narrow) { c.fillStyle = C.ink; c.font = '700 11px "JetBrains Mono", monospace'; c.textAlign = 'center'; c.fillText(String(i + 1), px, py + 4); }
      });
      var mbx = mx0 + s.x * ms, mby = my0 + s.y * ms;
      c.save(); c.translate(mbx, mby); c.rotate(s.h * D2R); c.fillStyle = C.ink;
      c.beginPath(); c.moveTo(0, -8); c.lineTo(5, 6); c.lineTo(-5, 6); c.closePath(); c.fill(); c.restore();
      arrow(c, mx0 + 18, my0 + 20, S.norm360(s.twd + 180), 22, C.accent, 3);
      // cible
      if (s.status !== 'done' && !narrow) {
        var Bt = s.L.buoys[s.i];
        pillText(c, 'Bouée ' + (s.i + 1) + '/' + s.L.buoys.length + ' : à ' + Bt.side.replace('babord', 'bâbord'), W / 2, H - 14, C, 24);
      }
      if (paused) { c.fillStyle = C.ink; c.globalAlpha = 0.45; c.fillRect(0, 0, W, H); c.globalAlpha = 1; pillText(c, 'PAUSE', W / 2, H / 2, C, 40); }
      else if (s.status === 'ready') pillText(c, 'Appuie sur Départ', W / 2, H / 2 - 90, C, 26);
    }

    var lastUI = 0;
    function updateUI() {
      var s = sim;
      var A = S.allure(s.twa), am = S.amures(s.twa);
      iv.cap.textContent = Math.round(s.h) + '°';
      iv.vit.textContent = s.v.toFixed(1) + ' nd';
      iv.vent.textContent = Math.round(s.twd) + '° · ' + Math.round(s.tws) + ' nd';
      iv.twa.textContent = Math.round(Math.abs(s.twa)) + '° ' + (am === 'tribord' ? 'tri.' : 'bâb.');
      iv.all.textContent = A.court;
      iv.am.textContent = am === 'tribord' ? 'Tribord' : 'Bâbord';
      var B = s.L.buoys[Math.min(s.i, s.L.buoys.length - 1)];
      statusEl.innerHTML = '<span>Chrono <b>' + fmt(s.t) + '</b></span><span>Pénalités <b>+' + s.pen + ' s</b></span>' +
        '<span>' + (s.status === 'done' ? 'Terminé' : 'Cible <b>bouée ' + (s.i + 1) + '/' + s.L.buoys.length + ' à ' + B.side.replace('babord', 'bâbord') + '</b>') + '</span>' +
        '<span>Vent <b>' + Math.round(s.twd) + '° · ' + Math.round(s.tws) + ' nd</b></span><span>Zone morte <b>' + Math.round(s.deadT) + ' s</b></span>';
      setAdvice(advice(s));
    }

    /* boucle */
    var raf = 0, lastTs = 0, visible = true, io = null;
    function frame(ts) {
      raf = 0;
      if (!alive) return;
      var dt = Math.min(0.05, Math.max(0, (ts - lastTs) / 1000));
      lastTs = ts;
      if (sim.status === 'playing' && !paused) {
        nowT += dt;
        stepSim(api, sim, dt, input());
        var ev = sim.events; sim.events = [];
        ev.forEach(onEvent);
      }
      draw(paused ? 0 : dt);
      if (ts - lastUI > 100) { lastUI = ts; updateUI(); }
      schedule();
    }
    function schedule() {
      if (raf || !alive || !visible || document.hidden) return;
      lastTs = performance.now();
      raf = requestAnimationFrame(frame);
    }
    function stopLoop() { if (raf) { cancelAnimationFrame(raf); raf = 0; } }
    function onVis() { if (document.hidden) { setPause(true); stopLoop(); } else schedule(); }
    document.addEventListener('visibilitychange', onVis);
    if (window.IntersectionObserver) {
      io = new IntersectionObserver(function (en) {
        visible = en[en.length - 1].isIntersecting;
        if (!visible) { setPause(true); stopLoop(); } else schedule();
      });
      io.observe(canvas);
    }

    setLevel(0);
    draw(0); updateUI();
    schedule();

    /* ===== Section 3 : à retenir ===== */
    var s3 = api.section(root, 'Ce que tu viens d\'apprendre', { lead: 'Les quatre idées du parcours' });
    api.say(s3, 'bruno', 'Bien barré ! Reprends ces quatre idées avant le quiz.');
    api.callout(s3, 'retenir', '<b>Louvoyer.</b> On ne peut pas aller droit dans le vent (zone morte, environ 40° de chaque côté). On tire des bords à 45° du vent, un côté puis l\'autre, avec un ' + T('Virement de bord') + ' entre les deux. Les bords longs coûtent moins cher que les virements.');
    api.callout(s3, 'retenir', '<b>Le vent bascule.</b> « Le vent <b>refuse</b> » : il vient plus de l\'avant, tu dois abattre ou tu risques la zone morte. « Le vent <b>adonne</b> » : il vient plus de l\'arrière, tu peux lofer et gagner du terrain vers le vent.');
    api.callout(s3, 'retenir', '<b>Côté de passage.</b> Laisser une bouée à <b>bâbord</b> : elle reste à ta <b>gauche</b>, tu la contournes dans le sens inverse des aiguilles d\'une montre. À <b>tribord</b> : à ta droite, dans le sens des aiguilles.');
    api.callout(s3, 'retenir', '<b>Régler en fonction de l\'allure.</b> Plus tu es près du vent, plus tu bordes. Plus tu t\'en éloignes, plus tu choques. Une voile trop choquée ' + T('Faseyer', 'faseye') + ' et le bateau ralentit ; trop bordée, il ralentit aussi.');

    /* ===== Section 4 : quiz ===== */
    var s4 = api.section(root, 'Quiz', { lead: 'Valide ton badge' });
    api.quiz(s4, 'bouees');

    // accès aux tests
    root.__bouees = {
      get sim() { return sim; },
      step: function (dt, inp) { stepSim(api, sim, dt, inp || input()); var ev = sim.events; sim.events = []; ev.forEach(onEvent); return ev; },
      setLevel: setLevel, pause: function (p) { paused = !!p; },
      start: function () { startBtn.click(); }, get alive() { return alive; }
    };

    return function () {
      alive = false;
      stopLoop();
      if (io) io.disconnect();
      if (roC) roC.disconnect();
      if (mqNarrow && mqNarrow.removeEventListener) mqNarrow.removeEventListener('change', onNarrowChange);
      document.removeEventListener('visibilitychange', onVis);
      window.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('keyup', onKeyUp);
      window.removeEventListener('blur', releaseAll);
    };
  }
});
})();
