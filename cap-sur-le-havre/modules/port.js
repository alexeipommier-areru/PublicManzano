(function () {
CSLH.registerModule({
  id: 'port',
  render(root, api) {
    const h = api.h;
    const NS = 'http://www.w3.org/2000/svg';
    const timers = new Set();
    let raf = 0;
    let dead = false;
    const later = (fn, ms) => { const t = setTimeout(() => { timers.delete(t); if (!dead) fn(); }, ms); timers.add(t); return t; };

    /* ---------- styles scopés (une seule injection) ---------- */
    if (!document.getElementById('port-style')) {
      const st = document.createElement('style');
      st.id = 'port-style';
      st.textContent = `
.port-warn { border: 2px dashed var(--accent); border-radius: var(--radius); padding: 8px 12px; font-size: .92rem; color: var(--ink); background: var(--card); max-width: 72ch; }
.port-warn b { color: var(--accent); font-family: var(--f-display); text-transform: uppercase; letter-spacing: .06em; }
.port-svg { width: 100%; height: auto; display: block; border-radius: var(--radius); border: 1px solid var(--line); background: var(--sea); touch-action: manipulation; }
.port-sea { fill: var(--sea); }
.port-wave { fill: none; stroke: var(--sea-deep); stroke-width: 2; stroke-linecap: round; }
.port-land { fill: var(--land); stroke: var(--ink); stroke-width: 1.6; stroke-linejoin: round; }
.port-dig-o { fill: none; stroke: var(--ink); stroke-width: 15; stroke-linecap: round; stroke-linejoin: round; }
.port-dig { fill: none; stroke: var(--land); stroke-width: 11; stroke-linecap: round; stroke-linejoin: round; }
.port-hatch { stroke: var(--sea-deep); stroke-width: 3; }
.port-chan { fill: none; stroke: var(--accent); stroke-width: 3.2; stroke-dasharray: 1 8; stroke-linecap: round; }
.port-chan2 { fill: none; stroke: var(--accent); stroke-width: 2; stroke-dasharray: 1 8; stroke-linecap: round; opacity: .7; }
.port-lane { fill: none; stroke: var(--accent); stroke-width: 44; stroke-linecap: round; stroke-linejoin: round; opacity: .09; }
.port-red { fill: var(--babord); stroke: var(--ink); stroke-width: 1.4; }
.port-green { fill: var(--tribord); stroke: var(--ink); stroke-width: 1.4; }
.port-ponton { fill: var(--card); stroke: var(--ink); stroke-width: 1; }
.port-slip { fill: var(--card); stroke: var(--ink-soft); stroke-width: 1; }
.port-biwi-slip { fill: var(--accent); stroke: var(--ink); stroke-width: 1.4; }
.port-bldg { fill: var(--card); stroke: var(--ink); stroke-width: 1.6; }
.port-fuel { fill: var(--buoy-yellow); stroke: var(--ink); stroke-width: 1.2; }
.port-txt { fill: var(--ink); font-family: var(--f-body); font-weight: 700; paint-order: stroke; stroke: var(--sea); stroke-width: 4px; stroke-linejoin: round; text-anchor: middle; pointer-events: none; }
.port-txt.land { stroke: var(--land); }
.port-lowres .port-txt.minor { display: none; }
.port-txt.soft { fill: var(--ink-soft); font-style: italic; font-weight: 600; }
.port-cargo { fill: var(--ink-soft); stroke: var(--ink); stroke-width: 1.4; }
.port-cont-a { fill: var(--babord); } .port-cont-b { fill: var(--c-bruno); } .port-cont-c { fill: var(--buoy-yellow); }
.port-ferry { fill: var(--card); stroke: var(--ink); stroke-width: 1.6; }
.port-ferry-s { fill: var(--accent); }
.port-hull { fill: var(--card); stroke: var(--ink); stroke-width: 1.6; }
.port-hull.me { fill: var(--accent); }
.port-hull.other { fill: var(--buoy-yellow); }
.port-mast { stroke: var(--ink); stroke-width: 2; }
.port-mk { cursor: pointer; }
.port-mk .bg { fill: var(--card); stroke: var(--accent); stroke-width: 3; }
.port-mk text { fill: var(--accent); font-family: var(--f-display); font-weight: 700; font-size: 20px; text-anchor: middle; pointer-events: none; }
.port-mk .hit { fill: transparent; }
.port-mk.on .bg { fill: var(--accent); }
.port-mk.on text { fill: var(--accent-ink); }
.port-mk:focus-visible { outline: none; }
.port-mk:focus-visible .bg { stroke: var(--ink); stroke-width: 4; }
.port-warnring { fill: none; stroke: var(--babord); stroke-width: 3; stroke-dasharray: 6 5; }
.port-legend { display: flex; flex-wrap: wrap; gap: 6px 16px; font-size: .9rem; color: var(--ink-soft); align-items: center; }
.port-legend i { display: inline-block; width: 14px; height: 14px; border: 1.5px solid var(--ink); vertical-align: -2px; margin-right: 6px; }
.port-legend i.r { background: var(--babord); } .port-legend i.g { background: var(--tribord); border-radius: 50% 50% 0 0; }
.port-legend i.m { background: none; border: 0; border-top: 3px dotted var(--accent); height: 0; width: 20px; vertical-align: 3px; }
.port-chips { display: flex; flex-wrap: wrap; gap: 8px; }
.port-chips .btn { min-height: 44px; }
.port-card { background: var(--card); border: 1px solid var(--line); border-left: 5px solid var(--accent); border-radius: 0 var(--radius) var(--radius) 0; padding: 12px 14px; min-height: 96px; max-width: 72ch; }
.port-card h3 { font-size: 1.3rem; text-transform: uppercase; margin-bottom: 4px; }
.port-card p + p { margin-top: 6px; }
.port-vocab { display: grid; grid-template-columns: repeat(auto-fill, minmax(200px, 1fr)); gap: 8px; }
.port-vocab div { background: var(--card); border: 1px solid var(--line); border-radius: var(--radius); padding: 8px 12px; font-size: .93rem; line-height: 1.35; }
.port-vocab b { font-family: var(--f-display); text-transform: uppercase; letter-spacing: .03em; font-size: 1.05rem; display: block; }
.port-rope { cursor: pointer; }
.port-rope .vis { fill: none; stroke: var(--ink); stroke-width: 3.2; stroke-linecap: round; }
.port-rope .hit { fill: none; stroke: transparent; stroke-width: 30; stroke-linecap: round; }
.port-rope.on .vis { stroke: var(--accent); stroke-width: 5; }
.port-rope.ok .vis { stroke: var(--tribord); stroke-width: 5; }
.port-rope.ko .vis { stroke: var(--babord); stroke-width: 5; }
.port-rope:focus-visible { outline: none; }
.port-rope:focus-visible .vis { stroke: var(--accent); stroke-width: 6; }
.port-part { cursor: pointer; }
.port-part:focus-visible { outline: 3px solid var(--accent); outline-offset: 2px; }
.port-check { display: grid; gap: 8px; }
.port-check button { display: grid; grid-template-columns: 30px 1fr; gap: 10px; align-items: center; text-align: left; background: var(--card); border: 2px solid var(--line); border-radius: var(--radius); padding: 8px 12px; min-height: 52px; cursor: pointer; }
.port-check button .bx { width: 26px; height: 26px; border: 2px solid var(--ink); border-radius: 6px; display: grid; place-items: center; font-weight: 700; color: var(--accent-ink); }
.port-check button[aria-pressed="true"] { border-color: var(--tribord); background: color-mix(in srgb, var(--tribord) 12%, var(--card)); }
.port-check button[aria-pressed="true"] .bx { background: var(--tribord); border-color: var(--tribord); }
.port-check small { display: block; color: var(--ink-soft); font-size: .86rem; line-height: 1.3; }
.port-bar { height: 8px; background: var(--sea); border-radius: 4px; overflow: hidden; }
.port-bar i { display: block; height: 100%; background: var(--tribord); transition: width .25s; }
.port-q { background: var(--card); border: 2px solid var(--accent); border-radius: var(--radius); padding: 12px; display: flex; flex-direction: column; gap: 8px; }
.port-q .qt { font-weight: 700; font-size: 1.1rem; }
.port-q .opt { text-align: left; border: 2px solid var(--line); background: var(--card); border-radius: var(--radius); padding: 10px 14px; cursor: pointer; min-height: 48px; font-size: 1rem; }
.port-q .opt:hover:not([disabled]) { border-color: var(--ink); }
.port-q .opt.ok { border-color: var(--tribord); background: color-mix(in srgb, var(--tribord) 14%, var(--card)); }
.port-q .opt.ko { border-color: var(--babord); background: color-mix(in srgb, var(--babord) 12%, var(--card)); }
.port-fb { padding: 10px 14px; border-radius: var(--radius); background: var(--sea); max-width: 72ch; }
.port-hud { display: flex; gap: 10px 18px; flex-wrap: wrap; font-family: var(--f-mono); font-size: .86rem; color: var(--ink-soft); }
.port-hud b { color: var(--ink); font-weight: 500; }
.port-radio { background: var(--sea); border-radius: var(--radius); padding: 14px; display: flex; flex-direction: column; gap: 12px; max-width: 460px; border: 2px solid var(--ink); }
.port-lcd { background: var(--ink); color: var(--paper); border-radius: 8px; padding: 10px 12px; font-family: var(--f-mono); font-size: .88rem; line-height: 1.35; min-height: 150px; display: flex; flex-direction: column; gap: 4px; }
.port-lcd .top { display: flex; justify-content: space-between; align-items: baseline; gap: 8px; border-bottom: 1px solid var(--ink-soft); padding-bottom: 4px; }
.port-lcd .ch { font-size: 1.7rem; letter-spacing: .06em; }
.port-lcd .nm { font-size: .78rem; opacity: .85; text-align: right; }
.port-lcd .ln { overflow-wrap: anywhere; }
.port-lcd .tx { opacity: .75; }
.port-lcd .st { margin-left: auto; font-size: .75rem; }
.port-chbtn { display: grid; grid-template-columns: repeat(3, 1fr); gap: 8px; }
.port-chbtn .btn { font-family: var(--f-mono); font-size: 1.3rem; min-height: 56px; }
.port-chbtn .btn small { display: block; font-family: var(--f-body); font-size: .72rem; font-weight: 600; }
.port-msg { display: flex; flex-wrap: wrap; gap: 6px; min-height: 52px; align-items: center; background: var(--card); border: 1px dashed var(--ink-soft); border-radius: var(--radius); padding: 8px; }
.port-msg .pc { background: var(--ink); color: var(--paper); border-radius: 999px; padding: 6px 12px; font-weight: 600; font-size: .95rem; }
.port-sit { background: var(--card); border: 1px solid var(--line); border-radius: var(--radius); padding: 10px 12px; display: flex; flex-direction: column; gap: 8px; }
.port-sit.ok { border-color: var(--tribord); } .port-sit.ko { border-color: var(--babord); }
.port-tide-range { width: 100%; min-height: 44px; accent-color: var(--accent); }
.port-big { font-family: var(--f-mono); font-size: 1.15rem; color: var(--ink); }
.port-svg.tide { background: var(--paper); }
.port-water { fill: var(--sea); stroke: none; }
.port-bed { fill: var(--land); stroke: var(--ink); stroke-width: 1.4; }
.port-line { fill: none; stroke: var(--accent); stroke-width: 3; }
.port-grid { stroke: var(--line); stroke-width: 1; }
.port-small-txt { fill: var(--ink-soft); font-family: var(--f-mono); font-size: 11px; }
`;
      document.head.append(st);
    }

    /* ---------- SVG ---------- */
    function S(tag, attrs, ...kids) {
      const el = document.createElementNS(NS, tag);
      for (const k in (attrs || {})) {
        const v = attrs[k];
        if (v == null || v === false) continue;
        if (k.startsWith('on:')) el.addEventListener(k.slice(3), v);
        else el.setAttribute(k, v);
      }
      for (const c of kids.flat()) { if (c == null || c === false) continue; el.append(c.nodeType ? c : document.createTextNode(String(c))); }
      return el;
    }
    /* ---- texte lisible : au moins 13 px à l'écran, quelle que soit la largeur du schéma ---- */
    const ros = [];
    function fit(svg) {
      const vb = svg.viewBox.baseVal;
      const apply = () => {
        const cw = svg.getBoundingClientRect().width; if (!cw) return;
        const ratio = cw / vb.width, need = 13 / ratio;
        svg.classList.toggle('port-lowres', ratio < 0.8);
        svg.querySelectorAll('text').forEach(t => {
          if (t.__b == null) t.__b = parseFloat(getComputedStyle(t).fontSize) || 16;
          t.style.fontSize = Math.max(t.__b, need) + 'px';
        });
        svg.querySelectorAll('.port-mk').forEach(g => {
          if (g.__tr == null) g.__tr = g.getAttribute('transform') || '';
          g.setAttribute('transform', g.__tr + ' scale(' + Math.max(1, need / 20).toFixed(3) + ')');
        });
      };
      svg.__fit = apply;
      if (window.ResizeObserver) { const ro = new ResizeObserver(apply); ro.observe(svg); ros.push(ro); }
      return svg;
    }
    const warnTop = () => h('div', { class: 'port-warn', html: '<b>Carte simplifiée.</b> Schéma pédagogique : ne jamais l\'utiliser pour naviguer. Utilise les cartes du SHOM et les instructions nautiques.' });
    const warnBottom = () => h('div', { class: 'port-warn', html: '<b>Rappel.</b> Carte simplifiée, ne jamais l\'utiliser pour naviguer : utilise les cartes du SHOM et les instructions nautiques.' });

    /* ---------- chemins (polylignes) ---------- */
    function pinfo(pts) {
      const cum = [0];
      for (let i = 1; i < pts.length; i++) cum.push(cum[i - 1] + Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]));
      return { pts, cum, len: cum[cum.length - 1] };
    }
    function at(info, s) {
      const d = Math.max(0, Math.min(1, s)) * info.len;
      let i = 1;
      while (i < info.cum.length - 1 && info.cum[i] < d) i++;
      const a = info.pts[i - 1], b = info.pts[i];
      const seg = info.cum[i] - info.cum[i - 1] || 1;
      const f = (d - info.cum[i - 1]) / seg;
      const dx = b[0] - a[0], dy = b[1] - a[1];
      return { x: a[0] + dx * f, y: a[1] + dy * f, ang: Math.atan2(dx, -dy) * 180 / Math.PI };
    }
    const pw = (map, u) => {
      if (u <= map[0][0]) return map[0][1];
      for (let i = 1; i < map.length; i++) if (u <= map[i][0]) { const f = (u - map[i - 1][0]) / (map[i][0] - map[i - 1][0] || 1); return map[i - 1][1] + f * (map[i][1] - map[i - 1][1]); }
      return map[map.length - 1][1];
    };

    /* ---------- géométrie de la carte (viewBox 0 90 700 450) ---------- */
    const CH_A = [40, 190], CH_B = [250, 290];
    const chanC = t => [CH_A[0] + (CH_B[0] - CH_A[0]) * t, CH_A[1] + (CH_B[1] - CH_A[1]) * t];
    const chanN = (() => { const dx = CH_B[0] - CH_A[0], dy = CH_B[1] - CH_A[1], l = Math.hypot(dx, dy); return [dy / l, -dx / l]; })(); // nord du chenal
    const BIWI_OUT = [[522, 150], [522, 205], [497, 226], [494, 262], [430, 268], [330, 272], [266, 274], [50, 172]];
    let uid = 0;

    function shipCargo(g, len, withClass) {
      const w = 11, L = len / 2;
      g.append(S('path', { class: 'port-cargo', d: `M0,${-L} L${w},${-L + 16} L${w},${L} L${-w},${L} L${-w},${-L + 16} Z` }));
      const cls = ['port-cont-a', 'port-cont-b', 'port-cont-c', 'port-cont-b', 'port-cont-a'];
      for (let i = 0; i < 5; i++) g.append(S('rect', { class: cls[i], x: -8, y: -L + 24 + i * ((len - 34) / 5), width: 16, height: (len - 34) / 5 - 3 }));
      g.append(S('rect', { class: 'port-bldg', x: -7, y: L - 12, width: 14, height: 8 }));
    }
    function shipFerry(g, len) {
      const w = 12, L = len / 2;
      g.append(S('path', { class: 'port-ferry', d: `M0,${-L} L${w},${-L + 18} L${w},${L} L${-w},${L} L${-w},${-L + 18} Z` }));
      g.append(S('rect', { class: 'port-ferry-s', x: -w, y: -L / 3, width: 2 * w, height: 6 }));
      g.append(S('rect', { class: 'port-cargo', x: -7, y: -L / 3 + 12, width: 14, height: L * .9 }));
    }
    function sailHull(g, cls) {
      g.append(S('path', { class: 'port-hull ' + cls, d: 'M0,-19 C8,-10 10,6 6,17 L-6,17 C-10,6 -8,-10 0,-19 Z' }));
      g.append(S('line', { class: 'port-mast', x1: 0, y1: -6, x2: 0, y2: 10 }));
    }

    function drawMap(opts) {
      const id = 'port-h' + (++uid);
      const svg = fit(S('svg', { viewBox: '0 90 700 450', class: 'port-svg', role: 'img', 'aria-label': opts.label }));
      svg.append(S('defs', null, S('pattern', { id, width: 12, height: 12, patternUnits: 'userSpaceOnUse', patternTransform: 'rotate(45)' }, S('line', { class: 'port-hatch', x1: 0, y1: 0, x2: 0, y2: 12 }))));
      svg.append(S('rect', { class: 'port-sea', x: 0, y: 90, width: 700, height: 450 }));
      [[40, 470], [150, 505], [240, 440], [60, 380], [200, 400], [90, 300], [30, 520], [180, 335], [330, 470], [360, 510], [20, 250]].forEach(([x, y]) =>
        svg.append(S('path', { class: 'port-wave', d: `M${x},${y} q6,-6 12,0 t12,0 t12,0` })));
      // zone de commerce hachurée
      svg.append(S('rect', { x: 450, y: 372, width: 120, height: 168, fill: `url(#${id})`, opacity: .55 }));
      // terre
      svg.append(S('polygon', { class: 'port-land', points: '440,90 700,90 700,540 570,540 570,372 620,372 620,236 520,236 520,224 620,224 620,110 470,110 470,232 440,232' }));
      svg.append(S('polygon', { class: 'port-land', points: '330,372 450,372 450,540 330,540' }));
      // digues
      const dn = 'M440,230 L330,230 L250,248', ds = 'M330,372 L300,370 L268,346';
      svg.append(S('path', { class: 'port-dig-o', d: dn }), S('path', { class: 'port-dig-o', d: ds }), S('path', { class: 'port-dig', d: dn }), S('path', { class: 'port-dig', d: ds }));
      // voie des navires de commerce
      const lane = 'M0,188 L250,300 L390,304 L480,336 L510,380 L510,540';
      svg.append(S('path', { class: 'port-lane', d: lane }));
      // chenal
      svg.append(S('path', { class: 'port-chan', d: `M${CH_A[0]},${CH_A[1]} L${CH_B[0]},${CH_B[1]}` }));
      svg.append(S('path', { class: 'port-chan2', d: 'M250,290 L400,305 L480,336 L510,380 L510,540' }));
      // bouées : rouge au nord, vert au sud
      [.08, .36, .64].forEach(t => {
        const c = chanC(t);
        const r = [c[0] + 38 * chanN[0], c[1] + 38 * chanN[1]], g = [c[0] - 38 * chanN[0], c[1] - 38 * chanN[1]];
        svg.append(S('rect', { class: 'port-red', x: r[0] - 6, y: r[1] - 8, width: 12, height: 16, rx: 1 }));
        svg.append(S('path', { class: 'port-green', d: `M${g[0]},${g[1] - 10} L${g[0] + 8},${g[1] + 8} L${g[0] - 8},${g[1] + 8} Z` }));
      });
      // port de plaisance : pontons et bateaux
      [500, 545, 590].forEach(x => {
        svg.append(S('rect', { class: 'port-ponton', x: x - 4, y: 112, width: 8, height: 84 }));
        for (let y = 124; y < 196; y += 18) svg.append(S('rect', { class: 'port-ponton', x: x + 4, y: y + 5, width: 9, height: 3 }));
      });
      [[522, 130], [522, 168], [567, 128], [567, 148], [567, 188], [610, 140]].forEach(([x, y]) =>
        svg.append(S('ellipse', { class: 'port-slip', cx: x, cy: y, rx: 6, ry: 14 })));
      if (opts.biwiAtBerth) svg.append(S('ellipse', { class: 'port-biwi-slip', cx: 522, cy: 150, rx: 7, ry: 15 }));
      // capitainerie
      svg.append(S('rect', { class: 'port-bldg', x: 636, y: 140, width: 54, height: 44 }));
      svg.append(S('path', { class: 'port-bldg', d: 'M632,140 L663,122 L694,140 Z' }));
      // ponton carburant (exemple)
      svg.append(S('rect', { class: 'port-fuel', x: 565, y: 236, width: 10, height: 28 }));
      if (opts.statics) {
        const c = S('g', { transform: 'translate(478,462) rotate(0)' }); shipCargo(c, 96); svg.append(c);
        const f = S('g', { transform: 'translate(552,452) rotate(0)' }); shipFerry(f, 72); svg.append(f);
      }
      // textes
      const T = (x, y, txt, cls, size, rot) => svg.append(S('text', { class: 'port-txt ' + (cls || ''), x, y, 'font-size': size || 18, transform: rot ? `rotate(${rot} ${x} ${y})` : null }, txt));
      const ang = Math.atan2(CH_B[1] - CH_A[1], CH_B[0] - CH_A[0]) * 180 / Math.PI;
      T(135, 430, 'Mer (baie de Seine)', 'soft', 24);
      T(172, 182, 'Chenal d\'accès', '', 18, ang);
      T(520, 324, 'AVANT-PORT', '', 19);
      T(545, 217, 'Port de plaisance', 'minor', 15);
      T(510, 398, 'Navires de commerce', 'minor', 14);
      T(660, 207, 'Capitainerie', 'land minor', 13);
      T(390, 468, 'Terre', 'land soft', 20);
      // rose du nord
      const n = S('g', { transform: 'translate(40,130)' }, S('path', { d: 'M0,-26 L9,6 L0,0 L-9,6 Z', fill: 'var(--ink)' }), S('text', { class: 'port-txt', x: 0, y: 26, 'font-size': 18 }, 'N'));
      svg.append(n);
      return { svg, id };
    }

    /* ======================================================================
       1. BIENVENUE AU PORT DE PLAISANCE
       ====================================================================== */
    const s1 = api.section(root, 'Bienvenue au port de plaisance', { lead: 'Où dort BiWi, et comment elle est attachée.' });
    api.callout(s1, 'astuce', `<b>Avant de commencer.</b> Ce module réutilise des notions vues ailleurs : les règles de barre (qui s'écarte devant qui, module <a href="#securite">La sécurité</a>), le balisage (rouge à gauche en entrant, module <a href="#balisage">Balisage et instruments</a>) et les marées (module <a href="#carte">La carte marine</a>). Pas de panique : chaque point est expliqué sur place, et tu peux y revenir ensuite.`);
    api.say(s1, 'marie', `Salut ! Moi c'est Marie, je m'occupe de la navigation. Au Havre, BiWi dort dans le <b>port de plaisance</b>. À l'arrivée, on passe d'abord par la ${api.term('Capitainerie', 'capitainerie')} : c'est le bureau du port, qui dit où se mettre. BiWi est amarrée à un ${api.term('Ponton', 'ponton')}, le long d'un ${api.term('Catway', 'catway')}, la petite passerelle fixe entre deux bateaux.`);
    s1.append(h('div', { class: 'port-vocab' },
      h('div', { html: '<b>Ponton</b>Plancher flottant où on s\'amarre.' }),
      h('div', { html: '<b>Catway</b>Passerelle étroite entre deux bateaux.' }),
      h('div', { html: '<b>Amarres</b>Les cordes qui tiennent le bateau à quai.' }),
      h('div', { html: '<b>Pare-battages</b>Gros coussins qui protègent la coque.' })));

    // schéma d'amarrage
    const mooring = (() => {
      const svg = fit(S('svg', { viewBox: '0 0 560 300', class: 'port-svg', role: 'img', 'aria-label': 'BiWi vue du dessus, amarrée le long d\'un catway, avec ses quatre amarres' }));
      svg.append(S('rect', { class: 'port-sea', x: 0, y: 0, width: 560, height: 300 }));
      const info = S('text', { class: 'port-txt', x: 400, y: 28, 'font-size': 17 }, 'Vue du dessus · avant en haut');
      // ponton principal + catway
      const parts = {};
      const part = (key, el, label) => { el.classList.add('port-part'); el.setAttribute('tabindex', '0'); el.setAttribute('role', 'button'); el.setAttribute('aria-label', label); parts[key] = el; return el; };
      svg.append(info);
      svg.append(part('ponton', S('rect', { class: 'port-bldg', x: 20, y: 262, width: 520, height: 28 }), 'Ponton'));
      svg.append(part('catway', S('rect', { class: 'port-bldg', x: 100, y: 24, width: 44, height: 238 }), 'Catway'));
      svg.append(S('text', { class: 'port-txt', x: 122, y: 150, 'font-size': 17, transform: 'rotate(-90 122 150)' }, 'catway'));
      svg.append(S('text', { class: 'port-txt', x: 380, y: 282, 'font-size': 16 }, 'ponton'));
      // taquets du catway
      const CY = { pa: 44, ga: 130, gr: 184, pr: 250 };
      Object.values(CY).forEach(y => svg.append(S('circle', { cx: 144, cy: y, r: 5, fill: 'var(--ink)' })));
      // coque
      const hull = S('g', { transform: 'translate(300,150)' },
        S('path', { class: 'port-hull', d: 'M0,-96 C34,-64 44,0 34,76 L28,98 L-28,98 L-34,76 C-44,0 -34,-64 0,-96 Z' }),
        S('path', { d: 'M-16,-30 L16,-30 L14,40 L-14,40 Z', fill: 'var(--sea)', stroke: 'var(--ink)', 'stroke-width': 1.5 }),
        S('line', { class: 'port-mast', x1: 0, y1: -4, x2: 0, y2: 4 }),
        S('text', { class: 'port-txt', x: 0, y: 70, 'font-size': 20, style: 'stroke:var(--card)' }, 'BiWi'));
      svg.append(hull);
      // pare-battages
      [-20, 54].forEach((dy, i) => svg.append(part('fender' + i, S('ellipse', { cx: 258, cy: 150 + dy, rx: 9, ry: 17, fill: 'var(--buoy-yellow)', stroke: 'var(--ink)', 'stroke-width': 1.5 }), 'Pare-battage')));
      // taquets du bateau (bord bâbord, côté catway)
      const bow = [280, 88], stern = [266, 216];
      svg.append(S('circle', { cx: bow[0], cy: bow[1], r: 5, fill: 'var(--ink)' }), S('circle', { cx: stern[0], cy: stern[1], r: 5, fill: 'var(--ink)' }));
      const ropes = [
        { id: 'pa', name: 'Pointe avant', from: bow, to: [144, CY.pa], text: 'Part de l\'<b>avant</b> du bateau et va vers l\'<b>avant</b>, au-delà de l\'étrave. Elle empêche BiWi de reculer.', lbl: [185, 44] },
        { id: 'ga', name: 'Garde avant', from: bow, to: [144, CY.ga], text: 'Part de l\'<b>avant</b> du bateau et revient vers l\'<b>arrière</b>. Elle empêche BiWi d\'avancer.', lbl: [190, 118] },
        { id: 'gr', name: 'Garde arrière', from: stern, to: [144, CY.gr], text: 'Part de l\'<b>arrière</b> du bateau et va vers l\'<b>avant</b>. Elle empêche BiWi de reculer.', lbl: [190, 194] },
        { id: 'pr', name: 'Pointe arrière', from: stern, to: [144, CY.pr], text: 'Part de l\'<b>arrière</b> du bateau et va vers l\'<b>arrière</b>, au-delà de la poupe. Elle empêche BiWi d\'avancer.', lbl: [186, 256] }
      ];
      ropes.forEach(r => {
        const d = `M${r.from[0]},${r.from[1]} L${r.to[0]},${r.to[1]}`;
        const g = S('g', { class: 'port-rope', tabindex: 0, role: 'button', 'aria-label': r.name }, S('path', { class: 'hit', d }), S('path', { class: 'vis', d }));
        r.el = g; svg.append(g);
      });
      return { svg, ropes, parts };
    })();

    const infoCard = h('div', { class: 'port-card', 'aria-live': 'polite' }, h('h3', null, 'Clique sur une amarre'), h('p', null, 'Touche une des quatre cordes du schéma, ou le catway, le ponton, un pare-battage : tu verras son nom et son rôle.'));
    const testBar = h('div', { class: 'controls' });
    const scoreEl = h('span', { class: 'mono', style: { alignSelf: 'center' } }, '');
    s1.append(h('div', { class: 'row' }, h('div', { class: 'grow', style: { flexBasis: '340px' } }, mooring.svg), h('div', { class: 'grow', style: { flexBasis: '260px', display: 'flex', flexDirection: 'column', gap: '10px' } }, infoCard, testBar, scoreEl)));

    const show = (name, html) => { infoCard.innerHTML = ''; infoCard.append(h('h3', null, name), h('p', { html })); };
    const partTexts = {
      ponton: ['Ponton', 'Le grand plancher flottant sur lequel on marche. Les catways s\'y accrochent comme les dents d\'un peigne.'],
      catway: ['Catway', 'La passerelle fixe qui sépare deux bateaux. On y accroche les amarres, et on y monte pour embarquer.'],
      fender0: ['Pare-battage', 'Gros coussin gonflé accroché à la coque, à la hauteur du ponton : il encaisse les chocs et protège la coque.'],
      fender1: ['Pare-battage', 'Gros coussin gonflé accroché à la coque, à la hauteur du ponton : il encaisse les chocs et protège la coque.']
    };
    let testing = null, good = 0, tries = 0;
    const clearMarks = () => mooring.ropes.forEach(r => r.el.classList.remove('on', 'ok', 'ko'));
    mooring.ropes.forEach(r => {
      const act = () => {
        if (testing) {
          tries++;
          clearMarks();
          const ok = r.id === testing.id;
          r.el.classList.add(ok ? 'ok' : 'ko');
          if (ok) { good++; show('Bien vu !', `C'est bien la <b>${testing.name.toLowerCase()}</b>. ${testing.text}`); testing = null; nextBtn.disabled = false; }
          else show('Pas celle-là', `Tu as touché la <b>${r.name.toLowerCase()}</b>. ${r.text} Cherche encore la <b>${testing.name.toLowerCase()}</b>.`);
          scoreEl.textContent = 'Test : ' + good + ' trouvée' + (good > 1 ? 's' : '') + ' en ' + tries + ' essai' + (tries > 1 ? 's' : '');
          return;
        }
        clearMarks(); r.el.classList.add('on'); show(r.name, r.text);
      };
      r.el.addEventListener('click', act);
      r.el.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); act(); } });
    });
    Object.keys(mooring.parts).forEach(k => {
      const act = () => { if (testing) { show('Cherche une amarre', `Pour le test, clique sur la <b>${testing.name.toLowerCase()}</b>.`); return; } clearMarks(); show(partTexts[k][0], partTexts[k][1]); };
      mooring.parts[k].addEventListener('click', act);
      mooring.parts[k].addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); act(); } });
    });
    const nextBtn = h('button', { class: 'btn primary', type: 'button', 'on:click': () => {
      clearMarks();
      const pool = mooring.ropes.filter(r => !testing || r.id !== testing.id);
      testing = pool[Math.floor(Math.random() * pool.length)];
      show('Teste-toi', `Clique sur la <b>${testing.name.toLowerCase()}</b>.`);
      nextBtn.textContent = 'Autre amarre'; nextBtn.disabled = true;
    } }, 'Teste-moi');
    testBar.append(nextBtn);
    api.callout(s1, 'retenir', `Quatre amarres tiennent BiWi : la <b>pointe avant</b> et la <b>garde avant</b> à l'avant, la <b>pointe arrière</b> et la <b>garde arrière</b> à l'arrière. Les <b>pointes</b> partent vers l'extérieur du bateau, les <b>gardes</b> partent vers le milieu du bateau. Les ${api.term('Pare-battages', 'pare-battages')} protègent la coque.`);

    /* ======================================================================
       2. LA CARTE DU PORT
       ====================================================================== */
    const s2 = api.section(root, 'La carte du port', { lead: 'Un schéma pour te repérer. Touche un point.' });
    api.say(s2, 'marie', `Voici un schéma du port du Havre. La côte est orientée à peu près nord-sud et la mer est à l'<b>ouest</b>, à gauche de l'écran. Le port de plaisance est <b>au nord</b> de l'${api.term('Avant-port', 'avant-port')}, protégé par la digue Nord. L'avant-port est <b>partagé avec les navires de commerce</b> : ferries, porte-conteneurs. Touche un numéro pour avoir sa fiche.`);
    s2.append(warnTop());
    const map = drawMap({ label: 'Schéma simplifié du port du Havre : mer à l\'ouest, entrée entre les digues Nord et Sud, avant-port, port de plaisance au nord, zone de commerce au sud', statics: true, biwiAtBerth: true });
    const POI = [
      { n: 1, k: 'pontons', x: 612, y: 176, name: 'Pontons du port de plaisance', html: [
        'C\'est là que BiWi dort : chaque bateau a sa place le long d\'un ponton, à côté d\'un catway.',
        'Avant de partir, vérifie que BiWi est bien libre : passerelle rentrée, câbles débranchés, amarres prêtes à larguer.'] },
      { n: 2, k: 'capitainerie', x: 663, y: 108, name: 'Capitainerie', html: [
        'Le bureau du port de plaisance. Tu l\'appelles à la <b>VHF, canal 9</b>, pour annoncer ton arrivée ou demander où te mettre.',
        'Elle te donne les consignes : suis-les, elles passent avant ce que tu avais prévu.'] },
      { n: 3, k: 'carburant', x: 600, y: 270, name: 'Ponton carburant (exemple)', html: [
        'Un ponton où on fait le plein de gasoil. Sur ce schéma, il est là à titre d\'exemple : sur place, lis le plan du port.',
        'On l\'aborde lentement, moteur coupé pendant le plein, sans flamme ni cigarette.'] },
      { n: 4, k: 'avant', x: 400, y: 318, name: 'Avant-port', html: [
        'Le grand bassin d\'entrée, <b>partagé avec les navires de commerce</b> (ferries, porte-conteneurs).',
        'Tu serres la rive sur ta droite, tu écoutes le <b>canal 12</b> (Havre Port) et tu ne coupes jamais la route d\'un grand navire.'] },
      { n: 5, k: 'nord', x: 385, y: 206, name: 'Digue Nord', html: [
        'Longue jetée qui protège l\'avant-port et le port de plaisance de la mer du large.',
        'Son extrémité marque, avec celle de la digue Sud, l\'<b>entrée du port</b>. Autour des têtes de digue, il peut y avoir des remous et du courant : garde de la marge.'] },
      { n: 6, k: 'sud', x: 392, y: 400, name: 'Digue Sud', html: [
        'La jetée de l\'autre côté de l\'entrée, côté trafic de commerce.',
        'Entre les deux digues, le passage est ouvert vers l\'<b>ouest</b>, vers la mer.'] },
      { n: 7, k: 'entree', x: 259, y: 297, name: 'Entrée du port', html: [
        'Le passage entre l\'extrémité de la digue Nord et celle de la digue Sud, ouvert vers l\'ouest.',
        'C\'est un endroit étroit où les grands navires n\'ont presque pas de marge : <b>règle 9</b> (chenal étroit), un voilier ne doit pas les gêner. Vitesse limitée, VHF allumée.'] },
      { n: 8, k: 'chenal', x: 145, y: 252, name: 'Chenal d\'accès', html: [
        'Il part de l\'entrée vers l\'ouest-nord-ouest. Les pointillés magenta marquent son axe.',
        '<b>En entrant</b> (cap à l\'est) : bouées <b style="color:var(--babord)">rouges à bâbord</b>, donc au nord, et <b style="color:var(--tribord-ink)">vertes à tribord</b>, donc au sud. <b>En sortant</b>, c\'est l\'inverse : tu gardes le rouge à ta droite.',
        'Tu longes le <b>côté droit</b> du chenal, tu ne le coupes pas.'] },
      { n: 9, k: 'commerce', x: 510, y: 456, name: 'Zone de commerce', html: [
        'Les ferries et les porte-conteneurs vont vers le port de commerce, et vers Port 2000, plus au sud et à l\'est (hors de ce schéma).',
        'Ces navires freinent très mal et manœuvrent peu : leur route est <b>prioritaire</b> dans le chenal.'] },
      { n: 10, k: 'sortie', x: 34, y: 140, name: 'Sortie vers la baie de Seine', html: [
        'Au bout du chenal, tu es en mer ouverte, dans la baie de Seine. Les courants y sont forts.',
        'Ne hisse les voiles qu\'une fois sorti du chenal, de la route des navires, et prévenu l\'équipage.'] }
    ];
    const mkEls = {};
    const poiCard = h('div', { class: 'port-card', 'aria-live': 'polite' }, h('h3', null, 'Touche un numéro'), h('p', null, 'Chaque numéro de la carte ouvre une fiche : capitainerie, digues, entrée, chenal, zone de commerce…'));
    const poiChips = h('div', { class: 'port-chips' });
    let selPoi = null;
    function pickPoi(p) {
      selPoi = p.k;
      Object.keys(mkEls).forEach(k => mkEls[k].classList.toggle('on', k === p.k));
      poiChips.querySelectorAll('button').forEach(b => b.classList.toggle('on', b.dataset.k === p.k));
      poiCard.innerHTML = '';
      poiCard.append(h('h3', null, p.n + '. ' + p.name), ...p.html.map(t => h('p', { html: t })));
    }
    POI.forEach(p => {
      const g = S('g', { class: 'port-mk', tabindex: 0, role: 'button', 'aria-label': p.name, transform: `translate(${p.x},${p.y})` },
        S('circle', { class: 'hit', r: 26 }), S('circle', { class: 'bg', r: 15 }), S('text', { y: 7 }, p.n));
      g.addEventListener('click', () => pickPoi(p));
      g.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); pickPoi(p); } });
      mkEls[p.k] = g; map.svg.append(g);
      const b = h('button', { class: 'btn small', type: 'button', 'data-k': p.k, 'on:click': () => pickPoi(p) }, p.n + ' · ' + p.name.replace(' (exemple)', ''));
      poiChips.append(b);
    });
    s2.append(map.svg);
    s2.append(h('div', { class: 'port-legend' },
      h('span', { html: '<i class="r"></i>bouée rouge (cylindre)' }),
      h('span', { html: '<i class="g"></i>bouée verte (cône)' }),
      h('span', { html: '<i class="m"></i>axe du chenal' }),
      h('span', null, 'Nord en haut · mer à l\'ouest (gauche)')));
    s2.append(poiChips, poiCard, warnBottom());
    api.say(s2, 'martin', `Attends, pourquoi les bouées rouges sont au nord et pas au sud ?`);
    api.say(s2, 'marie', `Parce que tu <b>entres</b> en faisant cap vers l'est : le nord est alors à ta gauche, donc à ${api.term('Bâbord', 'bâbord')}. En entrant au port, rouge à gauche. Et pour <b>sortir</b>, tu as le nord à ta droite : tu gardes le rouge à ${api.term('Tribord', 'tribord')}.`);
    api.callout(s2, 'retenir', `Entrée du port = passage entre les digues, ouvert à l'<b>ouest</b>. Le chenal d'accès est balisé : <b style="color:var(--babord)">rouge au nord</b> et <b style="color:var(--tribord-ink)">vert au sud</b> quand on entre. L'avant-port est partagé avec les navires de commerce.`);

    /* ======================================================================
       3. SORTIR DU PORT, PAS À PAS
       ====================================================================== */
    const s3 = api.section(root, 'Sortir du port, pas à pas', { lead: 'La checklist, puis la sortie sur la carte.' });
    api.say(s3, 'bruno', `Avant de larguer, on prépare. Une sortie sans préparation, c'est une sortie qui finit mal. Coche chaque point avec l'équipage : on ne largue pas tant que tout n'est pas vert.`);
    const CHECK = [
      ['Météo et BMS consultés', 'Vent, état de la mer, avis de coup de vent : un débutant sort jusqu\'à force 4.'],
      ['Horaires de marée relevés', 'Heure de la pleine mer et des courants : ils changent tout à la sortie.'],
      ['Gilets mis ou prêts pour tout l\'équipage', 'On les met avant d\'aller sur le pont, pas après.'],
      ['VHF allumée : canal 9 puis canal 12', 'Tu préviens la capitainerie (9), puis tu écoutes le trafic des navires (12).'],
      ['Moteur : l\'eau de refroidissement sort à l\'échappement', 'Un petit jet d\'eau à l\'arrière prouve que le moteur est bien refroidi.'],
      ['Pare-battages en place, amarres prêtes', 'Chaque équipier sait quelle amarre il largue, et quand.'],
      ['Plan de sortie annoncé à l\'équipage', 'Qui largue quoi, quel cap, où on hisse les voiles : tout le monde le sait.']
    ];
    const checked = new Set();
    const bar = h('div', { class: 'port-bar' }, h('i', { style: { width: '0%' } }));
    const cnt = h('span', { class: 'mono' }, '0 / ' + CHECK.length);
    const startBtn = h('button', { class: 'btn primary', type: 'button', disabled: true, 'on:click': () => { runScene(0); sceneBox.scrollIntoView({ block: 'start', behavior: 'smooth' }); } }, 'Larguer les amarres');
    const checkMsg = h('p', { class: 'mono', style: { color: 'var(--ink-soft)', fontSize: '.88rem' } }, 'Coche tout pour débloquer la sortie.');
    const chkWrap = h('div', { class: 'port-check' });
    CHECK.forEach(([t, d], i) => {
      const bx = h('span', { class: 'bx' }, '');
      const b = h('button', { type: 'button', 'aria-pressed': 'false', 'on:click': () => {
        if (checked.has(i)) checked.delete(i); else checked.add(i);
        b.setAttribute('aria-pressed', checked.has(i) ? 'true' : 'false');
        bx.textContent = checked.has(i) ? '✓' : '';
        update();
      } }, bx, h('span', null, h('b', null, t), h('small', null, d)));
      chkWrap.append(b);
    });
    function update() {
      bar.firstChild.style.width = (checked.size / CHECK.length * 100) + '%';
      cnt.textContent = checked.size + ' / ' + CHECK.length;
      const full = checked.size === CHECK.length;
      startBtn.disabled = !full;
      sceneStart.disabled = !full;
      checkMsg.textContent = full ? 'Tout est prêt : on peut larguer !' : 'Coche tout pour débloquer la sortie.';
    }
    s3.append(h('div', { class: 'panel', style: { display: 'flex', flexDirection: 'column', gap: '10px' } },
      h('div', { class: 'row', style: { alignItems: 'center', justifyContent: 'space-between' } }, h('b', null, 'Checklist avant de partir'), cnt), bar, chkWrap, checkMsg, h('div', null, startBtn)));
    api.say(s3, 'thibaut', `Moi je pensais qu'on pouvait juste démarrer le moteur et y aller !`);
    api.say(s3, 'bruno', `Non : le moteur doit être vérifié. Si l'eau ne sort pas à l'échappement, on coupe tout de suite. Et au moteur, même sans voiles hissées, BiWi est un <b>navire à moteur</b> : de nuit, on allume le feu blanc de tête de mât.`);

    // --- Animation ---
    api.say(s3, 'marie', `Maintenant, on sort. Dans le port, la vitesse est <b>limitée, en général 3 nœuds</b> : on avance doucement. On longe le côté <b>droit</b> du chenal, et on garde l'œil sur le trafic. Trois situations vont arriver. L'animation s'arrête et c'est à toi de décider.`);
    s3.append(warnTop());
    const sceneMap = drawMap({ label: 'Carte animée : BiWi sort du port de plaisance en longeant le côté droit du chenal', biwiAtBerth: false });
    // calques dynamiques
    const dyn = S('g', {});
    sceneMap.svg.append(dyn);
    const SCENES = [
      { id: 'cargo', title: '1 · Un cargo entre', ship: 'cargo', len: 100,
        shipPath: [[0, 188], [250, 300], [390, 304], [480, 336], [510, 380], [510, 530]],
        bw: [[0, 0], [1, 1]], sh: [[0, 0], [1, 1]], pause: .40,
        q: 'Un porte-conteneurs entre dans l\'avant-port. Que fais-tu ?',
        opts: [
          ['Je coupe devant lui : je suis petit et rapide, je passe avant.', false, 'Un grand navire ne peut ni s\'arrêter ni dévier vite. Le couper, c\'est le gêner, et c\'est dangereux : il ne te voit peut-être pas.'],
          ['Je m\'écarte, je serre le bord, je reste hors de sa route, et j\'écoute le canal 12.', true, 'Exact. Dans un chenal étroit, un voilier ou un petit bateau ne doit pas gêner un grand navire (règle 9). Tu serres ta droite et tu le laisses passer.'],
          ['Je m\'arrête au milieu du chenal pour le regarder passer.', false, 'Rester arrêté au milieu, c\'est le gêner. On ne s\'arrête pas dans la route d\'un navire : on s\'en écarte.'],
          ['Je hisse la grand-voile : un voilier est prioritaire sur un moteur.', false, 'Tu es au moteur, donc un navire à moteur. Et surtout, dans un chenal étroit, c\'est le grand navire qui a la route : voilier ou pas, tu t\'écartes.']
        ] },
      { id: 'ferry', title: '2 · Un ferry manœuvre', ship: 'ferry', len: 76,
        shipPath: [[510, 535], [510, 430], [490, 358], [430, 326], [330, 318], [250, 300], [0, 190]],
        bw: [[0, 0], [.30, .27], [.78, .27], [1, 1]], sh: [[0, .0], [1, 1]], pause: .30,
        q: 'Un ferry quitte le bassin de commerce et manœuvre dans l\'avant-port. Que fais-tu ?',
        opts: [
          ['Je passe devant lui : il va me voir.', false, 'Il ne peut pas toujours te voir, il est haut et il tourne. Passer devant un ferry qui manœuvre, c\'est le gêner et risquer l\'abordage.'],
          ['Je passe derrière lui, tout près de sa poupe : c\'est plus court.', false, 'Danger : hélices, remous et il peut encore pivoter. Reste loin de lui, surtout quand il manœuvre.'],
          ['Je réduis la vitesse, je reste sur le côté et j\'attends qu\'il ait fini de manœuvrer, canal 12 en écoute.', true, 'Exact. Tu lui laisses de la place, tu restes hors de sa zone de manœuvre et tu écoutes Havre Port pour savoir ce qu\'il fait.'],
          ['J\'accélère pour sortir avant lui.', false, 'La vitesse est limitée dans le port (en général 3 nœuds). Et accélérer te met justement dans sa route.']
        ] },
      { id: 'voilier', title: '3 · Un voilier en face', ship: 'sail', len: 38,
        shipPath: [[0, 196], [255, 312], [330, 318], [430, 302], [494, 266], [505, 232], [540, 208]],
        bw: [[0, 0], [1, 1]], sh: [[0, 0], [1, 1]], pause: .48,
        q: 'Un autre voilier, lui aussi au moteur, arrive en face dans le chenal. Que fais-tu ?',
        opts: [
          ['Je viens sur tribord (à droite) : on se croisera bâbord contre bâbord.', true, 'Exact. Au moteur, face à face, chacun vient sur <b>tribord</b>. Vous passez chacun du côté droit, bâbord contre bâbord.'],
          ['Je viens sur bâbord (à gauche) pour le laisser passer à ma droite.', false, 'Non : si lui vient aussi sur tribord, vous vous retrouvez face à face. La règle est la même pour tous : chacun à droite.'],
          ['Je reste au milieu : c\'est à lui de s\'écarter.', false, 'Aucun des deux n\'est prioritaire en face à face au moteur : chacun vient sur tribord, et le chenal reste libre pour les grands navires.'],
          ['Je hisse la voile pour devenir prioritaire.', false, 'Un voilier qui avance au moteur est un navire à moteur, voiles ou pas : pas de priorité. Chacun vient sur tribord.']
        ] }
    ];
    let scene = null, sceneScore = 0, sceneDone = new Set();
    const biwiG = S('g', {}); sailHull(biwiG, 'me');
    const shipG = S('g', {});
    const warn = S('circle', { class: 'port-warnring', r: 34, display: 'none' });
    dyn.append(warn, shipG, biwiG);
    const hudCap = h('b', null, '—'), hudMsg = h('b', null, 'À quai');
    const hud = h('div', { class: 'port-hud' },
      h('span', null, 'Cap BiWi : ', hudCap), h('span', null, 'Vitesse : ', h('b', null, 'limitée, en général 3 nœuds')), h('span', null, 'VHF : ', h('b', null, 'canal 12 en écoute')), h('span', null, 'Situation : ', hudMsg));
    const qBox = h('div', { 'aria-live': 'polite' });
    const sceneTabs = h('div', { class: 'port-chips' });
    const sceneStart = h('button', { class: 'btn primary', type: 'button', disabled: true, 'on:click': () => { runScene(scene ? SCENES.indexOf(scene) : 0); } }, 'Lancer la situation');
    const sceneBox = h('div', { style: { display: 'flex', flexDirection: 'column', gap: '10px', scrollMarginTop: '90px' } });
    let selScene = 0;
    function drawTabs() {
      sceneTabs.innerHTML = '';
      SCENES.forEach((sc, i) => sceneTabs.append(h('button', { class: 'btn small' + (i === selScene ? ' on' : ''), type: 'button', disabled: (running && !answered) ? true : null, 'aria-disabled': (running && !answered) ? 'true' : null, title: (running && !answered) ? 'Termine d\'abord cette situation' : null, 'on:click': () => { if (running && !answered) return; selScene = i; drawTabs(); resetScene(); } }, (sceneDone.has(sc.id) ? '✓ ' : '') + sc.title)));
    }
    let running = false, answered = false, startT = 0, uNow = 0, uPaused = false, lastT = 0, curBiwi = null, curShip = null, infoB = null, infoS = null;
    const DUR = 16000;
    function makeShip(sc) {
      shipG.innerHTML = '';
      if (sc.ship === 'cargo') shipCargo(shipG, sc.len);
      else if (sc.ship === 'ferry') shipFerry(shipG, sc.len);
      else sailHull(shipG, 'other');
    }
    function placeAt(u) {
      const sc = SCENES[selScene];
      curBiwi = at(infoB, pw(sc.bw, u));
      curShip = at(infoS, pw(sc.sh, u));
      biwiG.setAttribute('transform', `translate(${curBiwi.x.toFixed(1)},${curBiwi.y.toFixed(1)}) rotate(${curBiwi.ang.toFixed(1)})`);
      shipG.setAttribute('transform', `translate(${curShip.x.toFixed(1)},${curShip.y.toFixed(1)}) rotate(${curShip.ang.toFixed(1)})`);
      hudCap.textContent = String(Math.round((curBiwi.ang + 360) % 360)).padStart(3, '0') + '°';
    }
    function resetScene() {
      cancelAnimationFrame(raf); running = false; answered = false; uNow = 0; if (typeof sceneTabs !== 'undefined' && sceneTabs.firstChild) drawTabs();
      const sc = SCENES[selScene]; scene = sc;
      infoB = pinfo(BIWI_OUT); infoS = pinfo(sc.shipPath);
      makeShip(sc); placeAt(0); warn.setAttribute('display', 'none');
      hudMsg.textContent = 'À quai';
      qBox.innerHTML = '';
      qBox.append(h('p', null, sceneStart.disabled ? 'Termine d\'abord la checklist ci-dessus.' : 'Prêt : lance la situation « ' + sc.title.slice(4) + ' ».'));
      sceneStart.textContent = sceneDone.has(sc.id) ? 'Rejouer la situation' : 'Lancer la situation';
      sceneStart.disabled = checked.size !== CHECK.length;
    }
    function runScene(i) {
      if (i >= 0 && i !== selScene) { selScene = i; drawTabs(); }
      resetScene();
      running = true; answered = false; uPaused = false; hudMsg.textContent = 'En route'; drawTabs();
      qBox.innerHTML = ''; qBox.append(h('p', null, 'BiWi sort au moteur, à vitesse limitée, en longeant le côté droit du chenal…'));
      sceneStart.disabled = true;
      lastT = performance.now();
      raf = requestAnimationFrame(tick);
    }
    function tick(now) {
      if (dead) return;
      const sc = SCENES[selScene];
      const dt = Math.min(60, now - lastT); lastT = now;
      if (!uPaused) {
        uNow += dt / DUR;
        if (!answered && uNow >= sc.pause) { uNow = sc.pause; uPaused = true; askQuestion(sc); }
        if (uNow >= 1) { uNow = 1; placeAt(1); finishScene(sc); return; }
      }
      placeAt(uNow);
      raf = requestAnimationFrame(tick);
    }
    function askQuestion(sc) {
      hudMsg.textContent = 'À toi de décider';
      qBox.innerHTML = '';
      const box = h('div', { class: 'port-q' }, h('div', { class: 'qt' }, sc.q));
      const fb = h('div');
      sc.opts.forEach(([t, ok, why]) => {
        const b = h('button', { class: 'opt', type: 'button', 'on:click': () => {
          if (answered) return;
          answered = true;
          box.querySelectorAll('.opt').forEach(o => { o.disabled = true; });
          b.classList.add(ok ? 'ok' : 'ko');
          if (!ok) { const r = box.querySelector('.opt[data-ok="1"]'); r && r.classList.add('ok'); showWarn(); }
          if (ok) sceneScore++;
          fb.append(h('div', { class: 'port-fb', html: '<b>' + (ok ? 'Bonne décision. ' : 'Attention. ') + '</b>' + why + (ok ? '' : ' Voilà la bonne manœuvre.') }));
          hudMsg.textContent = ok ? 'Manœuvre sûre' : 'Danger évité';
          later(() => { warn.setAttribute('display', 'none'); uPaused = false; lastT = performance.now(); }, ok ? 900 : 2200);
        } }, t);
        if (ok) b.dataset.ok = '1';
        box.append(b);
      });
      box.append(fb);
      qBox.append(box);
      // si le calque est trop bas dans la page
    }
    function showWarn() {
      const cx = (curBiwi.x + curShip.x) / 2, cy = (curBiwi.y + curShip.y) / 2;
      const d = Math.hypot(curBiwi.x - curShip.x, curBiwi.y - curShip.y);
      warn.setAttribute('cx', cx); warn.setAttribute('cy', cy); warn.setAttribute('r', Math.max(34, d / 2 + 24)); warn.setAttribute('display', 'inline');
    }
    function finishScene(sc) {
      running = false; sceneDone.add(sc.id); drawTabs();
      hudMsg.textContent = 'Situation terminée';
      const next = SCENES[selScene + 1];
      sceneStart.textContent = 'Rejouer la situation'; sceneStart.disabled = false;
      qBox.append(h('div', { class: 'port-fb', html: `<b>Situation terminée.</b> ${sceneDone.size} / ${SCENES.length} situations jouées, ${sceneScore} bonne${sceneScore > 1 ? 's' : ''} décision${sceneScore > 1 ? 's' : ''} du premier coup.` }));
      if (next) qBox.append(h('div', null, h('button', { class: 'btn primary', type: 'button', 'on:click': () => runScene(selScene + 1) }, 'Situation suivante : ' + next.title.slice(4))));
    }
    sceneBox.append(sceneTabs, sceneMap.svg, hud, h('div', { class: 'controls' }, sceneStart), qBox);
    s3.append(sceneBox, warnBottom());
    drawTabs(); resetScene(); update();
    api.say(s3, 'marie', `Et surtout, au moteur : <b>rien ne vaut un œil sur la VHF</b>. Havre Port sait quels navires entrent et sortent : écoute le canal 12, tu sauras à l'avance ce qui arrive.`);
    api.callout(s3, 'retenir', `Dans le port : <b>vitesse limitée</b> (en général 3 nœuds), on longe le <b>côté droit</b> du chenal, on ne coupe pas la route des grands navires, on écoute le <b>canal 12</b>. Face à face au moteur : chacun vient sur <b>tribord</b>.`);

    /* ======================================================================
       4. PARLER À LA VHF
       ====================================================================== */
    const s4 = api.section(root, 'Parler à la VHF', { lead: 'Choisis le bon canal, puis dis le bon message.' });
    api.say(s4, 'marie', `La ${api.term('VHF', 'VHF')} est la radio du bord. Trois canaux comptent au Havre : le <b>9</b> pour appeler la capitainerie du port de plaisance, le <b>12</b> pour écouter « Havre Port » (le trafic des navires de commerce), et le <b>16</b> pour la veille et l'urgence. Essaie le simulateur.`);

    const CH = {
      9: ['CAPITAINERIE', 'port de plaisance'],
      12: ['HAVRE PORT', 'trafic des navires'],
      16: ['VEILLE · URGENCE', 'MAYDAY · PAN PAN']
    };
    const lcdCh = h('span', { class: 'ch' }, '16'), lcdNm = h('span', { class: 'nm' }, 'VEILLE · URGENCE'), lcdSt = h('span', { class: 'st' }, 'RX');
    const lcdBody = h('div', { class: 'ln' });
    const lcd = h('div', { class: 'port-lcd', 'aria-live': 'polite' }, h('div', { class: 'top' }, h('span', null, 'CH ', lcdCh), h('span', { style: { flex: 1 } }), lcdNm), lcdSt, lcdBody);
    const radio = { ch: 16, sc: 'A', step: 1, built: [] };
    const chBtns = {};
    const chBox = h('div', { class: 'port-chbtn' });
    [[9, 'capitainerie'], [12, 'Havre Port'], [16, 'veille']].forEach(([c, l]) => {
      const b = h('button', { class: 'btn', type: 'button', 'on:click': () => onChannel(c) }, String(c), h('small', null, l));
      chBtns[c] = b; chBox.append(b);
    });
    function lcdSet(ch, lines, st) {
      radio.ch = ch;
      lcdCh.textContent = String(ch).padStart(2, '0'); lcdNm.textContent = CH[ch][0];
      lcdSt.textContent = st || 'RX';
      Object.keys(chBtns).forEach(k => chBtns[k].classList.toggle('on', +k === ch));
      lcdBody.innerHTML = '';
      (lines || []).forEach(l => lcdBody.append(h('div', { class: l.tx ? 'tx' : '' }, (l.tx ? 'TX> ' : l.rx ? 'RX> ' : '') + (l.t || l))));
    }
    const lcdAdd = (l) => { lcdBody.append(h('div', { class: l.tx ? 'tx' : '' }, (l.tx ? 'TX> ' : l.rx ? 'RX> ' : '') + (l.t || l))); };
    lcdSet(16, ['Veille permanente.', 'Aucun appel pour le moment.']);
    const radioWrap = h('div', { class: 'port-radio' }, lcd, chBox);

    const scTabs = h('div', { class: 'port-chips' });
    const scBox = h('div', { style: { display: 'flex', flexDirection: 'column', gap: '10px' } });
    const SC = [['A', 'Appeler la capitainerie'], ['B', 'Écouter Havre Port'], ['C', 'Le canal 16'], ['D', 'Quel canal ?']];
    function drawScTabs() {
      scTabs.innerHTML = '';
      SC.forEach(([k, l]) => scTabs.append(h('button', { class: 'btn small' + (radio.sc === k ? ' on' : ''), type: 'button', 'on:click': () => { radio.sc = k; radio.step = 1; radio.built = []; drawScTabs(); lcdSet(16, ['Veille permanente.']); renderSc(); } }, l)));
    }
    function onChannel(c) {
      const k = radio.sc;
      if (k === 'A' && radio.step === 1) {
        lcdSet(c, c === 9 ? ['Canal de la capitainerie.', 'Prêt à émettre.'] : ['…']);
        if (c === 9) { radio.step = 2; radio.built = []; renderSc('Bon canal : le 9 est celui de la capitainerie du port de plaisance.', 'ok'); }
        else renderSc(c === 12 ? 'Le 12 est celui de « Havre Port » : le trafic des navires de commerce. Pas pour la capitainerie de plaisance.' : 'Le 16 est réservé à la veille et à l\'urgence : on n\'y bavarde pas, et ce n\'est pas le canal de la capitainerie de plaisance.', 'ko');
      } else if (k === 'B') {
        if (c === 12 && radio.step === 1) { radio.step = 2; playTraffic(); }
        else if (c !== 12) { lcdSet(c, c === 9 ? ['Capitainerie : rien à entendre ici.'] : ['Veille : rien pour le moment.']); renderSc('Tu es sur le ' + c + '. Pour écouter les navires de commerce, il faut le 12.', 'ko'); }
        else lcdSet(12, ['Havre Port : trafic en écoute.']);
      } else if (k === 'C') {
        if (c === 16) lcdSet(16, ['Veille permanente.', 'La VHF fixe reste ici en mer.']);
        else lcdSet(c, c === 9 ? ['Canal de travail : capitainerie.'] : ['Canal de travail : Havre Port.']);
      } else if (k === 'A') {
        lcdSet(c, ['Canal ' + c + '.']);
      } else lcdSet(c, ['Canal ' + c + '.']);
    }
    function msgFeedback(t, kind) { return h('div', { class: 'port-fb', style: kind ? { borderLeft: '5px solid var(' + (kind === 'ok' ? '--tribord' : '--babord') + ')' } : null, html: t }); }
    function renderSc(fbText, fbKind) {
      scBox.innerHTML = '';
      const k = radio.sc;
      if (k === 'A') {
        if (radio.step === 1) {
          scBox.append(h('p', { html: '<b>Étape 1.</b> Tu approches du port de plaisance. Tu dois annoncer ton arrivée à la capitainerie. Quel canal choisis-tu sur la radio ?' }));
        } else if (radio.step === 2) {
          scBox.append(h('p', { html: '<b>Étape 2.</b> Touche les morceaux <b>dans l\'ordre</b> pour composer le message. Attention aux pièges.' }));
          const msg = h('div', { class: 'port-msg', 'aria-live': 'polite' }, radio.built.length ? radio.built.map(i => h('span', { class: 'pc' }, PIECES[i].t)) : h('span', { style: { color: 'var(--ink-soft)' } }, 'Ton message apparaît ici…'));
          const pc = h('div', { class: 'port-chips' });
          PIECES.forEach((p, i) => {
            if (radio.built.includes(i)) return;
            pc.append(h('button', { class: 'btn small', type: 'button', 'on:click': () => pickPiece(i) }, p.t));
          });
          scBox.append(msg, pc);
          if (radio.built.length === ORDER.length) {
            scBox.append(h('button', { class: 'btn primary', type: 'button', 'on:click': sendMsg }, 'Émettre (PTT)'));
          }
        } else if (radio.step === 3) {
          scBox.append(h('div', { class: 'port-fb', html: '<b>Message envoyé.</b> La capitainerie répond et t\'invite à parler. Tu lui donneras ensuite les infos demandées, et elle te dira où aller.' }),
            h('button', { class: 'btn', type: 'button', 'on:click': () => { radio.step = 1; radio.built = []; lcdSet(16, ['Veille permanente.']); renderSc(); } }, 'Recommencer'));
        }
      } else if (k === 'B') {
        scBox.append(h('p', { html: radio.step === 1 ? '<b>Écoute.</b> Tu vas écouter « Havre Port » : touche le canal <b>12</b> sur la radio. Tu n\'émets pas : tu écoutes seulement.' : '' }));
        if (radio.step === 3) renderBQuestion();
      } else if (k === 'C') {
        scBox.append(h('div', { class: 'port-card', html: '<h3>Canal 16</h3><p>Canal de <b>veille</b> et d\'<b>urgence</b> : MAYDAY (détresse), PAN PAN (urgence), SÉCURITÉ (info de sécurité). C\'est aussi le canal d\'appel entre bateaux.</p><p>La VHF fixe de BiWi se veille <b>en permanence</b> sur le 16. Pour bavarder avec un autre bateau, on l\'appelle sur le 16, puis on <b>dégage</b> : on convient d\'un autre canal pour libérer le 16. En cas de détresse au Havre : <b>CROSS Jobourg</b>, ou le <b>196</b> au téléphone.</p>' }),
          h('p', null, 'Touche le 16, le 9 ou le 12 pour voir comment la radio réagit.'));
      } else if (k === 'D') {
        renderD();
      }
      if (fbText) scBox.append(msgFeedback(fbText, fbKind));
    }
    // A : morceaux
    const PIECES = [
      { t: 'Port de plaisance du Havre, Port de plaisance du Havre', hint: 'On commence par appeler la station, deux fois.', say: 'Port de plaisance du Havre, Port de plaisance du Havre' },
      { t: 'ici', hint: 'Le mot « ici » sépare le nom de la station appelée de ton nom.', say: 'ici' },
      { t: 'voilier BiWi, BiWi', hint: 'Ton nom : le type de bateau puis son nom.', say: 'voilier BiWi, BiWi' },
      { t: 'à vous', hint: 'Tu passes la parole pour qu\'on te réponde.', say: 'à vous' },
      { t: 'MAYDAY MAYDAY MAYDAY', hint: 'Détresse ! Réservé au danger grave et imminent.', trap: true },
      { t: 'Salut la capitainerie, ça va ?', hint: 'Pas de langage de tous les jours : un appel radio est court et codé.', trap: true }
    ];
    const ORDER = [0, 1, 2, 3];
    function pickPiece(i) {
      const want = ORDER[radio.built.length];
      if (i !== want) {
        renderSc(PIECES[i].trap ? 'Non : ' + PIECES[i].hint : 'Pas encore : ' + PIECES[i].hint + ' Cherche la première partie du message : on appelle d\'abord la station.', 'ko');
        return;
      }
      radio.built.push(i);
      renderSc(PIECES[i].hint, 'ok');
    }
    function sendMsg() {
      radio.step = 3;
      lcdSet(9, [{ tx: true, t: 'Port de plaisance du Havre, Port de plaisance du Havre, ici voilier BiWi, BiWi… à vous.' }], 'TX');
      later(() => { lcdAdd({ rx: true, t: 'Voilier BiWi, ici Port de plaisance du Havre, je vous écoute.' }); lcdSt.textContent = 'RX'; }, 1400);
      renderSc();
    }
    // B : trafic
    function playTraffic() {
      lcdSet(12, [], 'RX');
      renderSc(); scBox.append(h('p', null, 'Écoute… (messages d\'exemple inventés pour s\'entraîner)'));
      const lines = [
        'Havre Port : porte-conteneurs en approche des jetées, entrée dans quelques minutes.',
        'Porte-conteneurs : Havre Port, bien reçu, j\'entre.',
        'Havre Port : ferry autorisé à appareiller.',
        'Havre Port : plaisanciers, restez à l\'écart de la route des navires.'
      ];
      lines.forEach((t, i) => later(() => { lcdAdd({ rx: true, t }); if (i === lines.length - 1) { radio.step = 3; renderSc(); } }, 900 + i * 1500));
    }
    function renderBQuestion() {
      const OPT = [
        ['Rien : ça ne concerne que les cargos et les ferries.', false, 'Si : un gros navire va bouger là où tu navigues. Tu dois t\'écarter de sa route.'],
        ['Des grands navires vont se déplacer : je reste à l\'écart, serré sur ma droite, et je les laisse passer.', true, 'Exact. Écouter le 12 te dit à l\'avance qui entre et sort. Tu n\'émets pas pour rien : tu écoutes et tu agis.'],
        ['J\'appelle Havre Port pour demander la météo.', false, 'Non : le 12 sert au trafic, pas aux bavardages. La météo se consulte avant de partir (BMS).']
      ];
      const box = h('div', { class: 'port-q' }, h('div', { class: 'qt' }, 'Que retiens-tu de ce que tu viens d\'entendre ?'));
      const fb = h('div');
      OPT.forEach(([t, ok, why]) => {
        const b = h('button', { class: 'opt', type: 'button', 'on:click': () => {
          box.querySelectorAll('.opt').forEach(o => { o.disabled = true; });
          b.classList.add(ok ? 'ok' : 'ko');
          fb.append(h('div', { class: 'port-fb', html: '<b>' + (ok ? 'Bien vu. ' : 'Pas tout à fait. ') + '</b>' + why }));
        } }, t);
        box.append(b);
      });
      box.append(fb); scBox.append(box);
    }
    // D : quel canal ?
    const SITS = [
      ['Tu annonces ton arrivée à la capitainerie du port de plaisance.', 9, 'Le 9 : canal de la capitainerie du port de plaisance.'],
      ['Tu veux écouter le trafic des navires de commerce dans l\'avant-port.', 12, 'Le 12 : « Havre Port », qui suit le trafic des navires.'],
      ['Un équipier est tombé à l\'eau et tu ne le récupères pas : MAYDAY.', 16, 'Le 16 : détresse et urgence. Pas de temps à perdre.'],
      ['Tu laisses la VHF fixe en veille pendant la navigation.', 16, 'Le 16 : la veille permanente, au cas où quelqu\'un appelle ou soit en danger.']
    ];
    const dState = {};
    function renderD() {
      scBox.append(h('p', { html: '<b>Pour chaque situation, quel canal ?</b>' }));
      SITS.forEach(([t, c, why], i) => {
        const card = h('div', { class: 'port-sit' + (dState[i] ? (dState[i] === c ? ' ok' : ' ko') : '') }, h('div', null, (i + 1) + '. ' + t));
        const row = h('div', { class: 'controls' });
        [9, 12, 16].forEach(k => row.append(h('button', { class: 'btn small', type: 'button', disabled: dState[i] === c, 'on:click': () => { dState[i] = k; renderSc(); } }, 'Canal ' + k)));
        card.append(row);
        if (dState[i]) card.append(h('div', { html: dState[i] === c ? '<b>Exact. </b>' + why : '<b>Pas celui-là. </b>Essaie un autre canal.' }));
        scBox.append(card);
      });
      const n = SITS.filter((s, i) => dState[i] === s[1]).length;
      scBox.append(h('p', { class: 'mono' }, n + ' / ' + SITS.length + ' bonnes réponses'));
    }
    s4.append(h('div', { class: 'row' }, h('div', { class: 'grow', style: { flexBasis: '300px', maxWidth: '460px' } }, radioWrap),
      h('div', { class: 'grow', style: { flexBasis: '300px', display: 'flex', flexDirection: 'column', gap: '10px' } }, scTabs, scBox)));
    drawScTabs(); renderSc();
    api.say(s4, 'thibaut', `Donc si je vois un cargo, je l'appelle sur le 16 pour lui dire de se pousser ?`);
    api.say(s4, 'marie', `Surtout pas ! On n'appelle pas un cargo sur le 16 pour ça : tu l'écoutes sur le 12 et c'est <b>toi</b> qui t'écartes.`);
    api.callout(s4, 'retenir', `Canal <b>9</b> : capitainerie du port de plaisance. Canal <b>12</b> : Havre Port (trafic), on écoute. Canal <b>16</b> : veille et urgence (MAYDAY, PAN PAN, SÉCURITÉ). La VHF fixe se <b>veille en permanence</b> ; on <b>appelle</b> sur le 16 puis on <b>dégage</b> vers un autre canal.`);

    /* ======================================================================
       5. LES MARÉES AU HAVRE
       ====================================================================== */
    const s5 = api.section(root, 'Les marées au Havre', { lead: 'Le niveau de l\'eau change tout.' });
    api.say(s5, 'marie', `Au Havre, la mer monte et descend beaucoup : le <b>${api.term('Marnage', 'marnage')}</b> (la différence entre basse mer et pleine mer) peut atteindre environ <b>8 mètres</b> en vives-eaux. Autour de la pleine mer, le niveau reste presque le même pendant 2 à 3 heures : c'est la <b>${api.term('Tenue du plein', 'tenue du plein')}</b>. Fais glisser l'heure.`);
    let tide = { M: 8, t: 3 };
    const SOUNDING = 1.5, DRAFT = 1.9;
    const lvl = (M, t) => M * (1 - Math.cos(Math.PI * t / 6)) / 2;
    const tideSvg = fit(S('svg', { viewBox: '0 0 420 230', class: 'port-svg tide', role: 'img', 'aria-label': 'Coupe du ponton : niveau de l\'eau et BiWi' }));
    const curveSvg = fit(S('svg', { viewBox: '0 0 420 120', class: 'port-svg tide', role: 'img', 'aria-label': 'Courbe de la hauteur d\'eau sur douze heures' }));
    const tideTxt = h('div', { class: 'port-card', 'aria-live': 'polite' });
    const range = h('input', { class: 'port-tide-range', type: 'range', min: 0, max: 12, step: 0.5, value: 3, 'aria-label': 'Heures après la basse mer', 'on:input': e => { tide.t = +e.target.value; drawTide(); } });
    const mButtons = h('div', { class: 'port-chips' });
    [[4, 'Mortes-eaux (ex. 4 m)'], [6, 'Moyenne (ex. 6 m)'], [8, 'Vives-eaux (jusqu\'à ~8 m)']].forEach(([m, l]) => {
      const b = h('button', { class: 'btn small' + (m === tide.M ? ' on' : ''), type: 'button', 'on:click': () => { tide.M = m; mButtons.querySelectorAll('button').forEach(x => x.classList.toggle('on', x === b)); drawTide(); } }, l);
      mButtons.append(b);
    });
    function drawTide() {
      const { M, t } = tide;
      const f1 = v => v.toFixed(1).replace('.', ',');
      const L = lvl(M, t), depth = SOUNDING + L;
      const next = lvl(M, Math.min(12, t + 1)) - L;
      const sc = 17, bed = 205;
      const top = bed - depth * sc;
      tideSvg.innerHTML = '';
      tideSvg.append(S('rect', { class: 'port-water', x: 0, y: top, width: 330, height: bed - top }),
        S('line', { x1: 0, y1: top, x2: 330, y2: top, stroke: 'var(--accent)', 'stroke-width': 3 }),
        S('rect', { class: 'port-bed', x: 0, y: bed, width: 420, height: 25 }),
        S('rect', { class: 'port-bed', x: 330, y: 22, width: 90, height: 183 }),
        S('text', { class: 'port-small-txt', x: 340, y: 40 }, 'quai'));
      for (let m = 0; m <= 9; m += 1) { const y = bed - m * sc; if (y > 20 && m % 2 === 0) tideSvg.append(S('line', { x1: 0, y1: y, x2: 10, y2: y, stroke: 'var(--ink-soft)', 'stroke-width': 1 }), S('text', { class: 'port-small-txt', x: 14, y: y + 4 }, m + ' m')); }
      const draftPx = DRAFT * sc;
      const aground = depth < DRAFT;
      const keelY = aground ? bed : top + draftPx;
      const g = S('g', { transform: `translate(215,${keelY})` },
        S('path', { class: 'port-hull', d: `M-58,${-draftPx - 16} L58,${-draftPx - 16} L40,0 L-40,0 Z`, style: 'stroke-linejoin:round' }),
        S('line', { class: 'port-mast', x1: 0, y1: -draftPx - 16, x2: 0, y2: -draftPx - 100 }));
      tideSvg.append(g);
      tideSvg.append(S('text', { class: 'port-small-txt', x: 215, y: bed - 6, 'text-anchor': 'middle' }, aground ? 'BiWi touche le fond' : ''));
      // courbe
      curveSvg.innerHTML = '';
      const X = h2 => 20 + h2 / 12 * 380, Y = l => 100 - (l / 8) * 80;
      for (let q = 0; q <= 12; q += 3) curveSvg.append(S('line', { class: 'port-grid', x1: X(q), y1: 14, x2: X(q), y2: 100 }), S('text', { class: 'port-small-txt', x: X(q), y: 114, 'text-anchor': 'middle' }, q + ' h'));
      let d = '';
      for (let q = 0; q <= 12; q += .25) d += (q ? 'L' : 'M') + X(q).toFixed(1) + ',' + Y(lvl(M, q)).toFixed(1);
      curveSvg.append(S('path', { class: 'port-line', d }), S('circle', { cx: X(t), cy: Y(L), r: 7, fill: 'var(--accent)', stroke: 'var(--card)', 'stroke-width': 2 }),
        S('text', { class: 'port-small-txt', x: X(6), y: 12, 'text-anchor': 'middle' }, 'pleine mer'));
      const clear = depth - DRAFT;
      const status = clear < 0 ? '<b style="color:var(--babord)">BiWi touche le fond.</b>' : clear < 0.8 ? `<b style="color:var(--babord)">Très juste : ${f1(clear)} m sous la quille.</b>` : `<b style="color:var(--tribord-ink)">BiWi flotte avec ${f1(clear)} m sous la quille.</b>`;
      const phase = t < 5 ? 'la mer monte vite' : t <= 7 ? 'c\'est la tenue du plein : le niveau bouge peu' : 'la mer descend';
      tideTxt.innerHTML = `<h3>${t.toFixed(1).replace('.', ',')} h après la basse mer</h3>
        <p class="port-big">Marée +${f1(L)} m · hauteur d'eau = sonde ${f1(SOUNDING)} m + ${f1(L)} m = <b>${f1(depth)} m</b></p>
        <p>${status} (exemple pédagogique : sonde de 1,5 m, tirant d'eau de BiWi environ 1,9 m.)</p>
        <p>Dans l'heure qui suit, le niveau change de ${f1(Math.abs(next))} m : ${phase}.</p>`;
      tideSvg.__fit(); curveSvg.__fit();
    }
    drawTide();
    s5.append(h('div', { class: 'row' }, h('div', { class: 'grow', style: { flexBasis: '300px' } }, tideSvg), h('div', { class: 'grow', style: { flexBasis: '300px', display: 'flex', flexDirection: 'column', gap: '10px' } }, mButtons,
      h('label', { style: { display: 'block' } }, h('span', { class: 'mono' }, 'Heure après la basse mer'), range), curveSvg)), tideTxt);
    api.say(s5, 'bruno', `Ça veut dire quoi pour nous ? D'abord les <b>horaires de sortie</b> : on regarde la pleine mer et on choisit une heure où il y a assez d'eau. Et le <b>courant</b> : en baie de Seine, il est fort et peut te pousser ou te freiner.`);
    api.callout(s5, 'attention', `Ce schéma est une <b>approximation</b> (courbe lissée, valeurs d'exemple). Pour une vraie sortie, utilise l'annuaire de marées du SHOM et les cartes. Tu apprendras à lire les sondes et les marées sur la carte dans le module <a href="#carte">La carte marine</a>.`);
    api.callout(s5, 'retenir', `Marnage jusqu'à ~8 m au Havre. <b>Hauteur d'eau = sonde + hauteur de marée.</b> Autour de la pleine mer, le niveau tient pendant 2 à 3 h (tenue du plein). Les courants sont forts en baie de Seine : on part toujours avec l'horaire des marées.`);

    /* ======================================================================
       6. QUIZ
       ====================================================================== */
    const s6 = api.section(root, 'Quiz', { lead: 'Vérifie ce que tu as retenu.' });
    api.quiz(s6, 'port');

    return () => {
      dead = true;
      ros.forEach(r => r.disconnect());
      cancelAnimationFrame(raf);
      timers.forEach(t => clearTimeout(t)); timers.clear();
    };
  }
});
})();
