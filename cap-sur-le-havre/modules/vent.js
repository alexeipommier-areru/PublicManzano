(function () {
'use strict';
var D = Math.PI / 180;
var FD = '"Barlow Condensed","Arial Narrow","Roboto Condensed",sans-serif';
var FM = '"JetBrains Mono",ui-monospace,Menlo,monospace';

function injectStyle() {
  if (document.getElementById('vent-style')) return;
  var st = document.createElement('style');
  st.id = 'vent-style';
  st.textContent = [
    '.vent-cv{width:100%;max-width:640px;margin:0 auto}',
    '.vent-cv.sm{max-width:520px}',
    '.vent-cv canvas{cursor:default}',
    '.vent-cv.drag canvas{cursor:grab}',
    '.vent-cv canvas:focus-visible{outline:3px solid var(--accent);outline-offset:2px}',
    '.vent-tabs{display:flex;gap:8px;flex-wrap:wrap}',
    '.vent-advice{border-left:5px solid var(--c-bruno);background:var(--sea);border-radius:0 var(--radius) var(--radius) 0;padding:10px 14px;max-width:72ch}',
    '.vent-advice b.k{display:block;font-family:var(--f-display);text-transform:uppercase;letter-spacing:.08em;font-size:.85rem;color:var(--c-bruno)}',
    '.vent-challenge{background:var(--sea);border:2px solid var(--accent);border-radius:var(--radius);padding:12px 14px;display:flex;flex-direction:column;gap:8px}',
    '.vent-challenge .q{font-family:var(--f-display);font-size:1.35rem;font-weight:700;line-height:1.15}',
    '.vent-fb{min-height:1.5em;font-weight:600}',
    '.vent-fb.ok{color:var(--tribord)}',
    '.vent-fb.ko{color:var(--babord)}',
    '.vent-range{width:100%;min-height:44px;accent-color:var(--accent);margin:0}',
    '.vent-rlabels{display:flex;justify-content:space-between;font-family:var(--f-display);font-weight:700;text-transform:uppercase;letter-spacing:.06em;font-size:.95rem}',
    '.vent-rwrap{position:relative}',
    '.vent-ideal{position:absolute;bottom:-2px;width:0;height:0;border-left:8px solid transparent;border-right:8px solid transparent;border-bottom:12px solid var(--tribord);transform:translateX(-8px);pointer-events:none}',
    '.vent-bar{height:16px;border-radius:8px;background:var(--card);border:2px solid var(--ink);overflow:hidden}',
    '.vent-bar i{display:block;height:100%;background:var(--tribord);transition:width .15s,background .15s}',
    '.vent-bar.mid i{background:var(--buoy-yellow)}',
    '.vent-bar.low i{background:var(--babord)}',
    '.vent-gl{display:flex;justify-content:space-between;gap:10px;font-size:.92rem;margin-bottom:3px;flex-wrap:wrap}',
    '.vent-gl b{font-family:var(--f-mono);font-weight:500}',
    '.vent-sl{display:grid;grid-template-columns:1fr;gap:2px}',
    '.vent-sl label{display:flex;justify-content:space-between;font-weight:700;gap:10px}',
    '.vent-sl label b{font-family:var(--f-mono);font-weight:500}',
    '.vent-note{font-size:.92rem;color:var(--ink-soft);max-width:68ch}'
  ].join('\n');
  document.head.appendChild(st);
}

/* ---------- outils de dessin ---------- */
function cssVar(n) { return getComputedStyle(document.documentElement).getPropertyValue('--' + n).trim(); }
function polar(cx, cy, r, deg) { return [cx + r * Math.sin(deg * D), cy - r * Math.cos(deg * D)]; }
function clamp(v, a, b) { return Math.max(a, Math.min(b, v)); }
function f1(x) { return x.toFixed(1).replace('.', ','); }
function toCanvas(e, cv, W, H) {
  var r = cv.getBoundingClientRect();
  return [(e.clientX - r.left) * W / r.width, (e.clientY - r.top) * H / r.height];
}
function label(ctx, txt, x, y, size, color, C, o) {
  o = o || {};
  var kk = ctx.canvas && ctx.canvas.__k;
  if (kk > 0) size = Math.ceil(Math.max(size, 13 / kk)); /* 13 px minimum à l'écran */
  ctx.save();
  ctx.font = (o.weight || 700) + ' ' + size + 'px ' + (o.mono ? FM : FD);
  ctx.textAlign = o.align || 'center';
  ctx.textBaseline = 'middle';
  ctx.lineJoin = 'round';
  if (o.rot) { ctx.translate(x, y); ctx.rotate(o.rot * D); x = 0; y = 0; }
  if (o.halo !== false) { ctx.lineWidth = Math.max(3, size / 4); ctx.strokeStyle = C.sea; ctx.globalAlpha = (o.alpha == null ? 1 : o.alpha) * 0.85; ctx.strokeText(txt, x, y); }
  ctx.globalAlpha = o.alpha == null ? 1 : o.alpha;
  ctx.fillStyle = color;
  ctx.fillText(txt, x, y);
  ctx.restore();
}
function arrow(ctx, x0, y0, x1, y1, color, lw, head) {
  var a = Math.atan2(y1 - y0, x1 - x0);
  head = head || lw * 3.2;
  ctx.save();
  ctx.strokeStyle = color; ctx.fillStyle = color; ctx.lineWidth = lw; ctx.lineCap = 'round'; ctx.setLineDash([]);
  ctx.beginPath(); ctx.moveTo(x0, y0); ctx.lineTo(x1 - Math.cos(a) * head * 0.6, y1 - Math.sin(a) * head * 0.6); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(x1, y1);
  ctx.lineTo(x1 - Math.cos(a - 0.42) * head, y1 - Math.sin(a - 0.42) * head);
  ctx.lineTo(x1 - Math.cos(a + 0.42) * head, y1 - Math.sin(a + 0.42) * head);
  ctx.closePath(); ctx.fill();
  ctx.restore();
}
var REDUCE = false;
try { REDUCE = window.matchMedia('(prefers-reduced-motion: reduce)').matches; } catch (e) {}
/* ondulations de vent qui descendent (le vent souffle vers le bas de l'écran) */
function windField(ctx, x0, y0, w, h, t, C, alpha) {
  var cols = Math.max(4, Math.round(w / 64));
  ctx.save();
  ctx.beginPath(); ctx.rect(x0, y0, w, h); ctx.clip();
  ctx.strokeStyle = C.inkSoft; ctx.globalAlpha = alpha || 0.3; ctx.lineWidth = 3; ctx.lineCap = 'round';
  ctx.setLineDash([34, 48]);
  var tt = REDUCE ? 0 : t;
  for (var i = 0; i < cols; i++) {
    var x = x0 + w * (i + 0.5) / cols;
    ctx.lineDashOffset = -(tt * 42 + i * 37);
    ctx.beginPath();
    for (var y = y0; y <= y0 + h + 12; y += 12) {
      var xx = x + 7 * Math.sin(y / 26 + i * 1.7);
      if (y === y0) ctx.moveTo(xx, y); else ctx.lineTo(xx, y);
    }
    ctx.stroke();
  }
  ctx.restore();
}
function sectorPath(ctx, cx, cy, th0, th1, rIn, rOut) {
  ctx.beginPath();
  ctx.arc(cx, cy, rOut, (th0 - 90) * D, (th1 - 90) * D, false);
  ctx.arc(cx, cy, rIn, (th1 - 90) * D, (th0 - 90) * D, true);
  ctx.closePath();
}

/* ---------- boucle d'animation partagée ---------- */
function makeEngine() {
  var items = [], raf = 0, stopped = false, io = null;
  if ('IntersectionObserver' in window) {
    io = new IntersectionObserver(function (es) {
      es.forEach(function (e) { items.forEach(function (it) { if (it.canvas === e.target) it.vis = e.isIntersecting; }); });
    });
  }
  function frame(ms) {
    if (stopped) return;
    raf = requestAnimationFrame(frame);
    for (var i = 0; i < items.length; i++) { if (items[i].vis) { try { items[i].draw(ms / 1000); } catch (e) { console.error(e); } } }
  }
  raf = requestAnimationFrame(frame);
  return {
    add: function (canvas, draw) { items.push({ canvas: canvas, draw: draw, vis: true }); if (io) io.observe(canvas); },
    stop: function () { stopped = true; cancelAnimationFrame(raf); if (io) io.disconnect(); }
  };
}

window.CSLH.registerModule({
  id: 'vent',
  render: function (root, api) {
    injectStyle();
    var h = api.h, S = api.sail, T = api.term;
    var eng = makeEngine();
    var cleanups = [];

    function cell(title) { var b = h('b', null, '–'); return { el: h('div', null, h('small', null, title), b), b: b }; }
    function canvasBox(W, Hh, cls, aria) {
      var cv = h('canvas', { class: 'stage', role: 'img', 'aria-label': aria });
      var ctx = api.setupCanvas(cv, W, Hh);
      cv.__k = 1;
      if (window.ResizeObserver) {
        var ro = new ResizeObserver(function () { var w = cv.clientWidth; if (w > 0) cv.__k = w / W; });
        ro.observe(cv); cleanups.push(function () { ro.disconnect(); });
      }
      var box = h('div', { class: 'vent-cv ' + (cls || '') }, cv);
      return { cv: cv, ctx: ctx, box: box };
    }
    function slider(parent, name, min, max, step, val, unit, onChange, fmt) {
      var out = h('b', null, '');
      var inp = h('input', { type: 'range', class: 'vent-range', min: min, max: max, step: step, value: val, 'aria-label': name });
      function upd() { out.textContent = (fmt ? fmt(+inp.value) : inp.value) + (unit ? ' ' + unit : ''); }
      inp.addEventListener('input', function () { upd(); onChange(+inp.value); });
      upd();
      parent.append(h('div', { class: 'vent-sl' }, h('label', null, h('span', null, name), out), inp));
      return { inp: inp, set: function (v) { inp.value = v; upd(); } };
    }

    /* ======================================================
       1. D'où vient le vent ?
       ====================================================== */
    (function () {
      var body = api.section(root, 'D\'où vient le vent ?', { lead: 'Le nom du vent, c\'est son origine.' });
      api.say(body, 'bruno', 'En mer, on nomme le vent par la direction <b>d\'où il vient</b>. Un vent d\'ouest vient de l\'ouest et souffle <b>vers l\'est</b>. À bord, on le repère avec la ' + T('Girouette', 'girouette') + ' en tête de mât, les ' + T('Penons', 'penons') + ' sur les voiles et le dessin des vagues : elles avancent avec le vent, face à lui on voit les moutons arriver.');

      var DIRS = [
        { k: 'N', deg: 0, de: 'du nord', vers: 'le sud' }, { k: 'NE', deg: 45, de: 'du nord-est', vers: 'le sud-ouest' },
        { k: 'E', deg: 90, de: 'd\'est', vers: 'l\'ouest' }, { k: 'SE', deg: 135, de: 'du sud-est', vers: 'le nord-ouest' },
        { k: 'S', deg: 180, de: 'du sud', vers: 'le nord' }, { k: 'SO', deg: 225, de: 'du sud-ouest', vers: 'le nord-est' },
        { k: 'O', deg: 270, de: 'd\'ouest', vers: 'l\'est' }, { k: 'NO', deg: 315, de: 'du nord-ouest', vers: 'le sud-est' }
      ];
      var TRIALS = 5;
      var st = { mode: 'intro', idx: 6, n: 0, good: 0, reveal: true, last: -1 };
      var W = 560, cb = canvasBox(W, W, 'sm', 'Rose des vents avec une flèche qui montre où va le vent');
      var fb = h('p', { class: 'vent-fb', role: 'status', 'aria-live': 'polite' });
      var prog = h('p', { class: 'vent-note' });
      var btnRow = h('div', { class: 'controls' });
      var nextRow = h('div', { class: 'controls' });
      var btns = DIRS.map(function (d, i) {
        var b = h('button', { class: 'btn', type: 'button', 'aria-label': 'Vent ' + d.de, 'on:click': function () { answer(i); } }, d.k);
        btnRow.append(b); return b;
      });

      function setButtons(on) { btns.forEach(function (b) { b.disabled = !on; b.classList.remove('on'); }); }
      function intro() {
        st.mode = 'intro'; st.idx = 6; st.reveal = true; st.n = 0; st.good = 0;
        setButtons(false); btnRow.hidden = true;
        fb.className = 'vent-fb';
        fb.innerHTML = 'Exemple : la flèche va vers <b>l\'est</b>, donc c\'est un <b>vent d\'ouest</b> (il vient de l\'ouest). La girouette au centre pointe vers l\'ouest, d\'où vient le vent.';
        prog.textContent = '';
        nextRow.innerHTML = '';
        nextRow.append(h('button', { class: 'btn primary', type: 'button', 'on:click': startTrials }, 'À toi de jouer'));
      }
      function startTrials() { btnRow.hidden = false; st.mode = 'play'; st.n = 0; st.good = 0; st.last = 6; nextTrial(); }
      function nextTrial() {
        var i; do { i = Math.floor(Math.random() * 8); } while (i === st.last);
        st.last = i; st.idx = i; st.reveal = false; st.n++;
        setButtons(true); nextRow.innerHTML = '';
        fb.className = 'vent-fb'; fb.textContent = 'D\'où vient ce vent ? La flèche te montre où va l\'air.';
        prog.textContent = 'Essai ' + st.n + ' / ' + TRIALS + ' · ' + st.good + ' bonne' + (st.good > 1 ? 's' : '') + ' réponse' + (st.good > 1 ? 's' : '');
      }
      function answer(i) {
        if (st.mode !== 'play' || st.reveal) return;
        var d = DIRS[st.idx], ok = i === st.idx;
        st.reveal = true; if (ok) st.good++;
        setButtons(false); btns[st.idx].classList.add('on');
        fb.className = 'vent-fb ' + (ok ? 'ok' : 'ko');
        fb.innerHTML = (ok ? 'Exact ! ' : 'Pas tout à fait. ') + 'La flèche va vers ' + d.vers + ' : c\'est un <b>vent ' + d.de + '</b> (' + d.k + ').' + (ok ? '' : ' Tu as répondu « vent ' + DIRS[i].de + ' ».');
        prog.textContent = 'Essai ' + st.n + ' / ' + TRIALS + ' · ' + st.good + ' bonne' + (st.good > 1 ? 's' : '') + ' réponse' + (st.good > 1 ? 's' : '');
        nextRow.innerHTML = '';
        if (st.n < TRIALS) nextRow.append(h('button', { class: 'btn primary', type: 'button', 'on:click': nextTrial }, 'Essai suivant'));
        else {
          nextRow.append(h('button', { class: 'btn primary', type: 'button', 'on:click': startTrials }, 'Recommencer'));
          prog.textContent = 'Terminé : ' + st.good + ' / ' + TRIALS + '. ' + (st.good === TRIALS ? 'Sans faute, tu lis la rose comme un pro !' : 'Retiens : la flèche dit où va l\'air, le nom dit d\'où il vient.');
        }
      }

      function draw(t) {
        var ctx = cb.ctx, C = api.colors(), blue = cssVar('c-bruno');
        var cx = W / 2, cy = W / 2, R = 205;
        var d = DIRS[st.idx], twd = d.deg;
        ctx.clearRect(0, 0, W, W);
        ctx.save();
        ctx.beginPath(); ctx.arc(cx, cy, R, 0, 7); ctx.fillStyle = C.card; ctx.globalAlpha = 0.55; ctx.fill(); ctx.restore();
        // ondulations dans le sens du vent (vers twd+180)
        ctx.save();
        ctx.beginPath(); ctx.arc(cx, cy, R, 0, 7); ctx.clip();
        ctx.translate(cx, cy); ctx.rotate(twd * D); ctx.translate(-cx, -cy);
        windField(ctx, cx - R, cy - R, 2 * R, 2 * R, t, C, 0.4);
        ctx.restore();
        // cercle et rayons
        ctx.save();
        ctx.strokeStyle = C.accent; ctx.lineWidth = 3; ctx.beginPath(); ctx.arc(cx, cy, R, 0, 7); ctx.stroke();
        ctx.lineWidth = 1.5; ctx.globalAlpha = 0.7;
        for (var i = 0; i < 16; i++) {
          var a = i * 22.5, p0 = polar(cx, cy, i % 2 ? R - 12 : R - 22, a), p1 = polar(cx, cy, R, a);
          ctx.beginPath(); ctx.moveTo(p0[0], p0[1]); ctx.lineTo(p1[0], p1[1]); ctx.stroke();
        }
        ctx.restore();
        // lettres
        DIRS.forEach(function (dd, i) {
          var p = polar(cx, cy, R + 38, dd.deg);
          var hot = st.reveal && i === st.idx;
          label(ctx, dd.k, p[0], p[1], dd.k.length === 1 ? 40 : 34, hot ? C.accent : (dd.k.length === 1 ? C.ink : C.inkSoft), C, { halo: false });
          if (hot) { ctx.save(); ctx.strokeStyle = C.accent; ctx.lineWidth = 4; ctx.beginPath(); ctx.arc(p[0], p[1], 28, 0, 7); ctx.stroke(); ctx.restore(); }
        });
        // flèche : de l'origine vers le centre
        var tail = polar(cx, cy, R - 12, twd), head = polar(cx, cy, 62, twd);
        arrow(ctx, tail[0], tail[1], head[0], head[1], blue, 12, 42);
        // girouette
        var tip = polar(cx, cy, 46, twd), b1 = polar(cx, cy, -22, twd + 90), b2 = polar(cx, cy, 22, twd + 90);
        var back = polar(cx, cy, -34, twd);
        ctx.save();
        ctx.fillStyle = C.accent; ctx.strokeStyle = C.ink; ctx.lineWidth = 2.5; ctx.lineJoin = 'round';
        ctx.beginPath(); ctx.moveTo(tip[0], tip[1]); ctx.lineTo(back[0] + (b1[0] - cx) * 0.45, back[1] + (b1[1] - cy) * 0.45); ctx.lineTo(back[0] + (b2[0] - cx) * 0.45, back[1] + (b2[1] - cy) * 0.45); ctx.closePath(); ctx.fill(); ctx.stroke();
        ctx.fillStyle = C.ink; ctx.beginPath(); ctx.arc(cx, cy, 9, 0, 7); ctx.fill();
        ctx.restore();
      }
      eng.add(cb.cv, draw);
      intro();
      body.append(cb.box, prog, fb, btnRow, nextRow);
      api.callout(body, 'retenir', 'La flèche montre <b>où va l\'air</b>. Le nom du vent dit <b>d\'où il vient</b>. Vent d\'ouest = il vient de l\'ouest et souffle vers l\'est. Sur la rose, le vent « du 270 » vient de l\'ouest.');
    })();

    /* ======================================================
       2. La rose des allures
       ====================================================== */
    (function () {
      var body = api.section(root, 'La rose des allures', { lead: 'Fais tourner BiWi autour du vent.' });
      api.say(body, 'bruno', 'Une ' + T('Allure', 'allure') + ', c\'est l\'angle entre l\'avant du bateau et le vent. BiWi ne peut pas remonter droit dans le vent : il y a une ' + T('Zone morte', 'zone morte') + ' d\'environ 40° de chaque côté, où les voiles ' + T('Faseyer', 'faseyent') + '. Ensuite viennent le ' + T('Près', 'près') + ', le ' + T('Travers', 'travers') + ', le ' + T('Largue', 'largue') + ', le ' + T('Grand largue', 'grand largue') + ' et le ' + T('Vent arrière', 'vent arrière') + '. Ici le vent vient toujours du haut. <b>Glisse le point magenta</b> (du doigt ou à la souris) autour du centre, ou utilise les boutons.');
      api.say(body, 'bruno', 'Quelques mots avant de jouer. Les ' + T('Amures', 'amures') + ' : c\'est le côté d\'où vient le vent. Vent reçu par la droite = <b>tribord amures</b> ; par la gauche = <b>bâbord amures</b>. Le côté d\'où vient le vent est <b>' + T('Au vent', 'au vent') + '</b> ; le côté opposé, abrité, est <b>' + T('Sous le vent', 'sous le vent') + '</b>. Le <b>cap</b>, c\'est la direction où pointe l\'étrave. Et sur les afficheurs, <b>nd</b> veut dire <b>nœuds</b> (l\'unité de vitesse en mer).');
      api.say(body, 'marie', 'Pour les noms d\'allures : <b>près</b> désigne tout l\'intervalle de 40° à 75° ; <b>près serré</b> (40-50°) est tout près de la zone morte ; <b>bon plein</b> (50-75°) est l\'allure confortable.');

      var W = 640;
      var heading = 60, mode = 'free';
      var cb = canvasBox(W, W, 'drag', 'Rose des allures : le vent vient du haut, BiWi tourne au centre. Flèches gauche et droite pour tourner.');
      cb.cv.tabIndex = 0;
      cb.cv.classList.add('drag');

      function calc(hd) {
        var twa = S.twa(hd, 0), al = S.allure(twa), dead = al.id === 'debout';
        var speed = dead ? 0 : S.polar(Math.abs(twa), 12);
        var awa = S.apparent(speed, hd, 12, 0).awa;
        var tr = S.trim(awa);
        return { twa: twa, al: al, am: S.amures(twa), dead: dead, speed: speed, awa: awa, boom: dead ? 0 : tr, genoa: dead ? 0 : tr * 0.8, flap: dead };
      }
      var ADV = {
        'debout': 'On est dans la zone morte : les voiles battent et BiWi n\'avance plus. Il faut <b>abattre</b> pour sortir de ces 40° et retrouver du vent dans les voiles.',
        'pres-serre': 'Près serré : voiles bordées à fond, on est à la limite de la zone morte. On regarde les penons : s\'ils décrochent, on abat un peu. BiWi gîte et avance moins vite.',
        'pres': 'Près bon plein : voiles bordées, c\'est le meilleur compromis pour remonter vers le vent. On surveille les penons et on garde un cap régulier.',
        'travers': 'Travers : le vent arrive de côté, voiles à moitié choquées. Le bateau est stable, rapide, confortable. C\'est l\'allure facile pour apprendre.',
        'largue': 'Largue : on choque bien les voiles. C\'est l\'allure où BiWi est le plus rapide. Le vent apparent est plus faible, on a l\'impression qu\'il y a moins de vent.',
        'grand-largue': 'Grand largue : voiles largement choquées, le bateau roule un peu. Bonne allure pour envoyer le spi. Surveille la bôme.',
        'arriere': 'Vent arrière : attention à l\'<b>empannage</b> ! Si le vent passe de l\'autre côté, la bôme traverse d\'un coup. On met une retenue de bôme. Le bateau roule et a l\'air lent : le vent apparent est faible.'
      };
      var BOUND = [0, 40, 50, 75, 105, 135, 165, 180];
      var CH = [
        { txt: 'Mets BiWi au largue, tribord amures', ids: ['largue'], side: 'tribord', lo: 105, hi: 135 },
        { txt: 'Mets-le au près, bâbord amures', ids: ['pres-serre', 'pres'], side: 'bâbord', lo: 40, hi: 75 },
        { txt: 'Mets-le au travers, bâbord amures', ids: ['travers'], side: 'bâbord', lo: 75, hi: 105 },
        { txt: 'Mets-le au grand largue, tribord amures', ids: ['grand-largue'], side: 'tribord', lo: 135, hi: 165 },
        { txt: 'Mets-le au vent arrière', ids: ['arriere'], side: null, lo: 165, hi: 180 },
        { txt: 'Mets-le au près serré, tribord amures', ids: ['pres-serre'], side: 'tribord', lo: 40, hi: 50 }
      ];
      var ch = { i: 0, ok: 0, done: false, solved: false };

      var tabs = h('div', { class: 'vent-tabs' });
      var bFree = h('button', { class: 'btn small on', type: 'button', 'on:click': function () { setMode('free'); } }, 'Explorer');
      var bCh = h('button', { class: 'btn small', type: 'button', 'on:click': function () { setMode('challenge'); } }, 'Défis (6)');
      tabs.append(bFree, bCh);
      var chBox = h('div', { class: 'vent-challenge' });
      chBox.hidden = true;
      var chQ = h('div', { class: 'q' });
      var chFb = h('p', { class: 'vent-fb', role: 'status', 'aria-live': 'polite' });
      var chBtn = h('button', { class: 'btn primary', type: 'button', 'on:click': validate }, 'Valider');
      var chProg = h('p', { class: 'vent-note' });
      chBox.append(chProg, chQ);
      var chAct = h('div', { class: 'vent-challenge' }, chFb, h('div', { class: 'controls' }, chBtn));
      chAct.hidden = true;

      var iAl = cell('Allure'), iAm = cell('Amures'), iTw = cell('Angle au vent'), iSp = cell('Vitesse'), iHd = cell('Cap'), iBm = cell('Bôme');
      var instr = h('div', { class: 'instr' }, iAl.el, iAm.el, iTw.el, iSp.el, iHd.el, iBm.el);
      var adv = h('div', { class: 'vent-advice' });
      var advTxt = h('div');
      adv.append(h('b', { class: 'k' }, 'Ce que Bruno conseille'), advTxt);

      function luff(dir) {
        var twa = S.twa(heading, 0), sg = twa >= 0 ? 1 : -1;
        var nA = clamp(Math.abs(twa) - dir * 5, 0, 180);
        heading = S.norm360(-sg * nA);
        refresh();
      }
      function turn(d) { heading = S.norm360(heading + d); refresh(); }
      var ctl = api.controls(null, [
        { label: 'Lofer', aria: 'Lofer : rapprocher l\'étrave du vent de 5 degrés', onClick: function () { luff(1); } },
        { label: 'Abattre', aria: 'Abattre : éloigner l\'étrave du vent de 5 degrés', onClick: function () { luff(-1); } },
        { label: 'Changer d\'amures', aria: 'Changer d\'amures : passer de l\'autre côté du vent', onClick: function () { heading = S.norm360(-heading); refresh(); } }
      ]);

      function refresh() {
        var c = calc(heading);
        iAl.b.textContent = c.al.nom;
        iAm.b.textContent = c.am;
        iTw.b.textContent = Math.round(Math.abs(c.twa)) + '°';
        iSp.b.textContent = f1(c.speed) + ' nd';
        iHd.b.textContent = String(Math.round(heading) % 360).padStart(3, '0') + '°';
        iBm.b.textContent = c.dead ? 'faseye' : Math.round(Math.abs(c.boom)) + '° ' + (c.boom > 0 ? 'tribord' : 'bâbord');
        advTxt.innerHTML = ADV[c.al.id] + '<br><span class="vent-note">Le vent vient du ' + (c.twa >= 0 ? 'côté droit (tribord)' : 'côté gauche (bâbord)') + ' du bateau, donc la voile part de l\'autre côté, sous le vent. Pour <b>lofer</b>, on rapproche l\'étrave du vent ; pour <b>abattre</b>, on s\'en éloigne.</span>';
      }
      function setMode(m) {
        mode = m; bFree.classList.toggle('on', m === 'free'); bCh.classList.toggle('on', m === 'challenge');
        chBox.hidden = m !== 'challenge'; chAct.hidden = m !== 'challenge';
        if (m === 'challenge') { showCh(); }
      }
      function showCh() {
        chFb.className = 'vent-fb'; chFb.textContent = '';
        if (ch.done) {
          chProg.textContent = 'Les 6 défis sont faits.';
          chQ.textContent = 'Bravo ! ' + ch.ok + ' défi' + (ch.ok > 1 ? 's' : '') + ' réussi' + (ch.ok > 1 ? 's' : '') + ' du premier coup sur 6.';
          chBtn.textContent = 'Recommencer'; return;
        }
        chProg.textContent = 'Défi ' + (ch.i + 1) + ' / 6 · ' + ch.ok + ' du premier coup';
        chQ.textContent = CH[ch.i].txt;
        chBtn.textContent = ch.solved ? 'Défi suivant' : 'Valider';
      }
      var tries = 0;
      function validate() {
        if (ch.done) { ch = { i: 0, ok: 0, done: false, solved: false }; tries = 0; showCh(); return; }
        if (ch.solved) {
          ch.solved = false; tries = 0; ch.i++;
          if (ch.i >= CH.length) ch.done = true;
          showCh(); return;
        }
        var d = CH[ch.i], c = calc(heading);
        var okAl = d.ids.indexOf(c.al.id) >= 0, okAm = !d.side || d.side === c.am;
        if (okAl && okAm) {
          if (tries === 0) ch.ok++;
          ch.solved = true; chBtn.textContent = ch.i === CH.length - 1 ? 'Voir le bilan' : 'Défi suivant';
          chFb.className = 'vent-fb ok';
          chFb.textContent = 'Bien joué ! BiWi est bien ' + c.al.nom.toLowerCase() + ', ' + c.am + ' amures (' + Math.round(Math.abs(c.twa)) + '° du vent).';
        } else {
          tries++;
          chFb.className = 'vent-fb ko';
          var m = 'Pas encore : BiWi est « ' + c.al.nom.toLowerCase() + ' », ' + c.am + ' amures (' + Math.round(Math.abs(c.twa)) + '° du vent). ';
          if (!okAm) m += 'Il faut passer sur l\'autre bord : glisse le bateau de l\'autre côté du vent ou utilise « Changer d\'amures ». ';
          if (!okAl) {
            var a = Math.abs(c.twa);
            m += a < d.lo ? 'Il faut <b>abattre</b> : l\'angle au vent doit être entre ' + d.lo + '° et ' + d.hi + '°.' : 'Il faut <b>lofer</b> : l\'angle au vent doit être entre ' + d.lo + '° et ' + d.hi + '°.';
          }
          chFb.innerHTML = m;
        }
      }

      /* pointeur + clavier */
      var dragging = false;
      function setFromPointer(e) {
        var p = toCanvas(e, cb.cv, W, W), dx = p[0] - W / 2, dy = p[1] - W / 2;
        if (Math.hypot(dx, dy) < 28) return;
        heading = S.norm360(Math.round(Math.atan2(dx, -dy) / D));
        refresh();
      }
      cb.cv.addEventListener('pointerdown', function (e) { dragging = true; try { cb.cv.setPointerCapture(e.pointerId); } catch (x) {} setFromPointer(e); });
      cb.cv.addEventListener('pointermove', function (e) { if (dragging) setFromPointer(e); });
      function up() { dragging = false; }
      cb.cv.addEventListener('pointerup', up); cb.cv.addEventListener('pointercancel', up);
      cb.cv.addEventListener('keydown', function (e) {
        var k = e.key, step = e.shiftKey ? 1 : 5;
        if (k === 'ArrowLeft' || k === 'ArrowDown') { turn(-step); e.preventDefault(); }
        else if (k === 'ArrowRight' || k === 'ArrowUp') { turn(step); e.preventDefault(); }
      });

      var B = BOUND;
      function draw(t) {
        var ctx = cb.ctx, C = api.colors(), blue = cssVar('c-bruno');
        var cx = W / 2, cy = W / 2, R = 300, R1 = 268, r0 = 114;
        var c = calc(heading), cur = 0, a = Math.abs(c.twa);
        for (var k = 0; k < 7; k++) if (a >= B[k] && a < B[k + 1]) cur = k;
        if (a >= 180) cur = 6;
        ctx.clearRect(0, 0, W, W);
        windField(ctx, 0, 0, W, W, t, C, 0.32);
        // secteurs colorés (sd > 0 = moitié droite : étrave vers la droite, vent reçu par bâbord)
        [1, -1].forEach(function (sd) {
          var col = sd > 0 ? C.babord : C.tribord;
          for (var k = 1; k < 7; k++) {
            var th0 = sd > 0 ? B[k] : -B[k + 1], th1 = sd > 0 ? B[k + 1] : -B[k];
            sectorPath(ctx, cx, cy, th0, th1, r0, R1);
            ctx.save(); ctx.fillStyle = col;
            var on = (k === cur) && ((c.twa >= 0) === (sd < 0));
            ctx.globalAlpha = on ? 0.62 : (k % 2 ? 0.2 : 0.32);
            ctx.fill(); ctx.restore();
          }
        });
        // zone morte hachurée
        ctx.save();
        sectorPath(ctx, cx, cy, -40, 40, r0, R1); ctx.clip();
        ctx.fillStyle = C.babord; ctx.globalAlpha = cur === 0 ? 0.3 : 0.1; ctx.fillRect(0, 0, W, W);
        ctx.globalAlpha = cur === 0 ? 0.9 : 0.6; ctx.strokeStyle = C.babord; ctx.lineWidth = 3;
        for (var d = -W; d < W * 2; d += 17) { ctx.beginPath(); ctx.moveTo(d, 0); ctx.lineTo(d + W, W); ctx.stroke(); }
        ctx.restore();
        // contours
        ctx.save(); ctx.strokeStyle = C.ink; ctx.lineWidth = 2;
        ctx.globalAlpha = 0.55;
        [R, R1, r0].forEach(function (r) { ctx.beginPath(); ctx.arc(cx, cy, r, 0, 7); ctx.stroke(); });
        ctx.globalAlpha = 0.7;
        B.forEach(function (b) {
          [1, -1].forEach(function (sd) {
            if (b === 0) return;
            var p0 = polar(cx, cy, r0, sd * b), p1 = polar(cx, cy, R, sd * b);
            ctx.beginPath(); ctx.moveTo(p0[0], p0[1]); ctx.lineTo(p1[0], p1[1]); ctx.stroke();
          });
        });
        ctx.restore();
        // noms radiaux dans les secteurs
        for (var k2 = 1; k2 < 7; k2++) {
          [1, -1].forEach(function (sd) {
            var mid = (B[k2] + B[k2 + 1]) / 2, rm = (r0 + R1) / 2 + 8;
            var p = polar(cx, cy, rm, sd * mid);
            var wpx = rm * (B[k2 + 1] - B[k2]) * D;
            var size = Math.min(26, wpx * 0.78);
            var th = sd * mid, rot = sd > 0 ? th - 90 : th + 90;
            var on = (k2 === cur) && ((c.twa >= 0) === (sd < 0));
            label(ctx, S.ALLURES[k2].court, p[0], p[1], size, C.ink, C, { rot: rot, halo: true, alpha: on ? 1 : 0.95 });
          });
        }
        // angles aux limites
        [40, 75, 105, 135, 165].forEach(function (b) {
          [1, -1].forEach(function (sd) {
            var p = polar(cx, cy, (R + R1) / 2, sd * b);
            label(ctx, b + '°', p[0], p[1], 19, C.ink, C, { weight: 600, halo: false });
          });
        });
        // zone morte : texte horizontal
        label(ctx, 'ZONE MORTE', cx, 150, 30, C.babord, C, {});
        label(ctx, '±40° : BiWi n\'avance pas', cx, 180, 21, C.ink, C, { weight: 600 });
        // vent
        arrow(ctx, cx, 20, cx, 98, blue, 9, 28);
        label(ctx, 'VENT', cx - 26, 56, 28, blue, C, { align: 'right' });
        label(ctx, '12 nœuds', cx + 26, 56, 22, blue, C, { align: 'left', mono: true, weight: 500 });
        // amures
        var onP = c.twa < 0;
        label(ctx, 'BÂBORD', W - 12, 34, 26, C.babord, C, { align: 'right', alpha: onP ? 1 : 0.5 });
        label(ctx, 'amures', W - 12, 60, 21, C.babord, C, { align: 'right', alpha: onP ? 1 : 0.5, weight: 600 });
        label(ctx, 'TRIBORD', 12, 34, 26, C.tribord, C, { align: 'left', alpha: onP ? 0.5 : 1 });
        label(ctx, 'amures', 12, 60, 21, C.tribord, C, { align: 'left', alpha: onP ? 0.5 : 1, weight: 600 });
        // cap
        var p0 = polar(cx, cy, 100, heading), p1 = polar(cx, cy, 286, heading);
        ctx.save(); ctx.setLineDash([10, 8]); ctx.strokeStyle = C.ink; ctx.lineWidth = 3; ctx.globalAlpha = 0.8;
        ctx.beginPath(); ctx.moveTo(p0[0], p0[1]); ctx.lineTo(p1[0], p1[1]); ctx.stroke(); ctx.restore();
        api.drawBoatTop(ctx, { x: cx, y: cy, heading: heading, scale: 1.6, boom: c.boom, genoa: c.genoa, mainFlap: c.flap, genoaFlap: c.flap });
        var hp = polar(cx, cy, 292, heading);
        ctx.save(); ctx.fillStyle = C.accent; ctx.strokeStyle = C.card; ctx.lineWidth = 4;
        ctx.beginPath(); ctx.arc(hp[0], hp[1], 15, 0, 7); ctx.fill(); ctx.stroke();
        ctx.fillStyle = C.card; ctx.beginPath(); ctx.arc(hp[0], hp[1], 5, 0, 7); ctx.fill(); ctx.restore();
        label(ctx, 'Cap ' + String(Math.round(heading) % 360).padStart(3, '0') + '°', cx, W - 22, 26, C.ink, C, { mono: true, weight: 500 });
      }
      eng.add(cb.cv, draw);

      var kbNote = h('p', { class: 'vent-note' }, 'Clique dans le dessin puis utilise les flèches ← → du clavier (5° par appui, Maj = 1°).');
      try { if (!window.matchMedia('(hover: hover)').matches) kbNote.hidden = true; } catch (e) {}
      body.append(tabs, chBox, cb.box, ctl, chAct, kbNote, instr, adv);
      refresh();
      api.callout(body, 'retenir', 'On compte l\'angle <b>entre l\'avant du bateau et le vent</b>. Moins de 40° : zone morte. Puis près (≈ 45-75°), travers (≈ 90°), largue (≈ 120°), grand largue (≈ 150°), vent arrière (180°). Plus on s\'éloigne du vent, plus on <b>choque</b> les voiles. Les ' + T('Amures', 'amures') + ' = le côté d\'où vient le vent : vent sur le côté droit = tribord amures.');
    })();

    /* ======================================================
       3. Régler les voiles
       ====================================================== */
    (function () {
      var body = api.section(root, 'Régler les voiles', { lead: 'Les penons te disent si c\'est bon.' });
      api.say(body, 'bruno', 'Le cap est fixé. À toi de régler l\'' + T('Écoute', 'écoute') + ' de grande voile (la <b>GV</b>) avec le curseur : à gauche tu ' + T('Border', 'bordes') + ', à droite tu ' + T('Choquer', 'choques') + '. Regarde les deux ' + T('Penons', 'penons') + ' (petits rubans) posés de chaque côté de la voile. Quand ils filent droit vers l\'arrière tous les deux, le réglage est bon. Le génois est réglé par Martin, ne t\'en occupe pas.');

      var W = 520;
      var sc = { twa: 60 };
      var heading = -60;
      var slv = 30, aide = false, bestSeen = false;
      var cbB = canvasBox(W, 400, 'sm', 'BiWi vu du dessus, vent du haut, avec la grande voile réglée par le curseur');
      var cbT = canvasBox(W, 250, 'sm', 'Schéma de la grande voile avec ses deux penons');

      var iAl = cell('Allure'), iSp = cell('Vitesse'), iGi = cell('Gîte');
      var instr = h('div', { class: 'instr' }, iAl.el, iSp.el, iGi.el);
      var gAbs = h('div', { class: 'vent-gl' });
      var gTxt = h('span'), gPct = h('b');
      gAbs.append(gTxt, gPct);
      var gBar = h('div', { class: 'vent-bar', role: 'progressbar', 'aria-valuemin': 0, 'aria-valuemax': 100 }, h('i'));
      var msg = h('div', { class: 'vent-advice' });
      var msgTxt = h('div');
      msg.append(h('b', { class: 'k' }, 'Bruno regarde la voile'), msgTxt);

      var rIn = h('input', { type: 'range', class: 'vent-range', min: 0, max: 100, step: 1, value: slv, 'aria-label': 'Écoute de grande voile : border à gauche, choquer à droite' });
      var ideal = h('span', { class: 'vent-ideal' }); ideal.hidden = true;
      var rWrap = h('div', { class: 'vent-rwrap' }, rIn, ideal);
      var rLab = h('div', { class: 'vent-rlabels' }, h('span', null, '← Border'), h('span', null, 'Choquer →'));

      function opt() {
        var twa = sc.twa, hd = -twa, ref = S.polar(Math.abs(twa), 12);
        var awa = S.apparent(ref, hd, 12, 0).awa;
        return Math.abs(S.trim(awa));
      }
      function state() {
        var twa = sc.twa, a = Math.abs(twa), ao = opt();
        var ang = 5 + slv / 100 * 80, delta = ang - ao;
        var vmax = S.polar(a, 12), f = 1;
        if (delta > 0) f = 1 - clamp((delta - 3) * 0.012, 0, 0.45);
        else f = 1 - clamp((-delta - 3) * 0.010, 0, 0.40);
        var kind = delta > 8 ? 'flap' : delta > 4 ? 'easy' : delta < -8 ? 'stall' : delta < -4 ? 'tight' : 'ok';
        var heelBase = 22 * (1 - a / 180);
        var heel = heelBase + (delta < -4 ? Math.min(12, (-delta - 4) * 0.35) : 0);
        return { twa: twa, a: a, ao: ao, ang: ang, delta: delta, vmax: vmax, v: vmax * f, f: f, kind: kind, heel: heel, sopt: (ao - 5) / 80 * 100 };
      }
      var MSG = {
        flap: 'Trop choquée : la voile <b>faseye</b> (elle bat) et le penon côté vent décroche. Le bateau ralentit. <b>Borde</b> doucement.',
        easy: 'Un peu trop choquée : le penon côté vent commence à se soulever. Borde encore un peu, juste de quoi le faire filer droit.',
        ok: 'Bien réglé ! Les deux penons filent droit vers l\'arrière : la voile travaille au mieux et BiWi va à sa vitesse maxi.',
        tight: 'Un peu trop bordée : le penon sous le vent se met à danser. Choque un peu.',
        stall: 'Trop bordée : le penon sous le vent décroche, la voile est « étouffée ». BiWi ralentit et gîte plus. <b>Choque</b> !'
      };
      function refresh() {
        var s = state(), c = S.allure(s.twa);
        iAl.b.textContent = c.court + ' · ' + S.amures(s.twa);
        iSp.b.textContent = f1(s.v) + ' nd';
        iGi.b.textContent = Math.round(s.heel) + '°';
        gTxt.innerHTML = 'Vitesse obtenue <b>' + f1(s.v) + ' nœuds</b> sur ' + f1(s.vmax) + ' nœuds possibles';
        gPct.textContent = Math.round(s.f * 100) + ' %';
        gBar.firstChild.style.width = Math.round(s.f * 100) + '%';
        gBar.className = 'vent-bar' + (s.f > 0.93 ? '' : s.f > 0.75 ? ' mid' : ' low');
        gBar.setAttribute('aria-valuenow', Math.round(s.f * 100));
        msgTxt.innerHTML = MSG[s.kind];
        ideal.style.left = 'calc(14px + ' + s.sopt + ' * (100% - 28px) / 100)';
        ideal.hidden = !aide;
      }
      rIn.addEventListener('input', function () { slv = +rIn.value; refresh(); });
      function newScenario() {
        var pool = [55, 65, 90, 120, 150], base = pool[Math.floor(Math.random() * pool.length)];
        if (Math.abs(base - Math.abs(sc.twa)) < 10) base = pool[(pool.indexOf(base) + 1) % pool.length];
        sc.twa = (Math.random() < 0.5 ? 1 : -1) * base;
        heading = -sc.twa;
        slv = Math.random() < 0.5 ? 12 : 88; rIn.value = slv;
        refresh();
      }
      var ctl = api.controls(null, [
        { label: 'Nouvelle allure', onClick: newScenario }
      ]);
      var bAide = h('button', { class: 'btn', type: 'button', 'on:click': function () { aide = !aide; bAide.classList.toggle('on', aide); bAide.textContent = aide ? 'Cacher l\'aide' : 'Montrer le réglage idéal'; refresh(); } }, 'Montrer le réglage idéal');
      ctl.append(bAide);

      function drawBoat(t) {
        var ctx = cbB.ctx, C = api.colors(), blue = cssVar('c-bruno'), s = state();
        var hd = -s.twa, lee = s.twa > 0 ? -1 : 1;
        var tr = S.trim(S.apparent(s.vmax, hd, 12, 0).awa);
        ctx.clearRect(0, 0, W, 400);
        windField(ctx, 0, 0, W, 400, t, C, 0.32);
        arrow(ctx, 40, 18, 40, 82, blue, 8, 24);
        label(ctx, 'VENT', 60, 48, 26, blue, C, { align: 'left' });
        var cx = W / 2, cy = 215;
        api.drawBoatTop(ctx, { x: cx, y: cy, heading: hd, scale: 1.45, boom: lee * s.ang, genoa: tr * 0.8, mainFlap: s.kind === 'flap', genoaFlap: false });
        label(ctx, S.allure(s.twa).nom + ', ' + S.amures(s.twa) + ' amures', cx, 380, 28, C.ink, C, {});
      }
      function wob(t, k, amp) { return Math.sin(t * 9 + k * 1.3) * amp + Math.sin(t * 15.5 + k) * amp * 0.4; }
      function drawTell(t) {
        var ctx = cbT.ctx, C = api.colors(), s = state();
        var blue = cssVar('c-bruno');
        ctx.clearRect(0, 0, W, 250);
        // flux d'air
        ctx.save();
        ctx.strokeStyle = C.inkSoft; ctx.globalAlpha = 0.35; ctx.lineWidth = 3; ctx.lineCap = 'round'; ctx.setLineDash([30, 40]);
        for (var i = 0; i < 6; i++) {
          var y = 30 + i * 38;
          ctx.lineDashOffset = -(REDUCE ? 0 : t * 60) - i * 17;
          ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(W, y); ctx.stroke();
        }
        ctx.restore();
        label(ctx, 'Vent ►', 10, 26, 24, blue, C, { align: 'left' });
        var aoa = clamp(8 + (-s.delta) * 0.7, -12, 30);
        ctx.save();
        ctx.translate(250, 125); ctx.rotate(aoa * D);
        // voile vue du dessus : creux vers le bas (sous le vent)
        ctx.beginPath(); ctx.moveTo(-170, 0); ctx.quadraticCurveTo(0, 38, 170, 0);
        ctx.lineWidth = 7; ctx.strokeStyle = C.ink; ctx.lineCap = 'round'; ctx.stroke();
        ctx.fillStyle = C.ink; ctx.beginPath(); ctx.arc(-170, 0, 9, 0, 7); ctx.fill();
        // penons à x = -110
        var bx = -110, by = 0.0;
        // y du creux à x : quadratique ; approx
        function sy(x) { var u = (x + 170) / 340; return 2 * u * (1 - u) * 38; }
        var y0 = sy(bx);
        var windBad = (s.kind === 'flap' || s.kind === 'easy'), leeBad = (s.kind === 'stall' || s.kind === 'tight');
        var wStr = s.kind === 'flap' || s.kind === 'stall' ? 1 : 0.45;
        function tell(side, bad, strong) {
          var col = bad ? C.babord : C.tribord;
          ctx.strokeStyle = col; ctx.lineWidth = 5; ctx.lineCap = 'round'; ctx.lineJoin = 'round';
          ctx.beginPath();
          var x = bx, y = y0 + side * 6;
          ctx.moveTo(x, y);
          for (var k = 1; k <= 5; k++) {
            x += 22;
            var off = 0;
            if (bad) off = side * (k * 4 * strong) + wob(t, k + side, 3 + k * 2.2 * strong);
            else off = wob(t, k, 0.8);
            y = sy(x) + side * 6 + off;
            ctx.lineTo(x, y);
          }
          ctx.stroke();
        }
        tell(-1, windBad, windBad ? (s.kind === 'flap' ? 1 : 0.5) : 0);
        tell(1, leeBad, leeBad ? (s.kind === 'stall' ? 1 : 0.5) : 0);
        ctx.restore();
        var okW = !windBad, okL = !leeBad;
        label(ctx, okW ? 'Penon côté vent : il file droit' : 'Penon côté vent : décroche', W - 10, 22, 22, okW ? C.tribord : C.babord, C, { align: 'right' });
        label(ctx, okL ? 'Penon sous le vent : il file droit' : 'Penon sous le vent : décroche', W - 10, 232, 22, okL ? C.tribord : C.babord, C, { align: 'right' });
      }
      eng.add(cbB.cv, drawBoat);
      eng.add(cbT.cv, drawTell);

      body.append(cbB.box, cbT.box, instr,
        h('div', { class: 'vent-rlabels' }, h('span', null, 'Écoute de GV')),
        rWrap, rLab, ctl,
        h('div', null, gAbs, gBar), msg);
      refresh();
      api.callout(body, 'retenir', '<b>Dans le doute, choque jusqu\'à ce que la voile faseye, puis borde juste assez pour qu\'elle arrête.</b> Penon côté vent qui décroche (ou voile qui bat) : trop choquée, on borde. Penon sous le vent qui décroche : trop bordée, on choque. Une voile trop bordée ralentit et fait gîter (' + T('Gîte', 'la gîte') + ') inutilement.');
    })();

    /* ======================================================
       4. Vent réel, vent apparent
       ====================================================== */
    (function () {
      var body = api.section(root, 'Vent réel, vent apparent', { lead: 'Ce que ressent le bateau en avançant.' });
      api.say(body, 'bruno', 'Quand BiWi avance, il se crée un « vent de la vitesse » qui souffle de l\'avant vers l\'arrière. Il s\'ajoute au ' + T('Vent réel', 'vent réel') + ' et donne le ' + T('Vent apparent', 'vent apparent') + ' : celui que ressentent les voiles, le visage et la girouette. Joue avec les curseurs et regarde la flèche épaisse.');
      var W = 640, Hh = 640;
      var cb = canvasBox(W, Hh, '', 'Triangle des vents : vent réel, vent de la vitesse, vent apparent');
      var P = { bs: 6, twa: 45, tws: 12 };
      var iAws = cell('Vent apparent'), iAwa = cell('Angle apparent'), iTws = cell('Vent réel'), iTwa = cell('Angle réel');
      var instr = h('div', { class: 'instr' }, iAws.el, iAwa.el, iTws.el, iTwa.el);
      var adv = h('div', { class: 'vent-advice' });
      var advTxt = h('div');
      adv.append(h('b', { class: 'k' }, 'Ce que ça change'), advTxt);

      function ap() { return S.apparent(P.bs, 0, P.tws, P.twa); }
      function refresh() {
        var a = ap(), awaA = Math.abs(a.awa), r = P.bs < 0.2 ? 1 : a.aws / P.tws;
        iAws.b.textContent = f1(a.aws) + ' nd';
        iAwa.b.textContent = Math.round(awaA) + '°';
        iTws.b.textContent = P.tws + ' nd';
        iTwa.b.textContent = P.twa + '°';
        var s;
        if (P.bs < 0.2) s = 'BiWi est arrêté : pas de vent de la vitesse, le vent apparent est égal au vent réel.';
        else {
          s = 'Le vent apparent vaut <b>' + f1(a.aws) + ' nœuds</b> contre ' + P.tws + ' nœuds de vent réel : il est <b>' + (r > 1.04 ? 'plus fort' : r < 0.96 ? 'plus faible' : 'à peu près égal') + '</b>, et il vient de <b>' + Math.round(awaA) + '°</b> au lieu de ' + P.twa + '° : plus en avant. ';
          if (r > 1.04) s += 'Sur le pont, ça souffle : on a <b>froid</b>, c\'est l\'impression qu\'on a au près.';
          else if (r < 0.96) s += 'Sur le pont, le vent semble tomber : on a <b>chaud</b>, comme au vent arrière.';
          else s += 'La différence se sent peu.';
        }
        advTxt.innerHTML = s + '<br><span class="vent-note">La girouette et les penons indiquent le vent <b>apparent</b>, jamais le vent réel.</span>';
      }
      var sl = h('div', { class: 'panel', style: { display: 'grid', gap: '4px' } });
      var sBs = slider(sl, 'Vitesse du bateau', 0, 8, 0.5, P.bs, 'nœuds', function (v) { P.bs = v; refresh(); }, f1);
      var sTwa = slider(sl, 'Angle au vent réel (allure)', 30, 180, 5, P.twa, '°', function (v) { P.twa = v; refresh(); });
      var sTws = slider(sl, 'Force du vent réel', 5, 25, 1, P.tws, 'nœuds', function (v) { P.tws = v; refresh(); });
      var ctl = api.controls(null, [
        { label: 'Près (45°)', onClick: function () { sTwa.set(45); P.twa = 45; refresh(); } },
        { label: 'Travers (90°)', onClick: function () { sTwa.set(90); P.twa = 90; refresh(); } },
        { label: 'Vent arrière (180°)', onClick: function () { sTwa.set(180); P.twa = 180; refresh(); } },
        { label: 'Vitesse de BiWi', aria: 'Régler la vitesse comme BiWi la ferait dans ce vent', onClick: function () { var v = clamp(Math.round(S.polar(P.twa, P.tws) * 2) / 2, 0, 8); sBs.set(v); P.bs = v; refresh(); } }
      ]);

      function draw(t) {
        var ctx = cb.ctx, C = api.colors(), blue = cssVar('c-bruno');
        ctx.clearRect(0, 0, W, Hh);
        var a = ap();
        var tk = [P.tws * Math.sin((P.twa + 180) * D), -P.tws * Math.cos((P.twa + 180) * D)], bk = [0, -P.bs], ak = [tk[0] - bk[0], tk[1] - bk[1]];
        var xs = [0, bk[0], -ak[0]], ys = [0, bk[1], -ak[1]];
        var mnx = Math.min.apply(null, xs), mxx = Math.max.apply(null, xs), mny = Math.min.apply(null, ys), mxy = Math.max.apply(null, ys);
        var K = Math.min(26, (W - 200) / Math.max(1, mxx - mnx), (Hh - 270) / Math.max(1, mxy - mny));
        var cx = W / 2 - K * (mnx + mxx) / 2, cy = 120 + (Hh - 120) / 2 - K * (mny + mxy) / 2;
        var tv = [tk[0] * K, tk[1] * K], bv = [0, bk[1] * K], av = [ak[0] * K, ak[1] * K];
        var P2 = [cx, cy], P1 = [cx + bv[0], cy + bv[1]], P0 = [cx - av[0], cy - av[1]];
        ctx.save(); ctx.setLineDash([8, 8]); ctx.strokeStyle = C.inkSoft; ctx.lineWidth = 2; ctx.globalAlpha = 0.7;
        ctx.beginPath(); ctx.moveTo(cx, cy); ctx.lineTo(cx, cy - 110); ctx.stroke(); ctx.restore();
        label(ctx, 'cap', cx + 8, cy - 120, 22, C.inkSoft, C, { align: 'left', weight: 600 });
        api.drawBoatTop(ctx, { x: cx, y: cy, heading: 0, scale: 0.8, boom: S.trim(a.awa), genoa: S.trim(a.awa) * 0.8 });
        // angles : bleu = réel, noir = apparent
        function arc(deg, r, col, lw) {
          ctx.save(); ctx.strokeStyle = col; ctx.lineWidth = lw; ctx.beginPath();
          ctx.arc(cx, cy, r, -Math.PI / 2, (deg - 90) * D, deg < 0); ctx.stroke(); ctx.restore();
        }
        arc(P.twa, 120, blue, 4); arc(a.awa, 92, C.ink, 5);
        arrow(ctx, P0[0], P0[1], P1[0], P1[1], blue, 8, 28);
        if (P.bs > 0.1) arrow(ctx, P1[0], P1[1], P2[0], P2[1], C.accent, 8, 26);
        arrow(ctx, P0[0], P0[1], P2[0], P2[1], C.ink, 13, 36);
        function dots(p0, p1, col, n) {
          var len = Math.hypot(p1[0] - p0[0], p1[1] - p0[1]); if (len < 12) return;
          ctx.save(); ctx.fillStyle = col;
          for (var i = 0; i < n; i++) {
            var u = ((REDUCE ? 0 : t * 0.45) + i / n) % 1;
            ctx.beginPath(); ctx.arc(p0[0] + (p1[0] - p0[0]) * u, p0[1] + (p1[1] - p0[1]) * u, 4.5, 0, 7); ctx.fill();
          }
          ctx.restore();
        }
        dots(P0, P2, C.card, 4);
        // valeurs au milieu des flèches, côté extérieur du triangle
        var G = [(P0[0] + P1[0] + P2[0]) / 3, (P0[1] + P1[1] + P2[1]) / 3];
        function val(p, q, txt, col) {
          var m = [(p[0] + q[0]) / 2, (p[1] + q[1]) / 2], dx = m[0] - G[0], dy = m[1] - G[1], L = Math.hypot(dx, dy) || 1;
          label(ctx, txt, m[0] + dx / L * 34, m[1] + dy / L * 24, 26, col, C, {});
        }
        val(P0, P1, P.tws + ' nœuds', blue);
        if (P.bs > 0.1) val(P1, P2, f1(P.bs) + ' nœuds', C.accent);
        val(P0, P2, f1(a.aws) + ' nœuds', C.ink);
        // légende
        var rows = [[blue, 'Vent réel ' + P.tws + ' nœuds · vient de ' + P.twa + '°'], [C.accent, 'Vent de la vitesse ' + f1(P.bs) + ' nœuds'], [C.ink, 'Vent apparent ' + f1(a.aws) + ' nœuds · de ' + Math.round(Math.abs(a.awa)) + '°']];
        rows.forEach(function (r, i) {
          ctx.save(); ctx.fillStyle = r[0]; ctx.fillRect(12, 20 + i * 34, 26, 8); ctx.restore();
          label(ctx, r[1], 46, 24 + i * 34, 23, C.ink, C, { align: 'left', weight: 600 });
        });
      }
      eng.add(cb.cv, draw);
      body.append(cb.box, instr, sl, ctl, adv);
      refresh();
      api.callout(body, 'retenir', 'Vent apparent = vent réel + vent de la vitesse. <b>Au près</b>, on avance contre le vent : l\'apparent est <b>plus fort</b> et vient <b>plus de l\'avant</b>. <b>Au portant</b>, on fuit devant le vent : l\'apparent est <b>plus faible</b>. D\'où le froid au près et la chaleur au vent arrière. Les penons et la girouette montrent toujours le vent apparent.');
    })();

    /* ======================================================
       5. Remonter au vent : louvoyer
       ====================================================== */
    (function () {
      var body = api.section(root, 'Remonter au vent : louvoyer', { lead: 'On ne va pas tout droit vers la bouée.' });
      api.say(body, 'bruno', 'La bouée est pile dans le vent ? Impossible d\'y aller tout droit : c\'est la zone morte. On doit ' + T('Louvoyer', 'louvoyer') + ' : tirer un bord à environ 45° du vent, puis changer d\'amures par un ' + T('Virement de bord', 'virement de bord') + ' (l\'étrave passe face au vent), et repartir de l\'autre côté. Appuie sur « Montrer ».');
      var W = 640, Hh = 580;
      var cb = canvasBox(W, Hh, '', 'Route en zigzag de BiWi vers une bouée placée face au vent');
      var A = 48, S0 = [320, 520], BU = [320, 76];
      var dist = S0[1] - BU[1], hh = dist * Math.tan(A * D) / 4;
      var dy1 = hh / Math.tan(A * D);
      var pts = [S0, [320 + hh, S0[1] - dy1], [320 - hh, S0[1] - 3 * dy1], BU];
      var heads = [A, -A, A];
      var SPEED = 110, TURN = 1.1;
      var tl = [], tot = 0;
      for (var i = 0; i < 3; i++) {
        var L = Math.hypot(pts[i + 1][0] - pts[i][0], pts[i + 1][1] - pts[i][1]);
        tl.push({ type: 'move', i: i, t0: tot, dur: L / SPEED }); tot += L / SPEED;
        if (i < 2) { tl.push({ type: 'turn', i: i, t0: tot, dur: TURN }); tot += TURN; }
      }
      var run = { on: false, t0: 0, done: false, started: false, el: 0 };
      var lastPhase = -2;
      var cap = h('div', { class: 'vent-advice' }); var capTxt = h('div');
      cap.append(h('b', { class: 'k' }, 'Ce qui se passe'), capTxt);
      var CAP = [
        'Bord 1 : on remonte à environ 48° du vent, <b>bâbord amures</b> (le vent vient de la gauche). On progresse vers le vent en allant de côté.',
        'Virement de bord ! L\'étrave passe <b>face au vent</b> : les voiles faseyent un instant, BiWi traverse la zone morte, puis les voiles passent de l\'autre côté.',
        'Bord 2 : maintenant <b>tribord amures</b> (le vent vient de la droite). On remonte de l\'autre côté de la route directe.',
        'Deuxième virement de bord, face au vent, on change à nouveau d\'amures.',
        'Dernier bord, bâbord amures, droit sur la bouée. La route est plus longue (≈ 1,5 fois), mais c\'est la seule qui avance vers le vent.',
        'Arrivé ! Trois bords et deux virements de bord. Sans la zone morte, on irait tout droit.'
      ];
      var ph = { step: -1 };
      function setCap(i) { if (i !== lastPhase) { lastPhase = i; capTxt.innerHTML = i < 0 ? 'La bouée est face au vent : la route directe passe par la <b>zone morte</b> (rouge). BiWi ne peut pas y aller tout droit. Appuie sur « Montrer ».' : CAP[i]; } }
      var btn = h('button', { class: 'btn primary', type: 'button', 'on:click': function () { run.on = true; run.t0 = null; run.done = false; run.started = true; } }, 'Montrer');
      var cnt = h('p', { class: 'vent-note', role: 'status' }, 'Virements de bord : 0');

      function state(el) {
        // renvoie {x,y,hd,phase,turns}
        for (var k = 0; k < tl.length; k++) {
          var s = tl[k];
          if (el < s.t0 + s.dur || k === tl.length - 1) {
            var u = clamp((el - s.t0) / s.dur, 0, 1);
            if (s.type === 'move') {
              var p0 = pts[s.i], p1 = pts[s.i + 1];
              return { x: p0[0] + (p1[0] - p0[0]) * u, y: p0[1] + (p1[1] - p0[1]) * u, hd: heads[s.i], phase: s.i * 2, turns: s.i, leg: s.i, u: u, fin: k === tl.length - 1 && u >= 1 };
            }
            var e = u < 0.5 ? 2 * u * u : 1 - Math.pow(-2 * u + 2, 2) / 2;
            return { x: pts[s.i + 1][0], y: pts[s.i + 1][1], hd: heads[s.i] + (heads[s.i + 1] - heads[s.i]) * e, phase: s.i * 2 + 1, turns: s.i + (u > 0.5 ? 1 : 0), leg: s.i, u: u, tack: true };
          }
        }
      }
      function draw(t) {
        var ctx = cb.ctx, C = api.colors(), blue = cssVar('c-bruno');
        ctx.clearRect(0, 0, W, Hh);
        windField(ctx, 0, 0, W, Hh, t, C, 0.3);
        arrow(ctx, 40, 16, 40, 78, blue, 8, 24);
        label(ctx, 'VENT', 60, 46, 26, blue, C, { align: 'left' });
        var el = 0;
        if (run.on) {
          if (run.t0 === null) run.t0 = t;
          el = t - run.t0;
          if (el >= tot) { el = tot; run.on = false; run.done = true; }
          run.el = el;
        } else if (run.done) el = tot;
        var s = state(el);
        var bx = run.started ? s.x : S0[0], by = run.started ? s.y : S0[1], hd = run.started ? s.hd : 0;
        if (!run.started) hd = A;
        // route directe
        ctx.save(); ctx.setLineDash([10, 10]); ctx.strokeStyle = C.inkSoft; ctx.lineWidth = 3; ctx.globalAlpha = 0.8;
        ctx.beginPath(); ctx.moveTo(S0[0], S0[1]); ctx.lineTo(BU[0], BU[1]); ctx.stroke(); ctx.restore();
        // zone morte devant le bateau (cône ±40° autour du vent)
        ctx.save();
        var apx = bx, apy = by, Ld = 360;
        ctx.beginPath(); ctx.moveTo(apx, apy);
        var l = polar(apx, apy, Ld, -40), r = polar(apx, apy, Ld, 40);
        ctx.lineTo(l[0], l[1]); ctx.arc(apx, apy, Ld, (-40 - 90) * D, (40 - 90) * D); ctx.closePath();
        ctx.clip();
        ctx.fillStyle = C.babord; ctx.globalAlpha = 0.1; ctx.fillRect(0, 0, W, Hh);
        ctx.globalAlpha = 0.45; ctx.strokeStyle = C.babord; ctx.lineWidth = 2.5;
        for (var d = -Hh; d < W + Hh; d += 18) { ctx.beginPath(); ctx.moveTo(d, 0); ctx.lineTo(d + Hh, Hh); ctx.stroke(); }
        ctx.restore();
        ctx.save(); ctx.strokeStyle = C.babord; ctx.lineWidth = 2.5; ctx.setLineDash([8, 6]);
        ctx.beginPath(); ctx.moveTo(apx, apy); ctx.lineTo(l[0], l[1]); ctx.moveTo(apx, apy); ctx.lineTo(r[0], r[1]); ctx.stroke(); ctx.restore();
        label(ctx, 'zone morte ±40°', 320 + (bx > 320 ? -92 : 92), 215, 24, C.babord, C, { weight: 700 });
        // bouée
        ctx.save(); ctx.fillStyle = C.yellow; ctx.strokeStyle = C.ink; ctx.lineWidth = 3;
        ctx.beginPath(); ctx.arc(BU[0], BU[1], 15, 0, 7); ctx.fill(); ctx.stroke(); ctx.restore();
        label(ctx, 'Bouée au vent', BU[0] + 26, BU[1] - 2, 26, C.ink, C, { align: 'left' });
        label(ctx, 'Départ', S0[0] + 30, S0[1] + 40, 24, C.inkSoft, C, { align: 'left' });
        // sillage
        if (run.started) {
          ctx.save(); ctx.strokeStyle = C.accent; ctx.lineWidth = 5; ctx.lineJoin = 'round'; ctx.lineCap = 'round';
          ctx.beginPath(); ctx.moveTo(S0[0], S0[1]);
          for (var k = 1; k <= s.leg; k++) ctx.lineTo(pts[k][0], pts[k][1]);
          ctx.lineTo(bx, by); ctx.stroke(); ctx.restore();
        }
        // bateau
        var dead = Math.abs(hd) < 40 || Math.abs(hd) > 320;
        var awa = S.apparent(dead ? 0 : 5.5, hd, 12, 0).awa, tr = S.trim(awa);
        api.drawBoatTop(ctx, { x: bx, y: by, heading: hd, scale: 0.55, boom: dead ? 0 : tr, genoa: dead ? 0 : tr * 0.8, mainFlap: dead, genoaFlap: dead });
        // textes
        var twa = S.twa(hd, 0);
        if (run.started) {
          label(ctx, S.amures(twa) + ' amures · ' + Math.round(Math.abs(twa)) + '° du vent', 12, Hh - 22, 24, C.ink, C, { align: 'left', weight: 600 });
          if (s.tack) label(ctx, 'VIREMENT DE BORD !', W / 2, 270, 34, C.accent, C, {});
        } else {
          label(ctx, 'Route directe : impossible', 320 + 118, 330, 22, C.inkSoft, C, { weight: 600, align: 'left' });
        }
        var phase = run.started ? (s.fin || run.done ? 5 : s.phase) : -1;
        setCap(phase);
        cnt.textContent = 'Virements de bord : ' + (run.started ? (run.done ? 2 : s.turns) : 0);
        btn.textContent = run.on ? 'En cours…' : run.done ? 'Rejouer' : 'Montrer';
        btn.disabled = run.on;
      }
      eng.add(cb.cv, draw);
      setCap(-1);
      body.append(cb.box, h('div', { class: 'controls' }, btn), cnt, cap);
      api.callout(body, 'retenir', 'On ne peut pas remonter au vent en ligne droite : la <b>zone morte</b> (≈ 40° de chaque côté) l\'interdit. On <b>louvoie</b> : on tire des bords à environ 45° du vent, tantôt bâbord amures, tantôt tribord amures, en changeant d\'amures par un virement de bord. Le virement se fait <b>face au vent</b>. Les manœuvres pas à pas sont au module 3.');
    })();

    /* ======================================================
       6. Quiz
       ====================================================== */
    (function () {
      var body = api.section(root, 'Quiz', { lead: 'Valide ton badge « Lit du vent ».' });
      api.say(body, 'bruno', 'Dernière étape : montre-moi que tu as compris. Il faut 60 % de bonnes réponses pour décrocher le badge.');
      api.quiz(body, 'vent');
    })();

    return function () {
      eng.stop();
      cleanups.forEach(function (f) { try { f(); } catch (e) {} });
    };
  }
});
})();
