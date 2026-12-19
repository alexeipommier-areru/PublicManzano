/* wiimote.js : manette Wii (avec Wii Motion Plus) via WebHID, pour Chrome ou Edge sur ordinateur.
 *
 * Protocole (voir WiiBrew) :
 *  - on active le Motion Plus en écrivant 0x04 à l'adresse 0xA600FE (rapport de sortie 0x16) ;
 *  - on demande le mode de rapport 0x35 (boutons + accéléromètre + 16 octets d'extension), en continu (0x12) ;
 *  - dans ce mode, les 6 premiers octets d'extension sont le gyroscope : yaw, roll, pitch sur 14 bits chacun,
 *    avec un bit « lent » par axe (échelle fine pour les petits mouvements, large pour les gros).
 * Sortie : des échantillons { t, a (m/s², sans gravité), w (°/s), up } comme ceux du téléphone,
 * à donner tels quels au SwingDetector.
 */
(function (root) {
  'use strict';
  const VENDOR = 0x057e, PRODUCTS = [0x0306, 0x0330];
  const G = 9.81, ONE_G = 26, SLOW = 18.6, FAST = 4.1;

  /* rapport d'entrée 0x35 -> { buttons, acc[3] (octets bruts), mp, gyro } ; null si autre rapport */
  function parse(reportId, d) {
    if (reportId !== 0x35 || !d || d.length < 21) return null;
    const b0 = d[0], b1 = d[1];
    const buttons = {
      left: !!(b0 & 1), right: !!(b0 & 2), down: !!(b0 & 4), up: !!(b0 & 8), plus: !!(b0 & 16),
      two: !!(b1 & 1), one: !!(b1 & 2), b: !!(b1 & 4), a: !!(b1 & 8), minus: !!(b1 & 16), home: !!(b1 & 128)
    };
    const e = [d[5], d[6], d[7], d[8], d[9], d[10]];
    const mp = (e[5] & 3) === 2;                     // bit 1 à 1, bit 0 à 0 : données Motion Plus
    const out = { buttons, acc: [d[2], d[3], d[4]], mp, gyro: null };
    if (mp) {
      out.gyro = {
        yaw: ((e[3] >> 2) << 8) | e[0], roll: ((e[4] >> 2) << 8) | e[1], pitch: ((e[5] >> 2) << 8) | e[2],
        slowYaw: !!(e[3] & 2), slowPitch: !!(e[3] & 1), slowRoll: !!(e[4] & 2)
      };
    }
    return out;
  }

  /* trame -> échantillon : retire la gravité, convertit le gyro en °/s, recale le zéro du gyro au repos */
  class Pipeline {
    constructor() { this.g = null; this.bias = null; }
    feed(f, t) {
      const ag = f.acc.map(v => (v - 128) / ONE_G * G);
      this.g = this.g ? this.g.map((v, i) => v + (ag[i] - v) * 0.03) : ag.slice();
      const a = ag.map((v, i) => v - this.g[i]);
      const n = Math.hypot(this.g[0], this.g[1], this.g[2]) || 1;
      const up = this.g.map(v => v / n);
      let w = [0, 0, 0];
      if (f.mp) {
        const q = f.gyro;
        /* [pitch, roll, yaw] : même ordre que les axes x, y, z de l'accéléromètre */
        const raw = [[q.pitch, q.slowPitch], [q.roll, q.slowRoll], [q.yaw, q.slowYaw]].map(r => (r[0] - 8192) / (r[1] ? SLOW : FAST));
        const allSlow = q.slowPitch && q.slowRoll && q.slowYaw;
        if (!this.bias) this.bias = allSlow ? raw.slice() : [0, 0, 0];
        else if (allSlow && Math.hypot(raw[0] - this.bias[0], raw[1] - this.bias[1], raw[2] - this.bias[2]) < 8) {
          for (let i = 0; i < 3; i++) this.bias[i] += (raw[i] - this.bias[i]) * 0.02;
        }
        w = raw.map((v, i) => v - this.bias[i]);
      }
      return { t, a, w, up, mp: f.mp };
    }
  }

  const sleep = ms => new Promise(r => setTimeout(r, ms));
  const isWii = d => d.vendorId === VENDOR && PRODUCTS.includes(d.productId);

  class Wiimote {
    constructor() {
      this.dev = null; this.pipe = new Pipeline(); this.onSample = null; this.onButtons = null; this.onState = null;
      this.frames = 0; this.mpFrames = 0; this.buttons = {}; this.lastStatus = 0; this.err = '';
    }
    static supported() { return typeof navigator !== 'undefined' && !!navigator.hid; }
    get connected() { return !!(this.dev && this.dev.opened); }
    state() {
      if (!Wiimote.supported()) return 'Wiimote : il faut Chrome ou Edge sur un ordinateur (pas de WebHID ici).';
      if (this.err) return this.err;
      if (!this.dev) return 'Wiimote non connectée.';
      if (!this.frames) return 'Wiimote ouverte, en attente des données…';
      if (!this.mpFrames) return 'Wiimote connectée, mais aucun Motion Plus détecté : seul l’accéléromètre sert (pas d’angle).';
      return 'Wiimote connectée, Motion Plus actif (' + this.frames + ' trames).';
    }
    async connect() {
      this.err = '';
      try {
        const ds = await navigator.hid.requestDevice({ filters: PRODUCTS.map(p => ({ vendorId: VENDOR, productId: p })) });
        if (!ds.length) { this.err = 'Aucune manette choisie. Appuie sur 1 + 2, associe-la en Bluetooth, puis réessaie.'; return false; }
        await this.attach(ds[0]); return true;
      } catch (e) { this.err = 'Connexion impossible : ' + (e && e.message || e); return false; }
    }
    async auto() {
      if (!Wiimote.supported()) return;
      try { const d = (await navigator.hid.getDevices()).find(isWii); if (d) await this.attach(d); } catch (_) { }
      navigator.hid.addEventListener('disconnect', ev => { if (ev.device === this.dev) { this.dev = null; this.frames = 0; this.mpFrames = 0; } });
    }
    async attach(d) {
      this.dev = d; this.frames = 0; this.mpFrames = 0; this.pipe = new Pipeline();
      if (!d.opened) await d.open();
      d.addEventListener('inputreport', e => this.onReport(e));
      await this.init();
    }
    send(id, bytes) { return this.dev.sendReport(id, new Uint8Array(bytes)); }
    async init() {
      await this.send(0x11, [0x10]);                                              // LED 1
      await this.send(0x16, [0x04, 0xA6, 0x00, 0xFE, 0x01, 0x04].concat(new Array(15).fill(0))); // active le Motion Plus
      await sleep(250);
      await this.send(0x12, [0x04, 0x35]);                                        // rapports continus, mode 0x35
    }
    onReport(e) {
      const d = new Uint8Array(e.data.buffer, e.data.byteOffset, e.data.byteLength);
      if (e.reportId === 0x20) {                                                  // état : le mode de rapport est réinitialisé
        const now = performance.now();
        if (now - this.lastStatus > 300) { this.lastStatus = now; this.send(0x12, [0x04, 0x35]).catch(() => { }); }
        return;
      }
      const f = parse(e.reportId, d); if (!f) return;
      this.frames++; if (f.mp) this.mpFrames++;
      if (this.onButtons) { this.onButtons(f.buttons, this.buttons); }
      this.buttons = f.buttons;
      if (this.onSample) this.onSample(this.pipe.feed(f, (e.timeStamp || performance.now()) / 1000));
    }
    rumble(ms) {
      if (!this.connected) return;
      this.send(0x10, [1]).catch(() => { });
      setTimeout(() => { if (this.connected) this.send(0x10, [0]).catch(() => { }); }, ms || 80);
    }
  }

  root.Wiimote = Wiimote; root.WiimoteParse = parse; root.WiimotePipeline = Pipeline;
  if (typeof module !== 'undefined') module.exports = { Wiimote, parse, Pipeline };
})(typeof window !== 'undefined' ? window : globalThis);
