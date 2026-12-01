(function () {
  /* ====== Carte fictive : projection unique, relief marin, rendu SVG ====== */
  const SC = 60, LM = 46, TM = 16, W = 640, H = 480, MW = 9.9, MH = 7.6; // 1 mille = 60 unités SVG
  // Seule fonction de projection : (est, sud) en milles depuis le coin nord-ouest -> unités SVG (et inverse)
  const proj = p => ({ x: LM + p.e * SC, y: TM + p.n * SC });
  const unproj = (x, y) => ({ e: (x - LM) / SC, n: (y - TM) / SC });
  const NS = 'http://www.w3.org/2000/svg';
  const f = (x, d) => x.toFixed(d === undefined ? 1 : d).replace('.', ',').replace('-', '−');
  const fmtT = hrs => { const m = Math.round(hrs * 60), hh = Math.floor(m / 60), mm = m % 60; return hh ? hh + ' h ' + String(mm).padStart(2, '0') : mm + ' min'; };
  const cap = (a, b) => (Math.atan2(b.e - a.e, -(b.n - a.n)) * 180 / Math.PI + 360) % 360; // nord = haut de l'écran
  const dist = (a, b) => Math.hypot(b.e - a.e, b.n - a.n);
  const c3 = c => String(Math.round(c) % 360).padStart(3, '0') + '°';
  const fmtLat = n => { const m = 33 - n; return '49°' + f(m, 1) + '′ N'; };

  const LAND = [[0, 0], [9.93, 0], [9.93, 2.4], [8.9, 2.0], [8.0, 1.4], [7.2, 1.3], [6.6, 1.6], [5.8, 2.3], [4.8, 3.0], [3.8, 3.1], [3.0, 2.7], [2.4, 2.0], [1.4, 1.5], [0, 1.9]];
  const COAST = LAND.slice(2);
  const ROCK = { e: 2.8, n: 5.2 }, WRECK = { e: 6.0, n: 4.4 };
  const PHARE = { e: 7.1, n: 2.3 }, CLOCHER = { e: 4.2, n: 2.2 };
  const A_PT = { e: 1.0, n: 6.4 }, B_PT = { e: 6.55, n: 2.8 };
  const BUOYS = [{ e: 6.2, n: 3.2, k: 'r' }, { e: 6.9, n: 3.2, k: 'v' }, { e: 2.8, n: 5.55, k: 'c' }];
  const FEAT = [{ e: 4.3, n: 4.7, sg: 0.5, t: -2.6 }, { e: ROCK.e, n: ROCK.n, sg: 0.12, t: -0.8 }, { e: WRECK.e, n: WRECK.n, sg: 0.1, t: 4.8 }];
  const CH = [{ e: 6.62, n: 1.65 }, { e: 6.38, n: 5.3 }];
  const DEEP_MIN = 3; // sonde minimale pour la route (BiWi 1,9 + pied de pilote 1 = 2,9)
  const NEED = 2.9;

  function segDist(p, a, b) {
    const dx = b[0] - a[0], dy = b[1] - a[1], l2 = dx * dx + dy * dy;
    let t = l2 ? ((p.e - a[0]) * dx + (p.n - a[1]) * dy) / l2 : 0; t = Math.max(0, Math.min(1, t));
    return Math.hypot(p.e - (a[0] + t * dx), p.n - (a[1] + t * dy));
  }
  function inLand(p) {
    let c = false;
    for (let i = 0, j = LAND.length - 1; i < LAND.length; j = i++) {
      const a = LAND[i], b = LAND[j];
      if ((a[1] > p.n) !== (b[1] > p.n) && p.e < (b[0] - a[0]) * (p.n - a[1]) / (b[1] - a[1]) + a[0]) c = !c;
    }
    return c;
  }
  const outside = p => p.e < 0 || p.e > MW || p.n < 0 || p.n > MH;
  function depth(p) { // sonde en m sous le zéro des cartes ; négatif = découvrant
    if (inLand(p)) return -3.2;
    let d = 99;
    for (let i = 0; i < COAST.length - 1; i++) d = Math.min(d, segDist(p, COAST[i], COAST[i + 1]));
    let s = d < 0.8 ? -3.2 + 4 * d : (d - 0.8) * 5.5;
    s = Math.min(24, s) + 0.5 * Math.sin(p.e * 2.3 + p.n * 1.1) * Math.min(1, d / 1.5);
    const dc = segDist(p, [CH[0].e, CH[0].n], [CH[1].e, CH[1].n]);
    if (s < 6.5) s += (6.5 - s) * Math.exp(-dc * dc / (2 * 0.18 * 0.18));
    for (const q of FEAT) { const r2 = (p.e - q.e) ** 2 + (p.n - q.n) ** 2; s += (q.t - s) * Math.exp(-r2 / (2 * q.sg * q.sg)); }
    return s;
  }

  let BASE = null;
  function buildBase() {
    if (BASE) return BASE;
    const cell = 0.025, cpx = cell * SC, nx = Math.ceil(MW / cell), ny = Math.ceil(MH / cell);
    const shallow = [], estran = [];
    for (let j = 0; j < ny; j++) {
      let run = null;
      const flush = (i) => { if (run) { (run.k === 1 ? shallow : estran).push('M' + (LM + run.i * cpx).toFixed(1) + ' ' + (TM + j * cpx).toFixed(1) + 'h' + ((i - run.i) * cpx + 0.2).toFixed(1) + 'v' + (cpx + 0.2).toFixed(1) + 'h-' + ((i - run.i) * cpx + 0.2).toFixed(1) + 'z'); run = null; } };
      for (let i = 0; i < nx; i++) {
        const p = { e: (i + 0.5) * cell, n: (j + 0.5) * cell };
        const s = depth(p), k = s < 0 ? 2 : s < 10 ? 1 : 0;
        if (run && run.k !== k) flush(i);
        if (!run && k > 0) run = { i, k };
      }
      flush(nx);
    }
    const g = 0.05, gx = Math.round(MW / g), gy = Math.round(MH / g);
    const val = []; for (let j = 0; j <= gy; j++) { val[j] = []; for (let i = 0; i <= gx; i++) val[j][i] = depth({ e: i * g, n: j * g }); }
    const TB = { 1: [[3, 0]], 2: [[0, 1]], 3: [[3, 1]], 4: [[1, 2]], 5: [[3, 0], [1, 2]], 6: [[0, 2]], 7: [[3, 2]], 8: [[3, 2]], 9: [[0, 2]], 10: [[0, 1], [3, 2]], 11: [[1, 2]], 12: [[3, 1]], 13: [[0, 1]], 14: [[3, 0]] };
    function contour(lv) {
      let d = ''; const segs = [];
      for (let j = 0; j < gy; j++) for (let i = 0; i < gx; i++) {
        const v = [val[j][i], val[j][i + 1], val[j + 1][i + 1], val[j + 1][i]];
        const idx = (v[0] > lv ? 1 : 0) | (v[1] > lv ? 2 : 0) | (v[2] > lv ? 4 : 0) | (v[3] > lv ? 8 : 0);
        if (!TB[idx]) continue;
        const cr = [[0, 1], [1, 2], [3, 2], [0, 3]];
        const C = [[i, j], [i + 1, j], [i + 1, j + 1], [i, j + 1]];
        const pt = e => { const [a, b] = cr[e], t = (lv - v[a]) / (v[b] - v[a]); return { e: (C[a][0] + (C[b][0] - C[a][0]) * t) * g, n: (C[a][1] + (C[b][1] - C[a][1]) * t) * g }; };
        for (const [e1, e2] of TB[idx]) { const p1 = pt(e1), p2 = pt(e2), a = proj(p1), b = proj(p2); d += 'M' + a.x.toFixed(1) + ' ' + a.y.toFixed(1) + 'L' + b.x.toFixed(1) + ' ' + b.y.toFixed(1); segs.push({ e: (p1.e + p2.e) / 2, n: (p1.n + p2.n) / 2 }); }
      }
      return { d, segs };
    }
    const c0 = contour(0), c5 = contour(5), c10 = contour(10);
    const near = (segs, t) => segs.reduce((b, s) => (dist(s, t) < dist(b, t) ? s : b), segs[0]);
    const lab = (segs, t, txt) => { const s = proj(near(segs, t)); return '<text class="c-isol" x="' + s.x.toFixed(1) + '" y="' + s.y.toFixed(1) + '">' + txt + '</text>'; };
    const landD = 'M' + LAND.map(q => { const a = proj({ e: q[0], n: q[1] }); return a.x.toFixed(1) + ' ' + a.y.toFixed(1); }).join('L') + 'z';
    const coastD = 'M' + COAST.map(q => { const a = proj({ e: q[0], n: q[1] }); return a.x.toFixed(1) + ' ' + a.y.toFixed(1); }).join('L');
    const P = (o, extra) => { const a = proj(o); return a; };
    // sondes
    const T = []; const keep = [ROCK, WRECK, PHARE, CLOCHER, { e: 8.65, n: 6.6 }].concat(BUOYS);
    const sondes = [];
    let k = 0;
    for (let n = 0.45; n < MH - 0.2; n += 0.72) for (let e = 0.4 + ((k++ % 2) ? 0.36 : 0); e < MW - 0.2; e += 0.72) {
      const hs = Math.sin(e * 12.9898 + n * 78.233) * 43758.5453, r1 = hs - Math.floor(hs), r2 = (hs * 7.3) - Math.floor(hs * 7.3);
      const p = { e: e + (r1 - 0.5) * 0.28, n: n + (r2 - 0.5) * 0.2 };
      if (inLand(p) || keep.some(q => dist(p, q) < (q.e === 8.65 ? 0.8 : 0.3))) continue;
      if (depth({ e: p.e, n: p.n - 0.08 }) < -3.1 && inLand({ e: p.e, n: p.n - 0.1 })) continue;
      sondes.push({ e: p.e, n: p.n, v: Math.round(depth(p) * 10) / 10 });
    }
    // marques supplémentaires dans l'estran (pour que chaque zone ait ses chiffres)
    [[6.0, 2.55], [5.2, 3.35], [3.8, 3.45], [2.9, 3.05], [7.5, 2.0], [8.5, 2.3], [1.9, 2.2], [4.3, 4.7], [4.0, 4.4], [4.6, 4.9]].forEach(q => { const p = { e: q[0], n: q[1] }; if (!inLand(p) && !sondes.some(s => dist(s, p) < 0.3)) sondes.push({ e: p.e, n: p.n, v: Math.round(depth(p) * 10) / 10 }); });
    let sd = '';
    sondes.forEach(s => { const a = proj(s); const dry = s.v < 0; sd += '<text class="c-sonde' + (dry ? ' c-dry' : '') + '" x="' + a.x.toFixed(1) + '" y="' + a.y.toFixed(1) + '"' + (dry ? ' text-decoration="underline"' : '') + '>' + f(Math.abs(s.v), 1) + '</text>'; });
    // échelle des latitudes
    let lat = '<rect class="c-latbg" x="0" y="0" width="' + LM + '" height="' + H + '"/>';
    for (let m = 0; m <= 76; m++) { const y = TM + m * 0.1 * SC; const mn = m % 10 === 0, hf = m % 5 === 0; lat += '<line class="c-tick" x1="' + (LM - (mn ? 14 : hf ? 9 : 5)) + '" x2="' + LM + '" y1="' + y.toFixed(1) + '" y2="' + y.toFixed(1) + '"/>'; }
    for (let m = 0; m < 8; m++) { const y = TM + m * SC; lat += '<rect class="' + (m % 2 ? 'c-bw1' : 'c-bw0') + '" x="' + (LM - 5) + '" y="' + y + '" width="5" height="' + SC + '"/>'; if (m >= 1) lat += '<text class="c-lat-t" x="2" y="' + (y - 3).toFixed(1) + '">49°' + (33 - m) + '′</text>'; }
    lat += '<line class="c-latline" x1="' + LM + '" x2="' + LM + '" y1="0" y2="' + H + '"/>';
    // rose des vents
    const rc = { x: 566, y: 414 }, R = 38; let rose = '<circle cx="' + rc.x + '" cy="' + rc.y + '" r="' + R + '"/><circle cx="' + rc.x + '" cy="' + rc.y + '" r="' + (R - 9) + '"/>';
    for (let a = 0; a < 360; a += 10) { const r1 = a % 90 === 0 ? R - 9 : a % 30 === 0 ? R - 6 : R - 3, rad = a * Math.PI / 180; rose += '<line x1="' + (rc.x + R * Math.sin(rad)).toFixed(1) + '" y1="' + (rc.y - R * Math.cos(rad)).toFixed(1) + '" x2="' + (rc.x + r1 * Math.sin(rad)).toFixed(1) + '" y2="' + (rc.y - r1 * Math.cos(rad)).toFixed(1) + '"/>'; }
    rose += '<polygon class="c-rfill" points="' + rc.x + ',' + (rc.y - R - 6) + ' ' + (rc.x + 6) + ',' + rc.y + ' ' + rc.x + ',' + (rc.y + R - 9) + ' ' + (rc.x - 6) + ',' + rc.y + '"/><polygon points="' + (rc.x - R + 9) + ',' + rc.y + ' ' + rc.x + ',' + (rc.y - 5) + ' ' + (rc.x + R - 9) + ',' + rc.y + ' ' + rc.x + ',' + (rc.y + 5) + '"/><text class="c-rt" x="' + rc.x + '" y="' + (rc.y - R - 9) + '">N</text><text class="c-rt" x="' + (rc.x + R + 9) + '" y="' + (rc.y + 4) + '">90</text><text class="c-rt" x="' + (rc.x - R - 11) + '" y="' + (rc.y + 4) + '">270</text><text class="c-rt" x="' + rc.x + '" y="' + (rc.y + R + 14) + '">180</text>';
    // symboles
    const pr = proj(ROCK), pw = proj(WRECK), pp = proj(PHARE), pc = proj(CLOCHER);
    const j0 = proj({ e: 6.62, n: 1.55 }), j1 = proj({ e: 7.05, n: 2.25 });
    let sym = '<line class="c-digue" x1="' + j0.x + '" y1="' + j0.y + '" x2="' + j1.x + '" y2="' + j1.y + '"/>';
    sym += '<g class="c-rock"><path d="M' + (pr.x - 5) + ' ' + pr.y + 'h10M' + pr.x + ' ' + (pr.y - 5) + 'v10M' + (pr.x - 3.5) + ' ' + (pr.y - 3.5) + 'l7 7M' + (pr.x - 3.5) + ' ' + (pr.y + 3.5) + 'l7 -7"/><text class="c-sonde c-dry" text-decoration="underline" x="' + (pr.x + 15) + '" y="' + (pr.y - 1) + '">0,8</text></g>';
    sym += '<g class="c-wreck"><path d="M' + (pw.x - 8) + ' ' + (pw.y + 2) + 'q8 6 16 0M' + (pw.x - 4) + ' ' + (pw.y + 2) + 'v-9M' + (pw.x + 3) + ' ' + (pw.y + 2) + 'v-6"/><circle cx="' + pw.x + '" cy="' + pw.y + '" r="11" class="c-wcirc"/><text class="c-sonde" x="' + (pw.x + 22) + '" y="' + (pw.y + 1) + '">Ép. 4,8</text></g>';
    sym += '<g class="c-amer"><circle cx="' + pp.x + '" cy="' + pp.y + '" r="3.5"/><path d="M' + (pp.x - 9) + ' ' + (pp.y - 9) + 'l5 5M' + (pp.x + 9) + ' ' + (pp.y - 9) + 'l-5 5M' + pp.x + ' ' + (pp.y - 12) + 'v5"/><text class="c-lbl" x="' + (pp.x + 12) + '" y="' + (pp.y + 14) + '">Phare</text></g>';
    sym += '<g class="c-amer"><rect x="' + (pc.x - 3) + '" y="' + (pc.y - 2) + '" width="6" height="8"/><path d="M' + pc.x + ' ' + (pc.y - 10) + 'v8M' + (pc.x - 3) + ' ' + (pc.y - 7) + 'h6"/><text class="c-lbl" x="' + (pc.x + 8) + '" y="' + (pc.y + 11) + '">Clocher</text></g>';
    BUOYS.forEach(b => { const a = proj(b); sym += '<g class="c-buoy c-b' + b.k + '"><circle cx="' + a.x + '" cy="' + (a.y + 3) + '" r="6"/>' + (b.k === 'v' ? '<path d="M' + (a.x - 4) + ' ' + (a.y - 1) + 'l4 -9l4 9z"/>' : b.k === 'r' ? '<rect x="' + (a.x - 3) + '" y="' + (a.y - 10) + '" width="6" height="9"/>' : '<path d="M' + (a.x - 4) + ' ' + (a.y - 2) + 'l4 -8l4 8zM' + (a.x - 4) + ' ' + (a.y - 11) + 'l4 -8l4 8z"/>') + '</g>'; });
    const pbA = proj(A_PT), pbB = proj(B_PT);
    BASE = '<rect class="c-deep" x="0" y="0" width="' + W + '" height="' + H + '"/>' +
      '<path class="c-shallow" d="' + shallow.join('') + '"/><path class="c-estran" d="' + estran.join('') + '"/>' +
      '<path class="c-iso c-iso5" d="' + c5.d + '"/><path class="c-iso c-iso10" d="' + c10.d + '"/><path class="c-iso c-iso0" d="' + c0.d + '"/>' +
      '<path class="c-land" d="' + landD + '"/><path class="c-coast" d="' + coastD + '"/>' +
      lab(c0.segs, { e: 3.3, n: 3.5 }, '0 m') + lab(c5.segs, { e: 2.2, n: 3.6 }, '5 m') + lab(c10.segs, { e: 7.6, n: 3.8 }, '10 m') +
      '<text class="c-landt" x="' + proj({ e: 1.2, n: 0.8 }).x + '" y="' + proj({ e: 1.2, n: 0.8 }).y + '">TERRE</text><text class="c-landt" x="' + proj({ e: 8.4, n: 0.8 }).x + '" y="' + proj({ e: 8.4, n: 0.8 }).y + '">Le Havre (fictif)</text>' +
      sym + '<g class="c-sondes">' + sd + '</g><g class="c-rose">' + rose + '</g><g class="c-lat">' + lat + '</g>' +
      '<text class="c-fict" x="' + (LM + 8) + '" y="' + (H - 8) + '">Carte fictive, pour apprendre : ne jamais naviguer avec</text>';
    BASE_SONDES = sondes;
    return BASE;
  }
  let BASE_SONDES = [];

  /* ====== Styles (injectés une fois) ====== */
  function injectStyle() {
    if (document.getElementById('carte-style')) return;
    const st = document.createElement('style'); st.id = 'carte-style';
    st.textContent = `
.carte-scroll{contain:inline-size;overflow-x:auto;border:1px solid var(--line);border-radius:10px;background:var(--sea);-webkit-overflow-scrolling:touch}
.carte-map{display:block;width:100%;min-width:700px;height:auto;cursor:crosshair;user-select:none;-webkit-user-select:none;-webkit-tap-highlight-color:transparent}
.carte-hint{font-size:.9rem;color:var(--ink-soft)}
.carte-map .c-deep{fill:var(--sea)}
.carte-map .c-shallow{fill:var(--sea-deep)}
.carte-map .c-estran{fill:color-mix(in srgb,var(--tribord) 30%,var(--land))}
.carte-map .c-land{fill:var(--land)}
.carte-map .c-coast{fill:none;stroke:var(--ink);stroke-width:1.4}
.carte-map .c-iso{fill:none;stroke:var(--ink);stroke-width:.7;opacity:.6}
.carte-map .c-iso0{stroke-width:1;opacity:.85;stroke-dasharray:3 2}
.carte-map .c-isol{font:italic 600 12px var(--f-body);fill:var(--ink);paint-order:stroke;stroke:var(--sea-deep);stroke-width:3px;text-anchor:middle}
.carte-map .c-landt{font:700 15px var(--f-display);letter-spacing:.2em;fill:var(--ink-soft);text-anchor:middle;opacity:.8}
.carte-map .c-sonde{font:italic 12px var(--f-body);fill:var(--ink);text-anchor:middle;dominant-baseline:middle;pointer-events:none}
.carte-map .c-lbl{font:700 12px var(--f-body);fill:var(--ink);paint-order:stroke;stroke:var(--card);stroke-width:3px}
.carte-map .c-fict{font:italic 12px var(--f-body);fill:var(--ink-soft)}
.carte-map .c-digue{stroke:var(--ink);stroke-width:3.5;stroke-linecap:round}
.carte-map .c-rock path,.carte-map .c-wreck path{fill:none;stroke:var(--ink);stroke-width:1.6}
.carte-map .c-wcirc{fill:none;stroke:var(--accent);stroke-width:1.2;stroke-dasharray:2 2}
.carte-map .c-amer{fill:var(--accent);stroke:var(--accent);stroke-width:1.5}
.carte-map .c-amer rect{fill:var(--accent)}
.carte-map .c-amer .c-lbl{fill:var(--ink);stroke:var(--card);stroke-width:3px}
.carte-map .c-buoy circle{fill:var(--card);stroke:var(--ink);stroke-width:1}
.carte-map .c-br path,.carte-map .c-br rect{fill:var(--babord);stroke:var(--ink);stroke-width:.8}
.carte-map .c-bv path{fill:var(--tribord);stroke:var(--ink);stroke-width:.8}
.carte-map .c-bc path{fill:var(--buoy-yellow);stroke:var(--ink);stroke-width:.8}
.carte-map .c-rose{fill:none;stroke:var(--accent);stroke-width:1}
.carte-map .c-rose .c-rfill{fill:var(--accent)}
.carte-map .c-rt{font:700 12px var(--f-body);fill:var(--accent);stroke:none;text-anchor:middle}
.carte-map .c-latbg{fill:var(--paper)}
.carte-map .c-tick{stroke:var(--ink);stroke-width:.8}
.carte-map .c-bw0{fill:var(--paper);stroke:var(--ink);stroke-width:.6}
.carte-map .c-bw1{fill:var(--ink)}
.carte-map .c-latline{stroke:var(--ink);stroke-width:1}
.carte-map .c-lat-t{font:600 11.5px var(--f-mono);fill:var(--ink)}
.carte-map[data-hl="sonde"] .c-sonde{fill:var(--accent);font-weight:700}
.carte-map[data-hl="dry"] .c-dry{fill:var(--accent);font-weight:700}
.carte-map[data-hl="dry"] .c-estran{fill:color-mix(in srgb,var(--accent) 45%,var(--land))}
.carte-map[data-hl="iso"] .c-iso{stroke:var(--accent);stroke-width:2.2;opacity:1}
.carte-map[data-hl="rock"] .c-rock,.carte-map[data-hl="wreck"] .c-wreck,.carte-map[data-hl="buoy"] .c-buoy,.carte-map[data-hl="rose"] .c-rose,.carte-map[data-hl="amer"] .c-amer,.carte-map[data-hl="lat"] .c-lat{filter:drop-shadow(0 0 3px var(--accent)) drop-shadow(0 0 5px var(--accent))}
.carte-map[data-hl="rose"] .c-rose{stroke-width:2}
.carte-map[data-hl="lat"] .c-bw0{fill:var(--accent)}
.carte-map .o-line{stroke:var(--ink);stroke-width:2;fill:none}
.carte-map .o-acc{stroke:var(--accent);stroke-width:2;fill:none}
.carte-map .o-dot{fill:var(--accent);stroke:var(--card);stroke-width:2}
.carte-map .o-dot2{fill:var(--ink);stroke:var(--card);stroke-width:2}
.carte-map .o-ok{stroke:var(--tribord);stroke-width:3;fill:none}
.carte-map .o-ko{stroke:var(--babord);stroke-width:3;fill:none;stroke-dasharray:6 4}
.carte-map .o-x{stroke:var(--babord);stroke-width:3;fill:none}
.carte-map .o-thin{stroke:var(--accent);stroke-width:1.2;fill:none;stroke-dasharray:4 3}
.carte-map .o-t{font:700 13px var(--f-body);fill:var(--ink);paint-order:stroke;stroke:var(--card);stroke-width:3.5px;text-anchor:middle}
.carte-map .o-ta{font:700 13px var(--f-body);fill:var(--accent);paint-order:stroke;stroke:var(--card);stroke-width:3.5px;text-anchor:middle}
.carte-map .o-ring{fill:none;stroke:var(--accent);stroke-width:2}
.carte-map .o-pt{font:700 13px var(--f-display);fill:var(--accent-ink);text-anchor:middle;dominant-baseline:central}
.carte-info{min-height:84px}
.carte-info b{font-family:var(--f-display);letter-spacing:.02em}
.carte-sl{display:flex;flex-direction:column;gap:2px;min-width:0}
.carte-sl label{display:flex;justify-content:space-between;gap:8px;font-weight:600}
.carte-sl output{font-family:var(--f-mono);font-weight:500;color:var(--accent)}
.carte-sl input[type=range]{width:100%;min-height:36px;accent-color:var(--accent)}
.carte-verdict{border-radius:10px;padding:10px 14px;border:2px solid var(--ink);background:var(--card)}
.carte-verdict .big{font:700 1.6rem var(--f-display);text-transform:uppercase;letter-spacing:.04em;display:block}
.carte-verdict.ok{border-color:var(--tribord);background:color-mix(in srgb,var(--tribord) 14%,var(--card))}
.carte-verdict.ok .big{color:var(--tribord-ink)}
.carte-verdict.warn{border-color:var(--buoy-yellow);background:color-mix(in srgb,var(--buoy-yellow) 18%,var(--card))}
.carte-verdict.ko{border-color:var(--babord);background:color-mix(in srgb,var(--babord) 12%,var(--card))}
.carte-verdict.ko .big{color:var(--babord)}
.carte-coupe{display:block;width:100%;max-width:420px;height:auto;border-radius:10px;border:1px solid var(--line);background:var(--card)}
.carte-coupe .k-water{fill:var(--sea-deep)}
.carte-coupe .k-ground{fill:color-mix(in srgb,var(--land) 70%,var(--ink))}
.carte-coupe .k-ground-top{stroke:var(--ink);stroke-width:1.5}
.carte-coupe .k-datum{stroke:var(--accent);stroke-width:1.5;stroke-dasharray:6 4}
.carte-coupe .k-surf{stroke:var(--ink);stroke-width:2}
.carte-coupe .k-hull{fill:var(--card);stroke:var(--ink);stroke-width:1.6}
.carte-coupe .k-keel{fill:var(--ink);stroke:var(--ink)}
.carte-coupe .k-keel.warn{fill:var(--buoy-yellow)}
.carte-coupe .k-keel.ko{fill:var(--babord)}
.carte-coupe .k-pil{fill:none;stroke:var(--ink);stroke-width:1.2;stroke-dasharray:3 2}
.carte-coupe .k-t{font:600 15px var(--f-body);fill:var(--ink)}
.carte-coupe .k-ta{font:700 15px var(--f-body);fill:var(--accent)}
.carte-coupe .k-d1{stroke:var(--c-bruno);fill:var(--c-bruno);stroke-width:2}
.carte-coupe .k-d2{stroke:var(--c-martin);fill:var(--c-martin);stroke-width:2}
.carte-coupe .k-d3{stroke:var(--ink);fill:var(--ink);stroke-width:2}
.carte-coupe text.k-d1,.carte-coupe text.k-d2,.carte-coupe text.k-d3{stroke:none;font:700 15px var(--f-mono)}
.carte-key{display:flex;gap:6px 14px;flex-wrap:wrap;font-size:.88rem}
.carte-key i{display:inline-block;width:14px;height:6px;border-radius:2px;margin-right:6px;vertical-align:middle}
.carte-douz{display:block;width:100%;max-width:520px;height:auto;border-radius:10px;border:1px solid var(--line);background:var(--card)}
.carte-douz .d-ax{stroke:var(--ink);stroke-width:1.2}
.carte-douz .d-grid{stroke:var(--line);stroke-width:1}
.carte-douz .d-bar{fill:color-mix(in srgb,var(--accent) 22%,var(--card));stroke:var(--accent);stroke-width:1}
.carte-douz .d-rule{fill:none;stroke:var(--accent);stroke-width:2.5}
.carte-douz .d-sin{fill:none;stroke:var(--ink-soft);stroke-width:1.6;stroke-dasharray:5 4}
.carte-douz .d-t{font:600 15px var(--f-body);fill:var(--ink)}
.carte-douz .d-ts{font:600 15px var(--f-mono);fill:var(--ink-soft)}
.carte-douz .d-mk{fill:var(--accent);stroke:var(--card);stroke-width:2}
.carte-douz .d-mkl{stroke:var(--accent);stroke-width:1.5;stroke-dasharray:3 3}
.carte-douz .d-sd{stroke:var(--tribord);stroke-width:1.6;stroke-dasharray:2 3}
.carte-ex{display:flex;flex-direction:column;gap:8px}
.carte-choices{display:grid;gap:8px;grid-template-columns:repeat(auto-fit,minmax(130px,1fr))}
.carte-choice{border:2px solid var(--line);background:var(--card);border-radius:10px;padding:8px 12px;cursor:pointer;min-height:44px;font-weight:600;text-align:left}
.carte-choice:hover:not([disabled]){border-color:var(--ink)}
.carte-choice.ok{border-color:var(--tribord);background:color-mix(in srgb,var(--tribord) 14%,var(--card))}
.carte-choice.ko{border-color:var(--babord);background:color-mix(in srgb,var(--babord) 12%,var(--card))}
.carte-fb{padding:8px 12px;border-radius:10px;background:var(--card)}
.carte-legs{display:flex;flex-direction:column;gap:6px}
.carte-leg{display:grid;grid-template-columns:auto 1fr;gap:2px 10px;align-items:baseline;background:var(--card);border-left:5px solid var(--tribord);border-radius:0 8px 8px 0;padding:6px 10px}
.carte-leg.ko{border-left-color:var(--babord)}
.carte-leg b{font-family:var(--f-display);font-size:1.1rem}
.carte-leg .mono{font-size:.9rem}
.carte-leg small{grid-column:1/-1;color:var(--ink-soft)}
.carte-leg.ko small{color:var(--babord);font-weight:600}
.carte-leg.ko:not(.carte-leg-x) small{}
`;
    document.head.append(st);
  }

  CSLH.registerModule({
    id: 'carte',
    render(root, api) {
      injectStyle();
      buildBase();
      const h = api.h, term = api.term;
      const E = (tag, attrs, parent) => { const el = document.createElementNS(NS, tag); for (const k in attrs || {}) el.setAttribute(k, attrs[k]); parent && parent.append(el); return el; };

      /* ---- composants ---- */
      function mkMap(parent, onClick, label) {
        const wrap = h('div', { class: 'carte-scroll' });
        const svg = document.createElementNS(NS, 'svg');
        svg.setAttribute('viewBox', '0 0 ' + W + ' ' + H); svg.setAttribute('class', 'carte-map'); svg.setAttribute('role', 'img');
        svg.setAttribute('aria-label', label || 'Carte marine fictive de la baie de BiWi');
        svg.innerHTML = BASE;
        const ov = E('g', { class: 'ov' }, svg);
        svg.addEventListener('click', ev => {
          const m = svg.getScreenCTM(); if (!m) return;
          const q = new DOMPoint(ev.clientX, ev.clientY).matrixTransform(m.inverse());
          const p = unproj(q.x, q.y);
          if (outside(p)) return;
          onClick && onClick(p);
        });
        wrap.append(svg); parent.append(wrap);
        parent.append(h('div', { class: 'carte-hint' }, 'Carte fictive. Sur petit écran, fais glisser la carte pour voir le reste.'));
        return { wrap, svg, ov, clear() { ov.replaceChildren(); } };
      }
      function slider(parent, label, min, max, step, val, fmt, onInput) {
        const out = h('output', null, fmt(val));
        const inp = h('input', { type: 'range', min, max, step, value: val, 'aria-label': label });
        inp.addEventListener('input', () => { out.textContent = fmt(+inp.value); onInput(+inp.value); });
        const el = h('div', { class: 'carte-sl' }, h('label', null, h('span', null, label), out), inp);
        parent.append(el);
        return { el, get: () => +inp.value, set(v) { inp.value = v; out.textContent = fmt(+inp.value); } };
      }
      function mcq(parent, q, choices, ok, why) {
        const fb = h('div', { class: 'carte-fb', 'aria-live': 'polite', hidden: true });
        const btns = choices.map((c, i) => h('button', { type: 'button', class: 'carte-choice', 'on:click': () => {
          if (btns.some(b => b.disabled)) return;
          btns.forEach((b, j) => { b.disabled = true; if (j === ok) b.classList.add('ok'); else if (j === i) b.classList.add('ko'); });
          fb.hidden = false; fb.innerHTML = (i === ok ? '<b>Bien vu.</b> ' : '<b>Pas tout à fait.</b> ') + why;
        } }, c));
        const box = h('div', { class: 'panel carte-ex' }, h('div', { html: q }), h('div', { class: 'carte-choices' }, btns), fb);
        parent.append(box); return box;
      }
      const svgNote = (parent) => parent;

      /* ---- repères : amers, dangers, sonde la plus proche ---- */
      const hazards = [{ p: ROCK, n: 'la roche' }, { p: WRECK, n: 'l’épave' }];
      function nearestSonde(p) { let b = null, bd = 1e9; for (const s of BASE_SONDES) { const d = dist(s, p); if (d < bd) { bd = d; b = s; } } return b; }
      function ring(ov, p, r) { const a = proj(p); E('circle', { class: 'o-ring', cx: a.x, cy: a.y, r: r || 13 }, ov); }
      function marker(ov, p, txt, cls) { const a = proj(p); E('circle', { class: cls || 'o-dot', cx: a.x, cy: a.y, r: 11 }, ov); const t = E('text', { class: 'o-pt', x: a.x, y: a.y }, ov); t.textContent = txt; }
      function line(ov, a, b, cls) { const p = proj(a), q = proj(b); return E('line', { class: cls, x1: p.x, y1: p.y, x2: q.x, y2: q.y }, ov); }
      function text(ov, p, txt, cls, dx, dy) { const a = proj(p); const t = E('text', { class: cls || 'o-t', x: a.x + (dx || 0), y: a.y + (dy || 0) }, ov); t.textContent = txt; return t; }

      function sondeVerdict(v) {
        const need = Math.max(0, NEED - v);
        if (v < 0) return `<b>Sonde soulignée : découvrant.</b> Le fond est à ${f(-v)} m <b>au-dessus</b> du zéro des cartes : à marée basse, c’est à sec ! Pour que BiWi passe (tirant d’eau 1,9 m + pied de pilote 1 m), il faut au moins <b>${f(need)} m de marée</b>.`;
        if (v < NEED) return `<b>Sonde ${f(v)} m : très peu d’eau.</b> À marée basse, BiWi (1,9 m de tirant d’eau) touche ou n’a aucune marge. Il faut au moins <b>${f(need)} m de marée</b> pour passer.`;
        if (v < 5) return `<b>Sonde ${f(v)} m : assez d’eau, mais juste.</b> Même à marée basse, BiWi passe avec 1 m de marge. Reste prudent près des roches.`;
        return `<b>Sonde ${f(v)} m : de l’eau à toute heure.</b> La marée ne fera qu’en ajouter. Aucun souci pour BiWi, même à marée basse.`;
      }

      /* ================= 1. Lire une carte ================= */
      const s1 = api.section(root, '1. Lire une carte', { lead: 'Terre, estran, sondes : le code couleurs' });
      api.say(s1, 'marie', `Voici notre carte d’entraînement. Attention : elle est <b>fictive</b> (une petite baie imaginaire, l’« anse de BiWi », inspirée de la côte du Havre). Elle sert à apprendre, jamais à naviguer ! Sur une vraie carte du SHOM, c’est le même code : la <b>terre</b> est ocre, l’${term('Estran', 'estran')} (la zone qui découvre à marée basse) est vert-gris, l’eau peu profonde est bleue, l’eau profonde plus claire. Les chiffres sont des ${term('Sonde', 'sondes')} en mètres.`);
      const info1 = h('div', { class: 'panel carte-info', 'aria-live': 'polite' }, 'Touche la carte n’importe où : je te dis ce que la sonde la plus proche signifie pour BiWi.');
      const m1 = mkMap(s1, p => {
        m1.clear();
        const lat = fmtLat(p.n);
        if (inLand(p)) { info1.innerHTML = `<b>Terre.</b> (${lat}) Ici, c’est la côte ou la terre ferme : en bateau, on ne va pas par là ! Cherche les chiffres dans l’eau.`; ring(m1.ov, p, 8); return; }
        const s = nearestSonde(p); ring(m1.ov, s, 13);
        let extra = '';
        for (const hz of hazards) if (dist(p, hz.p) < 0.45) extra += ` <b>Attention : ${hz.n} est tout près</b>, à ${f(dist(p, hz.p) * 1852, 0)} m.`;
        info1.innerHTML = sondeVerdict(s.v) + extra + `<br><small class="mono">${lat} · sonde la plus proche à ${f(dist(p, s) * 1852, 0)} m</small>`;
      }, 'Carte fictive : touche pour lire la sonde la plus proche');
      s1.append(info1);
      const LEG = [
        ['sonde', 'Sonde', 'Un chiffre en italique : la profondeur en mètres (et dixièmes) sous le <b>zéro des cartes</b>, le niveau des plus basses mers. « 7,3 », c’est au moins 7,3 m d’eau, la marée s’ajoute.'],
        ['dry', 'Découvrant', 'Un chiffre <u>souligné</u> : le fond <b>découvre</b>. « <u>1,2</u> » veut dire que le fond est à 1,2 m <b>au-dessus</b> du zéro : à sec à marée basse. C’est la zone vert-gris, l’estran.'],
        ['iso', 'Isobathe', 'Une ligne qui relie les points de même profondeur (ici 0, 5 et 10 m). Lignes serrées : le fond plonge vite. Lignes espacées : fond plat.'],
        ['rock', 'Roche', 'Une petite croix : une roche qui découvre. Le chiffre souligné te dit de combien. Danger : on passe loin, du bon côté du balisage.'],
        ['wreck', 'Épave', 'Un petit navire coulé avec ses mâts, cerclé de pointillés magenta. Le chiffre est la profondeur au-dessus de l’épave. On garde ses distances.'],
        ['buoy', 'Bouée', 'Rouge (cylindre) à bâbord, verte (cône) à tribord en entrant au port, jaune et noire pour une cardinale. Tu les étudieras dans le module Balisage.'],
        ['rose', 'Rose des vents', 'Le cercle magenta gradué en degrés, nord en haut. Elle te permet de lire ou de reporter un cap ou un relèvement n’importe où sur la carte.'],
        ['lat', 'Échelle des latitudes', 'Le bord gauche, gradué en minutes de latitude. <b>1 minute = 1 mille nautique</b> : c’est ta règle pour mesurer les distances (on y reviendra).'],
        ['amer', 'Amers', 'Phare, clocher : des repères visibles de loin et bien placés sur la carte. On les vise au compas pour faire le point.']
      ];
      const legInfo = h('div', { class: 'panel carte-info', 'aria-live': 'polite' }, 'Choisis un élément de la légende : je te l’explique et je l’éclaire sur la carte.');
      const chipBox = h('div', { class: 'controls' });
      LEG.forEach(([k, name, txt]) => {
        const b = h('button', { type: 'button', class: 'chip', 'on:click': () => {
          const on = m1.svg.dataset.hl !== k;
          chipBox.querySelectorAll('.chip').forEach(c => c.classList.remove('on'));
          if (on) { m1.svg.dataset.hl = k; b.classList.add('on'); legInfo.innerHTML = '<b>' + name + '.</b> ' + txt; }
          else { delete m1.svg.dataset.hl; legInfo.textContent = 'Choisis un élément de la légende.'; }
        } }, name);
        chipBox.append(b);
      });
      s1.append(h('b', null, 'Légende cliquable'), chipBox, legInfo);
      api.callout(s1, 'retenir', `Un chiffre normal = eau sous le zéro des cartes. Un chiffre <u>souligné</u> = le fond découvre. La carte se lit toujours à <b>marée basse</b> : la marée, tu l’ajoutes toi-même.`);

      /* ================= 2. Sondes et marée ================= */
      const s2 = api.section(root, '2. Sondes et marée : y a-t-il assez d’eau ?', { lead: 'Hauteur d’eau = sonde + hauteur de marée' });
      api.say(s2, 'marie', `La sonde est donnée au ${term('Zéro des cartes', 'zéro des cartes')}, c’est-à-dire au niveau des plus basses mers. Mais la mer est presque toujours plus haute ! La vraie profondeur, c’est donc <b>sonde + hauteur de marée</b>. BiWi a un ${term('Tirant d’eau', 'tirant d’eau')} de <b>1,9 m</b> et je veux garder 1 m de ${term('Pied de pilote', 'pied de pilote')} (marge de sécurité) : il faut <b>2,9 m d’eau</b> sous la surface.`);
      let sonde2 = 4.0, tide2 = 2.0;
      const m2 = mkMap(s2, p => {
        if (inLand(p)) return;
        const s = nearestSonde(p); m2.clear(); ring(m2.ov, s, 13);
        sonde2 = Math.max(-3, Math.min(20, s.v)); slSonde.set(sonde2); upd2();
      }, 'Carte fictive : touche une sonde pour la choisir');
      s2.append(h('p', { class: 'carte-hint' }, 'Touche la carte pour choisir une sonde, ou règle les curseurs.'));
      const row2 = h('div', { class: 'row' });
      const left2 = h('div', { class: 'grow panel', style: { display: 'flex', flexDirection: 'column', gap: '10px' } });
      const right2 = h('div', { class: 'grow', style: { display: 'flex', flexDirection: 'column', gap: '10px' } });
      row2.append(left2, right2); s2.append(row2);
      const slSonde = slider(left2, 'Sonde (négatif = découvrant)', -3, 20, 0.1, sonde2, v => f(v) + ' m', v => { sonde2 = v; m2.clear(); upd2(); });
      const slTide = slider(left2, 'Hauteur de marée', 0, 8, 0.1, tide2, v => f(v) + ' m', v => { tide2 = v; upd2(); });
      left2.append(h('div', { class: 'mono', style: { fontSize: '.9rem' } }, 'Tirant d’eau BiWi 1,9 m + pied de pilote 1 m = 2,9 m'));
      const verdict2 = h('div', { class: 'carte-verdict', 'aria-live': 'polite' });
      left2.append(verdict2);
      const coupe = document.createElementNS(NS, 'svg'); coupe.setAttribute('viewBox', '0 0 360 290'); coupe.setAttribute('class', 'carte-coupe'); coupe.setAttribute('role', 'img'); coupe.setAttribute('aria-label', 'Coupe : zéro des cartes, surface, fond et quille de BiWi');
      right2.append(coupe, h('div', { class: 'carte-key' },
        h('span', null, h('i', { style: { background: 'var(--accent)' } }), 'zéro des cartes'),
        h('span', null, h('i', { style: { background: 'var(--c-bruno)' } }), 'marée'),
        h('span', null, h('i', { style: { background: 'var(--c-martin)' } }), 'sonde'),
        h('span', null, h('i', { style: { background: 'var(--ink)' } }), 'hauteur d’eau')));
      function upd2() {
        const k = 7.5, y0 = 100, ys = y0 - tide2 * k, yb = y0 + sonde2 * k, Hh = sonde2 + tide2;
        const wl = Math.min(ys, yb - 1.9 * k), bx = 150, ky = wl + 1.9 * k;
        const state = Hh >= NEED - 1e-9 ? 'ok' : Hh >= 1.9 ? 'warn' : 'ko';
        let s = '';
        if (Hh > 0) s += `<rect class="k-water" x="0" y="${ys}" width="360" height="${yb - ys}"/>`;
        s += `<rect class="k-ground" x="0" y="${yb}" width="360" height="${290 - yb}"/><line class="k-ground-top" x1="0" x2="360" y1="${yb}" y2="${yb}"/>`;
        s += `<line class="k-datum" x1="0" x2="360" y1="${y0}" y2="${y0}"/><text class="k-ta" x="4" y="${y0 + 16}">zéro (0)</text>`;
        if (Hh > 0) s += `<line class="k-surf" x1="0" x2="360" y1="${ys}" y2="${ys}"/><text class="k-t" x="4" y="${ys - 4}">surface</text>`;
        s += `<text class="k-t" x="4" y="${Math.min(284, yb + 14)}">fond</text>`;
        s += `<path class="k-hull" d="M${bx - 58} ${wl - 17}L${bx + 58} ${wl - 17}Q${bx + 52} ${wl} ${bx + 30} ${wl}L${bx - 42} ${wl}Q${bx - 58} ${wl - 6} ${bx - 58} ${wl - 17}z"/>`;
        s += `<line class="k-surf" x1="${bx - 8}" x2="${bx - 8}" y1="${wl - 17}" y2="${wl - 90}"/><path class="k-hull" d="M${bx - 5} ${wl - 20}L${bx - 5} ${wl - 85}L${bx + 36} ${wl - 22}z"/>`;
        s += `<path class="k-keel ${state === 'ok' ? '' : state}" d="M${bx - 8} ${wl}L${bx + 8} ${wl}L${bx + 4} ${ky - 3}L${bx - 4} ${ky - 3}z"/><ellipse class="k-keel ${state === 'ok' ? '' : state}" cx="${bx}" cy="${ky - 2}" rx="11" ry="3.5"/>`;
        s += `<rect class="k-pil" x="${bx - 15}" y="${ky + 1}" width="30" height="${k}"/><text class="k-t" x="${bx + 20}" y="${ky + 8}">1 m</text>`;
        s += `<text class="k-t" x="${bx - 52}" y="${wl - 4}">BiWi</text>`;
        const arrow = (x, ya, yb2, cls, txt) => { const up = yb2 < ya; return `<line class="${cls}" x1="${x}" x2="${x}" y1="${ya}" y2="${yb2}"/><path class="${cls}" d="M${x - 4} ${yb2 + (up ? 7 : -7)}L${x} ${yb2}L${x + 4} ${yb2 + (up ? 7 : -7)}"/><text class="${cls}" x="${x + 5}" y="${(ya + yb2) / 2 + 4}">${txt}</text>`; };
        s += arrow(235, y0, ys, 'k-d1', f(tide2) + '');
        s += arrow(275, y0, yb, 'k-d2', f(sonde2) + '');
        if (Hh > 0) s += arrow(315, ys, yb, 'k-d3', f(Hh) + '');
        coupe.innerHTML = s;
        const msg = Hh >= NEED - 1e-9
          ? `Il y a assez d’eau : ${f(Hh)} m pour 2,9 m nécessaires, soit ${f(Hh - NEED)} m de marge en plus.`
          : Hh >= 1.9 ? `La quille ne touche pas (1,9 m), mais le pied de pilote de 1 m n’est pas respecté : ${f(Hh)} m pour 2,9 m. Trop juste, une vague et c’est la touchette.`
          : Hh > 0 ? `La quille touche le fond : BiWi s’échoue. Il manque ${f(NEED - Hh)} m d’eau.` : `Le fond est à sec : plus d’eau du tout.`;
        verdict2.className = 'carte-verdict ' + state;
        verdict2.innerHTML = `<span class="big">${state === 'ok' ? 'OK, on passe' : 'Pas OK'}</span><span class="mono">hauteur d’eau = ${f(sonde2)} + ${f(tide2)} = ${f(Hh)} m</span><br>${msg}<br><small>Marée minimale pour passer ici : <b>${f(Math.max(0, NEED - sonde2))} m</b>.</small>`;
      }
      upd2();
      s2.append(h('b', null, 'Exercices'));
      mcq(s2, 'Exercice 1 · Sonde 4,5 m, marée 3 m. Quelle est la hauteur d’eau ?', ['1,5 m', '4,5 m', '7,5 m', '13,5 m'], 2, 'Hauteur d’eau = sonde + marée = 4,5 + 3 = <b>7,5 m</b>.');
      mcq(s2, 'Exercice 2 · Sur la carte, un chiffre souligné <u>1,2</u> marque un fond qui découvre. La marée est à 5,5 m. Quelle est la hauteur d’eau et passes-tu ?', ['6,7 m : je passe', '4,3 m : je passe', '4,3 m : je ne passe pas', '1,2 m : je ne passe pas'], 1, 'Un découvrant se compte en <b>négatif</b> : −1,2 + 5,5 = 4,3 m. Il faut 2,9 m : on passe, avec 1,4 m de marge.');
      mcq(s2, 'Exercice 3 · Sonde 1,2 m. Quelle hauteur de marée minimale pour passer avec BiWi (2,9 m nécessaires) ?', ['1,7 m', '1,9 m', '2,9 m', '4,1 m'], 0, 'Il faut sonde + marée ≥ 2,9, donc marée ≥ 2,9 − 1,2 = <b>1,7 m</b>.');
      api.callout(s2, 'retenir', `<b>Hauteur d’eau = sonde + hauteur de marée.</b> Un découvrant compte en négatif. BiWi demande 1,9 m (tirant d’eau) + 1 m (pied de pilote) = <b>2,9 m</b>.`);

      /* ================= 3. Règle des douzièmes ================= */
      const s3 = api.section(root, '3. La règle des douzièmes', { lead: 'Quelle hauteur de marée à quelle heure ?' });
      api.say(s3, 'marie', `La marée ne monte pas régulièrement : lente au début, rapide au milieu, lente à la fin. La ${term('Règle des douzièmes', 'règle des douzièmes')} en donne une idée. Entre la basse mer et la pleine mer (environ 6 h), la mer monte de <b>1/12, 2/12, 3/12, 3/12, 2/12, 1/12</b> du ${term('Marnage', 'marnage')} (l’écart entre basse et pleine mer) pendant chacune des 6 heures. Le Havre : jusqu’à 8 m de marnage en vives-eaux, environ 3,5 m en mortes-eaux.`);
      const CUM = [0, 1, 3, 6, 9, 11, 12], FR = ['1/12', '2/12', '3/12', '3/12', '2/12', '1/12'];
      let mn = 7, hr = 3;
      const row3 = h('div', { class: 'row' });
      const ctl3 = h('div', { class: 'grow panel', style: { display: 'flex', flexDirection: 'column', gap: '10px' } });
      const gr3 = h('div', { class: 'grow' });
      row3.append(ctl3, gr3); s3.append(row3);
      const slMn = slider(ctl3, 'Marnage', 1, 9, 0.5, mn, v => f(v) + ' m', v => { mn = v; upd3(); });
      ctl3.append(h('div', { class: 'controls' },
        h('button', { type: 'button', class: 'btn small', 'on:click': () => { mn = 7; slMn.set(7); upd3(); } }, 'Vives-eaux (7 m)'),
        h('button', { type: 'button', class: 'btn small', 'on:click': () => { mn = 3.5; slMn.set(3.5); upd3(); } }, 'Mortes-eaux (3,5 m)')));
      const slHr = slider(ctl3, 'Heures après la basse mer', 0, 6, 1, hr, v => v + ' h', v => { hr = v; upd3(); });
      const out3 = h('div', { class: 'panel', style: { background: 'var(--card)' }, 'aria-live': 'polite' });
      ctl3.append(out3);
      const dz = document.createElementNS(NS, 'svg'); dz.setAttribute('viewBox', '0 0 360 232'); dz.setAttribute('class', 'carte-douz'); dz.setAttribute('role', 'img'); dz.setAttribute('aria-label', 'Graphe de la marée sur 6 heures selon la règle des douzièmes');
      gr3.append(dz, h('div', { class: 'carte-key' }, h('span', null, h('i', { style: { background: 'var(--accent)' } }), 'règle des douzièmes'), h('span', null, h('i', { style: { background: 'var(--ink-soft)' } }), 'marée plus lisse (approximation)'), h('span', null, h('i', { style: { background: 'var(--tribord)' } }), 'eau nécessaire (sonde 1,2 m)')));
      function upd3() {
        const x0 = 44, x1 = 344, yB = 186, yT = 22, X = t => x0 + (x1 - x0) * t / 6, Y = m => yB - (yB - yT) * m / mn;
        let s = '';
        for (let i = 0; i <= 4; i++) { const m = mn * i / 4; s += `<line class="d-grid" x1="${x0}" x2="${x1}" y1="${Y(m)}" y2="${Y(m)}"/><text class="d-ts" x="${x0 - 5}" y="${Y(m) + 3}" text-anchor="end">${f(m, mn * i % 4 === 0 ? 0 : 1)}</text>`; }
        for (let i = 0; i < 6; i++) s += `<rect class="d-bar" x="${X(i)}" y="${Y(mn * CUM[i + 1] / 12)}" width="${X(1) - x0}" height="${Y(mn * CUM[i] / 12) - Y(mn * CUM[i + 1] / 12)}"/><text class="d-ts" x="${(X(i) + X(i + 1)) / 2}" y="${yB + 28}" text-anchor="middle">${FR[i]}</text>`;
        for (let t = 0; t <= 6; t++) s += `<text class="d-t" x="${X(t)}" y="${yB + 14}" text-anchor="middle">${t} h</text>`;
        s += `<line class="d-ax" x1="${x0}" x2="${x1}" y1="${yB}" y2="${yB}"/><line class="d-ax" x1="${x0}" x2="${x0}" y1="${yT}" y2="${yB}"/><text class="d-ts" x="4" y="12">m</text>`;
        let sp = ''; for (let i = 0; i <= 60; i++) { const t = i / 10; sp += (i ? 'L' : 'M') + X(t).toFixed(1) + ' ' + Y(mn * (1 - Math.cos(Math.PI * t / 6)) / 2).toFixed(1); }
        s += `<path class="d-sin" d="${sp}"/>`;
        s += `<path class="d-rule" d="${CUM.map((c, i) => (i ? 'L' : 'M') + X(i) + ' ' + Y(mn * c / 12)).join('')}"/>`;
        const sd = NEED - 1.2; if (sd > 0 && sd < mn) s += `<line class="d-sd" x1="${x0}" x2="${x1}" y1="${Y(sd)}" y2="${Y(sd)}"/>`;
        const rise = mn * CUM[hr] / 12;
        s += `<line class="d-mkl" x1="${X(hr)}" x2="${X(hr)}" y1="${Y(rise)}" y2="${yB}"/><circle class="d-mk" cx="${X(hr)}" cy="${Y(rise)}" r="7"/>`;
        dz.innerHTML = s;
        const inc = hr === 0 ? '' : ' (' + CUM.slice(1, hr + 1).map((c, i) => CUM[i + 1] - CUM[i]).join(' + ') + ')';
        out3.innerHTML = hr === 0 ? `<b>Basse mer.</b> La mer n’a pas encore monté : 0 m.` : `<b>Après ${hr} h</b> : ${CUM[hr]}/12${inc.replace(/\((.*)\)/, '= $1 douzièmes').replace(/^ =/, ' =')} du marnage de ${f(mn)} m, soit <b>${f(rise)} m</b> de marée.`;
        out3.innerHTML += `<br><span class="mono">hauteur d’eau sur une sonde de 1,2 m : ${f(1.2 + rise)} m ${1.2 + rise >= NEED ? '(assez)' : '(pas assez)'}</span>`;
      }
      upd3();
      s3.append(h('b', null, 'Exercices : à quelle heure peut-on passer ?'));
      s3.append(h('p', null, 'Une passe a une sonde de 1,2 m. BiWi a besoin de 2,9 m d’eau, donc d’au moins 1,7 m de marée. La basse mer est à 0 h.'));
      mcq(s3, 'Vives-eaux (marnage 7 m) : à partir de quelle heure après la basse mer peut-on passer ?', ['1 h', '2 h', '3 h', '4 h'], 1, 'Après 1 h : 1/12 × 7 = 0,58 m (trop peu). Après 2 h : 3/12 × 7 = <b>1,75 m</b>, soit plus de 1,7 m : on passe.');
      mcq(s3, 'Mortes-eaux (marnage 3 m) : même question.', ['1 h', '2 h', '3 h', '4 h'], 3, 'Après 3 h : 6/12 × 3 = 1,5 m (trop peu). Après 4 h : 9/12 × 3 = <b>2,25 m</b> : on passe. En mortes-eaux, il faut attendre beaucoup plus longtemps.');
      api.callout(s3, 'attention', `<b>La règle des douzièmes est une approximation.</b> Au Havre, la ${term('Tenue du plein', 'pleine mer')} dure longtemps (2 à 3 h environ, c’est la tenue du plein) : la mer ne monte presque plus pendant ce temps. Pour naviguer pour de vrai, on utilise l’annuaire des marées du <b>SHOM</b> ou une application officielle, pas la règle des douzièmes seule.`);
      api.callout(s3, 'retenir', `Marée montante : 1/12, 2/12, 3/12, 3/12, 2/12, 1/12 du marnage par heure. La mer monte le plus vite à la 3<sup>e</sup> et la 4<sup>e</sup> heure.`);

      /* ================= 4. Distances et vitesses ================= */
      const s4 = api.section(root, '4. Distances et vitesses', { lead: '1 mille = 1 minute de latitude' });
      api.say(s4, 'marie', `En mer, on mesure les distances en ${term('Mille nautique', 'milles')} : <b>1 mille = 1 minute de latitude = 1 852 m</b>. Et la vitesse en ${term('Nœud', 'nœuds')} : <b>1 nœud = 1 mille par heure</b>. Pour mesurer, on prend un compas à pointes : on l’ouvre entre les deux points de la carte, puis on le <b>reporte sur l’échelle des latitudes</b>, sur le bord gauche. Jamais sur l’échelle des longitudes, dont les minutes sont plus courtes à cette latitude. Essaie : touche deux points.`);
      let pts4 = [], sp4 = 6;
      const info4 = h('div', { class: 'panel carte-info', 'aria-live': 'polite' }, 'Touche le premier point, puis le deuxième.');
      const m4 = mkMap(s4, p => {
        if (pts4.length >= 2) pts4 = [];
        pts4.push(p); draw4();
      }, 'Carte fictive : compas à pointes, touche deux points');
      function draw4() {
        m4.clear(); const ov = m4.ov;
        if (pts4[0]) marker(ov, pts4[0], '1');
        if (pts4.length === 2) {
          const [a, b] = pts4, d = dist(a, b), L = d * SC, pa = proj(a);
          line(ov, a, b, 'o-line'); marker(ov, b, '2', 'o-dot2');
          let y1 = pa.y, y2 = pa.y + L; if (y2 > H - 10) { y2 = pa.y; y1 = pa.y - L; } if (y1 < 6) { y1 = 6; y2 = 6 + Math.min(L, H - 12); }
          E('line', { class: 'o-thin', x1: LM, x2: pa.x, y1: pa.y, y2: pa.y }, ov);
          E('line', { class: 'o-acc', x1: LM - 10, x2: LM - 10, y1, y2, 'stroke-width': 4 }, ov);
          E('line', { class: 'o-acc', x1: LM - 18, x2: LM - 2, y1, y2: y1 }, ov); E('line', { class: 'o-acc', x1: LM - 18, x2: LM - 2, y1: y2, y2 }, ov);
          const t = E('text', { class: 'o-ta', x: LM + 6, y: (y1 + y2) / 2 + 4, 'text-anchor': 'start', style: 'text-anchor:start' }, ov); t.textContent = f(d, 1) + '′ = ' + f(d, 1) + ' mille' + (d >= 2 ? 's' : '');
          info4.innerHTML = `<b>Écart reporté sur l’échelle des latitudes : ${f(d, 1)} minutes</b>, donc <b>${f(d, 1)} milles</b> (soit ${f(d * 1852, 0)} m, ${f(d * 1.852, 1)} km). À ${sp4} nœuds, tu mets <b>${fmtT(d / sp4)}</b>.`;
        } else info4.innerHTML = pts4.length ? 'Bien, point 1 posé. Touche le point 2 : je reporte l’écart sur l’échelle des latitudes.' : 'Touche le premier point, puis le deuxième.';
      }
      s4.append(info4);
      slider(s4, 'Vitesse de BiWi', 1, 12, 0.5, sp4, v => f(v) + ' nœuds', v => { sp4 = v; draw4(); });
      s4.append(h('div', { class: 'panel mono', style: { textAlign: 'center' } }, 'distance = vitesse × temps · temps = distance ÷ vitesse'));
      mcq(s4, 'Exercice 1 · À 6 nœuds, combien de temps pour 9 milles ?', ['54 min', '1 h 30', '1 h 45', '2 h'], 1, 'temps = distance ÷ vitesse = 9 ÷ 6 = 1,5 h, soit <b>1 h 30</b>.');
      mcq(s4, 'Exercice 2 · Tu navigues 2 h 30 à 5 nœuds. Quelle distance parcours-tu ?', ['7,5 milles', '10 milles', '12,5 milles', '15 milles'], 2, 'distance = vitesse × temps = 5 × 2,5 = <b>12,5 milles</b>.');
      mcq(s4, 'Exercice 3 · Un mille nautique, c’est…', ['1 000 m', '1 609 m', '1 852 m', '2 000 m'], 2, '1 mille = 1 minute de latitude = <b>1 852 m</b> (le mille terrestre anglais, lui, fait 1 609 m).');
      api.callout(s4, 'retenir', `<b>1 mille = 1′ de latitude = 1 852 m. 1 nœud = 1 mille/h.</b> On mesure toujours sur l’échelle des <b>latitudes</b> (bord gauche), à la hauteur des points mesurés. temps = distance ÷ vitesse.`);

      /* ================= 5. Cap et relèvement ================= */
      const s5 = api.section(root, '5. Cap et relèvement', { lead: 'Où je vais, où je suis' });
      api.say(s5, 'marie', `Le ${term('Cap', 'cap')} est la direction que suit l’avant du bateau, en degrés de 0 à 359 depuis le nord, dans le sens des aiguilles d’une montre : nord 000°, est 090°, sud 180°, ouest 270°. Sur la carte, on trace la route et on lit le <b>cap vrai</b> avec la règle Cras ou le rapporteur, en se calant sur la rose des vents.`);
      const info5 = h('div', { class: 'panel carte-info', 'aria-live': 'polite' });
      info5.innerHTML = 'Touche ton point de départ, puis ton point d’arrivée : je te donne le <b>cap vrai</b>.';
      let p5 = [], dev = 2, capV = 90; const DECL = 1;
      const m5 = mkMap(s5, p => clickCap(p), 'Carte fictive : tracer un cap');
      s5.append(info5);
      function clickCap(p) {
        if (p5.length >= 2) { p5 = []; }
        p5.push(p); m5.clear(); const ov = m5.ov;
        marker(ov, p5[0], 'D');
        if (p5.length === 1) { info5.innerHTML = 'Départ posé. Touche maintenant l’arrivée.'; return; }
        const [a, b] = p5, c = cap(a, b), d = dist(a, b), pa = proj(a), r = 40, rad = c * Math.PI / 180;
        line(ov, a, b, 'o-line'); marker(ov, b, 'A', 'o-dot2');
        E('circle', { cx: pa.x, cy: pa.y, r, class: 'o-thin' }, ov);
        E('line', { class: 'o-thin', x1: pa.x, y1: pa.y, x2: pa.x, y2: pa.y - r - 8 }, ov);
        const tn = E('text', { class: 'o-ta', x: pa.x, y: pa.y - r - 12 }, ov); tn.textContent = 'N';
        E('path', { class: 'o-acc', d: `M${pa.x} ${pa.y - r} A${r} ${r} 0 ${c > 180 ? 1 : 0} 1 ${pa.x + r * Math.sin(rad)} ${pa.y - r * Math.cos(rad)}` }, ov);
        const tc = E('text', { class: 'o-ta', x: pa.x + (r + 26) * Math.sin(rad), y: pa.y - (r + 26) * Math.cos(rad) + 4 }, ov); tc.textContent = c3(c);
        info5.innerHTML = `<b>Cap vrai : ${c3(c)}</b> pour aller de D à A, soit ${f(d, 1)} milles. Le nord est en haut : plein est = 090°, plein sud = 180°.`;
        capV = Math.round(c) % 360; updCompass();
      }
      api.callout(s5, 'retenir', `Le cap se lit sur la rose de la carte : <b>000° = nord, 090° = est, 180° = sud, 270° = ouest</b>. Tu traces la route entre deux points, tu lis l’angle depuis le nord : c’est le <b>cap vrai</b>.`);

      /* ---- Pour aller plus loin : cap compas, déviation, relèvements ---- */
      const plus5 = h('details', { class: 'plus' }, h('summary', null, 'Pour aller plus loin'));
      s5.append(plus5);
      plus5.append(h('p', null, 'Pas indispensable pour ta première sortie : le cap compas et les relèvements servent surtout au navigateur.'));
      const cbox = h('div', { class: 'panel', style: { display: 'flex', flexDirection: 'column', gap: '8px' } });
      const cout = h('div', { 'aria-live': 'polite' });
      function updCompass() { const cv = capV, cm = (cv - DECL + 360) % 360, cc = (cv - DECL - dev + 720) % 360; cout.innerHTML = `<span class="mono">cap vrai ${c3(cv)} − déclinaison ${DECL}° = cap magnétique ${c3(cm)} · − déviation (${dev >= 0 ? '+' : '−'}${Math.abs(dev)}°) = <b>cap compas ${c3(cc)}</b></span>`; }
      cbox.append(h('b', null, 'Du cap vrai au cap compas'), h('p', { html: `Le compas du bord ne montre pas le nord vrai. Au Havre, la ${term('Déclinaison', 'déclinaison')} magnétique est faible (environ 0 à 1° est en 2026, on prend 1°). La ${term('Déviation', 'déviation')} vient des masses de fer du bateau (moteur, outils) : elle est propre à ton compas, et figure sur sa courbe de déviation. Ici, on la règle à la main. Le cap vrai utilisé est celui que tu viens de tracer sur la carte (090° tant que tu n’en as pas tracé).` }));
      slider(cbox, 'Déviation du compas du bord (est positif)', -5, 5, 1, dev, v => (v > 0 ? '+' : '') + v + '°', v => { dev = v; updCompass(); });
      cbox.append(cout); updCompass(); plus5.append(cbox);

      plus5.append(h('b', null, 'Faire le point avec deux relèvements'));
      const SCEN = [{ e: 4.4, n: 3.7 }, { e: 5.4, n: 4.25 }, { e: 6.4, n: 3.8 }]; let si = 0, rel = null, answered = false;
      const infoR = h('div', { class: 'panel carte-info', 'aria-live': 'polite' });
      const extraR = h('div', { style: { display: 'flex', flexDirection: 'column', gap: '10px' } });
      const mR = mkMap(plus5, p => clickRel(p), 'Carte fictive : faire le point avec deux relèvements');
      plus5.append(infoR, extraR);
      function newScen() {
        const T = SCEN[si % SCEN.length], b1 = Math.round(cap(T, PHARE)), b2 = Math.round(cap(T, CLOCHER));
        const d1 = { e: Math.sin(b1 * Math.PI / 180), n: -Math.cos(b1 * Math.PI / 180) }, d2 = { e: Math.sin(b2 * Math.PI / 180), n: -Math.cos(b2 * Math.PI / 180) };
        const rx = CLOCHER.e - PHARE.e, ry = CLOCHER.n - PHARE.n, det = (-d1.e) * d2.n - d2.e * (-d1.n);
        const t1 = (rx * d2.n - d2.e * ry) / det;
        rel = { b1, b2, P: { e: PHARE.e - t1 * d1.e, n: PHARE.n - t1 * d1.n }, d1, d2 }; answered = false;
      }
      function showRelIntro() {
        infoR.innerHTML = `<b>Relèvement</b> : tu vises un ${term('Amer', 'amer')} (le phare, le clocher) avec le compas de relèvement : la valeur lue est l’angle depuis le nord jusqu’à l’amer. Tu traces ensuite la droite sur la carte, qui passe par l’amer et par toi, dans le sens inverse. Avec <b>deux amers</b>, les deux droites se croisent : c’est ton point.<br><br><b>Exercice ${si % SCEN.length + 1}/3 :</b> le <b>phare</b> est relevé au <b>${c3(rel.b1)}</b> et le <b>clocher</b> au <b>${c3(rel.b2)}</b>. Touche la carte là où tu penses être.`;
        extraR.replaceChildren(h('div', { class: 'controls' },
          h('button', { type: 'button', class: 'btn small', 'on:click': () => { if (answered) return; mR.clear(); drawLines(false); } }, 'Tracer les droites (aide)'),
          h('button', { type: 'button', class: 'btn small', 'on:click': () => { si++; mR.clear(); newScen(); showRelIntro(); } }, 'Autre exercice')));
      }
      function drawLines(full) {
        const ov = mR.ov;
        [[PHARE, rel.d1, 'o-acc'], [CLOCHER, rel.d2, 'o-line']].forEach(([L, d, cls]) => {
          const len = dist(L, rel.P) + 0.9, e = { e: L.e - d.e * len, n: L.n - d.n * len };
          line(ov, L, e, cls);
        });
        text(ov, PHARE, c3(rel.b1), 'o-ta', 0, -16); text(ov, CLOCHER, c3(rel.b2), 'o-t', 0, -16);
      }
      function clickRel(p) {
        if (answered) return;
        if (inLand(p)) { infoR.innerHTML = 'Tu es sur la terre ferme ! Touche un point dans l’eau.'; return; }
        answered = true; mR.clear(); const ov = mR.ov; drawLines(true);
        marker(ov, p, 'toi', 'o-dot2'); const a = proj(rel.P);
        E('circle', { cx: a.x, cy: a.y, r: 12, class: 'o-ring' }, ov); const t = E('text', { class: 'o-ta', x: a.x + 18, y: a.y - 14 }, ov); t.textContent = 'Point vrai';
        line(ov, p, rel.P, 'o-thin');
        const err = dist(p, rel.P), m = err * 1852;
        const qual = err < 0.15 ? 'Excellent : tu es à moins de 300 m, c’est du travail de navigateur.' : err < 0.4 ? 'Bien. Cherche l’endroit où les deux droites se croisent, c’est le point.' : 'Trop loin. Les deux droites partent des amers et reviennent vers toi : le point est à leur croisement.';
        infoR.innerHTML = `<b>Erreur : ${f(m, 0)} m (${f(err, 2)} mille).</b> ${qual}<br>Le <b>point vrai</b> est à l’intersection des droites. Plus les deux amers sont écartés (idéalement 90°), plus le point est précis.`;
      }
      newScen(); showRelIntro();
      api.callout(plus5, 'retenir', `Cap compas = cap vrai − déclinaison − déviation (est positif). Un <b>relèvement</b> donne une droite de position ; <b>deux relèvements</b> de deux amers donnent ton point.`);
      api.callout(plus5, 'astuce', `Choisis deux amers écartés d’environ 90° : si les droites se croisent en biais très aigu, le point est imprécis. Et relève en dernier l’amer situé par le travers : c’est son relèvement qui change le plus vite.`);

      /* ================= 6. Tracer une route ================= */
      const s6 = api.section(root, '6. Tracer une route', { lead: 'Exercice final : de A à B sans danger' });
      api.say(s6, 'marie', `À toi de jouer. Va du point <b>A</b> (au large, au sud-ouest) au point <b>B</b> (l’entrée du port). Pose des points de route (waypoints) en touchant la carte. Je vérifie chaque segment <b>à marée basse</b>, donc au zéro des cartes : aucune sonde en dessous de <b>3 m</b>, et reste loin de la roche et de l’épave. Je te donne le cap et la distance de chaque segment, puis le temps à 6 nœuds.`);
      let way = [];
      const legs6 = h('div', { class: 'carte-legs', 'aria-live': 'polite' });
      const sum6 = h('div', { class: 'panel carte-info', 'aria-live': 'polite' });
      const m6 = mkMap(s6, p => {
        if (inLand(p)) { sum6.innerHTML = '<b>C’est la terre.</b> Pose ton point dans l’eau.'; return; }
        if (dist(p, B_PT) < 0.2) { sum6.innerHTML = 'B est déjà la destination, elle est ajoutée automatiquement à la fin.'; return; }
        if (way.length >= 10) { sum6.innerHTML = '10 points de route, c’est assez. Annule le dernier ou recommence.'; return; }
        way.push(p); draw6();
      }, 'Carte fictive : pose des points de route de A vers B');
      s6.append(h('div', { class: 'controls' },
        h('button', { type: 'button', class: 'btn', 'on:click': () => { way.pop(); draw6(); } }, 'Annuler le dernier point'),
        h('button', { type: 'button', class: 'btn', 'on:click': () => { way = []; draw6(); } }, 'Recommencer')), sum6, legs6);
      function leg(a, b) {
        const d = dist(a, b), n = Math.max(2, Math.ceil(d / 0.02)); let mn6 = 99, at = a, why = '';
        for (let i = 0; i <= n; i++) {
          const p = { e: a.e + (b.e - a.e) * i / n, n: a.n + (b.n - a.n) * i / n };
          const s = inLand(p) ? -9 : depth(p); if (s < mn6) { mn6 = s; at = p; }
        }
        let hz = null; for (const x of hazards) if (segDist(x.p, [a.e, a.n], [b.e, b.n]) < 0.15) hz = x;
        const bad = mn6 < DEEP_MIN || !!hz;
        if (mn6 <= -9) why = 'ce segment traverse la terre'; else if (hz) { why = 'ce segment passe trop près de ' + hz.n; at = hz.p; } else if (mn6 < 0) why = 'il traverse un découvrant (fond à sec à marée basse), sonde mini ' + f(-mn6) + ' m au-dessus du zéro'; else if (mn6 < DEEP_MIN) why = 'sonde mini ' + f(mn6) + ' m : moins de 3 m à marée basse';
        return { cap: cap(a, b), d, min: mn6, at, bad, why };
      }
      function draw6() {
        m6.clear(); const ov = m6.ov, pts = [A_PT].concat(way, [B_PT]);
        const L = []; let tot = 0, okAll = true;
        for (let i = 0; i < pts.length - 1; i++) {
          const g = leg(pts[i], pts[i + 1]); L.push(g); tot += g.d; if (g.bad) okAll = false;
          line(ov, pts[i], pts[i + 1], g.bad ? 'o-ko' : 'o-ok');
        }
        L.forEach(g => { if (g.bad) { const a = proj(g.at); E('path', { class: 'o-x', d: `M${a.x - 7} ${a.y - 7}l14 14M${a.x + 7} ${a.y - 7}l-14 14` }, ov); } });
        marker(ov, A_PT, 'A', 'o-dot2'); marker(ov, B_PT, 'B', 'o-dot2');
        way.forEach((p, i) => marker(ov, p, String(i + 1)));
        const nm = i => i === 0 ? 'A' : i === pts.length - 1 ? 'B' : String(i);
        legs6.replaceChildren(...L.map((g, i) => h('div', { class: 'carte-leg' + (g.bad ? ' ko' : '') },
          h('b', null, nm(i) + ' → ' + nm(i + 1)), h('span', { class: 'mono' }, 'cap ' + c3(g.cap) + ' · ' + f(g.d, 1) + ' mille' + (g.d >= 2 ? 's' : '') + (g.bad ? ' · DANGER' : ' · ok')),
          h('small', null, g.bad ? 'Non : ' + g.why + '.' : 'Sonde mini ' + f(g.min) + ' m à marée basse : assez d’eau pour BiWi.'))));
        const t6 = fmtT(tot / 6);
        if (!okAll) sum6.innerHTML = `<b>Route dangereuse.</b> Les segments en pointillés rouges croisent un danger (croix rouge). Déplace tes points de route. Longueur actuelle : ${f(tot, 1)} milles.`;
        else sum6.innerHTML = `<b>Route sûre.</b> Distance totale : <b>${f(tot, 1)} milles</b>, soit <b>${t6}</b> à 6 nœuds. ${tot < 8.5 ? 'Tu as bien optimisé la distance.' : 'Tu peux encore raccourcir en passant plus près des dangers (avec marge).'} Bravo, Marie valide le plan de route !`;
      }
      draw6();
      api.callout(s6, 'astuce', `Un plan de route sérieux se fait à marée basse (zéro des cartes) : si ça passe là, ça passera partout. On garde de la marge autour des dangers, et on note le cap et la distance de chaque segment.`);
      api.callout(s6, 'attention', `Cette carte est fictive : pour naviguer au Havre, utilise les cartes officielles du SHOM et l’annuaire des marées.`);

      /* ================= 7. Quiz ================= */
      const s7 = api.section(root, '7. Quiz', { lead: 'Vérifie ce que tu as retenu' });
      api.quiz(s7, 'carte');

      return () => { };
    }
  });
})();
