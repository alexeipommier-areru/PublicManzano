/* engine.js : règles et physique du tennis, sans aucun affichage (testable en Node).
 * Unités : mètres et secondes. Terrain de simple : x de -4.115 à 4.115, z de 0 (ligne de fond du joueur)
 * à 23.77 (ligne de fond de l'IA). Filet en z = 11.885, hauteur 0.914.
 */
(function (root) {
  'use strict';
  const NET_Z = 11.885, HW = 4.115, LEN = 23.77, G = 9.8, NET_H = 0.914, SB = 6.4;
  const cl = (v, a, b) => Math.max(a, Math.min(b, v));
  const LEVELS = [
    { speed: 4.2, err: 0.20, serveErr: 0.28, reach: 1.5, react: 0.35 },
    { speed: 5.2, err: 0.11, serveErr: 0.18, reach: 1.6, react: 0.22 },
    { speed: 6.2, err: 0.05, serveErr: 0.10, reach: 1.7, react: 0.12 }
  ];

  /* avance une balle de dt ; renvoie true si elle rebondit */
  function stepBall(s, dt) {
    s.x += s.vx * dt; s.z += s.vz * dt;
    s.vy -= G * dt; s.y += s.vy * dt;
    if (s.y <= 0) {
      const imp = -s.vy; s.y = 0;
      if (imp > 1.2) { s.vy = imp * 0.72; s.vx *= 0.88; s.vz *= 0.88; return true; }
      s.vy = 0; s.vx *= 0.98; s.vz *= 0.98;
    }
    return false;
  }

  class Engine {
    constructor() { this.ev = []; this.rnd = Math.random; this.reset(1); }
    emit(t, o) { this.ev.push(Object.assign({ t }, o || {})); }
    drain() { const e = this.ev; this.ev = []; return e; }

    reset(level) {
      this.level = level; this.L = LEVELS[level];
      this.pts = [0, 0]; this.games = [0, 0]; this.server = 'p'; this.serveFaults = 0;
      this.matchWinner = null; this.gameEnded = false; this.clock = 0;
      this.b = { x: 0, y: 1.9, z: 0, vx: 0, vy: 0, vz: 0, bounces: 0, last: 'p', serve: true, age: 0 };
      this.pl = { x: 0, z: -1, vx: 0, vz: 0, homeZ: -1, swingT: -1, dir: 1 };
      this.ai = { x: 0, z: LEN + 1, vx: 0, vz: 0, homeX: 0, homeZ: LEN + 1, swingT: -1, dir: 1, cool: 0 };
      this.pend = null; this.timer = 0; this.nextAct = 'next';
      this.setupServe();
    }

    /* carré de service visé par le service en cours */
    box() {
      const d = this.deuce; let x0, x1;
      if (this.server === 'p') { x0 = d ? -HW : 0; x1 = d ? 0 : HW; }
      else { x0 = d ? 0 : -HW; x1 = d ? HW : 0; }
      return this.server === 'p' ? { x0, x1, z0: NET_Z, z1: NET_Z + SB } : { x0, x1, z0: NET_Z - SB, z1: NET_Z };
    }

    setupServe() {
      const n = this.pts[0] + this.pts[1]; this.deuce = n % 2 === 0;
      const d = this.deuce, sv = this.server, b = this.b;
      this.state = 'serve'; this.pend = null;
      b.vx = b.vy = b.vz = 0; b.bounces = 0; b.last = sv; b.serve = true; b.age = 0;
      if (sv === 'p') { this.pl.x = d ? 1.5 : -1.5; this.pl.z = -1; this.ai.x = d ? -2 : 2; this.ai.z = LEN + 0.8; }
      else { this.ai.x = d ? -1.5 : 1.5; this.ai.z = LEN + 1; this.pl.x = d ? 2 : -2; this.pl.z = -0.8; }
      this.pl.vx = this.pl.vz = this.ai.vx = this.ai.vz = 0;
      this.pl.homeZ = this.pl.z; this.ai.homeX = this.ai.x; this.ai.homeZ = this.ai.z;
      this.timer = sv === 'a' ? 1.4 : 0;
      this.holdBall();
      this.emit('msg', {
        text: sv === 'p' ? (this.serveFaults ? 'Deuxième service : swipe !' : 'À toi de servir : swipe !') : 'Service adverse',
        dur: sv === 'p' ? 99 : 1.3
      });
    }
    holdBall() {
      const b = this.b, s = this.server === 'p' ? this.pl : this.ai, k = this.server === 'p' ? 1 : -1;
      b.x = s.x + 0.3 * k; b.z = s.z + 0.5 * k; b.y = 1.9 + 0.05 * Math.sin(this.clock * 5);
    }

    /* ---------- mise à jour ---------- */
    update(dt, inp) {
      inp = inp || {}; this.clock += dt;
      const P = this.pl, A = this.ai;
      if (P.swingT >= 0) { P.swingT += dt; if (P.swingT > 0.32) P.swingT = -1; }
      if (A.swingT >= 0) { A.swingT += dt; if (A.swingT > 0.32) A.swingT = -1; }
      if (this.state === 'over') return;
      this.movePlayer(dt, inp);
      this.moveAI(dt);
      if (this.state === 'serve') {
        this.holdBall();
        if (this.server === 'a') { this.timer -= dt; if (this.timer <= 0) this.aiServe(); }
      } else if (this.state === 'rally') this.rally(dt);
      else if (this.state === 'point') { stepBall(this.b, dt); this.timer -= dt; if (this.timer <= 0) this.afterPoint(); }
    }

    movePlayer(dt, inp) {
      const P = this.pl, b = this.b, sp = 5.6;
      if (this.state === 'serve' && this.server === 'p') { P.vx = P.vz = 0; return; }
      let dx = 0, dz = 0;
      const mx = inp.moveX || 0, mz = inp.moveZ || 0;
      if (Math.hypot(mx, mz) > 0.12) { dx = mx * sp; dz = mz * sp; P.homeZ = cl(P.z, -3, NET_Z - 2.5); }
      else if (inp.assist !== false) {
        let tx = 0, tz = P.homeZ;
        if (this.state === 'rally' && b.last === 'a' && b.bounces < 2) {
          const c = this.predict('p'); if (c) { tx = c.x - 0.6; tz = c.z; }
        }
        const ex = tx - P.x, ez = tz - P.z, d = Math.hypot(ex, ez);
        if (d > 0.05) { const s = Math.min(sp, d * 6); dx = ex / d * s; dz = ez / d * s; }
      }
      const k = Math.min(1, 12 * dt);
      P.vx += (dx - P.vx) * k; P.vz += (dz - P.vz) * k;
      P.x = cl(P.x + P.vx * dt, -7.5, 7.5); P.z = cl(P.z + P.vz * dt, -5.5, NET_Z - 1.2);
    }

    moveAI(dt) {
      const A = this.ai, b = this.b, L = this.L; A.cool -= dt;
      if (this.state === 'serve') { A.vx = A.vz = 0; return; }
      let tx = A.homeX, tz = A.homeZ;
      if (this.state === 'rally' && b.last === 'p' && b.age > L.react && b.bounces < 2) {
        const c = this.predict('a'); if (c) { tx = c.x + 0.6; tz = c.z; }
      }
      tx = cl(tx, -7.5, 7.5); tz = cl(tz, NET_Z + 1.2, LEN + 5);
      const ex = tx - A.x, ez = tz - A.z, d = Math.hypot(ex, ez);
      let dx = 0, dz = 0;
      if (d > 0.05) { const s = Math.min(L.speed, d * 6); dx = ex / d * s; dz = ez / d * s; }
      const k = Math.min(1, 10 * dt);
      A.vx += (dx - A.vx) * k; A.vz += (dz - A.vz) * k;
      A.x += A.vx * dt; A.z += A.vz * dt;
    }

    /* où sera la balle quand elle repassera vers la taille de la hanche, côté 'p' ou 'a' */
    predict(side) {
      const b = this.b, s = { x: b.x, y: b.y, z: b.z, vx: b.vx, vy: b.vy, vz: b.vz };
      let n = b.bounces, best = null;
      for (let i = 0; i < 110; i++) {
        if (stepBall(s, 0.03)) n++;
        const own = side === 'p' ? s.z < NET_Z : s.z > NET_Z;
        if (!own) continue;
        best = { x: s.x, z: s.z };
        if (n >= 1 && s.vy <= 0 && s.y <= 1.15 && s.y > 0) return best;
        if (n >= 2) break;
      }
      return best;
    }

    canReach(who) {
      const b = this.b, P = who === 'p' ? this.pl : this.ai;
      if (b.last === who || b.serve || b.bounces >= 2) return false;
      if (who === 'p' && b.z > NET_Z + 0.5) return false;
      if (who === 'a' && b.z < NET_Z - 0.5) return false;
      if (b.y < 0.05 || b.y > 2.9) return false;
      return Math.hypot(b.x - P.x, b.z - P.z) < (who === 'p' ? 1.75 : this.L.reach);
    }

    /* ---------- échange ---------- */
    rally(dt) {
      const b = this.b, A = this.ai;
      for (let i = 0; i < 2 && this.state === 'rally'; i++) {
        const h = dt / 2, pz = b.z; b.age += h;
        const bounced = stepBall(b, h);
        if ((pz - NET_Z) * (b.z - NET_Z) < 0 && b.y < NET_H) {
          b.vx *= 0.2; b.vz *= -0.12; b.vy = Math.max(0, b.vy);
          this.fault(b.last, 'Filet'); break;
        }
        if (bounced) this.onBounce();
      }
      if (this.state !== 'rally') return;
      if (this.pend) {
        this.pend.age += dt;
        if (this.canReach('p')) { const s = this.pend.sw; this.pend = null; this.hitPlayer(s); }
        else if (this.pend.age > 0.22) this.pend = null;
      }
      if (this.state === 'rally' && b.last === 'p' && A.cool <= 0 && this.canReach('a') && (b.bounces >= 1 || A.z < NET_Z + 7)) this.aiHit();
      if (this.state !== 'rally') return;
      if (b.bounces >= 1) {
        if (b.last === 'p' && b.z > LEN + 8) this.endPoint('p', 'Point pour toi !');
        else if (b.last === 'a' && b.z < -8) this.endPoint('a', 'Raté…');
        else if (Math.abs(b.x) > 16) this.endPoint(b.last, b.last === 'p' ? 'Point pour toi !' : 'Point adverse');
      }
      if (this.state === 'rally' && b.age > 10) this.endPoint(b.last, b.last === 'p' ? 'Point pour toi !' : 'Point adverse');
    }

    onBounce() {
      const b = this.b; b.bounces++; this.emit('bounce', { x: b.x, z: b.z });
      if (b.bounces === 1) {
        const m = 0.04; let ok;
        if (b.serve) { const bx = this.box(); ok = b.x >= bx.x0 - m && b.x <= bx.x1 + m && b.z >= bx.z0 - m && b.z <= bx.z1 + m; }
        else { const side = b.last === 'p' ? b.z > NET_Z : b.z < NET_Z; ok = side && Math.abs(b.x) <= HW + m && b.z >= -m && b.z <= LEN + m; }
        if (!ok) { this.fault(b.last, b.serve ? 'Faute de service' : 'Dehors'); return; }
        b.serve = false;
      } else this.endPoint(b.last, b.last === 'p' ? 'Point pour toi !' : 'Raté…');
    }

    fault(who, why) {
      if (this.state !== 'rally') return;
      const b = this.b;
      if (b.serve && this.serveFaults < 1) {
        this.serveFaults++; this.state = 'point'; this.timer = 1.3; this.nextAct = 'retry';
        this.emit('fault', { text: 'Faute de service' }); return;
      }
      this.endPoint(who === 'p' ? 'a' : 'p', b.serve ? 'Double faute' : why);
    }

    endPoint(winner, why) {
      if (this.state !== 'rally') return;
      this.state = 'point'; this.timer = 1.7; this.nextAct = 'next';
      const w = winner === 'p' ? 0 : 1, o = 1 - w;
      this.pts[w]++;
      let msg = why || (winner === 'p' ? 'Point pour toi !' : 'Point adverse');
      if (this.pts[w] >= 4 && this.pts[w] - this.pts[o] >= 2) {
        this.games[w]++; this.pts = [0, 0]; this.gameEnded = true;
        msg = winner === 'p' ? 'Jeu pour toi !' : 'Jeu adverse';
        if (this.games[w] >= 3) { this.matchWinner = winner; msg = winner === 'p' ? 'Victoire !' : 'Défaite…'; }
      } else if (this.pts[0] >= 3 && this.pts[1] >= 3 && this.pts[0] === this.pts[1]) msg += ' · Égalité';
      this.emit('point', { winner, text: msg });
    }

    afterPoint() {
      if (this.nextAct === 'retry') { this.setupServe(); return; }
      if (this.matchWinner) { this.state = 'over'; this.emit('over', { winner: this.matchWinner }); return; }
      if (this.gameEnded) { this.server = this.server === 'p' ? 'a' : 'p'; this.gameEnded = false; }
      this.serveFaults = 0; this.setupServe();
    }

    /* ---------- frappes ---------- */
    launch(who, tx, tz, t) {
      const b = this.b;
      for (let k = 0; k < 30; k++) {
        const vz = (tz - b.z) / t, vy = (0.5 * G * t * t - b.y) / t, tn = (NET_Z - b.z) / (vz || 1e-6);
        if (tn > 0 && tn < t) { const yn = b.y + vy * tn - 0.5 * G * tn * tn; if (yn < NET_H + 0.18) { t += 0.04; continue; } }
        break;
      }
      b.vx = (tx - b.x) / t; b.vz = (tz - b.z) / t; b.vy = (0.5 * G * t * t - b.y) / t;
      b.bounces = 0; b.last = who; b.age = 0; b.serve = false;
    }

    /* swing du joueur : { power 0..1, aim -1..1 (gauche..droite), lift -1..1 (>0.55 = lob) } */
    swing(sw) {
      sw = { power: sw.power || 0, aim: sw.aim || 0, lift: sw.lift || 0 };
      const P = this.pl; P.swingT = 0; P.dir = sw.aim < 0 ? -1 : 1;
      if (this.state === 'serve' && this.server === 'p') { this.serveHit(sw); return true; }
      if (this.state !== 'rally') return false;
      if (this.canReach('p')) { this.hitPlayer(sw); return true; }
      this.pend = { sw, age: 0 }; return false;
    }

    hitPlayer(sw) {
      const b = this.b, P = this.pl, r = () => this.rnd() * 2 - 1;
      const d = Math.hypot(b.x - P.x, b.z - P.z);
      const q = cl(1 - Math.abs(d - 0.9) / 1.1 * 0.6 - Math.abs(b.y - 1) / 1.8 * 0.4, 0, 1);
      const pw = cl(sw.power, 0, 1), lob = sw.lift > 0.55;
      const tx = cl(sw.aim, -1, 1) * (HW - 0.4) + r() * (0.25 + (1 - q) * 1.5 + pw * 0.5);
      let tz, t;
      if (lob) { tz = LEN - 3.3 + r() * (1 + (1 - q) * 2); t = 1.55; }
      else { tz = NET_Z + 3.3 + pw * 8.1 + r() * (0.35 + (1 - q) * 2 + pw * 1); t = 1.15 - 0.5 * pw; }
      b.y = cl(b.y, 0.3, 2.9);
      this.launch('p', tx, tz, t);
      this.emit('hit', { who: 'p', power: pw, q });
      const side = b.x >= P.x ? 'coup droit' : 'revers';
      const kind = lob ? 'Lob de ' + side : (b.bounces === 0 ? 'Volée de ' : '') + (b.bounces === 0 ? side : side.charAt(0).toUpperCase() + side.slice(1));
      this.emit('flash', { text: kind + ' · ' + (q > 0.8 ? 'parfait !' : q > 0.5 ? 'bien' : 'limite'), side });
    }

    serveShot(who, lat01, pw, es) {
      const b = this.b, bx = this.box(), r = () => this.rnd() * 2 - 1, k = who === 'p' ? 1 : -1; es = es || 1;
      const tx = bx.x0 + 0.45 + lat01 * (bx.x1 - bx.x0 - 0.9) + r() * (0.15 + pw * 0.65) * es;
      const d = 1.9 + pw * 3.8 + r() * (0.25 + pw * 0.85) * es;
      this.launch(who, tx, NET_Z + k * d, 0.88 - 0.28 * pw);
      b.serve = true; b.last = who; this.state = 'rally';
    }
    serveHit(sw) {
      const b = this.b, P = this.pl, pw = cl(sw.power, 0, 1);
      b.x = P.x + 0.3; b.z = P.z + 0.5; b.y = 2.6;
      this.serveShot('p', (cl(sw.aim, -1, 1) + 1) / 2, pw);
      this.emit('clearmsg'); this.emit('hit', { who: 'p', power: pw, q: 1 }); this.emit('flash', { text: 'Service' });
    }
    aiServe() {
      const A = this.ai, b = this.b, first = this.serveFaults === 0;
      b.x = A.x - 0.3; b.z = A.z - 0.5; b.y = 2.6;
      const pw = first ? 0.6 + this.rnd() * 0.3 : 0.4 + this.rnd() * 0.2;
      this.serveShot('a', this.rnd(), pw, first && this.rnd() < this.L.serveErr ? 3.2 : 1);
      A.swingT = 0; A.dir = 1; this.emit('hit', { who: 'a', power: pw, q: 1 });
    }
    aiHit() {
      const b = this.b, A = this.ai, P = this.pl, L = this.L, r = () => this.rnd() * 2 - 1;
      const d = Math.hypot(b.x - A.x, b.z - A.z);
      const q = cl(1 - Math.abs(d - 0.9) / 1.1 * 0.6 - Math.abs(b.y - 1) / 1.8 * 0.4, 0, 1);
      let tx = cl(-P.x * 0.6 + r() * 3.2, -HW + 0.5, HW - 0.5), tz = NET_Z - (3.2 + this.rnd() * 7.6), t = 0.8 + this.rnd() * 0.35, lob = false;
      if (P.z > 5.5 && this.rnd() < 0.55) { tz = 1.8 + this.rnd() * 1.8; t = 1.5; lob = true; }
      if (this.rnd() < L.err * (1.5 - q)) { if (this.rnd() < 0.5) tz = -1 - this.rnd() * 2; else tx = (tx < 0 ? -1 : 1) * (HW + 0.7 + this.rnd()); }
      b.y = cl(b.y, 0.3, 2.9);
      this.launch('a', tx, tz, t);
      A.swingT = 0; A.dir = tx < 0 ? -1 : 1; A.cool = 0.5;
      A.homeZ = !lob && A.z < NET_Z + 8 ? NET_Z + 3.2 : LEN + 0.8; A.homeX = 0;
      this.emit('hit', { who: 'a', power: 0.6, q });
    }

    /* libellé du score d'un joueur : 0 15 30 40 Av */
    label(i) {
      const o = 1 - i, p = this.pts;
      if (p[i] >= 3 && p[o] >= 3) return p[i] === p[o] ? '40' : (p[i] > p[o] ? 'Av' : '40');
      return ['0', '15', '30', '40'][Math.min(p[i], 3)];
    }
  }

  root.Engine = Engine;
  root.TENNIS = { NET_Z, HW, LEN, G, NET_H, SB };
  if (typeof module !== 'undefined') module.exports = { Engine, stepBall, TENNIS: root.TENNIS };
})(typeof window !== 'undefined' ? window : globalThis);
