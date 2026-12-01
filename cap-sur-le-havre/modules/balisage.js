(function () {
'use strict';

/* =====================================================================
   Module 7 · Balisage et instruments (guide : Marie)
   Les couleurs « physiques » (noir/blanc des bouées, feux de nuit, fond
   de nuit) sont en dur à dessein : elles ne changent pas en mode sombre.
   Tout le reste passe par les tokens CSS.
   ===================================================================== */

let UID = 0;
const D2R = Math.PI / 180;
const NIGHT = '#050b16', NIGHT2 = '#0a1a2c', NIGHT_TXT = '#9db4c4';
const LAMP = { white: '#fff6d6', yellow: '#ffd23a', red: '#ff4a3c', green: '#3be07f' };

/* ---------------------------------------------------------------------
   buoySVG(type, size) : dessine une marque (hauteur = size px)
   types : babord, tribord, nord, est, sud, ouest, danger, saines, speciale
   --------------------------------------------------------------------- */
const NAMES = {
  babord:   { nom: 'Latérale bâbord (rouge)',  court: 'Bâbord' },
  tribord:  { nom: 'Latérale tribord (verte)', court: 'Tribord' },
  nord:     { nom: 'Cardinale Nord',  court: 'Nord' },
  est:      { nom: 'Cardinale Est',   court: 'Est' },
  sud:      { nom: 'Cardinale Sud',   court: 'Sud' },
  ouest:    { nom: 'Cardinale Ouest', court: 'Ouest' },
  danger:   { nom: 'Danger isolé',    court: 'Danger isolé' },
  saines:   { nom: 'Eaux saines',     court: 'Eaux saines' },
  speciale: { nom: 'Marque spéciale', court: 'Spéciale' }
};

function buoySVG(type, size) {
  size = size || 100;
  const id = 'balclip' + (++UID);
  const K = '#111', W = '#fff', R = 'var(--babord)', G = 'var(--tribord)', Y = 'var(--buoy-yellow)', S = 'var(--ink)';
  const st = 'stroke="' + S + '" stroke-width="1.3" stroke-linejoin="round"';
  const pillar = 'M25 32H35V60L47 66V92H13V66L25 60Z';
  const mast = (y1, y2) => '<line x1="30" y1="' + y1 + '" x2="30" y2="' + y2 + '" stroke="' + S + '" stroke-width="2.4" stroke-linecap="round"/>';
  const cone = (y, up) => up
    ? '<polygon points="30,' + y + ' 23,' + (y + 10) + ' 37,' + (y + 10) + '" fill="' + K + '" ' + st + '/>'
    : '<polygon points="23,' + y + ' 37,' + y + ' 30,' + (y + 10) + '" fill="' + K + '" ' + st + '/>';
  const bands = list => '<clipPath id="' + id + '"><path d="' + pillar + '"/></clipPath><g clip-path="url(#' + id + ')">' +
    list.map(b => '<rect x="0" y="' + b[0] + '" width="60" height="' + (b[1] - b[0]) + '" fill="' + b[2] + '"/>').join('') +
    '</g><path d="' + pillar + '" fill="none" ' + st + '/>';
  const sphere = (cy, f) => '<circle cx="30" cy="' + cy + '" r="5.6" fill="' + f + '" ' + st + '/>';
  let top = '', main = '';
  switch (type) {
    case 'babord':
      top = mast(24, 40) + '<rect x="23" y="8" width="14" height="16" rx="1.5" fill="' + R + '" ' + st + '/>';
      main = '<rect x="16" y="40" width="28" height="52" rx="3" fill="' + R + '" ' + st + '/>';
      break;
    case 'tribord':
      top = mast(24, 38) + '<polygon points="30,3 22,24 38,24" fill="' + G + '" ' + st + '/>';
      main = '<polygon points="30,36 47,92 13,92" fill="' + G + '" ' + st + '/>';
      break;
    case 'nord':
      top = mast(3, 32) + cone(3, true) + cone(15, true);
      main = bands([[32, 62, K], [62, 92, Y]]);
      break;
    case 'sud':
      top = mast(3, 32) + cone(3, false) + cone(15, false);
      main = bands([[32, 62, Y], [62, 92, K]]);
      break;
    case 'est':
      top = mast(3, 32) + cone(3, true) + cone(15, false);
      main = bands([[32, 50, K], [50, 74, Y], [74, 92, K]]);
      break;
    case 'ouest':
      top = mast(3, 32) + cone(3, false) + cone(15, true);
      main = bands([[32, 50, Y], [50, 74, K], [74, 92, Y]]);
      break;
    case 'danger':
      top = mast(3, 32) + sphere(8, K) + sphere(21, K);
      main = bands([[32, 48, K], [48, 68, R], [68, 92, K]]);
      break;
    case 'saines': {
      const stripes = [12, 18, 24, 30, 36, 42].map((x, i) => [x, i % 2 ? W : R]);
      top = mast(3, 32) + '<circle cx="30" cy="13" r="7.5" fill="' + R + '" ' + st + '/>';
      main = '<clipPath id="' + id + '"><path d="' + pillar + '"/></clipPath><g clip-path="url(#' + id + ')">' +
        stripes.map(s => '<rect x="' + s[0] + '" y="30" width="6" height="64" fill="' + s[1] + '"/>').join('') +
        '</g><path d="' + pillar + '" fill="none" ' + st + '/>';
      break;
    }
    case 'speciale':
      top = mast(22, 32) +
        '<g stroke-linecap="round"><path d="M21 3L39 25M39 3L21 25" stroke="' + S + '" stroke-width="6.4"/><path d="M21 3L39 25M39 3L21 25" stroke="' + Y + '" stroke-width="3.4"/></g>';
      main = bands([[32, 92, Y]]);
      break;
    default: break;
  }
  const water = '<path d="M0 88Q7.5 85 15 88T30 88T45 88T60 88V100H0Z" fill="var(--sea-deep)" stroke="' + S + '" stroke-width=".8"/>';
  const label = (NAMES[type] ? NAMES[type].nom : 'Bouée') + ' : dessin de la bouée';
  return '<svg class="bal-buoy" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 60 100" width="' + Math.round(size * 0.6) + '" height="' + size +
    '" role="img" aria-label="' + label + '">' + top + main + water + '</svg>';
}
if (window.CSLH && !window.CSLH.buoySVG) window.CSLH.buoySVG = buoySVG;

/* ---------------------------------------------------------------------
   Rythmes des feux (temps en secondes)
   --------------------------------------------------------------------- */
const seq = (n, d) => Array.from({ length: n }, (_, i) => [i, d || 0.35]);
const PAT = {
  babord:   { cycle: 4,  on: [[0, 0.6]], color: 'red',    code: 'Fl R 4 s', desc: 'Feu rouge (le rythme varie)' },
  tribord:  { cycle: 4,  on: [[0, 0.6]], color: 'green',  code: 'Fl G 4 s', desc: 'Feu vert (le rythme varie)' },
  nord:     { cycle: 10, on: seq(10),                 color: 'white', code: 'Q', desc: 'Blanc, scintillant continu' },
  est:      { cycle: 10, on: seq(3),                  color: 'white', code: 'Q(3) 10 s', desc: 'Blanc, 3 scintillements' },
  sud:      { cycle: 15, on: seq(6).concat([[7, 2]]), color: 'white', code: 'Q(6)+LFl 15 s', desc: 'Blanc, 6 scintillements + 1 éclat long' },
  ouest:    { cycle: 15, on: seq(9),                  color: 'white', code: 'Q(9) 15 s', desc: 'Blanc, 9 scintillements' },
  danger:   { cycle: 5,  on: [[0, 0.5], [1.5, 0.5]],  color: 'white', code: 'Fl(2) 5 s', desc: 'Blanc, 2 éclats groupés' },
  saines:   { cycle: 4,  on: [[0, 2]],                color: 'white', code: 'Iso 4 s', desc: 'Blanc isophase (clair = sombre)' },
  speciale: { cycle: 5,  on: [[0, 0.5]],              color: 'yellow', code: 'Fl Y 5 s', desc: 'Feu jaune (le rythme varie)' }
};
const SAINES_VAR = {
  iso: { cycle: 4,  on: [[0, 2]], color: 'white', code: 'Iso 4 s',  desc: 'Isophase : autant de lumière que d\'ombre' },
  oc:  { cycle: 4,  on: [[0, 3]], color: 'white', code: 'Oc 4 s',   desc: 'Occulté : la lumière est longue, les éclipses sont brèves' },
  lfl: { cycle: 10, on: [[0, 2]], color: 'white', code: 'LFl 10 s', desc: '1 éclat long (2 s au moins) toutes les 10 s' }
};

/* Descriptions pour les corrections */
const INFO = {
  babord:   'Latérale bâbord : rouge, voyant cylindre rouge, feu rouge. On la laisse à bâbord en entrant au port.',
  tribord:  'Latérale tribord : verte, voyant cône vert pointe en haut, feu vert. On la laisse à tribord en entrant au port.',
  nord:     'Cardinale Nord : noir en haut, jaune en bas, 2 cônes pointes en haut, feu blanc scintillant continu. On passe au nord.',
  est:      'Cardinale Est : noir-jaune-noir, 2 cônes base contre base (losange), feu blanc à 3 scintillements. On passe à l\'est.',
  sud:      'Cardinale Sud : jaune en haut, noir en bas, 2 cônes pointes en bas, feu blanc 6 scintillements + 1 éclat long. On passe au sud.',
  ouest:    'Cardinale Ouest : jaune-noir-jaune, 2 cônes pointe contre pointe (sablier), feu blanc à 9 scintillements. On passe à l\'ouest.',
  danger:   'Danger isolé : noir avec bande(s) rouge(s) horizontale(s), 2 sphères noires, feu blanc à 2 éclats groupés. On peut passer tout autour.',
  saines:   'Eaux saines : bandes verticales rouges et blanches, 1 sphère rouge, feu blanc isophase, occulté ou à 1 éclat long. Eau libre tout autour.',
  speciale: 'Marque spéciale : jaune, voyant en X jaune, feu jaune. Elle délimite une zone particulière (baignade, câbles, essais...).'
};

/* ---------------------------------------------------------------------
   Style scopé, injecté une seule fois
   --------------------------------------------------------------------- */
function injectStyle() {
  if (document.getElementById('balisage-style')) return;
  const st = document.createElement('style');
  st.id = 'balisage-style';
  st.textContent = `
.bal-stage { width:100%; max-width:560px; margin:0 auto; }
.bal-stage svg { display:block; width:100%; height:auto; border-radius:var(--radius); touch-action:manipulation; }
.bal-buoy { display:block; overflow:visible; }
.bal-night { --bal-night:${NIGHT}; background:${NIGHT}; border-radius:var(--radius); overflow:hidden; }
.bal-night svg { display:block; width:100%; height:auto; }
.bal-hit { cursor:pointer; outline:none; }
.bal-hit:hover .bal-hz, .bal-hit:focus-visible .bal-hz { stroke:var(--accent); stroke-width:3; }
.bal-hit:focus-visible { outline:none; }
.bal-msg { padding:10px 14px; border-radius:var(--radius); background:var(--sea); min-height:3.2em; max-width:70ch; }
.bal-msg b { font-family:var(--f-display); text-transform:uppercase; letter-spacing:.04em; }
.bal-ok { color:var(--tribord-ink); font-weight:700; }
.bal-ko { color:var(--babord); font-weight:700; }
.bal-cols { display:grid; grid-template-columns:minmax(0,1fr) minmax(0,1fr); gap:14px; align-items:start; }
@media (max-width:720px) { .bal-cols { grid-template-columns:minmax(0,1fr); } }
.bal-panel { background:var(--sea); border-radius:var(--radius); padding:14px; }
.bal-panel h3 { font-size:1.35rem; text-transform:uppercase; margin-bottom:4px; }
.bal-panel ul { margin:6px 0; padding-left:20px; }
.bal-panel p + p, .bal-panel ul + p { margin-top:6px; }
.bal-chips { display:flex; flex-wrap:wrap; gap:8px; }
.bal-chips .chip { min-height:44px; padding:8px 14px; font-size:.95rem; }
.bal-cards { display:grid; grid-template-columns:repeat(3,minmax(0,1fr)); gap:10px; }
.bal-card { display:flex; flex-direction:column; align-items:center; gap:6px; background:var(--card); border:2px solid var(--line); border-radius:var(--radius); padding:10px 6px; cursor:pointer; font-weight:700; min-height:44px; }
.bal-card.on { border-color:var(--accent); background:var(--sea); }
.bal-card span { font-family:var(--f-display); text-transform:uppercase; letter-spacing:.03em; text-align:center; line-height:1.1; }
.bal-light { max-width:420px; width:100%; }
.bal-lcap { font-family:var(--f-mono); font-size:.85rem; color:var(--ink-soft); margin-top:6px; }
.bal-big { display:flex; justify-content:center; padding:10px; background:var(--sea); border-radius:var(--radius); }
.bal-hud { display:flex; flex-wrap:wrap; justify-content:space-between; gap:6px 14px; font-family:var(--f-mono); font-size:.9rem; color:var(--ink-soft); }
.bal-hud b { color:var(--ink); }
.bal-stim { display:flex; justify-content:center; align-items:center; min-height:190px; background:var(--sea); border-radius:var(--radius); padding:10px; }
.bal-stim .bal-night { width:100%; max-width:380px; }
.bal-slider { display:flex; align-items:center; gap:10px; flex-wrap:wrap; }
.bal-slider label { font-weight:700; min-width:11ch; }
.bal-slider input[type=range] { flex:1 1 180px; min-height:44px; accent-color:var(--accent); }
.bal-slider output { font-family:var(--f-mono); min-width:7ch; text-align:right; }
.bal-dash { display:grid; grid-template-columns:repeat(auto-fit,minmax(160px,1fr)); gap:10px; }
.bal-inst { text-align:left; background:var(--ink); color:var(--paper); border:3px solid var(--ink); border-radius:12px; padding:10px 12px; cursor:pointer; display:flex; flex-direction:column; gap:2px; min-height:110px; position:relative; }
.bal-inst small { font-size:.7rem; letter-spacing:.1em; text-transform:uppercase; opacity:.8; }
.bal-inst .v { font-family:var(--f-mono); font-size:1.7rem; line-height:1.1; }
.bal-inst .s { font-family:var(--f-mono); font-size:.82rem; opacity:.85; }
.bal-inst svg { position:absolute; top:8px; right:8px; width:34px; height:34px; }
.bal-inst.on { border-color:var(--accent); box-shadow:0 0 0 3px var(--accent); }
.bal-sea { border-radius:var(--radius); background:var(--paper); overflow:hidden; border:1px solid var(--line); }
.bal-sea svg { display:block; width:100%; height:auto; }
.bal-drift { animation:bal-drift linear infinite; }
@keyframes bal-drift { to { transform:translateX(calc(-1 * var(--lam))); } }
.bal-fbadge { font-family:var(--f-display); font-size:3.4rem; line-height:.9; color:var(--accent); }
.bal-reco { border-left:6px solid var(--ink); padding:10px 14px; background:var(--sea); border-radius:0 var(--radius) var(--radius) 0; max-width:70ch; }
.bal-reco.good { border-color:var(--tribord); }
.bal-reco.warn { border-color:var(--buoy-yellow); }
.bal-reco.stop { border-color:var(--babord); }
.bal-reco b.t { font-family:var(--f-display); text-transform:uppercase; letter-spacing:.05em; display:block; }
.bal-opts { display:grid; gap:8px; }
`;
  document.head.append(st);
}

/* ---------------------------------------------------------------------
   Module
   --------------------------------------------------------------------- */
CSLH.registerModule({
  id: 'balisage',
  render(root, api) {
    injectStyle();
    const h = api.h;
    const ivs = new Set(), tos = new Set(), rafs = new Set();
    const setIv = (fn, ms) => { const i = setInterval(fn, ms); ivs.add(i); return i; };
    const clrIv = i => { clearInterval(i); ivs.delete(i); };
    const setTo = (fn, ms) => { const i = setTimeout(() => { tos.delete(i); fn(); }, ms); tos.add(i); return i; };
    const raf = fn => { const i = requestAnimationFrame(t => { rafs.delete(i); fn(t); }); rafs.add(i); return i; };
    const shuffle = a => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
    const pick = a => a[Math.floor(Math.random() * a.length)];
    const pad3 = n => String(Math.round(((n % 360) + 360) % 360)).padStart(3, '0');
    const T = api.term;
    /* texte des schémas : au moins 13 px à l'écran, quelle que soit la largeur */
    let fitting = false;
    function fitAll() {
      if (fitting) return; fitting = true;
      root.querySelectorAll('svg[viewBox]').forEach(svg => {
        if (svg.getAttribute('aria-hidden') === 'true' || svg.classList.contains('bal-buoy')) return;
        const vb = svg.viewBox.baseVal, cw = svg.getBoundingClientRect().width; if (!cw || !vb.width) return;
        const need = 13 / (cw / vb.width);
        svg.querySelectorAll('text').forEach(t => {
          if (t.__b == null) t.__b = parseFloat(getComputedStyle(t).fontSize) || 12;
          t.style.fontSize = Math.max(t.__b, need) + 'px';
        });
      });
      fitting = false;
    }
    let fitT = 0;
    const scheduleFit = () => { if (!fitT) fitT = requestAnimationFrame(() => { fitT = 0; fitAll(); }); };
    const fitMo = window.MutationObserver ? new MutationObserver(scheduleFit) : null;
    if (fitMo) fitMo.observe(root, { childList: true, subtree: true });
    window.addEventListener('resize', scheduleFit);
    scheduleFit();
    const lights = new Set();

    /* ----- Simulateur de feu de nuit (réutilisé partout) ----- */
    function lightBox(opts) {
      opts = opts || {};
      const uid = ++UID;
      const el = h('div', { class: 'bal-light' });
      const box = h('div', { class: 'bal-night', html:
        '<svg viewBox="0 0 300 ' + (opts.strip === false ? 100 : 150) + '" role="img" aria-label="' + (opts.aria || 'Feu de nuit simulé') + '">' +
        '<defs><radialGradient id="balg' + uid + '"><stop offset="0" stop-color="#fff" stop-opacity=".95"/><stop offset=".35" stop-color="#fff" stop-opacity=".45"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></radialGradient></defs>' +
        '<rect width="300" height="150" fill="' + NIGHT + '"/>' +
        '<circle cx="40" cy="18" r="1" fill="#fff" opacity=".6"/><circle cx="92" cy="30" r="1.2" fill="#fff" opacity=".5"/><circle cx="238" cy="14" r="1" fill="#fff" opacity=".7"/><circle cx="270" cy="40" r="1.1" fill="#fff" opacity=".5"/><circle cx="205" cy="26" r="0.9" fill="#fff" opacity=".6"/>' +
        '<path d="M0 74Q25 70 50 74T100 74T150 74T200 74T250 74T300 74V100H0Z" fill="' + NIGHT2 + '"/>' +
        '<circle class="glow" cx="150" cy="46" r="42" fill="url(#balg' + uid + ')" opacity="0"/>' +
        '<circle class="lamp" cx="150" cy="46" r="7" fill="#33404d"/>' +
        '<g class="strip"></g></svg>' });
      el.append(box);
      const cap = h('div', { class: 'bal-lcap' });
      el.append(cap);
      const svg = box.querySelector('svg');
      const glow = svg.querySelector('.glow'), lamp = svg.querySelector('.lamp'), strip = svg.querySelector('.strip');
      const stops = svg.querySelectorAll('stop');
      let pat = null, iv = null, t0 = 0, cursor = null;
      const X0 = 14, W = 272;
      function setPattern(p) {
        pat = p;
        const col = LAMP[p.color] || '#fff';
        stops.forEach(s => s.setAttribute('stop-color', col));
        let s = '';
        if (opts.strip !== false) {
          s += '<line x1="' + X0 + '" y1="132" x2="' + (X0 + W) + '" y2="132" stroke="#3a4a5a" stroke-width="1"/>';
          p.on.forEach(o => { s += '<rect x="' + (X0 + W * o[0] / p.cycle) + '" y="112" width="' + Math.max(2.5, W * o[1] / p.cycle) + '" height="16" rx="1.5" fill="' + col + '"/>'; });
          s += '<line class="cur" x1="' + X0 + '" y1="106" x2="' + X0 + '" y2="136" stroke="#fff" stroke-width="1.5"/>';
          s += '<text x="' + X0 + '" y="147" font-family="monospace" font-size="9" fill="' + NIGHT_TXT + '">0 s</text><text x="' + (X0 + W) + '" y="147" text-anchor="end" font-family="monospace" font-size="9" fill="' + NIGHT_TXT + '">' + p.cycle + ' s</text>';
        }
        strip.innerHTML = s;
        cursor = strip.querySelector('.cur');
        draw(0, false);
        cap.textContent = p.code + ' · ' + p.desc;
      }
      function draw(t, lit) {
        glow.setAttribute('opacity', lit ? 1 : 0);
        lamp.setAttribute('fill', lit ? (LAMP[pat.color] || '#fff') : '#33404d');
        if (cursor) { const x = X0 + W * t / pat.cycle; cursor.setAttribute('x1', x); cursor.setAttribute('x2', x); }
      }
      function tick() {
        const t = ((performance.now() - t0) / 1000) % pat.cycle;
        draw(t, pat.on.some(o => t >= o[0] && t < o[0] + o[1]));
      }
      const api2 = {
        el, setPattern,
        play() { if (iv) return; t0 = performance.now(); iv = setIv(tick, 50); },
        pause() { if (iv) { clrIv(iv); iv = null; } if (pat) draw(0, false); },
        get playing() { return !!iv; },
        destroy() { api2.pause(); lights.delete(api2); }
      };
      lights.add(api2);
      if (opts.pattern) setPattern(opts.pattern);
      return api2;
    }
    function lightToggle(lb, btn, labelOn, labelOff) {
      const upd = () => { btn.textContent = lb.playing ? labelOn : labelOff; btn.classList.toggle('on', lb.playing); btn.setAttribute('aria-pressed', lb.playing); };
      btn.addEventListener('click', () => { lb.playing ? lb.pause() : lb.play(); upd(); });
      upd();
      return upd;
    }

    /* =================================================================
       1. Balisage latéral
       ================================================================= */
    (function lateral() {
      const body = api.section(root, 'Le balisage latéral', { lead: 'Rouge à bâbord, vert à tribord, en entrant au port.' });
      api.say(body, 'marie', 'Le balisage latéral borde les chenaux. En Europe (région A de l\'IALA), quand tu <b>entres au port</b> en venant du large, tu laisses les marques <b>rouges</b> à ' + T('Bâbord') + ' (ta gauche) et les marques <b>vertes</b> à ' + T('Tribord') + ' (ta droite). Les rouges sont des cylindres, les vertes des cônes pointe en haut. De nuit, leurs feux sont rouges et verts.');
      api.say(body, 'martin', 'Mon astuce : « en rentrant au port, le rouge est à gauche ». Et comme dans BATTERIE : BA (bâbord) à gauche, TRI (tribord) à droite. Rouge = bâbord = gauche.');

      const S = { dir: 'in', buoys: [], ans: [], done: false, raf: 0 };
      const msg = h('div', { class: 'bal-msg', role: 'status', 'aria-live': 'polite' });
      const stage = h('div', { class: 'bal-stage' });
      const bIn = h('button', { class: 'btn on', type: 'button', 'aria-pressed': 'true' }, 'Entrer');
      const bOut = h('button', { class: 'btn', type: 'button', 'aria-pressed': 'false' }, 'Sortir');
      const bNew = h('button', { class: 'btn', type: 'button' }, 'Autres bouées');
      body.append(h('div', { class: 'controls' }, bIn, bOut, bNew));
      body.append(stage, msg);

      function gen() {
        S.buoys = [95, 165, 235, 305].map(y => ({ y, x: 150 + Math.round(Math.random() * 100), t: Math.random() < 0.5 ? 'babord' : 'tribord' }));
        S.ans = [null, null, null, null]; S.done = false;
        cancelAnimationFrame(S.raf);
        intro(); draw();
      }
      function intro() {
        msg.innerHTML = S.dir === 'in'
          ? '<b>Tu entres au port</b> (BiWi remonte vers le haut). Pour chaque bouée, touche la zone par laquelle BiWi doit passer. « Gauche » et « droite » sont ceux du barreur, dans le sens où BiWi avance.'
          : '<b>Tu sors du port</b> (BiWi descend vers le large). Les bouées sont toujours là, mais BiWi les voit dans l\'autre sens. Touche la zone par laquelle BiWi doit passer : « gauche » et « droite » sont ceux du barreur.';
      }
      function setDir(d) {
        S.dir = d;
        bIn.classList.toggle('on', d === 'in'); bOut.classList.toggle('on', d === 'out');
        bIn.setAttribute('aria-pressed', d === 'in'); bOut.setAttribute('aria-pressed', d === 'out');
        gen();
      }
      bIn.addEventListener('click', () => setDir('in'));
      bOut.addEventListener('click', () => setDir('out'));
      bNew.addEventListener('click', gen);

      const boatG = (x, y, hd) => '<g class="boat" transform="translate(' + x + ' ' + y + ') rotate(' + hd + ')"><path d="M0 -20C7 -11 8 0 7 13L5 20H-5L-7 13C-8 0 -7 -11 0 -20Z" fill="var(--card)" stroke="var(--ink)" stroke-width="1.8"/><circle cx="-5" cy="-9" r="2.6" fill="var(--babord)"/><circle cx="5" cy="-9" r="2.6" fill="var(--tribord)"/></g>';
      function draw() {
        const inn = S.dir === 'in';
        const leftWord = inn ? 'tribord' : 'bâbord', rightWord = inn ? 'bâbord' : 'tribord';
        let s = '<svg viewBox="0 0 400 400" role="img" aria-label="Chenal vu du dessus avec quatre bouées">' +
          '<rect width="400" height="400" fill="var(--sea)"/>' +
          '<path d="M0 0H44L40 120L48 250L42 400H0Z" fill="var(--land)" stroke="var(--ink-soft)" stroke-width="1.5"/>' +
          '<path d="M400 0H356L360 140L352 270L358 400H400Z" fill="var(--land)" stroke="var(--ink-soft)" stroke-width="1.5"/>' +
          '<text x="200" y="22" text-anchor="middle" font-family="var(--f-display)" font-weight="700" font-size="15" letter-spacing="2" fill="var(--ink-soft)">PORT</text>' +
          '<text x="200" y="392" text-anchor="middle" font-family="var(--f-display)" font-weight="700" font-size="15" letter-spacing="2" fill="var(--ink-soft)">LARGE</text>' +
          '<path d="M200 ' + (inn ? 366 : 36) + 'V' + (inn ? 44 : 356) + '" stroke="var(--ink-soft)" stroke-width="2" stroke-dasharray="3 7" fill="none" opacity=".6"/>';
        S.buoys.forEach((b, i) => {
          const done = S.ans[i] != null;
          if (!done) {
            [['L', b.x - 94, leftWord], ['R', b.x + 18, rightWord]].forEach(z => {
              const hw = (z[0] === 'L') === inn ? 'gauche' : 'droite';
              s += '<g class="bal-hit" data-i="' + i + '" data-side="' + z[0] + '" role="button" tabindex="0" aria-label="Passer à ' + hw + ' de la bouée ' + (b.t === 'babord' ? 'rouge' : 'verte') + ' n°' + (i + 1) + ' : elle reste à ' + z[2] + '">' +
                '<rect class="bal-hz" x="' + z[1] + '" y="' + (b.y - 30) + '" width="76" height="60" rx="8" fill="var(--card)" fill-opacity=".55" stroke="var(--ink-soft)" stroke-width="1.5" stroke-dasharray="4 3"/>' +
                '<text x="' + (z[1] + 38) + '" y="' + (b.y - 4) + '" text-anchor="middle" font-size="14" fill="var(--ink)" font-family="var(--f-body)">Passer à</text>' +
                '<text x="' + (z[1] + 38) + '" y="' + (b.y + 14) + '" text-anchor="middle" font-size="15" font-weight="700" fill="var(--ink)" font-family="var(--f-body)">' + hw + '</text></g>';
            });
          }
          s += '<g transform="translate(' + (b.x - 18) + ' ' + (b.y - 30) + ')">' + buoySVG(b.t, 60) + '</g>';
          if (done) {
            const ok = S.ans[i].ok;
            s += '<text x="' + b.x + '" y="' + (b.y - 36) + '" text-anchor="middle" font-size="20" font-weight="700" fill="' + (ok ? 'var(--tribord)' : 'var(--babord)') + '">' + (ok ? '✓' : '✗') + '</text>';
          }
        });
        s += '<g class="boatwrap">' + boatG(200, inn ? 352 : 48, inn ? 0 : 180).replace('class="boat"', 'class="boat" id="balboat"') + '</g></svg>';
        stage.innerHTML = s;
      }
      function answer(i, side) {
        if (S.ans[i] != null || S.done) return;
        const b = S.buoys[i], inn = S.dir === 'in';
        const red = b.t === 'babord';
        const need = (red === inn) ? 'bâbord' : 'tribord';
        const correctSide = red ? 'R' : 'L'; // le rouge se passe à sa droite (écran), le vert à sa gauche
        const ok = side === correctSide;
        S.ans[i] = { side, ok };
        const col = red ? 'rouge' : 'verte';
        const hw = (correctSide === 'L') === inn ? 'gauche' : 'droite';
        const keep = '<b>' + need + '</b> (' + (need === 'bâbord' ? 'ta gauche' : 'ta droite') + ')';
        msg.innerHTML = ok
          ? '<span class="bal-ok">Bien vu.</span> Tu passes à <b>' + hw + '</b> de la bouée ' + col + ' : elle reste à ' + keep + '. C\'est la règle ' + (inn ? 'en entrant.' : 'en sortant.')
          : '<span class="bal-ko">Pas de ce côté.</span> Une bouée ' + col + ' doit rester à ' + keep + ' ' + (inn ? 'en entrant' : 'en sortant') + ' : il fallait passer à <b>' + hw + '</b> de la bouée.';
        draw();
        if (S.ans.every(a => a)) finish();
      }
      function finish() {
        S.done = true;
        const good = S.ans.filter(a => a.ok).length;
        const pts = [{ x: 200, y: S.dir === 'in' ? 352 : 48 }];
        const order = S.buoys.map((b, i) => ({ b, i })).sort((p, q) => S.dir === 'in' ? q.b.y - p.b.y : p.b.y - q.b.y);
        order.forEach(o => { const dx = S.ans[o.i].side === 'R' ? 34 : -34; pts.push({ x: o.b.x + dx, y: o.b.y }); });
        pts.push({ x: 200, y: S.dir === 'in' ? 40 : 360 });
        const d = pts.map((p, k) => (k ? 'L' : 'M') + p.x + ' ' + p.y).join('');
        const svg = stage.querySelector('svg');
        svg.insertAdjacentHTML('afterbegin', '');
        svg.querySelector('.boatwrap').insertAdjacentHTML('beforebegin', '<path d="' + d + '" fill="none" stroke="' + (good === 4 ? 'var(--tribord)' : 'var(--babord)') + '" stroke-width="2.5" stroke-dasharray="6 5"/>');
        msg.innerHTML += '<br><b>' + good + ' / 4.</b> ' + (good === 4
          ? 'Parcours parfait : ' + (S.dir === 'in' ? 'en entrant, le rouge reste à gauche.' : 'en sortant, le rouge reste à droite.')
          : 'Regarde le tracé en rouge : il passe du mauvais côté d\'une bouée. Relance avec « Autres bouées ».');
        animate(pts);
      }
      function animate(pts) {
        const boat = stage.querySelector('#balboat');
        if (!boat) return;
        const segs = []; let total = 0;
        for (let k = 1; k < pts.length; k++) { const l = Math.hypot(pts[k].x - pts[k - 1].x, pts[k].y - pts[k - 1].y); segs.push(l); total += l; }
        const dur = 4200, t0 = performance.now();
        function step(now) {
          const f = Math.min(1, (now - t0) / dur);
          let dist = f * total, k = 0;
          while (k < segs.length - 1 && dist > segs[k]) { dist -= segs[k]; k++; }
          const a = pts[k], b = pts[k + 1], u = segs[k] ? dist / segs[k] : 0;
          const x = a.x + (b.x - a.x) * u, y = a.y + (b.y - a.y) * u;
          const hd = Math.atan2(b.x - a.x, -(b.y - a.y)) / D2R;
          boat.setAttribute('transform', 'translate(' + x.toFixed(1) + ' ' + y.toFixed(1) + ') rotate(' + hd.toFixed(1) + ')');
          if (f < 1) S.raf = raf(step);
        }
        S.raf = raf(step);
      }
      const act = e => {
        const g = e.target.closest && e.target.closest('.bal-hit');
        if (!g) return;
        answer(+g.dataset.i, g.dataset.side);
      };
      stage.addEventListener('click', act);
      stage.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); act(e); } });
      gen();

      api.callout(body, 'retenir', '<b>Région A (Europe)</b> : en entrant au port, <b>rouge à bâbord</b> (cylindre, feu rouge), <b>vert à tribord</b> (cône pointe en haut, feu vert). En sortant, c\'est l\'inverse : tu laisses le rouge à tribord. Les bouées restent en place : c\'est ton sens de marche qui change.');
      api.callout(body, 'astuce', '<b>Pour info :</b> en région B (Amérique, Japon, Corée, Philippines), c\'est l\'inverse : rouge à tribord en entrant. Pas de panique, on navigue ici en région A.');
    })();

    /* =================================================================
       2. Les cardinales
       ================================================================= */
    (function cardinal() {
      const body = api.section(root, 'Les cardinales', { lead: 'Elles disent de quel côté d\'un danger tu peux passer.' });
      api.say(body, 'marie', 'Une ' + T('Cardinale') + ' est posée au nord, à l\'est, au sud ou à l\'ouest d\'un danger. <b>On passe du côté de son nom</b> : une cardinale Nord, on passe au nord d\'elle, parce que le danger est au sud. Ses voyants sont 2 cônes noirs. Touche chaque cardinale autour du danger.');
      const C = {
        nord:  { dir: 'N', nom: 'Cardinale Nord', pass: 'au nord', danger: 'au sud', corps: 'noir en haut, jaune en bas', cones: '2 cônes, pointes en haut', mn: 'Les pointes montrent où est le noir : ici elles sont en haut, donc le noir est en haut.', feu: 'blanc scintillant <b>continu</b> (12 h sur l\'horloge)', ang: -90 },
        est:   { dir: 'E', nom: 'Cardinale Est',  pass: 'à l\'est', danger: 'à l\'ouest', corps: 'noir, jaune, noir', cones: '2 cônes base contre base (en losange) : pointe du haut vers le haut, pointe du bas vers le bas', mn: 'Les pointes sont aux extrémités, donc le noir est aux extrémités : noir-jaune-noir.', feu: 'blanc, <b>3</b> scintillements (3 h), cycle de 10 s', ang: 0 },
        sud:   { dir: 'S', nom: 'Cardinale Sud',  pass: 'au sud', danger: 'au nord', corps: 'jaune en haut, noir en bas', cones: '2 cônes, pointes en bas', mn: 'Les pointes montrent où est le noir : elles sont en bas, donc le noir est en bas.', feu: 'blanc, <b>6</b> scintillements + 1 éclat long (6 h), cycle de 15 s', ang: 90 },
        ouest: { dir: 'O', nom: 'Cardinale Ouest', pass: 'à l\'ouest', danger: 'à l\'est', corps: 'jaune, noir, jaune', cones: '2 cônes pointe contre pointe (en sablier) : pointe du haut vers le bas, pointe du bas vers le haut', mn: 'Les pointes se rejoignent au milieu, donc le noir est au milieu : jaune-noir-jaune.', feu: 'blanc, <b>9</b> scintillements (9 h), cycle de 15 s', ang: 180 }
      };
      const POS = { nord: [200, 62], est: [338, 200], sud: [200, 338], ouest: [62, 200] };
      let sel = 'nord';
      const stage = h('div', { class: 'bal-stage' });
      const info = h('div', { class: 'bal-panel', 'aria-live': 'polite' });
      body.append(h('div', { class: 'bal-cols' }, stage, info));

      function wedge(a) {
        const r = 190, a1 = (a - 45) * D2R, a2 = (a + 45) * D2R;
        return '<path d="M200 200L' + (200 + r * Math.cos(a1)).toFixed(1) + ' ' + (200 + r * Math.sin(a1)).toFixed(1) + 'A' + r + ' ' + r + ' 0 0 1 ' + (200 + r * Math.cos(a2)).toFixed(1) + ' ' + (200 + r * Math.sin(a2)).toFixed(1) + 'Z" fill="var(--tribord)" fill-opacity=".2" stroke="var(--tribord)" stroke-width="2" stroke-dasharray="6 4"/>';
      }
      function drawRose() {
        let s = '<svg viewBox="0 0 400 400" role="img" aria-label="Rose des vents : un danger au centre, quatre cardinales autour">' +
          '<rect width="400" height="400" fill="var(--sea)"/>' + wedge(C[sel].ang) +
          '<circle cx="200" cy="200" r="138" fill="none" stroke="var(--line)" stroke-width="1.5" stroke-dasharray="3 5"/>' +
          '<path d="M200 10V390M10 200H390" stroke="var(--line)" stroke-width="1"/>' +
          '<polygon points="172,206 184,180 202,188 220,176 230,202 214,224 188,222" fill="var(--ink-soft)" stroke="var(--ink)" stroke-width="2"/>' +
          '<path d="M186 200h8m-4 -4v8M208 206h8m-4 -4v8" stroke="var(--paper)" stroke-width="1.6"/>' +
          '<text x="200" y="246" text-anchor="middle" font-family="var(--f-mono)" font-size="12" fill="var(--ink)">danger</text>';
        Object.keys(C).forEach(k => {
          const p = POS[k], on = k === sel;
          s += '<g class="bal-hit" data-k="' + k + '" role="button" tabindex="0" aria-pressed="' + on + '" aria-label="' + C[k].nom + '">' +
            '<rect class="bal-hz" x="' + (p[0] - 46) + '" y="' + (p[1] - 58) + '" width="92" height="116" rx="10" fill="var(--card)" fill-opacity="' + (on ? 0.8 : 0.3) + '" stroke="' + (on ? 'var(--accent)' : 'none') + '" stroke-width="3"/>' +
            '<g transform="translate(' + (p[0] - 31) + ' ' + (p[1] - 52) + ')">' + buoySVG(k, 104) + '</g></g>';
        });
        s += '<g font-family="var(--f-display)" font-weight="700" font-size="22" fill="var(--accent)" text-anchor="middle"><text x="258" y="46">N</text><text x="338" y="126">E</text><text x="258" y="372">S</text><text x="62" y="126">O</text></g></svg>';
        stage.innerHTML = s;
      }
      function drawInfo() {
        const c = C[sel];
        info.innerHTML = '<h3>' + c.nom + '</h3>' +
          '<p><b>On passe ' + c.pass + ' de la marque.</b> Le danger est ' + c.danger + ' d\'elle ; l\'eau saine est du côté du nom.</p>' +
          '<ul><li><b>Corps :</b> ' + c.corps + '.</li><li><b>Voyant :</b> ' + c.cones + '.</li><li><b>Feu :</b> ' + c.feu + '.</li></ul>' +
          '<p><b>Mnémo.</b> ' + c.mn + '</p>';
      }
      const pickCard = k => { sel = k; drawRose(); drawInfo(); lb.setPattern(PAT[k]); lb.pause(); upd(); chips.querySelectorAll('.chip').forEach(c => c.classList.toggle('on', c.dataset.k === k)); };
      const act = e => { const g = e.target.closest && e.target.closest('.bal-hit'); if (g) pickCard(g.dataset.k); };
      stage.addEventListener('click', act);
      stage.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); act(e); } });

      api.say(body, 'thibaut', 'Moi je confondais Est et Ouest ! Je croyais que la cardinale Nord voulait dire « le danger est au nord ». Non : <b>elle est au nord du danger</b>.');
      api.callout(body, 'astuce', '<b>Les pointes montrent où est le noir.</b> Pointes en haut : noir en haut (Nord). Pointes en bas : noir en bas (Sud). Pointes aux extrémités : noir aux extrémités (Est). Pointes au milieu : noir au milieu (Ouest).<br><b>Feux = horloge :</b> Est 3 h = 3 scintillements, Sud 6 h = 6 scintillements + 1 éclat long, Ouest 9 h = 9 scintillements, Nord = scintillement continu.');

      body.append(h('h3', { style: { fontSize: '1.2rem', textTransform: 'uppercase' } }, 'De nuit : compte les scintillements'));
      api.say(body, 'marie', 'La nuit, les cônes disparaissent : il reste le feu. Il scintille environ <b>une fois par seconde</b> (60 par minute, c\'est un feu « rapide »). Choisis une cardinale et compte à voix haute !');
      const chips = h('div', { class: 'bal-chips' });
      ['nord', 'est', 'sud', 'ouest'].forEach(k => chips.append(h('button', { class: 'chip' + (k === sel ? ' on' : ''), type: 'button', 'data-k': k, 'on:click': () => pickCard(k) }, C[k].nom)));
      const lb = lightBox({ pattern: PAT[sel], aria: 'Feu de cardinale simulé' });
      const btn = h('button', { class: 'btn primary', type: 'button' }, 'Voir le feu de nuit');
      const upd = lightToggle(lb, btn, 'Arrêter le feu', 'Voir le feu de nuit');
      body.append(chips, h('div', { class: 'bal-cols' }, lb.el, h('div', { class: 'controls', style: { alignContent: 'start' } }, btn)));
      drawRose(); drawInfo();
      api.callout(body, 'retenir', '<b>On passe du côté du nom</b> : cardinale Nord, on passe au nord ; Sud, au sud ; Est, à l\'est ; Ouest, à l\'ouest. Voyants : 2 cônes noirs, les pointes indiquent où est le noir.');
    })();

    /* =================================================================
       3. Les autres marques
       ================================================================= */
    (function others() {
      const body = api.section(root, 'Les autres marques', { lead: 'Danger isolé, eaux saines, marque spéciale.' });
      api.say(body, 'marie', 'Trois autres marques à connaître. Touche chacune pour voir son dessin, son sens et son feu.');
      const D = {
        danger: { nom: 'Danger isolé', txt: '<p>Noir avec une ou plusieurs <b>bandes rouges horizontales</b>, 2 sphères noires l\'une au-dessus de l\'autre. Elle est posée <b>sur</b> un danger de petite taille (roche, épave) : l\'eau est saine tout autour, mais pas sous elle. Passe à distance, de n\'importe quel côté.</p><p><b>Feu :</b> blanc, 2 éclats groupés.</p>', mn: 'Deux sphères = « deux » éclats.' },
        saines: { nom: 'Eaux saines', txt: '<p><b>Bandes verticales rouges et blanches</b>, 1 sphère rouge. Elle indique de l\'eau libre tout autour : milieu de chenal ou atterrissage (on l\'attend en arrivant du large). Tu peux passer de chaque côté.</p><p><b>Feu :</b> blanc isophase, occulté ou 1 éclat long (choisis ci-dessous).</p>', mn: 'Une seule sphère rouge : « une » marque, un éclat long.' },
        speciale: { nom: 'Marque spéciale', txt: '<p>Jaune, avec un voyant en <b>X jaune</b>. Elle ne sert pas à te guider dans un chenal : elle marque une zone particulière (baignade, zone d\'essais, câbles, canalisations, bouée de mouillage...). Regarde la carte pour savoir ce qu\'elle délimite.</p><p><b>Feu :</b> jaune.</p>', mn: 'Jaune et X : « attention, zone spéciale », comme un X sur une carte au trésor.' }
      };
      let sel = 'danger', sv = 'iso';
      const cards = h('div', { class: 'bal-cards' });
      const detail = h('div', { class: 'bal-cols' });
      const panel = h('div', { class: 'bal-panel' });
      const big = h('div', { class: 'bal-big' });
      const lb = lightBox({ pattern: PAT.danger });
      const btn = h('button', { class: 'btn primary', type: 'button' }, 'Voir le feu de nuit');
      const upd = lightToggle(lb, btn, 'Arrêter le feu', 'Voir le feu de nuit');
      const vchips = h('div', { class: 'bal-chips' });
      [['iso', 'Isophase'], ['oc', 'Occulté'], ['lfl', '1 éclat long']].forEach(v => vchips.append(h('button', { class: 'chip' + (v[0] === sv ? ' on' : ''), type: 'button', 'data-v': v[0], 'on:click': () => { sv = v[0]; lb.setPattern(SAINES_VAR[sv]); lb.pause(); upd(); vchips.querySelectorAll('.chip').forEach(c => c.classList.toggle('on', c.dataset.v === sv)); } }, v[1])));
      const right = h('div', { style: { display: 'flex', flexDirection: 'column', gap: '10px' } }, panel, vchips, lb.el, h('div', { class: 'controls' }, btn));
      detail.append(big, right);
      body.append(cards, detail);
      function show() {
        cards.innerHTML = '';
        Object.keys(D).forEach(k => cards.append(h('button', { class: 'bal-card' + (k === sel ? ' on' : ''), type: 'button', 'aria-pressed': k === sel, 'on:click': () => { sel = k; show(); } }, h('div', { html: buoySVG(k, 84) }), h('span', null, D[k].nom))));
        big.innerHTML = buoySVG(sel, 190);
        panel.innerHTML = '<h3>' + D[sel].nom + '</h3>' + D[sel].txt + '<p><b>Mnémo.</b> ' + D[sel].mn + '</p>';
        vchips.style.display = sel === 'saines' ? 'flex' : 'none';
        lb.setPattern(sel === 'saines' ? SAINES_VAR[sv] : PAT[sel]);
        lb.pause(); upd();
      }
      show();
      api.callout(body, 'retenir', '<ul><li><b>Danger isolé</b> : noir à bande(s) rouge(s), 2 sphères noires, feu blanc à 2 éclats.</li><li><b>Eaux saines</b> : bandes verticales rouges et blanches, 1 sphère rouge, feu blanc isophase, occulté ou à 1 éclat long.</li><li><b>Marque spéciale</b> : jaune, X jaune, feu jaune.</li></ul>');
    })();

    /* =================================================================
       4. Entraînement
       ================================================================= */
    (function training() {
      const body = api.section(root, 'Entraînement : quelle bouée ?', { lead: '12 tirages, jour ou nuit. Chrono facultatif.' });
      api.say(body, 'marie', 'Un coup d\'œil, une réponse. De jour, tu vois la bouée ; de nuit, tu ne vois que son feu. Prends ton temps : 10 points par bonne réponse. Si tu veux t\'amuser, active le « mode chrono » : un bonus de points si tu réponds en moins de 6 secondes.');
      let mode = 'mixte', st = null, tIv = null, chrono = false;
      const bestKey = () => chrono ? 'balisage.best.chrono' : 'balisage.best';
      const best = api.store.get('balisage.best', null);
      const modeRow = h('div', { class: 'bal-chips' });
      [['jour', 'Jour'], ['nuit', 'Nuit'], ['mixte', 'Mixte']].forEach(m => modeRow.append(h('button', { class: 'chip' + (m[0] === mode ? ' on' : ''), type: 'button', 'data-m': m[0], 'on:click': () => { mode = m[0]; modeRow.querySelectorAll('.chip').forEach(c => c.classList.toggle('on', c.dataset.m === mode)); } }, m[1])));
      const chronoBtn = h('button', { class: 'btn', type: 'button', 'aria-pressed': 'false', 'on:click': () => { chrono = !chrono; chronoBtn.setAttribute('aria-pressed', chrono); chronoBtn.classList.toggle('on', chrono); chronoBtn.textContent = chrono ? 'Mode chrono : activé' : 'Mode chrono : désactivé'; } }, 'Mode chrono : désactivé');
      const startBtn = h('button', { class: 'btn primary', type: 'button', 'on:click': start }, 'Commencer (12 tirages)');
      const game = h('div', { class: 'quiz' });
      body.append(h('div', { class: 'controls' }, modeRow, chronoBtn, startBtn), game);
      if (best) game.append(h('p', { class: 'bal-lcap' }, 'Ton meilleur score : ' + best.pts + ' points (' + best.ok + ' / 12).'));

      const ALL = Object.keys(NAMES);
      const PARTNER = { nord: 'sud', sud: 'nord', est: 'ouest', ouest: 'est', babord: 'tribord', tribord: 'babord', danger: 'saines', saines: 'danger', speciale: 'danger' };
      function stopTimer() { if (tIv) { clrIv(tIv); tIv = null; } }
      function cleanLight() { if (st && st.lb) { st.lb.destroy(); st.lb = null; } }
      function start() {
        stopTimer(); cleanLight();
        const types = shuffle(ALL).concat(shuffle(ALL).slice(0, 3));
        const deck = shuffle(types).map(t => ({ t, night: mode === 'nuit' ? true : mode === 'jour' ? false : Math.random() < 0.5 }));
        st = { n: 0, ok: 0, pts: 0, streak: 0, bestStreak: 0, times: [], deck, lb: null, t0: 0, chrono };
        next();
      }
      function next() {
        stopTimer(); cleanLight();
        game.innerHTML = '';
        if (st.n >= 12) return finish();
        const q = st.deck[st.n];
        const time = h('b', null, '0,0 s');
        game.append(h('div', { class: 'bal-hud' }, h('span', null, 'Tirage ', h('b', null, (st.n + 1) + ' / 12')), h('span', null, 'Score ', h('b', null, st.pts)), h('span', null, 'Série ', h('b', null, st.streak)), st.chrono ? h('span', null, '⏱ ', time) : null));
        game.append(h('div', { class: 'qbar' }, h('i', { style: { width: (st.n / 12 * 100) + '%' } })));
        const stim = h('div', { class: 'bal-stim' });
        if (q.night) {
          let pat = PAT[q.t];
          if (q.t === 'saines') pat = SAINES_VAR[pick(['iso', 'oc', 'lfl'])];
          st.lb = lightBox({ pattern: pat, strip: false, aria: 'Un feu de nuit : de quelle marque s\'agit-il ?' });
          st.lb.el.querySelector('.bal-lcap').style.display = 'none';
          stim.append(h('div', { style: { width: '100%', maxWidth: '380px' } }, st.lb.el));
          st.lb.play();
          game.append(h('p', null, 'De nuit, tu vois ce feu. De quelle marque s\'agit-il ?'), stim);
        } else {
          stim.innerHTML = buoySVG(q.t, 170);
          game.append(h('p', null, 'De jour, tu vois cette bouée. Laquelle est-ce ?'), stim);
        }
        let opts = [q.t, PARTNER[q.t]];
        shuffle(ALL).forEach(t => { if (opts.length < 4 && !opts.includes(t)) opts.push(t); });
        opts = shuffle(opts);
        const ch = h('div', { class: 'choices' });
        opts.forEach(t => ch.append(h('button', { class: 'choice', type: 'button', 'data-t': t, 'on:click': () => answer(t, ch) }, NAMES[t].nom)));
        game.append(ch);
        st.t0 = performance.now();
        if (st.chrono) tIv = setIv(() => { time.textContent = ((performance.now() - st.t0) / 1000).toFixed(1).replace('.', ',') + ' s'; }, 100);
      }
      function answer(t, ch) {
        stopTimer();
        const q = st.deck[st.n], dt = (performance.now() - st.t0) / 1000;
        const ok = t === q.t;
        st.times.push(dt);
        ch.querySelectorAll('.choice').forEach(b => { b.disabled = true; if (b.dataset.t === q.t) b.classList.add('ok'); else if (b.dataset.t === t) b.classList.add('ko'); });
        let gain = 0;
        if (ok) { gain = 10 + (st.chrono ? (dt < 3 ? 5 : dt < 6 ? 3 : 0) : 0); st.ok++; st.pts += gain; st.streak++; st.bestStreak = Math.max(st.bestStreak, st.streak); } else st.streak = 0;
        game.append(h('div', { class: 'explain', html: '<b>' + (ok ? 'Exact ! +' + gain + ' points. ' : 'Raté, série remise à zéro. ') + '</b>' + INFO[q.t] }));
        if (st.lb) st.lb.pause();
        const nx = h('button', { class: 'btn primary', type: 'button', 'on:click': () => { st.n++; next(); } }, st.n + 1 < 12 ? 'Tirage suivant' : 'Voir mon score');
        game.append(h('div', null, nx)); nx.focus({ preventScroll: true });
      }
      function finish() {
        const avg = st.times.reduce((a, b) => a + b, 0) / st.times.length;
        const bk = st.chrono ? 'balisage.best.chrono' : 'balisage.best';
        const prev = api.store.get(bk, null);
        const rec = !prev || st.pts > prev.pts;
        if (rec) api.store.set(bk, { pts: st.pts, ok: st.ok });
        game.append(h('div', { class: 'result' },
          h('span', { class: 'score' }, st.ok + ' / 12'),
          h('p', null, st.pts + ' points · meilleure série ' + st.bestStreak + (st.chrono ? ' · temps moyen ' + avg.toFixed(1).replace('.', ',') + ' s' : '') + (rec ? ' · nouveau record !' : '')),
          h('p', null, st.ok >= 11 ? 'Vigie de première classe !' : st.ok >= 8 ? 'Bien joué. Revois les marques que tu as ratées.' : 'Retourne voir les sections du dessus, puis retente.'),
          h('div', { class: 'controls' }, h('button', { class: 'btn primary', type: 'button', 'on:click': start }, 'Rejouer'))));
      }

      /* ---- De quel côté je passe ? ---- */
      body.append(h('h3', { style: { fontSize: '1.2rem', textTransform: 'uppercase', marginTop: '10px' } }, 'De quel côté je passe ?'));
      api.say(body, 'marie', 'Devant BiWi, un danger (des rochers). Tu aperçois une cardinale. Touche la zone où tu peux passer sans risque.');
      const pg = { t: 'nord', answered: false, ok: 0, n: 0 };
      const pstage = h('div', { class: 'bal-stage' });
      const pbuoy = h('div', { class: 'bal-big', style: { flexDirection: 'column', alignItems: 'center', gap: '6px' } });
      const pmsg = h('div', { class: 'bal-msg', role: 'status', 'aria-live': 'polite' });
      const pscore = h('span', { class: 'bal-lcap' });
      const pnext = h('button', { class: 'btn primary', type: 'button', 'on:click': pnew }, 'Autre question');
      body.append(h('div', { class: 'bal-cols' }, h('div', null, pbuoy), pstage), pmsg, h('div', { class: 'controls', style: { alignItems: 'center' } }, pnext, pscore));
      const ZONES = {
        nord:  { pts: '0,0 360,0 180,150', lx: 180, ly: 22, bx: 180, by: 72, w: 'Nord' },
        est:   { pts: '360,0 360,300 180,150', lx: 334, ly: 154, bx: 268, by: 150, w: 'Est' },
        sud:   { pts: '360,300 0,300 180,150', lx: 180, ly: 290, bx: 180, by: 228, w: 'Sud' },
        ouest: { pts: '0,0 0,300 180,150', lx: 26, ly: 154, bx: 92, by: 150, w: 'Ouest' }
      };
      const SENS = { nord: ['au nord', 'au sud'], est: ['à l\'est', 'à l\'ouest'], sud: ['au sud', 'au nord'], ouest: ['à l\'ouest', 'à l\'est'] };
      function pdraw(chosen) {
        let s = '<svg viewBox="0 0 360 300" role="group" aria-label="Quatre zones autour du danger : Nord, Est, Sud, Ouest">';
        Object.keys(ZONES).forEach(k => {
          const z = ZONES[k];
          let fill = 'var(--sea)', op = 1;
          if (pg.answered) { if (k === pg.t) { fill = 'var(--tribord)'; op = .35; } else if (k === chosen) { fill = 'var(--babord)'; op = .35; } }
          s += '<g class="bal-hit" data-z="' + k + '" role="button" tabindex="0" aria-label="Zone ' + z.w + '"' + (pg.answered ? ' style="pointer-events:none"' : '') + '>' +
            '<polygon class="bal-hz" points="' + z.pts + '" fill="var(--sea)" stroke="var(--card)" stroke-width="3"/>' +
            (pg.answered ? '<polygon points="' + z.pts + '" fill="' + fill + '" fill-opacity="' + op + '" pointer-events="none"/>' : '') +
            '<text x="' + z.lx + '" y="' + z.ly + '" text-anchor="middle" font-family="var(--f-display)" font-weight="700" font-size="20" fill="var(--ink)" letter-spacing="1">' + z.w.toUpperCase() + '</text></g>';
        });
        s += '<g pointer-events="none"><polygon points="156,156 168,128 186,136 204,124 214,152 198,174 172,172" fill="var(--ink-soft)" stroke="var(--ink)" stroke-width="2"/><text x="180" y="196" text-anchor="middle" font-family="var(--f-mono)" font-size="11" fill="var(--ink)">danger</text>';
        if (pg.answered) { const z = ZONES[pg.t]; s += '<g transform="translate(' + (z.bx - 25) + ' ' + (z.by - 42) + ')">' + buoySVG(pg.t, 84) + '</g>'; }
        s += '</g></svg>';
        pstage.innerHTML = s;
      }
      function pnew() {
        const prev = pg.t;
        do { pg.t = pick(['nord', 'est', 'sud', 'ouest']); } while (pg.t === prev);
        pg.answered = false;
        pbuoy.innerHTML = '<span class="bal-lcap">La bouée que tu vois</span>' + buoySVG(pg.t, 150);
        pmsg.innerHTML = 'Quelle zone est sûre pour passer ?';
        pdraw(null);
        pscore.textContent = pg.n ? 'Réussies : ' + pg.ok + ' / ' + pg.n : '';
      }
      function panswer(k) {
        if (pg.answered) return;
        pg.answered = true; pg.n++;
        const ok = k === pg.t;
        if (ok) pg.ok++;
        const sens = SENS[pg.t];
        pmsg.innerHTML = (ok ? '<span class="bal-ok">Exact.</span> ' : '<span class="bal-ko">Pas là.</span> ') + NAMES[pg.t].nom + ' : le danger est ' + sens[1] + ' de la bouée, donc on passe <b>' + sens[0] + '</b> d\'elle. ' + (INFO[pg.t].split(' : ')[1] || '').split('. On')[0] + '.';
        pdraw(k);
        pscore.textContent = 'Réussies : ' + pg.ok + ' / ' + pg.n;
        pnext.focus({ preventScroll: true });
      }
      const pact = e => { const g = e.target.closest && e.target.closest('.bal-hit'); if (g) panswer(g.dataset.z); };
      pstage.addEventListener('click', pact);
      pstage.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); pact(e); } });
      pnew();
      api.callout(body, 'astuce', 'Pas sûr de toi ? Regarde où sont les pointes noires. Pointes en haut = Nord, en bas = Sud, aux extrémités = Est, au milieu = Ouest.');
    })();

    /* =================================================================
       5. Feux des bateaux la nuit
       ================================================================= */
    (function boatLights() {
      const body = api.section(root, 'Les feux des bateaux la nuit', { lead: 'Vert à droite, rouge à gauche, blanc derrière.' });
      api.say(body, 'marie', 'De nuit, un bateau en route montre un <b>feu rouge à bâbord</b> et un <b>feu vert à tribord</b> (chacun sur 112,5°), un <b>feu de poupe blanc</b> (135°) et, <b>seulement s\'il est au moteur</b>, un <b>feu blanc de tête de mât</b> (225°, vers l\'avant). Les couleurs te disent quel côté du bateau tu vois.');
      const S = { th: -80, motor: true };
      const norm = a => { a = ((a % 360) + 360) % 360; return a > 180 ? a - 360 : a; };
      function visible(th, motor) {
        th = norm(th);
        return { red: th >= -112.5 && th <= 0, green: th >= 0 && th <= 112.5, stern: Math.abs(th) >= 112.5, mast: motor && Math.abs(th) <= 112.5 };
      }
      const L = { mast: [0, 0, 36], red: [-1.5, 3, 92], green: [1.5, 3, 92], stern: [0, -6, 100] };
      function nightView(th, motor, label) {
        const v = visible(th, motor);
        const rx = -Math.cos(norm(th) * D2R), ry = Math.sin(norm(th) * D2R);
        const px = k => 150 + (L[k][0] * rx + L[k][1] * ry) * 16;
        let s = '<svg viewBox="0 0 300 150" role="img" aria-label="' + label + '"><rect width="300" height="150" fill="' + NIGHT + '"/>' +
          '<circle cx="40" cy="16" r="1" fill="#fff" opacity=".6"/><circle cx="250" cy="26" r="1.1" fill="#fff" opacity=".6"/><circle cx="110" cy="10" r=".9" fill="#fff" opacity=".5"/>' +
          '<path d="M0 118Q25 114 50 118T100 118T150 118T200 118T250 118T300 118V150H0Z" fill="' + NIGHT2 + '"/>';
        const col = { mast: LAMP.white, red: LAMP.red, green: LAMP.green, stern: LAMP.white };
        ['stern', 'mast', 'red', 'green'].forEach(k => {
          if (!v[k]) return;
          const x = px(k), y = L[k][2];
          s += '<circle cx="' + x.toFixed(1) + '" cy="' + y + '" r="13" fill="' + col[k] + '" opacity=".13"/><circle cx="' + x.toFixed(1) + '" cy="' + y + '" r="5.5" fill="' + col[k] + '"/>';
        });
        if (!v.red && !v.green && !v.mast && !v.stern) s += '<text x="150" y="80" text-anchor="middle" font-size="12" fill="' + NIGHT_TXT + '">aucun feu visible</text>';
        return s + '</svg>';
      }
      function arc(r, a1, a2) {
        const p = a => [150 + r * Math.sin(a * D2R), 150 - r * Math.cos(a * D2R)];
        const A = p(a1), B = p(a2), large = (a2 - a1) > 180 ? 1 : 0;
        return 'M' + A[0].toFixed(1) + ' ' + A[1].toFixed(1) + 'A' + r + ' ' + r + ' 0 ' + large + ' 1 ' + B[0].toFixed(1) + ' ' + B[1].toFixed(1);
      }
      function diagram(th, motor) {
        const o = [150 + 128 * Math.sin(norm(th) * D2R), 150 - 128 * Math.cos(norm(th) * D2R)];
        return '<svg viewBox="0 0 300 300" role="img" aria-label="Schéma des secteurs de feux autour du bateau"><rect width="300" height="300" fill="' + NIGHT + '"/>' +
          '<path d="' + arc(112, -112.5, 0) + '" fill="none" stroke="' + LAMP.red + '" stroke-width="10"/>' +
          '<path d="' + arc(112, 0, 112.5) + '" fill="none" stroke="' + LAMP.green + '" stroke-width="10"/>' +
          '<path d="' + arc(112, 112.5, 247.5) + '" fill="none" stroke="' + LAMP.white + '" stroke-width="10" opacity=".9"/>' +
          (motor ? '<path d="' + arc(92, -112.5, 112.5) + '" fill="none" stroke="' + LAMP.white + '" stroke-width="5" stroke-dasharray="7 4"/>' : '') +
          '<g stroke="#2a3a4c" stroke-width="1"><path d="M150 20V280M20 150H280"/></g>' +
          '<path d="M150 118C158 130 159 150 158 168L156 182H144L142 168C141 150 142 130 150 118Z" fill="#dfe8ee" stroke="#8aa0b2" stroke-width="1.5"/>' +
          '<text x="150" y="14" text-anchor="middle" font-size="10" fill="' + NIGHT_TXT + '">avant</text>' +
          '<text x="8" y="24" font-size="10.5" fill="' + LAMP.red + '">bâbord 112,5°</text><text x="292" y="24" text-anchor="end" font-size="10.5" fill="' + LAMP.green + '">tribord 112,5°</text>' +
          '<text x="150" y="292" text-anchor="middle" font-size="10.5" fill="' + LAMP.white + '">poupe 135°</text>' +
          (motor ? '<text x="150" y="84" text-anchor="middle" font-size="10" fill="' + LAMP.white + '">tête de mât 225°</text>' : '') +
          '<circle cx="' + o[0].toFixed(1) + '" cy="' + o[1].toFixed(1) + '" r="9" fill="' + LAMP.yellow + '" stroke="#fff" stroke-width="2"/><text x="' + o[0].toFixed(1) + '" y="' + (o[1] + 3.5).toFixed(1) + '" text-anchor="middle" font-size="10" font-weight="700" fill="#111">toi</text></svg>';
      }
      function describe(th) {
        th = norm(th); const a = Math.abs(th);
        const side = th < 0 ? 'bâbord' : 'tribord';
        if (a < 8) return 'Tu es juste devant le bateau : face à face.';
        if (a < 67) return 'Tu es devant, côté ' + side + ' du bateau.';
        if (a < 113) return 'Tu es par le travers ' + side + ' du bateau.';
        if (a < 172) return 'Tu es derrière, côté ' + side + ' du bateau.';
        return 'Tu es juste derrière le bateau.';
      }
      function seen(th, motor) {
        const v = visible(th, motor), r = [];
        if (v.mast) r.push('feu blanc de tête de mât'); if (v.red) r.push('feu rouge (bâbord)'); if (v.green) r.push('feu vert (tribord)'); if (v.stern) r.push('feu blanc de poupe');
        return r.length ? r.join(', ') : 'aucun feu';
      }
      const view = h('div', { class: 'bal-night' }), diag = h('div', { class: 'bal-night' });
      const slider = h('input', { type: 'range', id: 'bal-th', min: -180, max: 180, step: 1, value: S.th, 'aria-label': 'Ta position autour du bateau en degrés' });
      const out = h('output', { for: 'bal-th' });
      const text = h('div', { class: 'bal-msg', role: 'status', 'aria-live': 'polite' });
      const bMot = h('button', { class: 'btn on', type: 'button', 'aria-pressed': 'true' }, 'Au moteur');
      const bVoi = h('button', { class: 'btn', type: 'button', 'aria-pressed': 'false' }, 'À la voile');
      body.append(h('div', { class: 'controls' }, bMot, bVoi),
        h('div', { class: 'bal-slider' }, h('label', { for: 'bal-th' }, 'Où es-tu ?'), slider, out),
        h('div', { class: 'bal-cols' }, diag, view), text);
      function upd() {
        S.th = +slider.value;
        out.textContent = S.th + '°';
        diag.innerHTML = diagram(S.th, S.motor);
        view.innerHTML = nightView(S.th, S.motor, 'Les feux que tu vois du bateau : ' + seen(S.th, S.motor));
        text.innerHTML = describe(S.th) + ' Tu vois : <b>' + seen(S.th, S.motor) + '</b>.' + (S.motor ? '' : ' À la voile, il n\'y a pas de feu de tête de mât.');
      }
      function setMotor(m) { S.motor = m; bMot.classList.toggle('on', m); bVoi.classList.toggle('on', !m); bMot.setAttribute('aria-pressed', m); bVoi.setAttribute('aria-pressed', !m); upd(); }
      bMot.addEventListener('click', () => setMotor(true)); bVoi.addEventListener('click', () => setMotor(false));
      slider.addEventListener('input', upd);
      upd();
      api.say(body, 'martin', 'Le truc que je retiens : ce que je vois, c\'est le côté du bateau qui me fait face. Si je vois rouge, je vois son bâbord.');

      /* ---- Exercice ---- */
      body.append(h('h3', { style: { fontSize: '1.2rem', textTransform: 'uppercase', marginTop: '10px' } }, 'Exercice : qui est-ce ?'));
      const SIT = [
        { th: -80, q: 'Tu vois un feu rouge et un feu blanc au-dessus. Qu\'est-ce que c\'est et où va-t-il ?',
          good: 'Un navire à moteur qui te montre son bâbord : il va de droite à gauche devant toi.',
          bad: ['Un navire à moteur qui te montre son tribord : il va de gauche à droite devant toi.', 'Un voilier à la voile qui vient droit sur toi.', 'Un bateau qui s\'éloigne en te montrant sa poupe.'],
          why: 'Rouge = bâbord. Le feu blanc haut est le feu de tête de mât : il est donc au moteur. Il te montre son flanc gauche, il avance vers ta gauche : il passe de droite à gauche. Il vient de ta droite : entre deux navires à moteur qui se croisent, celui qui voit l\'autre sur son tribord s\'écarte, donc c\'est à toi de t\'écarter.' },
        { th: 70, q: 'Tu vois un feu vert et un feu blanc au-dessus. Qu\'est-ce que c\'est et où va-t-il ?',
          good: 'Un navire à moteur qui te montre son tribord : il va de gauche à droite devant toi.',
          bad: ['Un navire à moteur qui te montre son bâbord : il va de droite à gauche devant toi.', 'Un voilier à la voile qui s\'éloigne.', 'Un bateau à l\'arrêt, face à toi.'],
          why: 'Vert = tribord, feu blanc haut = moteur. Il avance vers ta droite : il passe de gauche à droite. Il vient de ta gauche : c\'est lui qui voit un bateau sur son tribord (toi), donc c\'est à lui de s\'écarter. Reste quand même vigilant.' },
        { th: 0, q: 'Tu vois un feu rouge et un feu vert côte à côte, avec un feu blanc au-dessus. Qu\'est-ce que c\'est ?',
          good: 'Un navire à moteur qui vient droit sur toi : face à face.',
          bad: ['Un navire à moteur qui s\'éloigne de toi.', 'Un voilier qui te croise de droite à gauche.', 'Deux bateaux différents très éloignés l\'un de l\'autre.'],
          why: 'Les deux feux de côté ne se voient ensemble que de face (le rouge est à ta droite, le vert à ta gauche : c\'est son bâbord et son tribord). Face à face, chacun vient sur tribord pour passer bâbord contre bâbord.' },
        { th: 180, q: 'Tu ne vois qu\'un seul feu blanc, plus bas. Qu\'est-ce que c\'est ?',
          good: 'Un bateau qui va dans le même sens que toi et te montre sa poupe : si tu le rattrapes, tu t\'écartes.',
          bad: ['Un navire à moteur qui vient droit sur toi.', 'Un bateau qui te montre son bâbord.', 'Un voilier au mouillage qui te fait face.'],
          why: 'Un seul feu blanc, c\'est le feu de poupe : tu le vois par l\'arrière. Le bateau s\'éloigne de toi. Si tu vas plus vite, tu es le rattrapant, et le rattrapant s\'écarte toujours.' }
      ];
      const ex = { i: 0, ok: 0 };
      const exBox = h('div', { class: 'quiz' });
      body.append(exBox);
      function exShow() {
        exBox.innerHTML = '';
        if (ex.i >= SIT.length) {
          exBox.append(h('div', { class: 'result' }, h('span', { class: 'score' }, ex.ok + ' / ' + SIT.length), h('p', null, ex.ok === SIT.length ? 'Tu lis la nuit comme un vrai quart.' : 'Reprends le schéma des secteurs et refais l\'exercice.'),
            h('div', { class: 'controls' }, h('button', { class: 'btn', type: 'button', 'on:click': () => { ex.i = 0; ex.ok = 0; exShow(); } }, 'Recommencer'))));
          return;
        }
        const s = SIT[ex.i];
        exBox.append(h('div', { class: 'qmeta' }, h('span', null, 'Situation ' + (ex.i + 1) + ' / ' + SIT.length), h('span', null, ex.ok + ' bonne' + (ex.ok > 1 ? 's' : ''))),
          h('div', { class: 'bal-night', html: nightView(s.th, true, 'Situation ' + (ex.i + 1) + ' : les feux que tu observes de nuit') }),
          h('p', { class: 'qtext' }, s.q));
        const ch = h('div', { class: 'choices' });
        shuffle([[s.good, true]].concat(s.bad.map(b => [b, false]))).forEach(o => ch.append(h('button', { class: 'choice', type: 'button', 'data-ok': o[1] ? '1' : '0', 'on:click': e => {
          const ok = o[1]; if (ok) ex.ok++;
          ch.querySelectorAll('.choice').forEach(b => { b.disabled = true; if (b.dataset.ok === '1') b.classList.add('ok'); });
          if (!ok) e.currentTarget.classList.add('ko');
          exBox.append(h('div', { class: 'explain', html: '<b>' + (ok ? 'Exact ! ' : 'Pas tout à fait. ') + '</b>' + s.why }));
          const nx = h('button', { class: 'btn primary', type: 'button', 'on:click': () => { ex.i++; exShow(); } }, ex.i + 1 < SIT.length ? 'Situation suivante' : 'Voir mon score');
          exBox.append(h('div', null, nx)); nx.focus({ preventScroll: true });
        } }, o[0])));
        exBox.append(ch);
      }
      exShow();
      api.callout(body, 'retenir', '<ul><li>Feu <b>rouge</b> = tu vois son <b>bâbord</b> ; feu <b>vert</b> = son <b>tribord</b> (112,5° chacun).</li><li>Feu blanc de <b>poupe</b> (135°) : tu le vois par l\'arrière.</li><li>Feu blanc de <b>tête de mât</b> (225°) : seulement au <b>moteur</b>.</li><li>Voir rouge : il vient de ta droite, tu t\'écartes. Voir vert : il vient de ta gauche, il s\'écarte (deux navires à moteur).</li></ul>');
    })();

    /* =================================================================
       6. Instruments
       ================================================================= */
    (function instruments() {
      const body = api.section(root, 'Les instruments de BiWi', { lead: 'Ce qu\'ils mesurent vraiment, et leurs pièges.' });
      api.say(body, 'marie', 'Sur BiWi, cinq afficheurs au pied du mât et au poste de barre : le vent, la profondeur, le loch, le GPS et le compas. Joue avec les curseurs, puis touche un afficheur pour comprendre ce qu\'il mesure et où il te trompe. Valeurs simulées, vent réel fixé à l\'ouest (270°).');
      const D = { cap: 330, tws: 12, cur: 1.0, cdir: 60, depth: 8.0, set: 'keel', sel: 'wind' };
      const DRAFT = 1.9, SENSOR = 0.4; // exemple : BiWi tire environ 1,9 m ; capteur à 0,4 m sous la ligne de flottaison
      const defs = [
        { k: 'cap', l: 'Cap de BiWi', min: 0, max: 359, step: 1, f: v => pad3(v) + '°' },
        { k: 'tws', l: 'Vent réel', min: 0, max: 35, step: 1, f: v => v + ' kn' },
        { k: 'cur', l: 'Courant', min: 0, max: 3, step: 0.1, f: v => v.toFixed(1).replace('.', ',') + ' kn' },
        { k: 'cdir', l: 'Courant vers', min: 0, max: 359, step: 1, f: v => pad3(v) + '°' },
        { k: 'depth', l: 'Fond sous le capteur', min: 1, max: 30, step: 0.5, f: v => v.toFixed(1).replace('.', ',') + ' m' }
      ];
      const sl = h('div', { class: 'bal-panel', style: { display: 'grid', gap: '4px' } });
      defs.forEach(d => {
        const o = h('output', { for: 'bal-i-' + d.k });
        const inp = h('input', { type: 'range', id: 'bal-i-' + d.k, min: d.min, max: d.max, step: d.step, value: D[d.k], 'aria-label': d.l });
        inp.addEventListener('input', () => { D[d.k] = +inp.value; update(); });
        d.out = o; d.inp = inp;
        sl.append(h('div', { class: 'bal-slider' }, h('label', { for: 'bal-i-' + d.k }, d.l), inp, o));
      });
      const setRow = h('div', { class: 'bal-chips' });
      [['keel', 'Sondeur : sous la quille'], ['surface', 'Sous la surface'], ['sensor', 'Sous le capteur']].forEach(s => setRow.append(h('button', { class: 'chip' + (s[0] === D.set ? ' on' : ''), type: 'button', 'data-s': s[0], 'on:click': () => { D.set = s[0]; setRow.querySelectorAll('.chip').forEach(c => c.classList.toggle('on', c.dataset.s === D.set)); update(); } }, s[1])));
      sl.append(setRow);
      const dash = h('div', { class: 'bal-dash' });
      const expl = h('div', { class: 'bal-panel', 'aria-live': 'polite' });
      const keys = ['wind', 'depth', 'loch', 'gps', 'compass'];
      const btns = {};
      keys.forEach(k => { btns[k] = h('button', { class: 'bal-inst', type: 'button', 'on:click': () => { D.sel = k; update(); } }); dash.append(btns[k]); });
      body.append(dash, sl, expl);

      const f1 = v => v.toFixed(1).replace('.', ',');
      function calc() {
        const twa = api.sail.twa(D.cap, 270);
        const stw = api.sail.polar(Math.abs(twa), D.tws);
        const ap = api.sail.apparent(stw, D.cap, D.tws, 270);
        const vx = stw * Math.sin(D.cap * D2R) + D.cur * Math.sin(D.cdir * D2R);
        const vy = stw * Math.cos(D.cap * D2R) + D.cur * Math.cos(D.cdir * D2R);
        const sog = Math.hypot(vx, vy);
        const cog = sog > 0.3 ? api.sail.norm360(Math.atan2(vx, vy) / D2R) : null;
        const keel = D.depth - (DRAFT - SENSOR);
        const shown = D.set === 'keel' ? keel : D.set === 'surface' ? D.depth + SENSOR : D.depth;
        return { twa, stw, ap, sog, cog, keel, shown };
      }
      function update() {
        defs.forEach(d => { d.out.textContent = d.f(D[d.k]); });
        const c = calc();
        const awaT = Math.round(Math.abs(c.ap.awa)) + '° ' + (c.ap.awa >= 0 ? 'tribord' : 'bâbord');
        const needle = (a) => '<g transform="rotate(' + a.toFixed(0) + ' 23 23)"><path d="M23 6L27 23H19Z" fill="var(--buoy-yellow)"/></g>';
        btns.wind.innerHTML = '<small>Vent apparent</small><span class="v">' + f1(c.ap.aws) + ' kn</span><span class="s">AWA ' + awaT + '</span>' +
          '<svg viewBox="0 0 46 46" aria-hidden="true"><circle cx="23" cy="23" r="21" fill="none" stroke="var(--paper)" stroke-width="1.5" opacity=".6"/><path d="M23 2V9" stroke="var(--paper)" stroke-width="2"/>' + needle(c.ap.awa + 180) + '</svg>';
        btns.depth.innerHTML = '<small>Profondeur · ' + (D.set === 'keel' ? 'sous quille' : D.set === 'surface' ? 'sous surface' : 'sous capteur') + '</small><span class="v">' + f1(Math.max(0, c.shown)) + ' m</span><span class="s">' + (c.shown <= 0 ? 'touché le fond !' : 'réglage de l\'afficheur') + '</span>';
        btns.loch.innerHTML = '<small>Loch · vitesse surface</small><span class="v">' + f1(c.stw) + ' kn</span><span class="s">dans l\'eau (STW)</span>';
        btns.gps.innerHTML = '<small>GPS · sur le fond</small><span class="v">' + f1(c.sog) + ' kn</span><span class="s">SOG · COG ' + (c.cog == null ? '---' : pad3(c.cog) + '°') + '</span><span class="s">49°29,2\'N 000°05,0\'E</span>';
        btns.compass.innerHTML = '<small>Compas · cap</small><span class="v">' + pad3(D.cap) + '°</span><span class="s">où pointe l\'étrave</span>' +
          '<svg viewBox="0 0 46 46" aria-hidden="true"><g transform="rotate(' + (-D.cap) + ' 23 23)"><circle cx="23" cy="23" r="21" fill="none" stroke="var(--paper)" stroke-width="1.5" opacity=".6"/><text x="23" y="12" text-anchor="middle" font-size="9" font-weight="700" fill="var(--buoy-yellow)">N</text><path d="M23 14V32" stroke="var(--paper)" stroke-width="1" opacity=".6"/></g><path d="M23 2V8" stroke="var(--paper)" stroke-width="2.5"/></svg>';
        keys.forEach(k => { btns[k].classList.toggle('on', k === D.sel); btns[k].setAttribute('aria-pressed', k === D.sel); });
        explain(c);
      }
      function explain(c) {
        const e = {
          wind: () => '<h3>Anémomètre et girouette</h3><p><b>Mesure :</b> la force et la direction du <b>vent apparent</b>, celui que ressent le bateau en mouvement (capteur en tête de mât). AWA = angle du vent apparent, AWS = sa vitesse.</p><p><b>Ici :</b> le vent réel est de ' + D.tws + ' kn, le vent apparent de ' + f1(c.ap.aws) + ' kn (AWA ' + Math.round(Math.abs(c.ap.awa)) + '°). ' + (c.ap.aws > D.tws + 0.5 ? 'Il paraît plus fort que le vrai : tu vas contre le vent.' : c.ap.aws < D.tws - 0.5 ? 'Il paraît plus faible que le vrai : tu vas avec le vent.' : 'Les deux sont proches.') + '</p><p><b>Piège :</b> ' + api.term('Vent apparent') + ' n\'est pas le vent de la météo. Au portant, tu sous-estimes le vent ; en tournant pour remonter au près, il semble monter d\'un coup.</p>',
          depth: () => '<h3>Sondeur</h3><p><b>Mesure :</b> la hauteur d\'eau entre le capteur, sous la coque, et le fond. <b>Ce que l\'afficheur montre dépend du réglage</b> : sous le capteur, sous la surface ou sous la quille.</p><p><b>Ici :</b> fond à ' + f1(D.depth) + ' m sous le capteur. L\'afficheur indique ' + f1(Math.max(0, c.shown)) + ' m. Réellement, il reste <b>' + f1(Math.max(0, c.keel)) + ' m sous la quille</b>' + (c.keel < 1 ? ' : marge très faible, danger d\'échouement !' : c.keel < 2 ? ' : marge juste, surveille.' : '.') + '</p><p><b>Piège :</b> ne lis jamais un chiffre sans savoir comment le sondeur est réglé. Exemple de BiWi : tirant d\'eau 1,9 m, capteur 0,4 m sous la surface (valeurs d\'exemple). Compare toujours avec la sonde de la carte et la hauteur de marée.</p>',
          loch: () => '<h3>Loch</h3><p><b>Mesure :</b> la vitesse du bateau <b>dans l\'eau</b> (vitesse surface, STW). Il mesure l\'eau qui passe sous la coque, pas le fond.</p><p><b>Ici :</b> loch ' + f1(c.stw) + ' kn, GPS ' + f1(c.sog) + ' kn. ' + (Math.abs(c.sog - c.stw) < 0.3 ? 'Presque pareil : pas de courant utile.' : c.sog > c.stw ? 'Le courant te pousse : tu vas plus vite sur le fond que dans l\'eau.' : 'Le courant te freine : tu avances moins vite sur le fond que dans l\'eau.') + '</p><p><b>Piège :</b> vitesse loch ≠ vitesse GPS à cause du courant. Pour calculer une heure d\'arrivée, utilise la vitesse <b>sur le fond</b>. Un loch encrassé (algues) sous-estime aussi la vitesse. Et ' + '1 nœud' + ' = 1 mille nautique par heure.</p>',
          gps: () => '<h3>GPS</h3><p><b>Mesure :</b> ta position et ton déplacement <b>sur le fond</b> : SOG (vitesse sur le fond) et COG (route sur le fond).</p><p><b>Ici :</b> SOG ' + f1(c.sog) + ' kn, COG ' + (c.cog == null ? 'indéfini (tu n\'avances pas)' : pad3(c.cog) + '°') + ', alors que ton cap est ' + pad3(D.cap) + '°. ' + (c.cog != null && Math.abs(api.sail.norm180(c.cog - D.cap)) > 4 ? 'Le courant te déporte de ' + Math.round(Math.abs(api.sail.norm180(c.cog - D.cap))) + '°.' : '') + '</p><p><b>Piège :</b> COG ≠ cap. Le GPS peut perdre le signal, se tromper de quelques mètres, et le COG devient instable à très faible vitesse. Garde toujours la carte, le compas et ton estime. Position affichée : exemple près du Havre.</p>',
          compass: () => '<h3>Compas</h3><p><b>Mesure :</b> le <b>cap</b> : la direction vers laquelle pointe l\'étrave. Cap ' + pad3(D.cap) + '°.</p><p><b>Piège :</b> le cap n\'est pas la route suivie. Avec le courant et la dérive (le vent pousse BiWi de côté), la route sur le fond (COG ' + (c.cog == null ? '---' : pad3(c.cog) + '°') + ') est différente. Éloigne du compas téléphone, clés et objets en fer : ils font dévier l\'aiguille.</p>'
        }[D.sel]();
        expl.innerHTML = e;
      }
      update();
      api.callout(body, 'retenir', '<ul><li><b>Vent</b> : apparent, pas réel.</li><li><b>Sondeur</b> : dépend du réglage (capteur, surface ou quille).</li><li><b>Loch</b> : vitesse dans l\'eau ; <b>GPS</b> : vitesse et route sur le fond. Avec du courant, ils diffèrent.</li><li><b>Compas</b> : le cap, pas la route.</li></ul>');
    })();

    /* =================================================================
       7. Météo et Beaufort
       ================================================================= */
    (function weather() {
      const body = api.section(root, 'Météo et Beaufort', { lead: 'Lire la force du vent avant de sortir.' });
      api.say(body, 'marie', 'Avant chaque sortie, je lis le bulletin météo marine de Météo-France. Il donne le vent en <b>force Beaufort</b> : une échelle de 0 à 12 qui lie la vitesse du vent (en nœuds) à l\'état de la mer. Glisse le curseur pour voir la mer et ce que je conseille à un débutant à bord de BiWi.');
      const RANGES = ['< 1', '1–3', '4–6', '7–10', '11–16', '17–21', '22–27', '28–33', '34–40', '41–47', '48–55', '56–63', '≥ 64'];
      const HM = [0, 0.1, 0.2, 0.6, 1, 2, 3, 4, 5.5, 7, 9, 11.5, 14];
      let kn = 12;
      const out = h('output', { for: 'bal-kn' });
      const slider = h('input', { type: 'range', id: 'bal-kn', min: 0, max: 50, step: 1, value: kn, 'aria-label': 'Vitesse du vent en nœuds' });
      const sea = h('div', { class: 'bal-sea' });
      const head = h('div', { style: { display: 'flex', gap: '14px', alignItems: 'center', flexWrap: 'wrap' } });
      const reco = h('div', { class: 'bal-reco', role: 'status', 'aria-live': 'polite' });
      const chips = h('div', { class: 'bal-chips' });
      const START = [0, 1, 4, 7, 11, 17, 22, 28, 34, 41, 48];
      START.forEach((v, f) => chips.append(h('button', { class: 'chip', type: 'button', 'data-f': f, 'on:click': () => { slider.value = v; upd(); } }, 'F' + f)));
      body.append(h('div', { class: 'bal-slider' }, h('label', { for: 'bal-kn' }, 'Vent'), slider, out), chips, head, sea, reco);

      function rnd(seed) { let s = seed; return () => { s = (s * 16807) % 2147483647; return s / 2147483647; }; }
      function seaSVG(F) {
        const hm = HM[F];
        const amp = F === 0 ? 0.6 : Math.min(30, 2 + hm * 5);
        const lam = 70 + F * 14;
        const wave = (y, a, ph) => {
          let d = 'M' + (-lam + ph) + ' ' + y + 'Q' + (-lam + ph + lam / 4) + ' ' + (y - 2 * a) + ' ' + (-lam + ph + lam / 2) + ' ' + y;
          const n = Math.ceil(400 / (lam / 2)) + 4;
          for (let i = 2; i <= n; i++) d += 'T' + (-lam + ph + i * lam / 2) + ' ' + y;
          return d + 'V220H' + (-lam) + 'Z';
        };
        const dur = Math.max(1.6, 9 - F * 0.65);
        const rr = rnd(F * 977 + 13);
        const nFoam = F < 3 ? 0 : Math.min(40, 3 + (F - 3) * 6);
        let foam = '';
        for (let i = 0; i < nFoam; i++) foam += '<ellipse cx="' + (12 + rr() * 376).toFixed(0) + '" cy="' + (112 + rr() * 60).toFixed(0) + '" rx="' + (3 + rr() * 4).toFixed(1) + '" ry="1.6" fill="var(--card)" stroke="var(--ink-soft)" stroke-width=".5"/>';
        let streaks = '';
        if (F >= 7) for (let i = 0; i < 14; i++) { const x = rr() * 380, y = 100 + rr() * 80; streaks += '<path d="M' + x.toFixed(0) + ' ' + y.toFixed(0) + 'h' + (14 + rr() * 22).toFixed(0) + '" stroke="var(--card)" stroke-width="1.6" opacity=".85"/>'; }
        const heel = Math.min(28, F * 3.2);
        const bob = 128 - amp * 0.2;
        return '<svg viewBox="0 0 400 200" role="img" aria-label="Mer de force ' + F + ' : vagues d\'environ ' + hm.toString().replace('.', ',') + ' m">' +
          '<rect width="400" height="200" fill="var(--paper)"/>' +
          '<g class="bal-drift" style="--lam:' + lam + 'px;animation-duration:' + (dur * 1.4).toFixed(1) + 's"><path d="' + wave(108, amp * 0.7, 20) + '" fill="var(--sea)" stroke="var(--ink-soft)" stroke-width="1"/></g>' +
          '<g transform="translate(200 ' + bob.toFixed(0) + ') rotate(' + heel.toFixed(0) + ')">' +
          '<path d="M-26 0H26L19 9H-19Z" fill="var(--card)" stroke="var(--ink)" stroke-width="1.8"/><path d="M0 0V-50" stroke="var(--ink)" stroke-width="2.4"/>' +
          '<path d="M3 -46V-5H' + (F >= 5 ? 21 : 28) + 'Z" fill="var(--card)" stroke="var(--ink)" stroke-width="1.4"/><path d="M-3 -44V-5H-24Z" fill="var(--card)" stroke="var(--ink)" stroke-width="1.4"/></g>' +
          '<g class="bal-drift" style="--lam:' + lam + 'px;animation-duration:' + dur.toFixed(1) + 's"><path d="' + wave(140, amp, 0) + '" fill="var(--sea-deep)" stroke="var(--ink)" stroke-width="1.6"/></g>' +
          foam + streaks + '</svg>';
      }
      const RECO = [
        { max: 2, cls: 'good', t: 'Peu de vent : on peut y aller, mais au moteur', d: 'BiWi avance à peine, voire pas du tout. Prévois le moteur pour rentrer à l\'heure. C\'est bien pour apprendre à manœuvrer au port, moins pour sentir le bateau.' },
        { max: 4, cls: 'good', t: 'Idéal pour apprendre', d: 'Assez de vent pour que BiWi avance et réagisse à tes réglages, pas assez pour te mettre en difficulté. Bruno te laisse la barre et les écoutes.' },
        { max: 5, cls: 'warn', t: 'Un ris, prudence', d: 'BiWi gîte franchement. On prend un ris avant de partir, gilets attachés, et tu restes près de Bruno. Pas une sortie pour un tout premier jour.' },
        { max: 6, cls: 'stop', t: 'On reste au port quand on débute', d: 'Vent frais : lames, embruns, manœuvres délicates. Ce n\'est pas encore un bulletin météo spécial (le BMS côte commence à force 7), mais c\'est déjà trop pour un débutant. Bruno décide seul de sortir ou non.' },
        { max: 12, cls: 'stop', t: 'BMS : on ne sort pas', d: 'À partir de la force 7, la mer est dangereuse pour BiWi et son équipage. Un bulletin météo spécial annonce un vent fort : on reste à quai, on double les amarres.' }
      ];
      function upd() {
        kn = +slider.value;
        out.textContent = kn + ' kn';
        const b = api.sail.beaufort(kn), F = b.force;
        head.innerHTML = '<span class="bal-fbadge">F' + F + '</span><div><b style="font-family:var(--f-display);font-size:1.5rem;text-transform:uppercase">' + b.nom + '</b><br><span class="mono">' + RANGES[F] + ' nœuds · vagues d\'environ ' + String(HM[F]).replace('.', ',') + ' m</span><br>' + b.mer + '</div>';
        sea.innerHTML = seaSVG(F);
        const r = RECO.find(x => F <= x.max);
        reco.className = 'bal-reco ' + r.cls;
        reco.innerHTML = '<b class="t">' + r.t + '</b>' + r.d;
        chips.querySelectorAll('.chip').forEach(c => c.classList.toggle('on', +c.dataset.f === F));
      }
      slider.addEventListener('input', upd);
      upd();
      api.say(body, 'bruno', 'Le vent annoncé est un vent <b>moyen</b> : les rafales sont plus fortes. Et la force prévue près de la côte compte plus que celle du large. Au doute, on reste à quai : la mer sera encore là demain.');
      api.callout(body, 'retenir', '<ul><li>Beaufort : F3–4 = idéal pour apprendre, F5 = ris et prudence, F6 = on reste au port quand on débute, F7 et plus = on ne sort pas.</li><li>Je lis le <b>bulletin météo marine</b> de Météo-France avant de partir.</li><li>Un <b>BMS côte</b> est émis quand un vent de force 7 ou plus est prévu près des côtes.</li></ul>');
    })();

    /* =================================================================
       8. Quiz
       ================================================================= */
    (function quiz() {
      const body = api.section(root, 'Quiz', { lead: 'Valide ton badge « Vigie ».' });
      api.quiz(body, 'balisage');
    })();

    return () => {
      ivs.forEach(i => clearInterval(i)); ivs.clear();
      tos.forEach(i => clearTimeout(i)); tos.clear();
      rafs.forEach(i => cancelAnimationFrame(i)); rafs.clear();
      lights.clear();
      if (fitMo) fitMo.disconnect(); cancelAnimationFrame(fitT);
      window.removeEventListener('resize', scheduleFit);
    };
  }
});

})();
