/* ski.js - mini-jeu de slalom pixel art. window.SkiGame.mount(container, opts) -> { destroy() } */
(function () {
  'use strict';
  var W = 320, H = 180, SY = 50, DURATION = 45;
  var C = { bg: '#0c1320', panel: '#16223a', accent: '#ffd23f', text: '#eaf0f8', snow: '#eef4fa', snow2: '#d6e4f1', snow3: '#ffffff',
    red: '#e63946', blue: '#3a86ff', forest: '#16301f', pine: '#1f6b3a', pineL: '#2f8f4e', trunk: '#6b4226', rock: '#7b8794', rockD: '#56606b', rockL: '#a3adb8' };
  var FONT = '"Pixelify Sans", monospace';

  function hash(n) { n = Math.imul(n ^ 61, 0x45d9f3b); n ^= n >>> 16; n = Math.imul(n, 0x45d9f3b); return ((n ^ (n >>> 16)) >>> 0) / 4294967296; }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function rnd(a, b) { return a + Math.random() * (b - a); }

  function mount(container, opts) {
    opts = opts || {};
    var duration = opts.duration > 0 ? opts.duration : DURATION;
    var cv = document.createElement('canvas');
    cv.width = W; cv.height = H; cv.tabIndex = 0;
    cv.setAttribute('aria-label', 'Mini-jeu de ski : slalom');
    cv.style.cssText = 'display:block;width:100%;max-width:100%;height:auto;aspect-ratio:16/9;image-rendering:pixelated;image-rendering:crisp-edges;image-rendering:pixelated;touch-action:none;background:' + C.bg + ';outline:none;border-radius:4px;cursor:default;user-select:none;-webkit-user-select:none';
    container.appendChild(cv);
    var ctx = cv.getContext('2d');
    ctx.imageSmoothingEnabled = false;

    var scene = 'start', raf = 0, last = 0, destroyed = false, ended = false;
    var left = false, right = false, ptrX = null, hoverBtn = false;
    var g; // game state
    var idleCam = 0;
    var btn = { x: 110, y: 130, w: 100, h: 26 };

    function reset() {
      g = { t: 0, cam: 0, spd: 60, x: W / 2, vx: 0, tilt: 0, stun: 0, combo: 0, maxCombo: 0, gates: 0, missed: 0, coins: 0,
        obs: [], gts: [], parts: [], trail: [], texts: [], nextGate: 150, nextObs: 60, lastCx: W / 2, shake: 0, flash: 0, trailT: 0 };
      spawn();
    }

    function spawn() {
      var limit = g.cam + (H - SY) + 50;
      while (g.nextGate < limit) {
        var p = g.t / duration;
        var w = 72 - 26 * Math.min(1, p + g.gates / 80);
        var cx = clamp(g.lastCx + rnd(-75, 75), 50 + w / 2, W - 50 - w / 2);
        g.lastCx = cx;
        var gt = { y: g.nextGate, cx: cx, w: w, done: false, ok: false };
        g.gts.push(gt);
        g.obs = g.obs.filter(function (o) { return !(Math.abs(o.y - gt.y) < 18 && o.x > cx - w / 2 - 10 && o.x < cx + w / 2 + 10); });
        g.nextGate += rnd(78, 110) - 14 * Math.min(1, p);
      }
      while (g.nextObs < limit) {
        var ox = rnd(26, W - 26), oy = g.nextObs, bad = false;
        for (var i = 0; i < g.gts.length; i++) {
          var q = g.gts[i];
          if (Math.abs(q.y - oy) < 18 && ox > q.cx - q.w / 2 - 10 && ox < q.cx + q.w / 2 + 10) { bad = true; break; }
        }
        if (!bad) g.obs.push({ x: ox, y: oy, type: Math.random() < 0.7 ? 'tree' : 'rock', hit: false, v: (Math.random() * 3) | 0 });
        g.nextObs += rnd(20, 38) - 8 * (g.t / duration);
      }
    }

    function burst(x, wy, n, col, sp) {
      for (var i = 0; i < n; i++) {
        var a = Math.random() * Math.PI * 2, s = rnd(10, sp || 50);
        g.parts.push({ x: x, y: wy, vx: Math.cos(a) * s, vy: Math.sin(a) * s * 0.6 - 10, life: rnd(0.3, 0.7), max: 0.7, c: col });
      }
    }
    function text(x, wy, s, col) { g.texts.push({ x: x, y: wy, s: s, c: col, life: 0.9 }); }

    function startGame() {
      reset(); scene = 'play'; ended = false; ptrX = ptrX; left = right = false;
      try { cv.focus({ preventScroll: true }); } catch (e) {}
    }

    function finish() {
      scene = 'result';
      var dist = Math.floor(g.cam / 5);
      var coins = g.gates * 3 + Math.floor(dist / 60) + Math.min(10, g.maxCombo);
      coins = Math.max(0, Math.min(120, Math.floor(coins)));
      g.coins = coins; g.dist = dist;
      if (!ended) {
        ended = true;
        try { if (typeof opts.onEnd === 'function') opts.onEnd({ distance: dist, gates: g.gates, coins: coins }); } catch (e) { setTimeout(function () { throw e; }); }
      }
    }

    /* ---------- update ---------- */
    function update(dt) {
      if (scene !== 'play') { idleCam += 40 * dt; if (!g) reset(); return; }
      g.t += dt;
      if (g.t >= duration) { g.t = duration; finish(); return; }
      var p = g.t / duration;
      var target = 70 + 75 * p + Math.min(g.combo, 8) * 4;
      if (g.stun > 0) { g.stun -= dt; target *= 0.5; }
      g.spd += (target - g.spd) * Math.min(1, dt * 1.6);
      g.cam += g.spd * dt;

      var dir = 0;
      if (left || right) dir = (right ? 1 : 0) - (left ? 1 : 0);
      else if (ptrX !== null) dir = clamp((ptrX - g.x) / 10, -1, 1);
      var ctl = g.stun > 0 ? 0.35 : 1;
      var maxV = (105 + g.spd * 0.35) * ctl;
      g.vx += (dir * maxV - g.vx) * Math.min(1, dt * 9);
      g.x = clamp(g.x + g.vx * dt, 22, W - 22);
      g.tilt += (clamp(g.vx / 140, -1, 1) - g.tilt) * Math.min(1, dt * 12);

      spawn();

      // portes
      for (var i = 0; i < g.gts.length; i++) {
        var gt = g.gts[i];
        if (!gt.done && gt.y <= g.cam) {
          gt.done = true;
          if (Math.abs(g.x - gt.cx) < gt.w / 2 - 1) {
            gt.ok = true; g.gates++; g.combo++; g.maxCombo = Math.max(g.maxCombo, g.combo);
            g.spd += 6; g.flash = 0.12;
            text(g.x, g.cam, g.combo > 1 ? '+1  x' + g.combo : '+1', C.accent);
            burst(gt.cx - gt.w / 2, gt.y, 6, C.red, 40); burst(gt.cx + gt.w / 2, gt.y, 6, C.blue, 40);
          } else {
            g.combo = 0; g.spd *= 0.88;
            text(g.x, g.cam, 'Raté !', '#ff6b6b');
          }
        }
      }
      // collisions
      for (var j = 0; j < g.obs.length; j++) {
        var o = g.obs[j];
        if (o.hit) continue;
        var dy = o.y - g.cam, r = o.type === 'tree' ? 7 : 8;
        if (dy > -4 && dy < 5 && Math.abs(o.x - g.x) < r) {
          o.hit = true; g.stun = 0.9; g.combo = 0; g.spd *= 0.45; g.shake = 0.25;
          burst(g.x, g.cam, 16, C.snow3, 70);
          if (o.type === 'rock') burst(g.x, g.cam, 6, C.rock, 50);
          text(g.x, g.cam, 'Aïe !', '#ff6b6b');
        }
      }
      g.obs = g.obs.filter(function (o) { return o.y > g.cam - SY - 30; });
      g.gts = g.gts.filter(function (o) { return o.y > g.cam - SY - 30; });

      // traînée + particules
      g.trailT -= dt;
      if (g.trailT <= 0) {
        g.trailT = 0.025;
        g.trail.push({ x: g.x - 2 + g.tilt * -1, y: g.cam + 4, l: 1 }, { x: g.x + 2 + g.tilt * -1, y: g.cam + 4, l: 1 });
        if (Math.random() < 0.6) g.parts.push({ x: g.x + rnd(-3, 3), y: g.cam + 5, vx: rnd(-14, 14) - g.vx * 0.15, vy: rnd(-4, 8), life: rnd(0.2, 0.45), max: 0.45, c: C.snow3 });
      }
      for (var k = g.trail.length - 1; k >= 0; k--) { g.trail[k].l -= dt * 0.7; if (g.trail[k].l <= 0) g.trail.splice(k, 1); }
      for (var m = g.parts.length - 1; m >= 0; m--) {
        var q = g.parts[m]; q.life -= dt;
        if (q.life <= 0) { g.parts.splice(m, 1); continue; }
        q.x += q.vx * dt; q.y += q.vy * dt; q.vx *= 0.96;
      }
      for (var n = g.texts.length - 1; n >= 0; n--) { g.texts[n].life -= dt; g.texts[n].y -= 18 * dt; if (g.texts[n].life <= 0) g.texts.splice(n, 1); }
      if (g.shake > 0) g.shake -= dt;
      if (g.flash > 0) g.flash -= dt;
    }

    /* ---------- dessin ---------- */
    function R(c, x, y, w, h) { ctx.fillStyle = c; ctx.fillRect(Math.round(x), Math.round(y), w, h); }
    function T(s, x, y, size, col, align, shadow) {
      ctx.font = size + 'px ' + FONT; ctx.textAlign = align || 'left'; ctx.textBaseline = 'top';
      if (shadow !== false) { ctx.fillStyle = C.bg; ctx.fillText(s, Math.round(x) + 1, Math.round(y) + 1); }
      ctx.fillStyle = col || C.text; ctx.fillText(s, Math.round(x), Math.round(y));
    }
    function tree(x, y, snow) {
      x = Math.round(x); y = Math.round(y);
      R('rgba(60,90,120,0.25)', x - 6, y - 2, 12, 3);
      R(C.trunk, x - 1, y - 3, 3, 4);
      var tiers = [[-17, 4], [-13, 8], [-9, 12], [-5, 14]];
      for (var i = 0; i < tiers.length; i++) {
        var t = tiers[i], w = t[1], ty = y + t[0];
        R(C.pine, x - w / 2, ty, w, 5);
        R(C.pineL, x - w / 2, ty + 1, 2, 3);
        if (snow !== false) R(C.snow3, x - w / 2 + 1, ty, w - 2, 1);
      }
    }
    function rock(x, y, v) {
      x = Math.round(x); y = Math.round(y);
      R('rgba(60,90,120,0.25)', x - 8, y - 1, 16, 3);
      R(C.rockD, x - 7, y - 5, 14, 6);
      R(C.rock, x - 6, y - 8, 12, 7);
      R(C.rockL, x - 5, y - 8, 5, 2);
      R(C.snow3, x - 3, y - 9, 6, 2);
      if (v === 1) R(C.rockD, x + 1, y - 5, 3, 2);
    }
    function pole(x, y, col, ok, done) {
      x = Math.round(x); y = Math.round(y);
      R('rgba(60,90,120,0.25)', x - 1, y - 1, 5, 2);
      R(col, x - 1, y - 11, 3, 11);
      R(C.snow3, x - 1, y - 11, 3, 2);
      R('rgba(255,255,255,0.45)', x - 1, y - 11, 1, 11);
    }
    function skier(x, y, tilt, stun) {
      x = Math.round(x); y = Math.round(y);
      if (stun > 0 && Math.floor(stun * 14) % 2 === 0) ctx.globalAlpha = 0.45;
      var s = Math.round(tilt * 3);
      R('rgba(60,90,120,0.3)', x - 4, y + 5, 9, 3);
      for (var i = 0; i < 12; i++) { // skis
        var o = Math.round(tilt * i * 0.25);
        R('#c0392b', x - 4 + o, y - 4 + i, 2, 1);
        R('#c0392b', x + 2 + o, y - 4 + i, 2, 1);
      }
      R('#222c3d', x - 4 + s, y + 6, 2, 1); R('#222c3d', x + 2 + s, y + 6, 2, 1);
      R('#1b2a4a', x - 2 + Math.round(tilt), y - 2, 5, 6);    // jambes/corps
      R(C.blue, x - 3 + Math.round(tilt * 1.5), y - 6, 7, 6); // veste
      R('#7fb2ff', x - 3 + Math.round(tilt * 1.5), y - 6, 2, 3);
      R('#f2c9a0', x - 1 + Math.round(tilt * 2), y - 9, 3, 3); // tête
      R(C.accent, x - 2 + Math.round(tilt * 2), y - 10, 5, 2); // casque
      R('#444', x - 5 + Math.round(tilt * 2), y - 5, 1, 7);    // bâtons
      R('#444', x + 5 + Math.round(tilt * 2), y - 5, 1, 7);
      ctx.globalAlpha = 1;
    }

    function drawWorld(cam, live) {
      // fond neige
      R(C.snow, 0, 0, W, H);
      var r0 = Math.floor((cam - SY) / 10) - 1, rows = Math.ceil(H / 10) + 3;
      for (var r = r0; r < r0 + rows; r++) {
        for (var k = 0; k < 3; k++) {
          var sx = 20 + hash(r * 7 + k) * 280, sy = r * 10 + hash(r * 13 + k) * 10 - cam + SY;
          R(k === 0 ? C.snow3 : C.snow2, sx, sy, k === 2 ? 3 : 2, 1);
        }
      }
      // forêt latérale (parallaxe 0,7)
      var pc = cam * 0.7;
      R(C.forest, 0, 0, 20, H); R(C.forest, W - 20, 0, 20, H);
      R('#0f2418', 0, 0, 6, H); R('#0f2418', W - 6, 0, 6, H);
      R('#d6e4f1', 20, 0, 1, H); R('#d6e4f1', W - 21, 0, 1, H);
      var q0 = Math.floor((pc - SY) / 22) - 1;
      for (var q = q0; q < q0 + Math.ceil(H / 22) + 3; q++) {
        var ty = q * 22 + hash(q * 5) * 10 - pc + SY;
        tree(8 + hash(q * 3) * 8, ty, true);
        tree(W - 8 - hash(q * 11) * 8, ty + 11, true);
      }
      if (!live) return;
      // traînée
      for (var i = 0; i < g.trail.length; i++) {
        var t = g.trail[i];
        R(t.l > 0.5 ? '#b9cde0' : '#cfdeec', t.x, t.y - cam + SY, 1, 2);
      }
      // objets triés
      var list = [];
      g.gts.forEach(function (gt) { list.push({ y: gt.y, k: 'g', o: gt }); });
      g.obs.forEach(function (o) { list.push({ y: o.y, k: 'o', o: o }); });
      list.sort(function (a, b) { return a.y - b.y; });
      var drawnSkier = false;
      function drawItem(it) {
        var sy = it.y - cam + SY;
        if (it.k === 'g') {
          var gt = it.o, a = gt.cx - gt.w / 2, b = gt.cx + gt.w / 2;
          if (!gt.done) { for (var d = a + 3; d < b - 1; d += 4) R('rgba(58,134,255,0.35)', d, sy - 1, 2, 1); }
          else if (gt.ok) { R('rgba(255,210,63,0.6)', a, sy - 1, b - a, 1); }
          pole(a, sy, C.red); pole(b, sy, C.blue);
        } else if (it.o.type === 'tree') tree(it.o.x, sy);
        else rock(it.o.x, sy, it.o.v);
      }
      var sx = g.shake > 0 ? (Math.random() * 2 - 1) * 2 : 0;
      for (var n = 0; n < list.length; n++) {
        if (!drawnSkier && list[n].y > cam) { skier(g.x + sx, SY, g.tilt, g.stun); drawnSkier = true; }
        drawItem(list[n]);
      }
      if (!drawnSkier) skier(g.x + sx, SY, g.tilt, g.stun);
      // particules
      for (var m = 0; m < g.parts.length; m++) {
        var pp = g.parts[m];
        ctx.globalAlpha = clamp(pp.life / pp.max * 1.5, 0, 1);
        R(pp.c, pp.x, pp.y - cam + SY, 2, 2);
      }
      ctx.globalAlpha = 1;
      for (var z = 0; z < g.texts.length; z++) {
        var tx = g.texts[z]; ctx.globalAlpha = clamp(tx.life * 2, 0, 1);
        T(tx.s, tx.x, tx.y - cam + SY - 16, 10, tx.c, 'center');
      }
      ctx.globalAlpha = 1;
      if (g.flash > 0) { ctx.fillStyle = 'rgba(255,210,63,' + (g.flash * 1.2) + ')'; ctx.fillRect(0, 0, W, H); }
    }

    function hud() {
      R('rgba(22,34,58,0.88)', 0, 0, W, 14);
      R(C.accent, 0, 14, W, 1);
      var left = Math.max(0, Math.ceil(duration - g.t));
      T('Temps ' + left + 's', 6, 2, 10, left <= 8 ? '#ff6b6b' : C.text);
      T('Portes ' + g.gates, 84, 2, 10, C.text);
      T(Math.round(g.spd * 0.4) + ' km/h', 160, 2, 10, C.text);
      if (g.combo > 1) T('Combo x' + g.combo, W - 6, 2, 10, C.accent, 'right');
      else T(Math.floor(g.cam / 5) + ' m', W - 6, 2, 10, C.text, 'right');
      // barre de temps
      R(C.panel, 0, H - 3, W, 3); R(C.accent, 0, H - 3, W * (g.t / duration), 3);
    }

    function button(label) {
      var col = hoverBtn ? '#ffe27a' : C.accent;
      R(C.bg, btn.x - 1, btn.y - 1, btn.w + 2, btn.h + 2);
      R(col, btn.x, btn.y, btn.w, btn.h);
      R('rgba(0,0,0,0.18)', btn.x, btn.y + btn.h - 3, btn.w, 3);
      T(label, btn.x + btn.w / 2, btn.y + 7, 12, C.bg, 'center', false);
    }
    function panel(x, y, w, h) {
      R(C.bg, x - 2, y - 2, w + 4, h + 4); R(C.panel, x, y, w, h); R(C.accent, x, y, w, 2);
    }

    function render() {
      ctx.imageSmoothingEnabled = false;
      if (scene === 'start') {
        drawWorld(idleCam, false);
        panel(40, 22, 240, 150);
        T('SLALOM', W / 2, 32, 24, C.accent, 'center');
        T('Passe entre les piquets rouge et bleu', W / 2, 66, 10, C.text, 'center');
        T('pour enchaîner le combo.', W / 2, 79, 10, C.text, 'center');
        T('Évite sapins et rochers.', W / 2, 92, 10, C.text, 'center');
        T('Flèches / Q-D / A-D  ou  glisse au doigt', W / 2, 108, 8, '#9fb3cc', 'center');
        button('Partir');
        skier(W / 2, 118, Math.sin(idleCam / 25) * 0.6, 0);
        return;
      }
      drawWorld(g.cam, true);
      if (scene === 'play') { hud(); return; }
      // résultat
      ctx.fillStyle = 'rgba(12,19,32,0.55)'; ctx.fillRect(0, 0, W, H);
      panel(50, 14, 220, 152);
      T('Terminé !', W / 2, 22, 20, C.accent, 'center');
      T('Distance', 76, 56, 10, '#9fb3cc'); T(g.dist + ' m', 244, 56, 10, C.text, 'right');
      T('Portes passées', 76, 70, 10, '#9fb3cc'); T(String(g.gates), 244, 70, 10, C.text, 'right');
      T('Meilleur combo', 76, 84, 10, '#9fb3cc'); T('x' + g.maxCombo, 244, 84, 10, C.text, 'right');
      R(C.accent, 76, 100, 168, 1);
      T('Pièces gagnées', 76, 106, 12, C.text); T('+' + g.coins, 244, 106, 12, C.accent, 'right');
      button('Rejouer');
    }

    function frame(ts) {
      if (destroyed) return;
      raf = requestAnimationFrame(frame);
      var dt = last ? Math.min(0.05, (ts - last) / 1000) : 0.016;
      last = ts;
      try { update(dt); render(); } catch (e) { console.error(e); }
    }

    /* ---------- entrées ---------- */
    function toLogical(e) {
      var r = cv.getBoundingClientRect();
      return { x: (e.clientX - r.left) / r.width * W, y: (e.clientY - r.top) / r.height * H };
    }
    function inBtn(p) { return p.x >= btn.x && p.x <= btn.x + btn.w && p.y >= btn.y && p.y <= btn.y + btn.h; }
    function onDown(e) {
      var p = toLogical(e);
      if (scene !== 'play') { if (inBtn(p)) startGame(); return; }
      ptrX = p.x;
      if (e.pointerType !== 'mouse') { try { cv.setPointerCapture(e.pointerId); } catch (x) {} }
    }
    function onMove(e) {
      var p = toLogical(e);
      if (scene === 'play') { if (e.pointerType === 'mouse' || e.buttons || ptrX !== null) ptrX = p.x; }
      else { hoverBtn = inBtn(p); cv.style.cursor = hoverBtn ? 'pointer' : 'default'; }
    }
    function onUp(e) { if (e.pointerType !== 'mouse') ptrX = null; }
    function onLeave() { ptrX = null; hoverBtn = false; }
    function onKey(e, down) {
      if (destroyed || e.ctrlKey || e.metaKey || e.altKey) return;
      var k = e.key, used = true;
      if (k === 'ArrowLeft' || k === 'a' || k === 'A' || k === 'q' || k === 'Q') left = down;
      else if (k === 'ArrowRight' || k === 'd' || k === 'D') right = down;
      else if (k === ' ' || k === 'Enter' || k === 'Spacebar') {
        if (down && scene !== 'play' && document.activeElement === cv) { startGame(); e.preventDefault(); return; }
        used = scene === 'play';
      } else if (k === 'ArrowUp' || k === 'ArrowDown') used = scene === 'play';
      else return;
      if (used && scene === 'play') e.preventDefault();
    }
    function kd(e) { onKey(e, true); }
    function ku(e) { onKey(e, false); }
    function blur() { left = right = false; }

    cv.addEventListener('pointerdown', onDown);
    cv.addEventListener('pointermove', onMove);
    cv.addEventListener('pointerup', onUp);
    cv.addEventListener('pointercancel', onUp);
    cv.addEventListener('pointerleave', onLeave);
    window.addEventListener('keydown', kd);
    window.addEventListener('keyup', ku);
    window.addEventListener('blur', blur);

    reset();
    raf = requestAnimationFrame(frame);

    return {
      destroy: function () {
        if (destroyed) return;
        destroyed = true;
        cancelAnimationFrame(raf);
        cv.removeEventListener('pointerdown', onDown);
        cv.removeEventListener('pointermove', onMove);
        cv.removeEventListener('pointerup', onUp);
        cv.removeEventListener('pointercancel', onUp);
        cv.removeEventListener('pointerleave', onLeave);
        window.removeEventListener('keydown', kd);
        window.removeEventListener('keyup', ku);
        window.removeEventListener('blur', blur);
        if (cv.parentNode) cv.parentNode.removeChild(cv);
      }
    };
  }

  window.SkiGame = { mount: mount };
})();
