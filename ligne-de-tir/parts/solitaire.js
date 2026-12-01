/* solitaire.js - Patience (Klondike) avec les biathlètes du jeu.
   Autonome : injecte son onglet dans #gsw et son conteneur #g-sol. Utilise window.__LDT (défini à la fin du script principal). */
(function () {
  'use strict';
  var SUITS = [
    { s: '♠', n: 'Pique', red: false },
    { s: '♣', n: 'Trèfle', red: false },
    { s: '♥', n: 'Cœur', red: true },
    { s: '♦', n: 'Carreau', red: true }
  ];
  var RANKS = ['A', '2', '3', '4', '5', '6', '7', '8', '9', '10', 'V', 'D', 'R'];
  var BASE_REWARD = 80, PER_OWNED = 3;

  var css = '' +
    '#g-sol .sol-bar{display:flex;flex-wrap:wrap;gap:8px;align-items:center;margin-bottom:12px}' +
    '#g-sol .sol-bar .sol-info{color:var(--muted);font-size:13px;margin-left:auto}' +
    '#g-sol .sol-btn{background:var(--panel);color:var(--fg);border:1px solid var(--line);border-radius:8px;padding:8px 14px;font-weight:600;cursor:pointer}' +
    '#g-sol .sol-btn:disabled{opacity:.4;cursor:default}' +
    '#g-sol .sol-btn.pri{background:var(--accent);color:#1a1a1a;border-color:var(--accent)}' +
    '#g-sol .sol-board{--cw:90px;--ch:126px;--gap:8px;max-width:760px;user-select:none;-webkit-user-select:none;touch-action:manipulation}' +
    '#g-sol .sol-row{display:grid;grid-template-columns:repeat(7,var(--cw));gap:var(--gap);margin-bottom:var(--gap)}' +
    '#g-sol .sol-slot{position:relative;width:var(--cw);height:var(--ch);border:2px dashed var(--line);border-radius:7px;box-sizing:border-box;display:flex;align-items:center;justify-content:center;color:var(--line);font-size:calc(var(--cw)*.4);cursor:pointer}' +
    '#g-sol .sol-col{position:relative;width:var(--cw);min-height:var(--ch)}' +
    '#g-sol .sol-col .sol-slot{position:absolute;top:0;left:0}' +
    '#g-sol .sc{position:absolute;left:0;width:var(--cw);height:var(--ch);border-radius:7px;box-sizing:border-box;overflow:hidden;border:2px solid var(--rc,#c7d2e0);background:#f3f7fc;color:#111;cursor:pointer;box-shadow:0 1px 3px rgba(0,0,0,.5)}' +
    '#g-sol .sc.red .rk{color:#c8262e}' +
    '#g-sol .sc .art{position:absolute;inset:0;background:#1b2a44}' +
    '#g-sol .sc .art img{position:absolute;inset:0;width:100%;height:100%;object-fit:cover;image-rendering:pixelated}' +
    '#g-sol .sc .rk{position:absolute;top:0;left:0;z-index:2;background:rgba(255,255,255,.92);border-radius:0 0 6px 0;padding:1px 4px 2px;font:700 calc(var(--cw)*.17)/1.05 var(--font-display,monospace);text-align:center;color:#111}' +
    '#g-sol .sc .rk i{display:block;font-style:normal;font-size:calc(var(--cw)*.17)}' +
    '#g-sol .sc .nm{position:absolute;left:0;right:0;bottom:0;z-index:2;background:rgba(10,16,30,.82);color:#fff;font-size:calc(var(--cw)*.12);line-height:1.2;padding:2px 3px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;text-align:center}' +
    '#g-sol .sc.down{background:repeating-linear-gradient(45deg,#1d3a6e 0 6px,#16305c 6px 12px);border-color:#4a6fa5}' +
    '#g-sol .sc.down>*{display:none}' +
    '#g-sol .sc.sel{outline:3px solid var(--accent);outline-offset:1px;z-index:50}' +
    '#g-sol .sol-top .stock{background:repeating-linear-gradient(45deg,#1d3a6e 0 6px,#16305c 6px 12px)}' +
    '#g-sol .sol-win{position:fixed;inset:0;z-index:200;background:rgba(5,10,20,.8);display:flex;align-items:center;justify-content:center}' +
    '#g-sol .sol-win div{background:var(--panel);border:2px solid var(--accent);border-radius:12px;padding:28px 36px;text-align:center;max-width:90vw}' +
    '#g-sol .sol-win h3{margin:0 0 8px;font-size:26px;color:var(--accent);font-family:var(--font-display,monospace)}';

  function ready(fn) { if (window.__LDT) fn(); else setTimeout(function () { ready(fn); }, 50); }
  function esc(t) { return String(t).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function shuffle(a) { for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(Math.random() * (i + 1)); var t = a[i]; a[i] = a[j]; a[j] = t; } return a; }

  // ---------- injection dans l'onglet Mini-jeux ----------
  var sw = document.getElementById('gsw');
  var anchor = document.getElementById('g-quiz');
  if (!sw || !anchor) return;
  var st = document.createElement('style'); st.textContent = css; document.head.appendChild(st);
  var tabBtn = document.createElement('button');
  tabBtn.dataset.g = 'sol'; tabBtn.setAttribute('aria-pressed', 'false'); tabBtn.textContent = 'Solitaire';
  sw.appendChild(tabBtn);
  var wrap = document.createElement('div'); wrap.id = 'g-sol'; wrap.hidden = true;
  wrap.innerHTML = '<div class="shop-head"><div><div class="eyebrow">Gagne des cartouches</div><h2>Solitaire</h2>' +
    '<p class="lead">Une patience classique (Klondike) jouée avec tes biathlètes. Les cartes sont rangées de l’As (les plus faibles) au Roi (les plus fortes) selon leur note. Monte les quatre couleurs de l’As au Roi sur les fondations. Touche une carte puis sa destination, ou touche deux fois pour l’envoyer aux fondations. Victoire : ' + BASE_REWARD + ' cartouches, plus ' + PER_OWNED + ' par biathlète de ta collection présent dans la donne.</p></div></div>' +
    '<div class="game-host" id="solHost"></div>';
  anchor.parentNode.insertBefore(wrap, anchor.nextSibling);

  var inst = null;
  sw.querySelectorAll('button').forEach(function (b) {
    b.addEventListener('click', function () {
      if (b === tabBtn) {
        sw.querySelectorAll('button').forEach(function (x) { x.setAttribute('aria-pressed', x === tabBtn); });
        ['tir', 'ski', 'quiz', 'combos'].forEach(function (k) { var e = document.getElementById('g-' + k); if (e) e.hidden = true; });
        wrap.hidden = false;
        if (!inst) ready(function () { if (!wrap.hidden && !inst) inst = mount(document.getElementById('solHost')); });
      } else {
        wrap.hidden = true;
        if (inst) { inst.destroy(); inst = null; }
      }
    });
  });

  // ---------- jeu ----------
  function mount(host) {
    var L = window.__LDT, S = L.S();
    var destroyed = false;
    var board = document.createElement('div'); board.className = 'sol-board';
    host.innerHTML = ''; host.appendChild(board);

    var deck, G, sel, history, won, rewarded, ownedCount;

    function buildDeck() {
      var ath = L.CARDS.filter(function (c) { return c.type === 'athlete' && c.stats; });
      var own = shuffle(ath.filter(function (c) { return L.totalOf(c.id) > 0; })).slice(0, 52);
      var rest = shuffle(ath.filter(function (c) { return own.indexOf(c) < 0; }));
      var pick = own.concat(rest).slice(0, 52);
      ownedCount = own.length;
      pick.sort(function (a, b) { return b.ovr - a.ovr || a.id - b.id; });
      // 13 rangs de 4 : le plus fort = Roi
      var out = [];
      for (var r = 0; r < 13; r++) {
        var grp = pick.slice(r * 4, r * 4 + 4);
        shuffle(grp).forEach(function (c, i) { out.push({ c: c, rank: 12 - r, suit: i }); });
      }
      return out;
    }

    function newGame() {
      deck = buildDeck();
      var ids = shuffle(deck.map(function (_, i) { return i; }));
      G = { stock: [], waste: [], found: [[], [], [], []], tab: [[], [], [], [], [], [], []], moves: 0 };
      var k = 0;
      for (var c = 0; c < 7; c++) for (var r = 0; r <= c; r++) G.tab[c].push({ i: ids[k++], up: r === c });
      while (k < 52) G.stock.push({ i: ids[k++], up: false });
      sel = null; history = []; won = false; rewarded = false;
      render();
    }

    function snap() { history.push(JSON.stringify(G)); if (history.length > 200) history.shift(); }
    function undo() { if (!history.length || won) return; G = JSON.parse(history.pop()); sel = null; render(); }

    function canTab(card, onto) {
      var a = deck[card.i];
      if (!onto) return a.rank === 12;
      var b = deck[onto.i];
      return onto.up && b.rank === a.rank + 1 && SUITS[a.suit].red !== SUITS[b.suit].red;
    }
    function foundSlot(card) {
      var a = deck[card.i], f = -1, e = -1;
      for (var s = 0; s < 4; s++) {
        var p = G.found[s];
        if (!p.length) { if (e < 0) e = s; continue; }
        var t = deck[p[p.length - 1].i];
        if (t.suit === a.suit && t.rank === a.rank - 1) f = s;
      }
      if (a.rank === 0) return e;
      return f;
    }

    // sel = {from:'tab'|'waste'|'found', col, idx}
    function selCards() {
      if (!sel) return [];
      if (sel.from === 'waste') return G.waste.slice(-1);
      if (sel.from === 'found') return G.found[sel.col].slice(-1);
      return G.tab[sel.col].slice(sel.idx);
    }
    function take() {
      if (sel.from === 'waste') return [G.waste.pop()];
      if (sel.from === 'found') return [G.found[sel.col].pop()];
      return G.tab[sel.col].splice(sel.idx);
    }
    function flipTop() {
      for (var c = 0; c < 7; c++) { var t = G.tab[c]; if (t.length && !t[t.length - 1].up) t[t.length - 1].up = true; }
    }

    function moveToTab(col) {
      var cs = selCards(); if (!cs.length) return false;
      var dest = G.tab[col], top = dest.length ? dest[dest.length - 1] : null;
      if (!canTab(cs[0], top)) return false;
      if (sel.from === 'tab' && sel.col === col) return false;
      snap(); dest.push.apply(dest, take()); flipTop(); G.moves++; return true;
    }
    function moveToFound(slot) {
      var cs = selCards(); if (cs.length !== 1) return false;
      var s = slot == null ? foundSlot(cs[0]) : slot;
      if (s < 0) return false;
      var p = G.found[s], a = deck[cs[0].i];
      if (p.length) { var t = deck[p[p.length - 1].i]; if (t.suit !== a.suit || t.rank !== a.rank - 1) return false; }
      else if (a.rank !== 0) return false;
      if (sel.from === 'found' && sel.col === s) return false;
      snap(); p.push(take()[0]); flipTop(); G.moves++; return true;
    }

    function clickStock() {
      if (won) return;
      snap(); sel = null;
      if (G.stock.length) { var c = G.stock.pop(); c.up = true; G.waste.push(c); }
      else { while (G.waste.length) { var w = G.waste.pop(); w.up = false; G.stock.push(w); } }
      G.moves++; render();
    }

    function onCard(from, col, idx) {
      if (won) return;
      var same = sel && sel.from === from && sel.col === col && sel.idx === idx;
      if (sel && !same) {
        var ok = false;
        if (from === 'tab') ok = moveToTab(col);
        else if (from === 'found') ok = moveToFound(col);
        if (ok) { sel = null; render(); checkWin(); return; }
        if (from === 'tab' && G.tab[col][idx] && !G.tab[col][idx].up) { sel = null; render(); return; }
      }
      if (same) {
        if (!moveToFound()) { sel = null; render(); return; }
        sel = null; render(); checkWin(); return;
      }
      sel = { from: from, col: col, idx: idx }; render();
    }
    function onEmpty(kind, col) {
      if (won || !sel) return;
      var ok = kind === 'tab' ? moveToTab(col) : moveToFound(col);
      sel = null; render(); if (ok) checkWin();
    }

    function autoFinish() {
      if (won) return;
      var again = true, any = false;
      snap();
      while (again) {
        again = false;
        var srcs = [{ from: 'waste', col: 0, idx: 0 }].concat(G.tab.map(function (_, c) { return { from: 'tab', col: c, idx: G.tab[c].length - 1 }; }));
        for (var k = 0; k < srcs.length; k++) {
          var sp = srcs[k];
          if (sp.from === 'tab' && sp.idx < 0) continue;
          if (sp.from === 'waste' && !G.waste.length) continue;
          sel = sp;
          if (moveToFound()) { again = true; any = true; history.pop(); }
        }
      }
      sel = null;
      if (!any) history.pop();
      render(); checkWin();
    }
    function stuckFree() { return !G.stock.length && !G.waste.length && G.tab.every(function (t) { return t.every(function (c) { return c.up; }); }); }

    function checkWin() {
      if (won) return;
      if (G.found.reduce(function (n, p) { return n + p.length; }, 0) < 52) return;
      won = true;
      var gain = BASE_REWARD + PER_OWNED * ownedCount;
      if (!rewarded) {
        rewarded = true;
        try { L.track('solitaireWins'); L.track('coinsWon', gain); L.reward(gain, 'Solitaire'); } catch (e) { console.error(e); }
      }
      var o = document.createElement('div'); o.className = 'sol-win';
      o.innerHTML = '<div><h3>Patience réussie !</h3><p>+' + gain + ' cartouches</p><button class="sol-btn pri" type="button">Nouvelle donne</button></div>';
      o.querySelector('button').addEventListener('click', function () { o.remove(); newGame(); });
      wrap.appendChild(o);
    }

    // ---------- rendu ----------
    function cardEl(card, x, y, z, extra) {
      var d = deck[card.i], c = d.c, e = document.createElement('div');
      var su = SUITS[d.suit];
      e.className = 'sc' + (card.up ? '' : ' down') + (su.red ? ' red' : '') + (extra ? ' ' + extra : '');
      e.style.top = y + 'px'; e.style.left = x + 'px'; e.style.zIndex = z;
      e.style.setProperty('--rc', L.RAR[L.RI[c.rar]].color);
      if (card.up) {
        var A = L.artOf(c);
        e.setAttribute('aria-label', RANKS[d.rank] + ' de ' + su.n + ' : ' + c.name);
        e.innerHTML = '<div class="art">' + (A.bg ? '<img src="' + A.bg + '" alt="">' : '') + (A.fg ? '<img src="' + A.fg + '" alt="">' : '') + '</div>' +
          '<div class="rk">' + RANKS[d.rank] + '<i>' + su.s + '</i></div><div class="nm">' + esc(c.name) + '</div>';
      }
      return e;
    }
    function slot(label, cls) { var s = document.createElement('div'); s.className = 'sol-slot ' + (cls || ''); s.textContent = label || ''; return s; }

    function measure() {
      var w = host.clientWidth || 700;
      var gap = w < 520 ? 4 : 8;
      var cw = Math.floor((Math.min(w, 760) - gap * 6) / 7);
      board.style.setProperty('--cw', cw + 'px'); board.style.setProperty('--ch', Math.round(cw * 1.4) + 'px'); board.style.setProperty('--gap', gap + 'px');
      return { cw: cw, ch: Math.round(cw * 1.4) };
    }

    function render() {
      if (destroyed) return;
      var m = measure();
      board.innerHTML = '';
      var isSel = function (from, col, idx) { return sel && sel.from === from && sel.col === col && (from !== 'tab' || idx >= sel.idx); };

      var bar = document.createElement('div'); bar.className = 'sol-bar';
      bar.innerHTML = '<button class="sol-btn" data-a="new" type="button">Nouvelle donne</button>' +
        '<button class="sol-btn" data-a="undo" type="button"' + (history.length ? '' : ' disabled') + '>Annuler</button>' +
        '<button class="sol-btn pri" data-a="auto" type="button"' + (stuckFree() ? '' : ' hidden') + '>Terminer</button>' +
        '<span class="sol-info">' + ownedCount + ' de tes biathlètes dans la donne · ' + G.moves + ' coups</span>';
      bar.addEventListener('click', function (ev) {
        var a = ev.target.dataset && ev.target.dataset.a;
        if (a === 'new') newGame(); else if (a === 'undo') undo(); else if (a === 'auto') autoFinish();
      });
      board.appendChild(bar);

      // ligne du haut : pioche, défausse, vide, 4 fondations
      var top = document.createElement('div'); top.className = 'sol-row sol-top';
      var stk = slot(G.stock.length ? '' : '↺', G.stock.length ? 'stock' : ''); stk.addEventListener('click', clickStock);
      stk.setAttribute('aria-label', 'Pioche, ' + G.stock.length + ' cartes'); top.appendChild(stk);
      var wst = slot('');
      if (G.waste.length) {
        var wc = cardEl(G.waste[G.waste.length - 1], 0, 0, 1, isSel('waste') ? 'sel' : '');
        wc.style.position = 'absolute';
        wc.addEventListener('click', function (ev) { ev.stopPropagation(); onCard('waste', 0, 0); });
        wst.appendChild(wc);
      }
      top.appendChild(wst);
      top.appendChild(document.createElement('div'));
      for (var s = 0; s < 4; s++) (function (s) {
        var p = G.found[s], fs = slot(p.length ? '' : '♠♣♥♦'[s]);
        fs.style.fontSize = 'calc(var(--cw)*.35)';
        if (p.length) {
          var fc = cardEl(p[p.length - 1], 0, 0, 1, isSel('found', s) ? 'sel' : '');
          fc.addEventListener('click', function (ev) { ev.stopPropagation(); onCard('found', s, 0); });
          fs.appendChild(fc);
        }
        fs.addEventListener('click', function () { onEmpty('found', s); });
        top.appendChild(fs);
      })(s);
      board.appendChild(top);

      // tableau
      var tb = document.createElement('div'); tb.className = 'sol-row';
      var maxH = m.ch;
      for (var c = 0; c < 7; c++) (function (c) {
        var col = document.createElement('div'); col.className = 'sol-col';
        var es = slot(''); es.addEventListener('click', function () { onEmpty('tab', c); }); col.appendChild(es);
        var y = 0;
        G.tab[c].forEach(function (card, idx) {
          var el = cardEl(card, 0, y, idx + 2, isSel('tab', c, idx) ? 'sel' : '');
          el.addEventListener('click', function () { onCard('tab', c, idx); });
          col.appendChild(el);
          y += card.up ? Math.round(m.ch * 0.28) : Math.round(m.ch * 0.12);
        });
        var h = G.tab[c].length ? y - (G.tab[c][G.tab[c].length - 1].up ? Math.round(m.ch * 0.28) : Math.round(m.ch * 0.12)) + m.ch : m.ch;
        col.style.height = h + 'px'; maxH = Math.max(maxH, h);
        tb.appendChild(col);
      })(c);
      tb.style.minHeight = maxH + 'px';
      board.appendChild(tb);
    }

    function onResize() { if (!destroyed) render(); }
    window.addEventListener('resize', onResize);

    newGame();
    return {
      destroy: function () {
        destroyed = true; window.removeEventListener('resize', onResize);
        var w = wrap.querySelector('.sol-win'); if (w) w.remove();
        host.innerHTML = '';
      }
    };
  }
})();
