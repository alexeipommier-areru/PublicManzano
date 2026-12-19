/* motion.js : détection de swing à partir des capteurs du téléphone.
 *
 * Entrée  : des échantillons (temps, accélération linéaire m/s², rotation °/s, vecteur "haut").
 * Sortie  : un événement de swing { power 0..1, aim -1..1, lift -1..1 } émis au moment du pic.
 *
 * Principe :
 *  - score = max(|accel| / seuilA, |gyro| / seuilW). Au repos ~0, en marchant < 0.7, en swinguant 2 à 4.
 *  - le swing démarre quand score >= 1, et on suit le pic.
 *  - on émet quand le score retombe à 72 % du pic (quelques dizaines de ms après l'impact),
 *    donc la latence reste faible.
 *  - aim  = rotation cumulée autour de la verticale pendant le swing (balayage gauche / droite),
 *    sans dépendre de la façon dont on tient le téléphone.
 *  - lift = part de l’accélération qui monte (bas vers haut = lifté, très haut = lob, haut vers bas = slicé).
 *  - réarmement : il faut que le score retombe sous 0.6, plus un délai (évite de compter le retour de bras).
 */
(function (root) {
  'use strict';
  const cl = (v, a, b) => Math.max(a, Math.min(b, v));

  class SwingDetector {
    constructor(opts) {
      this.o = Object.assign({
        onA: 14,       // m/s²  : seuil d'accélération linéaire
        onW: 350,      // °/s   : seuil de rotation
        minS: 1.25,    // score minimum du pic pour valider un swing
        fullS: 3.2,    // score pour 100 % de puissance
        drop: 0.72,    // émission quand score < drop * pic
        cool: 0.55,    // s : délai de réarmement
        maxDur: 0.5,   // s : durée max d'un swing
        yawFull: 55,   // ° de balayage pour viser à fond
        dead: 0.12,    // zone morte de visée
        sens: 1,       // sensibilité globale (0.6 à 1.6)
        invAim: false,
        invLift: false
      }, opts || {});
      this.reset();
    }
    reset() {
      this.st = 0; this.armed = true; this.coolUntil = 0;
      this.pre = []; this.s = []; this.prevT = null; this.lastScore = 0;
    }
    feed(t, a, w, up) {
      const o = this.o;
      const dt = this.prevT == null ? 0 : cl(t - this.prevT, 0, 0.05);
      this.prevT = t;
      const am = Math.hypot(a[0], a[1], a[2]);
      const wm = Math.hypot(w[0], w[1], w[2]);
      const sc = Math.max(am / (o.onA / o.sens), wm / (o.onW / o.sens));
      this.lastScore = sc;
      const wup = w[0] * up[0] + w[1] * up[1] + w[2] * up[2];
      const aup = a[0] * up[0] + a[1] * up[1] + a[2] * up[2];
      const smp = { t, dt, sc, wup, aup, am, wm };

      if (this.st === 0) {
        this.pre.push(smp); if (this.pre.length > 6) this.pre.shift();
        if (!this.armed) { if (sc < 0.6 && t >= this.coolUntil) this.armed = true; return null; }
        if (sc < 1) return null;
        this.st = 1; this.s = this.pre.slice(); this.peak = sc; this.peakI = this.s.length - 1;
        this.t0 = t; this.s.push(smp);
        return null;
      }

      this.s.push(smp);
      if (sc > this.peak) { this.peak = sc; this.peakI = this.s.length - 1; }
      if (sc < this.peak * o.drop || t - this.t0 > o.maxDur) {
        this.st = 0; this.armed = false; this.coolUntil = t + o.cool; this.pre = [];
        if (this.peak < o.minS) return null;
        let yaw = 0, up_ = 0, tot = 0, pA = 0, pW = 0;
        for (let i = 0; i < this.s.length; i++) {
          const x = this.s[i];
          yaw += x.wup * x.dt;
          if (i <= this.peakI) { up_ += x.aup * x.dt; tot += x.am * x.dt; }
          if (x.am > pA) pA = x.am; if (x.wm > pW) pW = x.wm;
        }
        let aim = cl(-yaw / o.yawFull, -1, 1);
        if (Math.abs(aim) < o.dead) aim = 0;
        let lift = tot > 1e-6 ? cl(up_ / tot, -1, 1) : 0;
        if (o.invAim) aim = -aim;
        if (o.invLift) lift = -lift;
        const power = cl((this.peak - o.minS) / (o.fullS - o.minS), 0, 1);
        return { t, power, aim, lift, peak: this.peak, peakA: pA, peakW: pW, yaw };
      }
      return null;
    }
  }

  root.SwingDetector = SwingDetector;
  if (typeof module !== 'undefined') module.exports = { SwingDetector };
})(typeof window !== 'undefined' ? window : globalThis);
