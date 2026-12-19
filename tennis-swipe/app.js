/* app.js : affichage 3D, contrôles tactiles, capteurs du téléphone. La logique de jeu est dans engine.js. */
(function () {
  'use strict';
  const { NET_Z, HW, LEN, NET_H } = TENNIS;
  const $ = id => document.getElementById(id);
  const cl = (v, a, b) => Math.max(a, Math.min(b, v));
  const cv = $('c'), ctx = cv.getContext('2d');
  const E = new Engine();
  let W = 0, H = 0;

  /* ---------- caméra en perspective ---------- */
  const cam = { cy: 20, cz: -14, sin: 0, cos: 0, F: 0, sy0: 0 };
  function layout() {
    const r = Math.min(devicePixelRatio || 1, 2);
    W = innerWidth; H = innerHeight; cv.width = W * r; cv.height = H * r; ctx.setTransform(r, 0, 0, r, 0, 0);
    const th = Math.atan2(cam.cy, 12 - cam.cz); cam.sin = Math.sin(th); cam.cos = Math.cos(th);
    const Weff = Math.min(W, H * 0.62);
    const cz0 = cam.cy * cam.sin - cam.cz * cam.cos, cy0 = -cam.cy * cam.cos - cam.cz * cam.sin;
    cam.F = Weff * 0.5 * cz0 / 5.8;
    cam.sy0 = H * 0.69 + cam.F * cy0 / cz0;
  }
  addEventListener('resize', layout); layout();
  function P3(x, y, z) {
    const dy = y - cam.cy, dz = z - cam.cz;
    const cz = -dy * cam.sin + dz * cam.cos, cy = dy * cam.cos + dz * cam.sin, s = cam.F / cz;
    return { x: W / 2 + x * s, y: cam.sy0 - cy * s, s };
  }
  function poly(pts, col) { ctx.fillStyle = col; ctx.beginPath(); pts.forEach((p, i) => i ? ctx.lineTo(p.x, p.y) : ctx.moveTo(p.x, p.y)); ctx.closePath(); ctx.fill(); }
  function line3(x1, z1, x2, z2) {
    const a = P3(x1, 0, z1), b = P3(x2, 0, z2);
    ctx.lineWidth = Math.max(1.2, 0.09 * (a.s + b.s) / 2); ctx.beginPath(); ctx.moveTo(a.x, a.y); ctx.lineTo(b.x, b.y); ctx.stroke();
  }

  /* ---------- son et vibrations ---------- */
  let AC = null;
  function audio() { try { AC = AC || new (window.AudioContext || window.webkitAudioContext)(); if (AC.state === 'suspended') AC.resume(); } catch (e) { } }
  function beep(f, d, type, v) {
    if (!AC) return;
    try {
      const o = AC.createOscillator(), g = AC.createGain(), t = AC.currentTime;
      o.type = type || 'sine'; o.frequency.value = f; g.gain.setValueAtTime(v || 0.1, t); g.gain.exponentialRampToValueAtTime(0.001, t + d);
      o.connect(g); g.connect(AC.destination); o.start(t); o.stop(t + d);
    } catch (e) { }
  }
  const vib = n => { try { navigator.vibrate && navigator.vibrate(n); } catch (e) { } };

  /* ---------- messages ---------- */
  let msg = '', msgT = 0, flashTxt = '', flashSub = '', flashT = 0;
  const pr = { on: false, n: 0, hit: 0, ok: 0, pending: false, last: null };
  function handleEvents() {
    for (const ev of E.drain()) {
      if (ev.t === 'msg') { msg = ev.text; msgT = ev.dur || 1.5; }
      else if (ev.t === 'clearmsg') msgT = 0;
      else if (ev.t === 'fault') { msg = ev.text; msgT = 1.2; beep(140, 0.2, 'sawtooth', 0.08); }
      else if (ev.t === 'point') {
        msg = ev.text; msgT = 1.7;
        if (ev.winner === 'p') { beep(660, 0.12); setTimeout(() => beep(880, 0.16), 110); } else beep(200, 0.25, 'sawtooth', 0.08);
      }
      else if (ev.t === 'hit') { if (ev.who === 'p' && E.practice) pr.hit++; beep(ev.who === 'p' ? 240 + ev.power * 200 : 300, 0.07, 'square', 0.08); if (ev.who === 'p') vib(20); }
      else if (ev.t === 'bounce') beep(150, 0.05, 'sine', 0.06);
      else if (ev.t === 'flash') { flashTxt = ev.text; flashSub = ev.sub || ''; flashT = 1.4; }
      else if (ev.t === 'machine') { pr.n++; pr.pending = true; $('pShot').textContent = 'Balle ' + pr.n + ' : frappe !'; $('pRes').textContent = ''; }
      else if (ev.t === 'shot') { pr.last = ev; $('pShot').textContent = ev.text + ' · ' + ev.angTxt; $('pRes').textContent = 'puissance ' + Math.round(ev.power * 100) + ' % · timing ' + ev.qual; }
      else if (ev.t === 'shotresult') {
        pr.pending = false;
        if (ev.ok) { pr.ok++; $('pRes').textContent += ' → dans le court, à ' + ev.depth.toFixed(1).replace('.', ',') + ' m de la ligne de fond'; }
        else $('pRes').textContent += ' → ' + (ev.why === 'Filet' ? 'dans le filet' : 'dehors');
        $('pCount').textContent = pr.ok + ' dans le court sur ' + pr.hit;
      }
      else if (ev.t === 'practiceEnd') { if (pr.pending && ev.missed) { pr.pending = false; $('pShot').textContent = 'Balle ' + pr.n + ' : ratée'; $('pRes').textContent = 'swingue plus tôt, quand l’anneau est vert'; } }
      else if (ev.t === 'over') showMenu(ev.winner === 'p' ? 'Victoire !' : 'Défaite…', 'Score final en jeux : ' + E.games[0] + ' – ' + E.games[1] + '. Une revanche ?');
    }
  }

  /* ---------- dessin ---------- */
  function drawBackdrop() {
    const wallTop = P3(0, 2.4, LEN + 9).y, wallBase = P3(0, 0, LEN + 9).y;
    const g = ctx.createLinearGradient(0, 0, 0, wallTop); g.addColorStop(0, '#08131f'); g.addColorStop(1, '#1b4466');
    ctx.fillStyle = g; ctx.fillRect(0, 0, W, wallTop + 1);
    ctx.fillStyle = '#1b5e47'; ctx.fillRect(0, wallBase, W, H - wallBase);
    poly([P3(-30, 0, LEN + 9), P3(30, 0, LEN + 9), P3(30, 2.4, LEN + 9), P3(-30, 2.4, LEN + 9)], '#12304a');
  }
  function drawCourt() {
    poly([P3(-9, 0, -7), P3(9, 0, -7), P3(9, 0, LEN + 9), P3(-9, 0, LEN + 9)], '#237a58');
    poly([P3(-5.485, 0, 0), P3(5.485, 0, 0), P3(5.485, 0, LEN), P3(-5.485, 0, LEN)], '#2f6db0');
    ctx.strokeStyle = 'rgba(255,255,255,.92)'; ctx.lineCap = 'butt';
    line3(-HW, 0, HW, 0); line3(-HW, LEN, HW, LEN); line3(-HW, 0, -HW, LEN); line3(HW, 0, HW, LEN);
    line3(-5.485, 0, -5.485, LEN); line3(5.485, 0, 5.485, LEN);
    line3(-HW, NET_Z - 6.4, HW, NET_Z - 6.4); line3(-HW, NET_Z + 6.4, HW, NET_Z + 6.4); line3(0, NET_Z - 6.4, 0, NET_Z + 6.4);
  }
  function shadow(x, z, rx, ry, a) {
    const p = P3(x, 0, z); ctx.fillStyle = 'rgba(0,0,0,' + a + ')'; ctx.beginPath(); ctx.ellipse(p.x, p.y, rx * p.s, ry * p.s, 0, 0, 7); ctx.fill();
  }
  function drawNet() {
    const a = P3(-6.4, 0, NET_Z), b = P3(6.4, 0, NET_Z), c = P3(6.4, NET_H, NET_Z), d = P3(-6.4, NET_H, NET_Z);
    poly([a, b, c, d], 'rgba(255,255,255,.2)');
    ctx.strokeStyle = 'rgba(255,255,255,.25)'; ctx.lineWidth = 1;
    for (let x = -6; x <= 6; x += 0.5) { const t = P3(x, NET_H, NET_Z), u = P3(x, 0, NET_Z); ctx.beginPath(); ctx.moveTo(t.x, t.y); ctx.lineTo(u.x, u.y); ctx.stroke(); }
    ctx.strokeStyle = '#fff'; ctx.lineWidth = Math.max(2, 0.06 * c.s); ctx.beginPath(); ctx.moveTo(d.x, d.y); ctx.lineTo(c.x, c.y); ctx.stroke();
    ctx.strokeStyle = '#94a3b8'; ctx.lineWidth = Math.max(2, 0.08 * c.s);
    [[-6.4, a, d], [6.4, b, c]].forEach(q => { ctx.beginPath(); ctx.moveTo(q[1].x, q[1].y); ctx.lineTo(q[2].x, q[2].y); ctx.stroke(); });
  }
  function drawBall() {
    const b = E.b, p = P3(b.x, b.y, b.z), r = Math.max(3.5, 0.18 * p.s);
    if (E.state === 'rally' && b.last === 'a' && E.canReach('p')) {
      const d = Math.hypot(b.x - E.pl.x, b.z - E.pl.z), good = Math.abs(d - 0.9) < 0.6 && Math.abs(b.y - 1) < 0.9;
      ctx.strokeStyle = good ? '#4ade80' : '#fbbf24'; ctx.lineWidth = 3; ctx.beginPath(); ctx.arc(p.x, p.y, r * 2.4, 0, 7); ctx.stroke();
    }
    ctx.fillStyle = b.spin > 0 ? '#ff9f43' : b.spin < 0 ? '#7dd3fc' : '#d9ff3a'; ctx.beginPath(); ctx.arc(p.x, p.y, r, 0, 7); ctx.fill();
    ctx.strokeStyle = 'rgba(255,255,255,.75)'; ctx.lineWidth = Math.max(1, r * 0.15); ctx.beginPath(); ctx.arc(p.x, p.y, r * 0.7, 0.6, 2.2); ctx.stroke();
  }
  function seg3(a, b, w, col) {
    const p = P3(a[0], a[1], a[2]), q = P3(b[0], b[1], b[2]); ctx.strokeStyle = col; ctx.lineWidth = Math.max(1.5, w * (p.s + q.s) / 2);
    ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(p.x, p.y); ctx.lineTo(q.x, q.y); ctx.stroke();
  }
  function drawFigure(F, isAI) {
    const k = isAI ? -1 : 1, x = F.x, z = F.z, sp = Math.hypot(F.vx || 0, F.vz || 0);
    const st = Math.sin(E.clock * 11) * 0.28 * Math.min(1, sp / 4);
    const shirt = isAI ? '#f97316' : '#22d3ee', skin = '#f1c9a5';
    seg3([x - .1, .95, z], [x - .14, 0, z + st], .13, '#1e293b'); seg3([x + .1, .95, z], [x + .14, 0, z - st], .13, '#1e293b');
    seg3([x, .95, z], [x, 1.5, z], .4, shirt);
    const h = P3(x, 1.72, z), hr = 0.13 * h.s;
    ctx.fillStyle = skin; ctx.beginPath(); ctx.arc(h.x, h.y, hr, 0, 7); ctx.fill();
    ctx.fillStyle = isAI ? '#7c2d12' : '#0f172a'; ctx.beginPath(); ctx.arc(h.x, h.y - hr * (isAI ? .15 : .1), hr * 1.02, isAI ? 3.4 : 3.1, isAI ? 6.0 : 6.3); ctx.fill();
    /* bras + raquette */
    const sw = F.swingT >= 0 ? Math.min(1, F.swingT / 0.3) : -1; let A = 0.5;
    if (sw >= 0) { const e = 1 - Math.pow(1 - sw, 3); A = F.dir > 0 ? (Math.PI + 0.4) + (-0.5 - (Math.PI + 0.4)) * e : -0.4 + (Math.PI + 0.7) * e; }
    const hand = [x + k * 0.4, 1.05, z + k * 0.25];
    const dir = [k * Math.cos(A), 0.25, k * Math.sin(A)];
    const tip = [hand[0] + dir[0] * 0.7, hand[1] + dir[1] * 0.7, hand[2] + dir[2] * 0.7];
    const end = [tip[0] + dir[0] * 0.34, tip[1] + dir[1] * 0.34, tip[2] + dir[2] * 0.34];
    seg3([x + k * .25, 1.45, z], hand, .09, skin);
    seg3(hand, tip, .05, '#111827');
    const t = P3(tip[0], tip[1], tip[2]), e2 = P3(end[0], end[1], end[2]);
    ctx.strokeStyle = '#f43f5e'; ctx.lineWidth = Math.max(1.5, .035 * t.s); ctx.fillStyle = 'rgba(255,255,255,.18)';
    ctx.beginPath(); ctx.ellipse((t.x + e2.x) / 2, (t.y + e2.y) / 2, Math.hypot(e2.x - t.x, e2.y - t.y) / 2 + .05 * t.s, .17 * t.s * .6, Math.atan2(e2.y - t.y, e2.x - t.x), 0, 7);
    ctx.fill(); ctx.stroke();
  }
  function drawHUD() {
    ctx.textBaseline = 'middle';
    const x = 10, y = 40, w = Math.min(170, W * .5), h = 56;
    if (E.practice) {
      ctx.fillStyle = 'rgba(0,0,0,.5)'; ctx.fillRect(x, y, 140, 34);
      ctx.textAlign = 'left'; ctx.fillStyle = '#d9ff3a'; ctx.font = '700 14px system-ui,sans-serif'; ctx.fillText('Machine à balles', x + 10, y + 17);
      ctx.textAlign = 'center';
      if (flashT > 0) {
        ctx.globalAlpha = Math.min(1, flashT * 3); ctx.font = '800 ' + Math.round(Math.min(W, 520) * .055) + 'px system-ui,sans-serif';
        ctx.lineJoin = 'round'; ctx.lineWidth = 5; ctx.strokeStyle = 'rgba(0,0,0,.6)'; ctx.fillStyle = '#d9ff3a';
        ctx.strokeText(flashTxt, W / 2, H * .2); ctx.fillText(flashTxt, W / 2, H * .2);
        if (flashSub) { ctx.font = '600 ' + Math.round(Math.min(W, 520) * .042) + 'px system-ui,sans-serif'; ctx.fillStyle = '#e2eef7'; ctx.fillText(flashSub, W / 2, H * .2 + Math.min(W, 520) * .07); }
        ctx.globalAlpha = 1;
      }
      return;
    }
    ctx.fillStyle = 'rgba(0,0,0,.5)'; ctx.fillRect(x, y, w, h);
    const rows = [['TOI', 0, 'p'], ['IA', 1, 'a']];
    rows.forEach((r, i) => {
      const yy = y + 15 + i * 26;
      ctx.textAlign = 'left'; ctx.fillStyle = '#fff'; ctx.font = '700 15px system-ui,sans-serif'; ctx.fillText(r[0], x + 22, yy);
      if (E.server === r[2]) { ctx.fillStyle = '#d9ff3a'; ctx.beginPath(); ctx.arc(x + 11, yy, 4, 0, 7); ctx.fill(); }
      ctx.fillStyle = '#9ec5e0'; ctx.textAlign = 'right'; ctx.fillText(String(E.games[r[1]]), x + w - 56, yy);
      ctx.fillStyle = '#fff'; ctx.font = '800 17px system-ui,sans-serif'; ctx.fillText(E.label(r[1]), x + w - 10, yy);
    });
    ctx.textAlign = 'center';
    if (msgT > 0 && msg) {
      ctx.globalAlpha = Math.min(1, msgT * 2); ctx.font = '800 ' + Math.round(Math.min(W, 520) * .062) + 'px system-ui,sans-serif';
      ctx.lineJoin = 'round'; ctx.lineWidth = 6; ctx.strokeStyle = 'rgba(0,0,0,.65)'; ctx.fillStyle = '#fff';
      ctx.strokeText(msg, W / 2, H * .19); ctx.fillText(msg, W / 2, H * .19); ctx.globalAlpha = 1;
    }
    if (flashT > 0) {
      ctx.globalAlpha = Math.min(1, flashT * 3); ctx.font = '700 ' + Math.round(Math.min(W, 520) * .05) + 'px system-ui,sans-serif';
      ctx.fillStyle = '#d9ff3a'; ctx.fillText(flashTxt, W / 2, H * .25);
      if (flashSub) { ctx.font = '600 ' + Math.round(Math.min(W, 520) * .04) + 'px system-ui,sans-serif'; ctx.fillStyle = '#e2eef7'; ctx.fillText(flashSub, W / 2, H * .25 + Math.min(W, 520) * .065); }
      ctx.globalAlpha = 1;
    }
  }
  function drawTouch() {
    const now = performance.now();
    if (joy) {
      ctx.strokeStyle = 'rgba(255,255,255,.35)'; ctx.lineWidth = 3; ctx.beginPath(); ctx.arc(joy.sx, joy.sy, 55, 0, 7); ctx.stroke();
      const dx = cl(joy.x - joy.sx, -55, 55), dy = cl(joy.y - joy.sy, -55, 55);
      ctx.fillStyle = 'rgba(255,255,255,.45)'; ctx.beginPath(); ctx.arc(joy.sx + dx, joy.sy + dy, 22, 0, 7); ctx.fill();
    }
    ctx.lineCap = 'round';
    trail = trail.filter(p => now - p.t < 220);
    for (let i = 1; i < trail.length; i++) {
      if (trail[i].brk) continue;
      ctx.strokeStyle = 'rgba(255,255,255,' + cl(1 - (now - trail[i].t) / 220, 0, 1) * .6 + ')'; ctx.lineWidth = 7;
      ctx.beginPath(); ctx.moveTo(trail[i - 1].x, trail[i - 1].y); ctx.lineTo(trail[i].x, trail[i].y); ctx.stroke();
    }
  }
  function render() {
    ctx.clearRect(0, 0, W, H);
    drawBackdrop(); drawCourt();
    const b = E.b, bp = P3(b.x, 0, b.z);
    shadow(E.ai.x, E.ai.z, .45, .17, .3); shadow(E.pl.x, E.pl.z, .45, .17, .3);
    ctx.fillStyle = 'rgba(0,0,0,' + (.35 / (1 + b.y * .6)) + ')'; ctx.beginPath(); ctx.ellipse(bp.x, bp.y, Math.max(3.5, .18 * bp.s) * 1.1, Math.max(3.5, .18 * bp.s) * .45, 0, 0, 7); ctx.fill();
    const items = [{ z: E.ai.z, f: () => drawFigure(E.ai, true) }, { z: NET_Z, f: drawNet }, { z: b.z, f: drawBall }, { z: E.pl.z, f: () => drawFigure(E.pl, false) }];
    items.sort((p, q) => q.z - p.z); items.forEach(i => i.f());
    drawHUD(); drawTouch();
  }

  /* ---------- contrôles tactiles : stick à gauche, swipe à droite ---------- */
  let joy = null, trail = [], swipes = new Map(), cd = 0, assist = true;
  cv.addEventListener('pointerdown', e => {
    audio();
    try { cv.setPointerCapture(e.pointerId); } catch (_) { }
    if (e.clientX < W * 0.42 && e.clientY > H * 0.3 && !joy) joy = { id: e.pointerId, sx: e.clientX, sy: e.clientY, x: e.clientX, y: e.clientY };
    else swipes.set(e.pointerId, { smp: [{ x: e.clientX, y: e.clientY, t: e.timeStamp }], start: { x: e.clientX, y: e.clientY, t: e.timeStamp }, done: false });
    $('hint').style.opacity = 0;
  });
  cv.addEventListener('pointermove', e => {
    if (joy && joy.id === e.pointerId) { joy.x = e.clientX; joy.y = e.clientY; return; }
    const sp0 = swipes.get(e.pointerId); if (!sp0) return;
    const smp = sp0.smp, t = e.timeStamp; smp.push({ x: e.clientX, y: e.clientY, t }); trail.push({ x: e.clientX, y: e.clientY, t: performance.now() });
    while (smp.length > 2 && t - smp[0].t > 130) smp.shift();
    if (cd > 0 || smp.length < 2) return;
    const a = smp[0], c = smp[smp.length - 1], dx = c.x - a.x, dy = c.y - a.y, dd = Math.hypot(dx, dy), dt = Math.max(16, c.t - a.t), sp = dd / dt * 1000;
    if (dd > 24 && sp > 600) {
      cd = 0.45; smp.length = 0; smp.push(c); sp0.done = true;
      swingNow({ power: cl((sp - 600) / 2600, 0, 1), aim: dx / dd, lift: -dy / dd, src: 'touch' });
    }
  });
  /* relâchement : un swipe lent ou un simple tap frappent quand même */
  const release = e => {
    if (joy && joy.id === e.pointerId) joy = null;
    const sp0 = swipes.get(e.pointerId); swipes.delete(e.pointerId);
    if (!sp0 || sp0.done || e.type === 'pointercancel') return;
    const dx = e.clientX - sp0.start.x, dy = e.clientY - sp0.start.y, dd = Math.hypot(dx, dy), dt = Math.max(30, e.timeStamp - sp0.start.t);
    if (dd >= 30) swingNow({ power: cl(dd / dt * 1000 / 2500, 0.2, 1), aim: dx / dd, lift: -dy / dd, src: 'slow' });
    else if (dd < 18 && dt < 400) swingNow({ power: 0.55, aim: cl((e.clientX - W / 2) / (W / 2), -1, 1) * 0.8, lift: 0, src: 'tap' });
  };
  cv.addEventListener('pointerup', release); cv.addEventListener('pointercancel', release);
  /* effet et lob : classés d'après la montée du geste (haut = lifté, tout en haut = lob, bas = slicé) */
  function swingNow(sw) {
    audio();
    if (sw.spin === undefined) { const c = Engine.classify(sw.lift, det.o.spinT); sw.spin = c.spin; sw.lob = c.lob; }
    E.swing(sw);
  }
  /* clavier : flèches ou WASD pour bouger, espace pour frapper, L pour un lob */
  const keys = new Set();
  const kx = () => (keys.has('arrowright') || keys.has('d') ? 1 : 0) - (keys.has('arrowleft') || keys.has('a') || keys.has('q') ? 1 : 0);
  const kz = () => (keys.has('arrowup') || keys.has('w') || keys.has('z') ? 1 : 0) - (keys.has('arrowdown') || keys.has('s') ? 1 : 0);
  addEventListener('keydown', e => {
    const k = e.key.toLowerCase(); if (e.repeat) return;
    if (k === ' ' || k === 'enter' || k === 'l' || k === 'j' || k === 'k') { e.preventDefault(); swingNow({ power: 0.6, aim: kx() * 0.9, lift: k === 'l' ? 1 : k === 'j' ? 0.5 : k === 'k' ? -0.5 : 0, src: 'key' }); }
    else keys.add(k);
  });
  addEventListener('keyup', e => keys.delete(e.key.toLowerCase()));
  function input() {
    let mx = cl(kx() + wmx, -1, 1), mz = cl(kz() + wmz, -1, 1);
    if (joy) { mx = cl((joy.x - joy.sx) / 55, -1, 1); mz = -cl((joy.y - joy.sy) / 55, -1, 1); }
    return { assist, moveX: mx, moveZ: mz };
  }
  if (!matchMedia('(pointer:coarse)').matches) $('hint').textContent = 'Clavier : flèches = bouger, Espace = frapper plat (flèche gauche ou droite en même temps pour l’angle), J = lifté, K = slicé, L = lob. Souris : clic dans la partie droite = frapper.';

  /* ---------- menu ---------- */
  const ui = $('ui');
  function showMenu(t, d) { $('t').textContent = t; $('d').textContent = d; ui.style.display = 'flex'; }
  document.querySelectorAll('#btns button').forEach(el => el.addEventListener('click', () => {
    audio(); E.reset(+el.dataset.d); ui.style.display = 'none'; msg = ''; msgT = 0; $('hint').style.opacity = 1;
    setTimeout(() => { $('hint').style.opacity = 0; }, 12000);
  }));
  $('bAuto').addEventListener('click', () => { assist = !assist; $('bAuto').textContent = 'Course auto : ' + (assist ? 'oui' : 'non'); });

  /* ---------- capteurs du téléphone ---------- */
  const IS_IOS = /iP(hone|ad|od)/.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
  const VERSION = 'v6 · 19 déc. · Wiimote sur PC, angle, effet et machine à balles';
  $('ver').textContent = 'Version ' + VERSION; $('labVer').textContent = 'Version ' + VERSION;
  const det = new SwingDetector({ spinT: 0.28 });
  let motionOn = false, gotMotion = false, gotEvent = false, gEst = null, lastSw = null, lastA = 0, lastW = 0;
  const hist = [];
  try { const s = JSON.parse(localStorage.getItem('tennis-sensors') || '{}'); Object.assign(det.o, s); } catch (_) { }
  function saveSensors() { try { localStorage.setItem('tennis-sensors', JSON.stringify({ sens: det.o.sens, invAim: det.o.invAim, invLift: det.o.invLift, left: det.o.left, spinT: det.o.spinT })); } catch (_) { } }
  /* nom du coup d'après le balayage : pour un droitier, vers la gauche = coup droit, vers la droite = revers.
     L'effet vient de la montée du geste ; l'angle vient du balayage. */
  function shotName(sw) {
    const c = Engine.classify(sw.lift, det.o.spinT), deg = Math.round(Engine.angleDeg(sw.aim));
    const toLeft = sw.aim < 0, fore = det.o.left ? !toLeft : toLeft;
    const base = Math.abs(sw.aim) < 0.2 ? 'Frappe de face' : fore ? 'Coup droit' : 'Revers';
    const eff = c.lob ? 'lob' : c.spin > 0 ? 'lifté' : c.spin < 0 ? 'slicé' : 'plat';
    const ang = Math.abs(deg) < 2 ? 'tout droit' : Math.abs(deg) + '° ' + (deg > 0 ? 'à droite' : 'à gauche');
    return { main: base + ' ' + eff, sub: 'angle ' + ang + ' · puissance ' + Math.round(sw.power * 100) + ' %' };
  }
  function labShow(sw) { const n = shotName(sw); $('labShot').textContent = n.main; $('labShot2').textContent = n.sub; }
  function onMotion(e) {
    const inc = e.accelerationIncludingGravity, lin = e.acceleration, rr = e.rotationRate;
    gotEvent = true;
    if ((!inc || inc.x == null) && (!lin || lin.x == null)) return;
    gotMotion = true;
    const f = IS_IOS ? -1 : 1;
    if (inc && inc.x != null) {
      const g = [inc.x * f, inc.y * f, inc.z * f];
      gEst = gEst ? gEst.map((v, i) => v + (g[i] - v) * 0.03) : g;
    }
    let a;
    if (lin && lin.x != null) a = [lin.x * f, lin.y * f, lin.z * f];
    else if (inc && gEst) a = [inc.x * f - gEst[0], inc.y * f - gEst[1], inc.z * f - gEst[2]];
    else return;
    const w = rr ? [rr.beta || 0, rr.gamma || 0, rr.alpha || 0] : [0, 0, 0];
    let up = [0, 0, 1];
    if (gEst) { const n = Math.hypot(gEst[0], gEst[1], gEst[2]) || 1; up = [gEst[0] / n, gEst[1] / n, gEst[2] / n]; }
    feedSample((e.timeStamp || performance.now()) / 1000, a, w, up);
  }
  /* un échantillon de capteur (téléphone ou Wiimote) -> détecteur de swing -> frappe */
  function feedSample(t, a, w, up) {
    lastA = Math.hypot(a[0], a[1], a[2]); lastW = Math.hypot(w[0], w[1], w[2]);
    const sw = det.feed(t, a, w, up);
    hist.push({ t: performance.now(), s: det.lastScore, sw: !!sw }); while (hist.length > 200) hist.shift();
    if (sw) { lastSw = sw; sw.src = 'motion'; labShow(sw); swingNow(sw); vib(15); wm.rumble(70); }
  }
  /* ---------- Wiimote (PC, WebHID) ---------- */
  const wm = new Wiimote(); let wmx = 0, wmz = 0;
  wm.onSample = sm => feedSample(sm.t, sm.a, sm.w, sm.up);
  wm.onButtons = (b, p) => {
    wmx = (b.right ? 1 : 0) - (b.left ? 1 : 0); wmz = (b.up ? 1 : 0) - (b.down ? 1 : 0);
    if (b.a && !p.a) swingNow({ power: 0.6, aim: wmx * 0.8, lift: 0, src: 'wiimote-a' });
  };
  $('wmConnect').addEventListener('click', async () => { audio(); await wm.connect(); $('wmStatus').textContent = wm.state(); });
  if (!Wiimote.supported()) $('wmConnect').disabled = true;
  $('wmStatus').textContent = wm.state();
  wm.auto();
  async function enableMotion() {
    const st = $('labStatus'); st.textContent = 'Demande d’autorisation…';
    try {
      if (typeof DeviceMotionEvent !== 'undefined' && typeof DeviceMotionEvent.requestPermission === 'function') {
        const r = await DeviceMotionEvent.requestPermission();
        if (r !== 'granted') { st.textContent = 'Autorisation refusée. Sur iPhone : Réglages, Safari, Mouvement et orientation.'; return; }
      }
    } catch (err) { st.textContent = 'Autorisation impossible ici (' + (err && err.name || 'erreur') + '). Ouvre la version autonome en https.'; return; }
    if (!motionOn) { addEventListener('devicemotion', onMotion); motionOn = true; }
    gotMotion = false; gotEvent = false; st.textContent = 'En attente des capteurs…';
    setTimeout(() => {
      st.textContent = gotMotion ? 'Capteurs actifs : swingue le téléphone pour frapper.'
        : gotEvent ? 'Cet appareil n’a pas de capteurs de mouvement (c’est le cas des ordinateurs). Ouvre la page sur ton téléphone, en https.'
        : window.isSecureContext === false ? 'Page non sécurisée : les capteurs exigent une adresse https. Héberge le fichier (GitHub Pages ou Netlify) et ouvre le lien sur ton téléphone.'
        : 'Aucun signal des capteurs. Dans l’aperçu Claude ils sont bloqués : ouvre la version autonome en https, sur ton téléphone.';
    }, 1500);
  }
  $('bLab').addEventListener('click', () => { $('lab').hidden = false; });
  $('labClose').addEventListener('click', () => { $('lab').hidden = true; });
  $('labEnable').addEventListener('click', () => { audio(); enableMotion(); });
  $('sens').value = det.o.sens; $('invAim').checked = det.o.invAim; $('invLift').checked = det.o.invLift; $('left').checked = !!det.o.left;
  $('sens').addEventListener('input', e => { det.o.sens = +e.target.value; saveSensors(); });
  $('left').addEventListener('change', e => { det.o.left = e.target.checked; saveSensors(); });
  $('invAim').addEventListener('change', e => { det.o.invAim = e.target.checked; saveSensors(); });
  $('invLift').addEventListener('change', e => { det.o.invLift = e.target.checked; saveSensors(); });
  $('labTest').addEventListener('click', () => { const sw = { power: .7, aim: 0, lift: 0, src: 'test' }; labShow(sw); swingNow(sw); });
  $('spinT').value = det.o.spinT; $('spinT').addEventListener('input', e => { det.o.spinT = +e.target.value; saveSensors(); });

  /* ---------- machine à balles ---------- */
  let pside = 'fh';
  function startPractice() {
    audio(); E.reset(1); E.setupPractice(pside); pr.on = true; pr.n = 0; pr.hit = 0; pr.ok = 0; pr.pending = false;
    ui.style.display = 'none'; $('lab').hidden = true; $('pbar').hidden = false; msg = ''; msgT = 0; flashT = 0;
    $('pShot').textContent = 'La machine envoie la première balle…'; $('pRes').textContent = ''; $('pCount').textContent = '';
    document.querySelectorAll('#pSide button').forEach(b => b.classList.toggle('on', b.dataset.s === pside));
  }
  function stopPractice() { pr.on = false; $('pbar').hidden = true; E.reset(1); showMenu('Tennis swipe', 'Un vrai match : tu te déplaces sur tout le terrain, tu sers en diagonale, et tu joues 15, 30, 40. Premier à 3 jeux.'); }
  $('labMachine').addEventListener('click', startPractice);
  $('pStop').addEventListener('click', stopPractice);
  $('pLab').addEventListener('click', () => { $('lab').hidden = false; });
  document.querySelectorAll('#pSide button').forEach(b => b.addEventListener('click', () => {
    pside = b.dataset.s; E.setMachineSide(pside);
    document.querySelectorAll('#pSide button').forEach(x => x.classList.toggle('on', x === b));
  }));
  const sc = $('scope'), sx = sc.getContext('2d');
  function drawScope() {
    const w = sc.width, h = sc.height, now = performance.now();
    sx.clearRect(0, 0, w, h); sx.fillStyle = '#0b1b2b'; sx.fillRect(0, 0, w, h);
    const Y = v => h - 6 - cl(v / 4, 0, 1) * (h - 12);
    sx.strokeStyle = '#334155'; sx.setLineDash([4, 4]);
    [1, det.o.minS].forEach(v => { sx.beginPath(); sx.moveTo(0, Y(v)); sx.lineTo(w, Y(v)); sx.stroke(); });
    sx.setLineDash([]); sx.strokeStyle = '#38bdf8'; sx.lineWidth = 2; sx.beginPath();
    hist.forEach((p, i) => { const x = w - (now - p.t) / 3000 * w; i ? sx.lineTo(x, Y(p.s)) : sx.moveTo(x, Y(p.s)); }); sx.stroke();
    hist.forEach(p => { if (p.sw) { const x = w - (now - p.t) / 3000 * w; sx.fillStyle = '#4ade80'; sx.fillRect(x - 2, 0, 4, h); } });
    $('labRead').textContent = 'accélération ' + lastA.toFixed(1) + ' m/s²   rotation ' + lastW.toFixed(0) + ' °/s\n' +
      (lastSw ? 'dernier swing : puissance ' + lastSw.power.toFixed(2) + ', balayage ' + lastSw.aim.toFixed(2) + ', montée ' + lastSw.lift.toFixed(2) : 'aucun swing détecté');
  }

  /* ---------- reprise après rechargement ---------- */
  const hot = window.claude && window.claude.hot;
  if (hot && hot.snapshot) hot.snapshot(() => ({ lv: E.level, g: E.games, p: E.pts, s: E.server, a: assist }));
  function boot(d) {
    d = d || {};
    if (d.g && (d.g[0] || d.g[1] || (d.p && (d.p[0] || d.p[1]))) && d.g[0] < 3 && d.g[1] < 3) {
      E.reset(d.lv | 0); E.games = d.g; E.pts = d.p || [0, 0]; E.server = d.s || 'p'; E.setupServe(); ui.style.display = 'none';
    }
    if (d.a === false) { assist = false; $('bAuto').textContent = 'Course auto : non'; }
  }
  if (hot && hot.ready) hot.ready(boot); else boot({});

  /* ---------- boucle ---------- */
  let last = performance.now(), lastLab = 0;
  function frame(now) {
    const dt = Math.min(0.033, (now - last) / 1000); last = now;
    cd -= dt; if (msgT > 0 && !(E.state === 'serve' && E.server === 'p')) msgT -= dt; if (flashT > 0) flashT -= dt;
    if (ui.style.display === 'none') E.update(dt, input());
    handleEvents(); render();
    if (!$('lab').hidden && now - lastLab > 90) { lastLab = now; drawScope(); $('wmStatus').textContent = wm.state(); }
    requestAnimationFrame(frame);
  }
  requestAnimationFrame(frame);
})();
