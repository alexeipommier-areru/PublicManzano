(function () {
CSLH.registerModule({
  id: 'manoeuvres',
  render(root, api) {
    'use strict';
    const h = api.h, S = api.sail, term = api.term;
    const D2R = Math.PI / 180;
    const W = 560, H = 420;
    const reduce = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
    let alive = true, raf = 0;
    const timers = new Set();
    const players = [];
    const roList = [];
    const later = (fn, ms) => { const id = setTimeout(() => { timers.delete(id); if (alive) fn(); }, ms); timers.add(id); return id; };
    const clearLater = id => { clearTimeout(id); timers.delete(id); };
    const shuffle = a => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
    const q = t => '<b>«&nbsp;' + t + '&nbsp;»</b>';
    const NAME = { bruno: 'Bruno', marie: 'Marie', martin: 'Martin', thibaut: 'Thibaut', toi: 'Toi' };
    const COL = { bruno: 'var(--c-bruno)', marie: 'var(--c-marie)', martin: 'var(--c-martin)', thibaut: 'var(--c-thibaut)', toi: 'var(--ink-soft)' };
    const who = w => '<span style="color:' + COL[w] + ';font-weight:700">' + NAME[w] + '</span>';

    /* ---------- styles (une seule fois) ---------- */
    if (!document.getElementById('manoeuvres-style')) {
      const st = document.createElement('style');
      st.id = 'manoeuvres-style';
      st.textContent = `
.manoeuvres-ord{display:grid;gap:2px 14px;padding:10px 12px;border-left:4px solid var(--accent);background:var(--sea);border-radius:0 8px 8px 0}
.manoeuvres-ord b.p{font-family:var(--f-display);font-size:1.3rem;line-height:1.1}
.manoeuvres-ord .by{font-size:.82rem;text-transform:uppercase;letter-spacing:.08em;color:var(--ink-soft);font-weight:700}
.manoeuvres-ords{display:grid;gap:8px;grid-template-columns:repeat(auto-fit,minmax(260px,1fr))}
.manoeuvres-st{display:grid;grid-template-columns:minmax(0,1.55fr) minmax(0,1fr);gap:14px;align-items:start}
.manoeuvres-st>*{min-width:0}
.manoeuvres-left{display:flex;flex-direction:column;gap:10px}
@media (max-width:820px){.manoeuvres-st{grid-template-columns:minmax(0,1fr)}}
.manoeuvres-steps{list-style:none;margin:0;padding:0;display:flex;flex-direction:column;gap:6px}
.manoeuvres-steps button{width:100%;text-align:left;display:flex;gap:10px;align-items:center;padding:6px 10px;border:2px solid var(--line);background:var(--card);border-radius:10px;cursor:pointer;min-height:44px;font-size:.96rem;color:var(--ink);line-height:1.2}
.manoeuvres-steps button:hover{border-color:var(--ink)}
.manoeuvres-steps .n{flex:none;width:26px;height:26px;border-radius:50%;display:grid;place-items:center;background:var(--sea);font-family:var(--f-mono);font-size:.8rem;font-weight:700}
.manoeuvres-steps li.cur button{border-color:var(--accent);background:color-mix(in srgb,var(--accent) 13%,var(--card));font-weight:700}
.manoeuvres-steps li.cur .n{background:var(--accent);color:var(--accent-ink)}
.manoeuvres-steps li.done .n{background:var(--tribord);color:var(--paper)}
.manoeuvres-card{background:var(--sea);border-radius:var(--radius);padding:12px 14px;display:flex;flex-direction:column;gap:8px}
.manoeuvres-card .k{font-family:var(--f-mono);font-size:.8rem;color:var(--ink-soft)}
.manoeuvres-card h3{font-size:1.4rem;text-transform:uppercase}
.manoeuvres-role{display:grid;grid-template-columns:28px 1fr;gap:8px;align-items:start;font-size:.97rem;line-height:1.4}
.manoeuvres-role .avatar{width:28px;height:28px;font-size:.9rem}
.manoeuvres-said{border-left:5px solid var(--accent);background:var(--card);padding:8px 12px;border-radius:0 8px 8px 0;display:flex;flex-direction:column;gap:2px}
.manoeuvres-said small{font-family:var(--f-display);text-transform:uppercase;letter-spacing:.1em;color:var(--accent);font-weight:700;font-size:.8rem}
.manoeuvres-said div{font-size:1.05rem}
.manoeuvres-pool,.manoeuvres-choices{display:flex;flex-wrap:wrap;gap:8px}
.manoeuvres-pool .btn{text-align:left;border-radius:10px;font-weight:600;font-size:.95rem}
.manoeuvres-pool .btn.bad{border-color:var(--babord);background:color-mix(in srgb,var(--babord) 16%,var(--card))}
.manoeuvres-seq{margin:0;padding-left:0;list-style:none;display:flex;flex-direction:column;gap:6px;counter-reset:q}
.manoeuvres-seq li{counter-increment:q;border-left:5px solid var(--tribord);background:var(--card);border-radius:0 8px 8px 0;padding:6px 10px;font-size:.95rem}
.manoeuvres-seq li::before{content:counter(q) ". ";font-weight:700;font-family:var(--f-mono)}
.manoeuvres-why{color:var(--ink-soft)}
.manoeuvres-msg{min-height:1.5em;font-weight:600}
.manoeuvres-msg.ok{color:var(--tribord)}
.manoeuvres-msg.ko{color:var(--babord)}
.manoeuvres-sit{font-size:1.08rem;font-weight:600;max-width:62ch}
.manoeuvres-reefs{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:8px}
.manoeuvres-reefs figure{margin:0;background:var(--sea);border-radius:var(--radius);padding:8px;text-align:center}
.manoeuvres-reefs svg{width:100%;height:auto;max-height:180px}
.manoeuvres-reefs figcaption{font-size:.9rem;line-height:1.25}
.manoeuvres-reefs figcaption b{font-family:var(--f-display);font-size:1.15rem;text-transform:uppercase;display:block}
.manoeuvres-gite{display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1fr);gap:14px;align-items:center}
@media (max-width:640px){.manoeuvres-gite{grid-template-columns:minmax(0,1fr)}}
.manoeuvres-gite svg{width:100%;height:auto;max-height:280px;background:var(--sea);border-radius:var(--radius)}
.manoeuvres-range{width:100%;min-height:44px;accent-color:var(--accent)}
.manoeuvres-rig{display:flex;flex-direction:column;gap:6px}
.manoeuvres-rig .big{font-family:var(--f-display);font-size:1.5rem;text-transform:uppercase;line-height:1.05}
.manoeuvres-dlg{display:flex;flex-direction:column;gap:8px}
.manoeuvres-stepsbox{border:1px solid var(--line);border-radius:var(--radius);padding:0 10px;background:var(--card)}
.manoeuvres-stepsbox>summary{cursor:pointer;font-weight:700;min-height:44px;display:flex;align-items:center}
.manoeuvres-stepsbox[open]{padding-bottom:10px}
.manoeuvres-note{font-size:.92rem;color:var(--ink-soft);max-width:68ch}
@media (max-width:600px){.manoeuvres-left .instr>div:nth-child(1),.manoeuvres-left .instr>div:nth-child(4){display:none}}
`;
      document.head.append(st);
    }

    /* ---------- aides physiques ---------- */
    // angles de bôme et de génois réglés selon le vent apparent (api.sail.trim)
    function trimmed(hd, spd, tws, twd) {
      const ap = S.apparent(spd, hd, tws, twd || 0);
      const b = S.trim(ap.awa);
      const g = (b >= 0 ? 1 : -1) * Math.max(8, Math.abs(b) * 0.9 + 2);
      return { boom: b, genoa: g };
    }
    const ease = k => k < 0.5 ? 2 * k * k : 1 - Math.pow(-2 * k + 2, 2) / 2;

    /* ---------- lecteur pas à pas (composant réutilisable) ---------- */
    function mastPos(s, sc) {
      const a = s.heading * D2R;
      return { x: s.x + 16 * sc * Math.sin(a), y: s.y - 16 * sc * Math.cos(a) };
    }
    function stepper(body, cfg) {
      const sc = cfg.scale || 0.8;
      const canvas = h('canvas', { class: 'stage', role: 'img', 'aria-label': cfg.label });
      const ctx = api.setupCanvas(canvas, W, H);
      const full = st => Object.assign({}, cfg.base, st);
      const steps = cfg.steps;
      let idx = 0, from = full(steps[0].st), to = from, cur = from, t0 = 0, dur = reduce ? 1 : 1300, lastIdx = 0;
      let dirty = true, autoId = 0, playing = false;
      let kk = 1;                       /* échelle affichée / logique : texte >= 13 px à l'écran */
      ctx.__fp = px => Math.ceil(Math.max(px, 13 / kk));
      if (window.ResizeObserver) {
        const ro = new ResizeObserver(() => { const w = canvas.clientWidth; if (w > 0) { kk = w / W; dirty = true; } });
        ro.observe(canvas); roList.push(ro);
      }

      const hudCells = {};
      const hud = h('div', { class: 'instr' });
      [['cap', 'Cap'], ['allure', 'Allure'], ['amures', 'Amures'], ['vit', 'Vitesse']].forEach(([k, l]) => {
        const b = h('b', null, '–');
        hudCells[k] = b;
        hud.append(h('div', null, h('small', null, l), b));
      });

      const bPrev = h('button', { class: 'btn', type: 'button', 'on:click': () => { stop(); goTo(idx - 1); } }, '◀ Étape précédente');
      const bNext = h('button', { class: 'btn primary', type: 'button', 'on:click': () => { stop(); goTo(idx + 1); } }, 'Étape suivante ▶');
      const bPlay = h('button', { class: 'btn', type: 'button', 'on:click': () => { if (playing) stop(); else replay(); } }, 'Rejouer tout');
      const ctrl = h('div', { class: 'controls' }, bPrev, bNext, bPlay);
      const card = h('div', { class: 'manoeuvres-card', 'aria-live': 'polite' });
      const list = h('ol', { class: 'manoeuvres-steps' });
      const items = steps.map((s, i) => {
        const li = h('li', null, h('button', { type: 'button', 'on:click': () => { stop(); goTo(i); } }, h('span', { class: 'n' }, String(i + 1)), s.short || s.title));
        list.append(li);
        return li;
      });

      function fillCard() {
        const s = steps[idx];
        card.innerHTML = '';
        card.append(h('span', { class: 'k' }, 'Étape ' + (idx + 1) + ' / ' + steps.length), h('h3', null, s.title));
        (s.roles || []).forEach(r => card.append(h('div', { class: 'manoeuvres-role' }, api.avatar(r[0], 28), h('div', { html: who(r[0]) + ' : ' + r[1] }))));
        if (s.said && s.said.length) {
          const box = h('div', { class: 'manoeuvres-said' }, h('small', null, 'Annoncé à voix haute'));
          s.said.forEach(l => box.append(h('div', { html: who(l[0]) + ' ' + q(l[1]) })));
          card.append(box);
        }
        if (s.note) card.append(h('p', { html: s.note }));
        items.forEach((li, i) => { li.classList.toggle('cur', i === idx); li.classList.toggle('done', i < idx); if (i === idx) li.firstChild.setAttribute('aria-current', 'step'); else li.firstChild.removeAttribute('aria-current'); });
        bPrev.disabled = idx === 0;
        bNext.disabled = idx === steps.length - 1;
      }
      function goTo(i, instant) {
        i = Math.max(0, Math.min(steps.length - 1, i));
        lastIdx = idx;
        idx = i;
        from = cur; to = full(steps[i].st); t0 = performance.now();
        if (instant) { cur = from = to; t0 = -1e9; }
        fillCard(); dirty = true;
      }
      function stop() { playing = false; if (autoId) clearLater(autoId); autoId = 0; bPlay.textContent = 'Rejouer tout'; }
      function replay() {
        stop();
        playing = true; bPlay.textContent = 'Arrêter la lecture';
        goTo(0, true);
        const nxt = () => {
          if (!playing) return;
          if (idx >= steps.length - 1) { stop(); return; }
          goTo(idx + 1); autoId = later(nxt, 9000);
        };
        autoId = later(nxt, 6000);
      }

      function lerpState(a, b, k) {
        const o = {};
        for (const key in b) {
          const x = a[key], y = b[key];
          if (typeof y === 'number' && typeof x === 'number') o[key] = x + (y - x) * k;
          else o[key] = k >= 0.12 ? y : x;
        }
        return o;
      }

      function hudUpdate(s) {
        const twa = S.twa(s.heading, cfg.twd);
        const al = S.allure(twa);
        hudCells.cap.textContent = String(Math.round(S.norm360(s.heading)) % 360).padStart(3, '0') + '°';
        hudCells.allure.textContent = al.court;
        hudCells.amures.textContent = Math.abs(twa) < 3 ? '—' : S.amures(twa);
        hudCells.vit.textContent = s.spd.toFixed(1) + ' nd';
      }

      function draw(now) {
        const C = api.colors(), s = cur;
        ctx.clearRect(0, 0, W, H);
        ctx.fillStyle = C.sea; ctx.fillRect(0, 0, W, H);
        // petites vagues fixes
        ctx.strokeStyle = C.seaDeep; ctx.lineWidth = 2; ctx.globalAlpha = 0.7;
        for (let i = 0; i < 22; i++) {
          const x = (i * 97 + 31) % (W - 30), y = (i * 61 + 70) % (H - 20);
          ctx.beginPath(); ctx.moveTo(x, y); ctx.quadraticCurveTo(x + 8, y - 6, x + 16, y); ctx.quadraticCurveTo(x + 24, y + 6, x + 32, y); ctx.stroke();
        }
        ctx.globalAlpha = 1;
        // flèches de vent (le vent vient de twd ; ici toujours du haut, nord)
        ctx.strokeStyle = C.inkSoft; ctx.fillStyle = C.inkSoft; ctx.lineWidth = 3; ctx.lineCap = 'round';
        for (let x = 60; x < W - 60; x += 95) {
          ctx.beginPath(); ctx.moveTo(x, 12); ctx.lineTo(x, 46); ctx.stroke();
          ctx.beginPath(); ctx.moveTo(x - 7, 36); ctx.lineTo(x, 48); ctx.lineTo(x + 7, 36); ctx.stroke();
        }
        ctx.font = '700 ' + ctx.__fp(18) + 'px "Barlow Condensed", "Arial Narrow", sans-serif';
        ctx.textBaseline = 'alphabetic';
        ctx.fillStyle = C.ink; ctx.textAlign = 'left';
        ctx.fillText(cfg.windLabel, 12, 68);
        ctx.textAlign = 'right'; ctx.fillText('N ↑', W - 12, 68); ctx.textAlign = 'left';
        // zone morte autour du lit du vent (centrée sur le bateau)
        if (!cfg.noDead) {
          const a0 = (cfg.twd - 90 - 40) * D2R, a1 = (cfg.twd - 90 + 40) * D2R;
          ctx.beginPath(); ctx.moveTo(s.x, s.y); ctx.arc(s.x, s.y, 150, a0, a1); ctx.closePath();
          ctx.fillStyle = C.babord; ctx.globalAlpha = 0.12; ctx.fill(); ctx.globalAlpha = 1;
          ctx.setLineDash([5, 6]); ctx.strokeStyle = C.babord; ctx.lineWidth = 1.5; ctx.stroke(); ctx.setLineDash([]);
          const lx = s.x + 150 * Math.cos((cfg.twd - 90 + 40) * D2R) * 0.7, ly = s.y + 150 * Math.sin((cfg.twd - 90 + 40) * D2R) * 0.7;
          if (s.y > 110) { ctx.fillStyle = C.ink; ctx.font = '700 ' + ctx.__fp(15) + 'px "Barlow Condensed", sans-serif'; ctx.fillText('zone morte', Math.min(lx - 6, W - 90), Math.max(ly - 40, 86)); }
        }
        // sillage
        if (!cfg.noTrail) {
          const hi = Math.min(idx, lastIdx);
          const pts = [];
          for (let i = 0; i <= hi; i++) { const p = full(steps[i].st); if (!pts.length || Math.hypot(p.x - pts[pts.length - 1][0], p.y - pts[pts.length - 1][1]) > 2) pts.push([p.x, p.y]); }
          pts.push([s.x, s.y]);
          if (pts.length > 1) {
            ctx.setLineDash([2, 7]); ctx.strokeStyle = C.ink; ctx.lineWidth = 2.5; ctx.globalAlpha = 0.5;
            ctx.beginPath(); pts.forEach((p, i) => i ? ctx.lineTo(p[0], p[1]) : ctx.moveTo(p[0], p[1])); ctx.stroke();
            ctx.setLineDash([]); ctx.globalAlpha = 1;
          }
        }
        // bateau
        api.drawBoatTop(ctx, { x: s.x, y: s.y, heading: s.heading, scale: sc, boom: s.boom, genoa: (s.gen == null || s.gen > 0.5) ? s.genoa : null, mainFlap: !!s.mainFlap, genoaFlap: !!s.genoaFlap, spi: 0 });
        if (cfg.extra) cfg.extra(ctx, C, s, now);
        hudUpdate(s);
      }
      const visible = () => { const r = canvas.getBoundingClientRect(); return r.bottom > -50 && r.top < (window.innerHeight || 800) + 50; };
      players.push({
        frame(now) {
          let k = 1;
          if (cur !== to) {
            k = Math.min(1, (now - t0) / dur);
            if (k >= 1) cur = to; else cur = lerpState(from, to, ease(k));
            dirty = true;
          }
          const flapping = cur.mainFlap || cur.genoaFlap || (cur.fill != null && cur.fill < 0.5 && cur.hoist > 0.1) || cur.scan > 0;
          if ((dirty || flapping) && (visible() || !players.drawnOnce)) { draw(now); dirty = false; }
        }
      });

      const left = h('div', { class: 'manoeuvres-left' }, canvas, hud, ctrl, card);
      const listBox = h('details', { class: 'manoeuvres-stepsbox' }, h('summary', null, 'Toutes les étapes (' + steps.length + ')'), list);
      if (!(window.matchMedia && matchMedia('(max-width:820px)').matches)) listBox.setAttribute('open', '');
      const wrap = h('div', { class: 'manoeuvres-st' }, left, listBox);
      wrap.addEventListener('keydown', e => {
        if (e.key === 'ArrowRight') { stop(); goTo(idx + 1); e.preventDefault(); }
        if (e.key === 'ArrowLeft') { stop(); goTo(idx - 1); e.preventDefault(); }
      });
      body.append(wrap);
      fillCard();
      cur = from; draw(performance.now()); players.drawnOnce = true;
      return { goTo, replay, stop, canvas };
    }

    /* ---------- jeu : remettre dans l'ordre ---------- */
    function orderGame(body, o) {
      const items = o.items;
      const pool = h('div', { class: 'manoeuvres-pool' });
      const seq = h('ol', { class: 'manoeuvres-seq' });
      const msg = h('p', { class: 'manoeuvres-msg', role: 'status', 'aria-live': 'polite' });
      const again = h('button', { class: 'btn small', type: 'button', 'on:click': () => start() }, 'Recommencer');
      let next = 0, errors = 0;
      function start() {
        next = 0; errors = 0; pool.innerHTML = ''; seq.innerHTML = ''; msg.className = 'manoeuvres-msg'; msg.textContent = 'Clique sur la carte qui vient en premier.';
        let order = shuffle(items.map((_, i) => i));
        if (order.every((v, i) => v === i)) order = order.reverse();
        order.forEach(i => { const b = h('button', { class: 'btn', type: 'button' }, items[i].t); b.addEventListener('click', () => pick(i, b)); pool.append(b); });
      }
      function pick(i, b) {
        if (i === next) {
          b.remove();
          seq.append(h('li', null, h('b', null, items[i].t), h('span', { class: 'manoeuvres-why' }, ' — ' + items[i].why)));
          next++;
          if (next === items.length) {
            msg.className = 'manoeuvres-msg ok';
            msg.textContent = errors === 0 ? 'Sans faute : tu es prêt à tenir ce poste à bord !' : 'Bravo, c\'est dans l\'ordre ! (' + errors + ' erreur' + (errors > 1 ? 's' : '') + '). Rejoue pour viser le sans-faute.';
          } else { msg.className = 'manoeuvres-msg ok'; msg.textContent = 'Juste. Et ensuite ?'; }
        } else {
          errors++;
          b.classList.add('bad'); later(() => b.classList.remove('bad'), 800);
          msg.className = 'manoeuvres-msg ko';
          msg.textContent = next === 0 ? 'Pas par là : on ne commence pas par cette action. Qu\'est-ce qu\'on fait avant tout ?' : 'Pas encore. Qu\'est-ce qui doit être fait juste après « ' + items[next - 1].t + ' » ?';
        }
      }
      body.append(h('div', { class: 'panel', style: { display: 'flex', flexDirection: 'column', gap: '10px' } },
        h('h3', { style: { fontSize: '1.4rem', textTransform: 'uppercase' } }, o.title), h('p', null, o.intro), pool, seq, msg, h('div', null, again)));
      start();
    }

    /* ---------- jeu : virer ou empanner ? ---------- */
    function virerOuEmpanner(body) {
      const sits = [
        { t: 'Tu es au <b>grand largue</b>, bâbord amures. Bruno veut changer d\'amure <b>en restant au portant</b>, le vent dans le dos.', a: 'empanner',
          ex: 'On reste dans le dos du vent : le cap passe par le <b>vent arrière (180° ici)</b>, la bôme traverse. C\'est un <b>empannage</b>.' },
        { t: 'Tu es <b>au près</b>, tribord amures. La bouée est au vent : il faut changer d\'amure pour <b>remonter</b> vers elle.', a: 'virer',
          ex: 'On remonte vers le vent : l\'étrave passe <b>face au vent</b> (zone morte). C\'est un <b>virement de bord</b>.' },
        { t: 'Tu es au <b>largue</b>, tribord amures, et Marie veut passer sur l\'autre amure <b>sans jamais remonter vers le vent</b>.', a: 'empanner',
          ex: 'Sans remonter au vent, on passe par l\'arrière : <b>empannage</b>. En virant, il aurait fallu lofer jusqu\'au lit du vent, donc perdre du terrain sous le vent.' }
      ];
      const box = h('div', { class: 'panel', style: { display: 'flex', flexDirection: 'column', gap: '10px' } });
      let i = 0, good = 0;
      function show() {
        box.innerHTML = '';
        if (i >= sits.length) {
          box.append(h('h3', { style: { fontSize: '1.4rem', textTransform: 'uppercase' } }, 'Virer ou empanner ?'),
            h('p', { class: 'manoeuvres-msg ' + (good === sits.length ? 'ok' : '') }, good + ' / ' + sits.length + (good === sits.length ? ' : tu choisis la bonne manœuvre à chaque fois.' : ' : relis ce qui change entre les deux : le côté par lequel passe le vent.')),
            h('div', null, h('button', { class: 'btn small', type: 'button', 'on:click': () => { i = 0; good = 0; show(); } }, 'Recommencer')));
          return;
        }
        const s = sits[i];
        const fb = h('div', { 'aria-live': 'polite' });
        const nx = h('button', { class: 'btn primary', type: 'button', style: { display: 'none' }, 'on:click': () => { i++; show(); } }, i + 1 < sits.length ? 'Situation suivante' : 'Voir mon score');
        const mk = (id, label) => {
          const b = h('button', { class: 'btn', type: 'button' }, label);
          b.addEventListener('click', () => {
            const ok = id === s.a; if (ok) good++;
            ch.querySelectorAll('button').forEach(x => x.disabled = true);
            b.classList.add('on');
            fb.innerHTML = '<b style="color:var(--' + (ok ? 'tribord' : 'babord') + ')">' + (ok ? 'Exact. ' : 'Pas tout à fait. ') + '</b>' + s.ex;
            nx.style.display = ''; nx.focus({ preventScroll: true });
          });
          return b;
        };
        const ch = h('div', { class: 'manoeuvres-choices' }, mk('virer', 'Virer de bord'), mk('empanner', 'Empanner'));
        box.append(h('h3', { style: { fontSize: '1.4rem', textTransform: 'uppercase' } }, 'Virer ou empanner ? · ' + (i + 1) + '/' + sits.length),
          h('p', { class: 'manoeuvres-sit', html: s.t }), ch, fb, nx);
      }
      body.append(box); show();
    }

    /* ---------- mini-dialogue du langage du bord ---------- */
    function dialogue(body) {
      const scenes = {
        'Virement': [['bruno', 'Paré à virer ?'], ['martin', 'Paré !'], ['thibaut', 'Paré !'], ['toi', 'Paré !'], ['bruno', 'On vire !']],
        'Empannage': [['bruno', 'Paré à empanner ?'], ['martin', 'Paré !'], ['thibaut', 'Paré !'], ['toi', 'Paré !'], ['bruno', 'On empanne !']],
        'Écoutes et amarres': [['bruno', 'Martin, borde le génois !'], ['martin', 'Je borde !'], ['bruno', 'Ça suffit, choque un peu !'], ['martin', 'Je choque !'], ['marie', 'Thibaut, largue l\'amarre avant !'], ['thibaut', 'Largué !']]
      };
      let cur = 'Virement', n = 0;
      const out = h('div', { class: 'manoeuvres-dlg', 'aria-live': 'polite' });
      const tabs = h('div', { class: 'controls' });
      const nxt = h('button', { class: 'btn primary', type: 'button', 'on:click': () => { const L = scenes[cur]; if (n < L.length) { add(L[n]); n++; } upd(); } }, 'Réplique suivante');
      const rst = h('button', { class: 'btn', type: 'button', 'on:click': () => reset(cur) }, 'Recommencer la scène');
      function add(l) {
        out.append(h('div', { class: 'manoeuvres-role', style: { background: 'var(--sea)', padding: '8px 10px', borderRadius: '10px' } }, api.avatar(l[0], 28), h('div', { html: who(l[0]) + ' ' + q(l[1]) })));
      }
      function upd() { nxt.disabled = n >= scenes[cur].length; nxt.textContent = n >= scenes[cur].length ? 'Scène terminée' : 'Réplique suivante'; }
      function reset(name) { cur = name; n = 0; out.innerHTML = ''; tabs.querySelectorAll('button').forEach(b => b.classList.toggle('on', b.dataset.k === name)); upd(); }
      Object.keys(scenes).forEach(k => { const b = h('button', { class: 'btn small', type: 'button', 'on:click': () => reset(k) }, k); b.dataset.k = k; tabs.append(b); });
      body.append(h('div', { class: 'panel', style: { display: 'flex', flexDirection: 'column', gap: '10px' } },
        h('h3', { style: { fontSize: '1.4rem', textTransform: 'uppercase' } }, 'Joue la scène'), tabs, out, h('div', { class: 'controls' }, nxt, rst)));
      reset(cur);
    }

    /* ======================================================
       1. LE LANGAGE DU BORD
       ====================================================== */
    {
      const b = api.section(root, 'Le langage du bord', { lead: 'Parler pareil, au même moment.' });
      api.say(b, 'bruno', 'Avant toute manœuvre, on <b>annonce</b>. Pas pour faire joli : à bord, le barreur ne voit pas ce que fait l\'équipier à l\'avant, et l\'équipier ne sait pas quand la barre va bouger. Une annonce claire, c\'est de la <b>sécurité</b> (personne n\'a la main dans une poulie ou la tête sur la trajectoire de la bôme) et de la <b>coordination</b> (chacun est à son poste avant que ça démarre).');
      api.say(b, 'martin', 'On est quatre sur un bateau de douze mètres, on s\'entend bien, non ? Pourquoi crier ?');
      api.say(b, 'bruno', 'Parce que le vent couvre les voix et que les voiles claquent. Des mots courts, toujours les mêmes, se comprennent même à moitié entendus. Et la question reçoit une <b>réponse</b> : si personne ne répond « Paré ! », on ne démarre pas. Un mot de vocabulaire : on dit « la <b>GV</b> » pour la grande voile.');
      dialogue(b);
      const ordsAll = [['Paré à virer ?', 'Le barreur', 'Tout le monde est prêt ? On va changer d\'amure en passant face au vent.'],
       ['Paré !', 'Chaque équipier', 'Je suis à mon poste, les écoutes sont en main, rien ne me gêne.'],
       ['On vire !', 'Le barreur', 'Je mets la barre : la manœuvre commence maintenant.'],
       ['Paré à empanner ?', 'Le barreur', 'Prêts ? On va changer d\'amure en passant vent arrière : la bôme va traverser.'],
       ['Paré !', 'Chaque équipier', 'Prêt, tête baissée, GV bordée au centre.'],
       ['On empanne !', 'Le barreur', 'J\'abats : la bôme passe d\'un bord à l\'autre.'],
       ['Borde !', 'Barreur ou chef de manœuvre', 'Tire l\'écoute : la voile se rapproche de l\'axe du bateau.'],
       ['Choque !', 'Barreur ou chef de manœuvre', 'Relâche un peu l\'écoute : la voile s\'ouvre.'],
       ['Largue !', 'Barreur, chef de manœuvre', 'Lâche tout, complètement (une écoute, une amarre).']];
      const ordCard = o => h('div', { class: 'manoeuvres-ord' }, h('b', { class: 'p' }, '« ' + o[0] + ' »'), h('span', { class: 'by' }, 'Dit par : ' + o[1]), h('span', null, o[2]));
      const ords = h('div', { class: 'manoeuvres-ords' });
      ordsAll.slice(0, 3).forEach(o => ords.append(ordCard(o)));
      b.append(ords);
      const ords2 = h('div', { class: 'manoeuvres-ords' });
      ordsAll.slice(3).forEach(o => ords2.append(ordCard(o)));
      b.append(h('details', { class: 'plus' }, h('summary', null, 'Les autres ordres du bord'), ords2));
      api.callout(b, 'retenir', 'Toute manœuvre suit trois temps : <b>question</b> (« Paré à… ? »), <b>réponse</b> (« Paré ! »), <b>exécution</b> (« On… ! »). Pour la barre, rappelle-toi : ' + term('Lofer') + ' = se rapprocher du ' + term('Lit du vent', 'lit du vent') + ', ' + term('Abattre') + ' = s\'en éloigner. Et ' + term('Border') + ' = tirer l\'écoute, ' + term('Choquer') + ' = la relâcher.');
    }

    /* ======================================================
       2. LE VIREMENT DE BORD
       ====================================================== */
    const TW = 12;
    const T = (hd, sp) => trimmed(hd, sp, TW, 0);
    const tackSteps = [
      { title: 'Regarder autour de soi', short: 'Vérifier la zone', ord: 'Regarder autour',
        why: 'on ne vire jamais sans savoir qu\'on a la place',
        roles: [['marie', 'surveille l\'horizon, surtout ' + term('Sous le vent', 'sous le vent') + ' (la grande voile cache la vue) et derrière.'], ['bruno', 'à la barre, vérifie qu\'il n\'y a aucun bateau ni bouée sur la trajectoire du futur bord.'], ['toi', 'tu regardes aussi : plus il y a d\'yeux, mieux c\'est.']],
        note: 'Pas de bateau en vue sur l\'autre bord ? On peut y aller. Le bateau perd de la vitesse pendant un virement : il faut de la place.',
        st: Object.assign({ x: 250, y: 340, heading: 45, spd: 5.8, scan: 1 }, T(45, 5.8)) },
      { title: 'On annonce', short: 'Annonce', ord: 'Annoncer',
        why: 'tout le monde se met en position avant que la barre bouge',
        roles: [['bruno', 'lance la question.'], ['martin', 'a l\'écoute de génois en main, deux tours sur le ' + term('Winch', 'winch') + ', prêt à <b>choquer</b> puis à <b>border</b> la nouvelle écoute.'], ['thibaut', 'se place à l\'avant, près du mât, les mains libres, et surveille le génois.'], ['toi', 'tu réponds « Paré ! » quand tu es à ta place, les mains libres.']],
        said: [['bruno', 'Paré à virer ?'], ['martin', 'Paré !'], ['thibaut', 'Paré !'], ['bruno', 'On vire !']],
        st: Object.assign({ x: 250, y: 340, heading: 45, spd: 5.8 }, T(45, 5.8)) },
      { title: 'Bruno lofe', short: 'Bruno lofe', ord: 'Lofer',
        why: 'on remonte vers le vent pour amener l\'étrave dans son lit',
        roles: [['bruno', 'met la barre « dessous » : à la roue, il tourne vers le vent (côté ' + term('Au vent', 'au vent') + ') et l\'étrave remonte vers le vent. Il barre franchement, sans à-coups.'], ['martin', 'ne touche encore à rien : l\'écoute reste bordée.']],
        note: 'Le bateau ' + term('Lofer') + '. Regarde la zone morte (rouge) : le cap s\'en approche et le génois commence à ' + term('Faseyer') + '.',
        st: { x: 280, y: 305, heading: 20, spd: 5.0, boom: 6, genoa: 7, genoaFlap: true } },
      { title: 'L\'étrave passe dans le lit du vent', short: 'Face au vent', ord: 'Face au vent',
        why: 'cap 0 : le vent arrive pile de face, les voiles faseyent',
        roles: [['bruno', 'continue de lofer : l\'étrave passe pile face au vent (<b>cap 000°</b>, le vent vient du nord).'], ['marie', 'regarde la vitesse : il faut de l\'élan pour franchir la zone morte.']],
        note: 'Les voiles ne portent plus : elles <b>faseyent</b> et le bateau avance sur son erre (la vitesse qu\'il a gardée). Si l\'élan manque, on reste planté dans le vent : c\'est « manquer à virer ». Dans ce cas, on abat et on recommence.',
        st: { x: 300, y: 272, heading: 0, spd: 3.6, boom: 0, genoa: 4, mainFlap: true, genoaFlap: true } },
      { title: 'Génois : on choque, on borde', short: 'Génois : choquer puis border', ord: 'Choquer / border le génois',
        why: 'le génois change de côté avec l\'étrave',
        roles: [['martin', 'au winch, <b>choque</b> l\'ancienne écoute (côté tribord) pour laisser le génois passer de l\'autre côté du mât, puis <b>borde</b> la nouvelle écoute (côté bâbord) dès que le génois a passé.'], ['thibaut', 'à l\'avant, vérifie que le génois passe de l\'autre côté du mât sans s\'accrocher.'], ['toi', 'tu aides à la manivelle de winch si on te le demande.']],
        said: [['martin', 'Choque !'], ['martin', 'Borde !']],
        st: { x: 304, y: 243, heading: -10, spd: 2.8, boom: -3, genoa: -5, mainFlap: true, genoaFlap: true } },
      { title: 'La grande voile passe toute seule', short: 'La GV passe seule', ord: 'La GV passe seule',
        why: 'on ne touche pas l\'écoute de GV : la bôme traverse doucement',
        roles: [['bruno', 'continue d\'abattre légèrement : le vent vient maintenant de tribord.'], ['martin', 'ne touche <b>pas</b> à l\'écoute de GV. La bôme passe de l\'autre bord d\'elle-même, doucement, car on est près du vent.']],
        note: 'Le vent passe de bâbord à tribord : la GV et le génois sont maintenant du côté <b>sous le vent</b> (bâbord, à gauche). Garde la tête basse près de la bôme.',
        st: { x: 296, y: 212, heading: -30, spd: 3.0, boom: -16, genoa: -9, genoaFlap: true } },
      { title: 'On reprend de la vitesse', short: 'Reprendre la vitesse', ord: 'Reprendre de la vitesse',
        why: 'nouveau bord au près, tribord amures, voiles réglées',
        roles: [['bruno', 'abat un peu pour retrouver du <b>cap 315° au près</b> et de la vitesse.'], ['martin', 'borde le génois à fond au winch, puis règle la GV. Le bateau repart à plus de 5 nœuds.'], ['thibaut', 'à l\'avant, vérifie que le génois est bien dégagé.'], ['marie', 'note l\'heure et le nouveau cap.']],
        note: 'Voilà : on a changé d\'amure, de bâbord (cap 45°) à <b>tribord (cap 315°)</b>, en passant par le cap 0° (face au vent).',
        st: Object.assign({ x: 262, y: 175, heading: -45, spd: 5.6 }, T(-45, 5.6)) }
    ];
    {
      const b = api.section(root, 'Le virement de bord', { lead: 'Changer d\'amure en passant face au vent.' });
      api.say(b, 'bruno', 'Pour aller vers le vent, on ne peut pas viser droit dessus (' + term('Zone morte', 'la zone morte') + '). On remonte donc en zigzag : on ' + term('Louvoyer', 'louvoie') + '. À chaque changement de bord, on fait un ' + term('Virement de bord', 'virement de bord') + ' : l\'étrave traverse le lit du vent et on change d\'' + term('Amures', 'amures') + '.');
      api.say(b, 'bruno', 'Ici, le vent vient du nord. BiWi file au cap 45° (près, <b>bâbord amures</b>). Elle va virer vers le cap 315° (près, <b>tribord amures</b>). Suis les sept étapes et regarde le bateau : son cap passe bien par <b>0°</b>, et les voiles se retrouvent toujours du côté opposé au vent.');
      stepper(b, { label: 'Vue de dessus d\'un virement de bord : le bateau passe de bâbord amures cap 45 à tribord amures cap 315 en passant par le cap 0, face au vent du nord.', twd: 0, tws: TW, windLabel: 'Vent du nord · 12 nœuds', steps: tackSteps,
        base: { x: 250, y: 340, heading: 45, spd: 5.8, boom: 8, genoa: 10, gen: 1, mainFlap: false, genoaFlap: false, scan: 0 },
        extra(ctx, C, s, now) {
          if (s.scan > 0.01) {
            ctx.save(); ctx.globalAlpha = Math.min(1, s.scan) * 0.8; ctx.setLineDash([8, 8]); ctx.strokeStyle = C.accent; ctx.lineWidth = 3;
            ctx.beginPath(); ctx.arc(s.x, s.y, 135 + 8 * Math.sin(now / 250), 0, 7); ctx.stroke(); ctx.restore();
          }
        } });
      api.callout(b, 'retenir', 'Au virement, l\'étrave passe <b>dans le lit du vent</b> (ici cap 0°). Les voiles passent de l\'autre côté, toujours <b>sous le vent</b>. Le génois est géré à deux (choquer, border), la GV passe seule. Le bateau ralentit au milieu : il lui faut de l\'élan.');
      orderGame(b, { title: 'Mini-défi : remets les étapes dans l\'ordre', intro: 'Les cartes sont mélangées. Clique-les dans l\'ordre du virement de bord, de la première à la dernière.',
        items: tackSteps.map(s => ({ t: s.ord, why: s.why })) });
    }

    /* ======================================================
       3. L'EMPANNAGE
       ====================================================== */
    const gybeSteps = [
      { title: 'On borde la GV au centre', short: 'Border la GV au centre', ord: 'Border la GV au centre',
        why: 'la bôme n\'aura qu\'un petit trajet à faire, donc un coup moins violent',
        roles: [['martin', 'borde l\'écoute de grande voile pour ramener la bôme presque dans l\'axe du bateau.'], ['bruno', 'garde le cap, au grand largue.']],
        note: 'La bôme est encore bien ouverte : elle va traverser et le choc sera énorme. En bordant, on réduit son trajet. La zone rouge montre le <b>balayage de la bôme</b>.',
        st: Object.assign({ x: 215, y: 125, heading: 160, spd: 6.0, warn: 1 }, T(160, 6.0), { boom: 12 }) },
      { title: 'On annonce', short: 'Annonce', ord: 'Annoncer',
        why: 'chacun doit savoir que la bôme va traverser',
        roles: [['bruno', 'pose la question à tout l\'équipage.'], ['martin', 'est à l\'écoute de GV, prêt à la filer.'], ['thibaut', 'vérifie sa tête et ses mains.']],
        said: [['bruno', 'Paré à empanner ?'], ['martin', 'Paré !'], ['thibaut', 'Paré !'], ['toi', 'Paré !']],
        st: Object.assign({ x: 215, y: 125, heading: 160, spd: 6.0, warn: 1 }, T(160, 6.0), { boom: 12 }) },
      { title: 'Attention aux têtes', short: 'Baissez la tête', ord: 'Baissez la tête',
        why: 'la bôme balaie tout le cockpit',
        roles: [['bruno', 'annonce avant de barrer.'], ['marie', 'vérifie que personne n\'est dans la zone rouge de la bôme.'], ['toi', 'tu te baisses et tu ne te tiens pas à la bôme.']],
        said: [['bruno', 'Baissez la tête !'], ['bruno', 'On empanne !']],
        st: Object.assign({ x: 215, y: 125, heading: 160, spd: 6.0, warn: 1 }, T(160, 6.0), { boom: 12 }) },
      { title: 'Bruno abat doucement', short: 'Abattre doucement', ord: 'Abattre doucement',
        why: 'on s\'éloigne du vent jusqu\'au vent arrière',
        roles: [['bruno', '<b>abat</b> avec douceur jusqu\'au vent arrière (cap 180°, le vent vient pile de derrière). Pas de coup de barre.'], ['martin', 'garde l\'écoute en main.']],
        note: 'Le cap passe par <b>180°</b> : le vent est dans l\'axe. Le génois, masqué par la GV, se met à ' + term('Faseyer', 'faseyer') + '.',
        st: { x: 235, y: 175, heading: 180, spd: 6.2, boom: 8, genoa: 30, genoaFlap: true, warn: 1 } },
      { title: 'La bôme passe', short: 'La bôme traverse', ord: 'La bôme passe',
        why: 'le vent prend la GV de l\'autre côté',
        roles: [['bruno', 'abat encore un peu : le vent prend la GV de l\'autre côté et la bôme traverse. Il <b>contre-barre</b> aussitôt (il corrige pour arrêter la rotation du bateau).'], ['martin', 'accompagne l\'écoute sans la lâcher.']],
        note: 'On a changé d\'amure : le vent vient maintenant de <b>tribord</b>, GV et génois passent à bâbord. Ça claque, c\'est normal : c\'est pour ça qu\'on a bordé avant.',
        st: { x: 245, y: 225, heading: 192, spd: 6.0, boom: -10, genoa: -28, genoaFlap: true, warn: 1 } },
      { title: 'On choque la GV de l\'autre côté', short: 'Choquer la GV', ord: 'Choquer la GV',
        why: 'on ouvre la voile à son réglage de grand largue',
        roles: [['martin', '<b>choque</b> progressivement l\'écoute de GV jusqu\'au bon réglage du grand largue, puis règle le génois sur le nouveau bord au winch.'], ['thibaut', 'à l\'avant, surveille le génois et le roule si besoin.']],
        said: [['martin', 'Je choque !']],
        st: Object.assign({ x: 240, y: 275, heading: 200, spd: 6.0, warn: 0 }, T(200, 6.0)) },
      { title: 'On contrôle le cap', short: 'Contrôler le cap', ord: 'Contrôler le cap',
        why: 'la GV pousse vers le vent : on corrige tout de suite',
        roles: [['bruno', 'tient le cap <b>200°</b> et surveille le vent apparent : GV choquée et bateau gîté, l\'étrave veut remonter vers le vent. C\'est le début de l\'<b>auloffée</b> (le bateau remonte de lui-même vers le vent).'], ['marie', 'regarde autour : cargo, bateau, bouée.']],
        note: 'Empannage terminé : on est passé de <b>bâbord amures (cap 160°)</b> à <b>tribord amures (cap 200°)</b> en traversant le <b>180°</b> (vent arrière).',
        st: Object.assign({ x: 225, y: 320, heading: 200, spd: 6.1, warn: 0 }, T(200, 6.1)) }
    ];
    {
      const b = api.section(root, 'L\'empannage', { lead: 'Changer d\'amure vent arrière : la bôme traverse.' });
      api.say(b, 'bruno', 'L\'ennemi de l\'' + term('Empannage', 'empannage') + ', c\'est la bôme. Quand on passe vent arrière, le vent prend la grande voile de l\'autre côté et la bôme traverse le cockpit. Sans précaution, c\'est violent, et ça casse des têtes.');
      api.say(b, 'thibaut', 'Moi je trouve ça plus facile que le virement : on n\'a pas à passer le lit du vent, non ?');
      api.say(b, 'bruno', 'C\'est moins dur sur le bateau mais plus dangereux sur l\'équipage. Thibaut, tu vas vite apprendre : on borde, on annonce, on baisse la tête, et on abat doucement.');
      stepper(b, { label: 'Vue de dessus d\'un empannage : le bateau passe de bâbord amures cap 160 à tribord amures cap 200 en passant par le vent arrière, cap 180.', twd: 0, tws: TW, windLabel: 'Vent du nord · 12 nœuds', steps: gybeSteps, noTrail: false, noDead: true,
        base: { x: 215, y: 125, heading: 160, spd: 6.0, boom: 60, genoa: 60, gen: 1, mainFlap: false, genoaFlap: false, warn: 0 },
        extra(ctx, C, s) {
          if (s.warn > 0.02) {
            const m = mastPos(s, 0.8), r = 52;
            const a1 = (s.heading + 180 - 70 - 90) * D2R, a2 = (s.heading + 180 + 70 - 90) * D2R;
            ctx.save(); ctx.beginPath(); ctx.moveTo(m.x, m.y); ctx.arc(m.x, m.y, r, a1, a2); ctx.closePath();
            ctx.globalAlpha = 0.2 * Math.min(1, s.warn); ctx.fillStyle = C.babord; ctx.fill();
            ctx.globalAlpha = Math.min(1, s.warn); ctx.setLineDash([4, 4]); ctx.strokeStyle = C.babord; ctx.lineWidth = 1.5; ctx.stroke(); ctx.restore();
          }
        } });
      api.callout(b, 'attention', 'L\'<b>empannage involontaire</b> (le bateau empanne tout seul parce que le cap dérive au vent arrière et que personne ne l\'a annoncé) est l\'un des accidents les plus dangereux en voile : la bôme balaie le cockpit à pleine vitesse. Par vent arrière prolongé, on pose une <b>retenue de bôme</b> (une bosse qui bloque la bôme côté sous le vent) et on ne laisse jamais personne sous la trajectoire.');
      api.callout(b, 'retenir', 'Empannage : on <b>borde la GV avant</b>, on annonce, on <b>baisse la tête</b>, on <b>abat doucement</b> (le cap passe par 180°), la bôme traverse, on <b>choque</b> de l\'autre côté et on <b>contrôle le cap</b> (risque d\'auloffée).');
      orderGame(b, { title: 'Mini-défi : remets l\'empannage dans l\'ordre', intro: 'Mêmes règles que pour le virement. Le piège : ce qu\'on fait de la GV avant et après la traversée.',
        items: gybeSteps.map(s => ({ t: s.ord, why: s.why })) });
      virerOuEmpanner(b);
    }

    /* ======================================================
       4. LA PRISE DE RIS
       ====================================================== */
    function reefSvg(Hh, label, pct, bands) {
      const base = 110, mx = 18, wd = Hh * 0.86;
      const top = base - Hh;
      let bandLines = '';
      if (bands) [16, 32].forEach(d => { const y = base - d; bandLines += '<line x1="' + mx + '" y1="' + y + '" x2="' + (mx + (y - (base - 100)) * 0.86) + '" y2="' + y + '" stroke="var(--accent)" stroke-width="1.5" stroke-dasharray="4 3"/>'; });
      const folds = Hh < 100 ? '<path d="M' + mx + ' ' + base + ' q6 8 12 0 t12 0 t12 0 t12 0 t12 0 t12 0" fill="none" stroke="var(--accent)" stroke-width="3" stroke-linecap="round" transform="scale(' + Math.min(1.1, (wd / 72)) + ' 1)"/>' : '';
      return '<svg viewBox="0 0 120 130" role="img" aria-label="' + label + '"><line x1="' + mx + '" y1="6" x2="' + mx + '" y2="120" stroke="var(--ink)" stroke-width="3"/>' +
        '<line x1="' + mx + '" y1="' + base + '" x2="' + (mx + 90) + '" y2="' + base + '" stroke="var(--ink)" stroke-width="4"/>' +
        '<polygon points="' + (mx + 2) + ',' + top + ' ' + (mx + 2) + ',' + base + ' ' + (mx + wd) + ',' + base + '" fill="var(--card)" stroke="var(--ink)" stroke-width="2"/>' + bandLines + folds + '</svg>';
    }
    /* voilure conseillée selon la force Beaufort (api.sail.beaufort) */
    const rigs = {
      calme: { reef: 0, gen: 1, big: 'GV haute + génois complet', txt: 'Peu de vent : toute la toile pour avancer.' },
      appr: { reef: 0, gen: 1, big: 'GV haute + génois complet', txt: 'Toute la toile : c\'est le vent idéal pour apprendre. Surveille quand même la gîte.' },
      un: { reef: 1, gen: 0.8, big: '1 ris + génois un peu roulé', txt: 'On prend un ris et on roule un peu le génois. « On prend un ris quand on y pense. »' },
      deux: { reef: 2, gen: 0.6, big: '2 ris + génois très roulé', txt: 'Voilure très réduite. Un débutant reste au port.' },
      port: { reef: 2, gen: 0.4, big: 'On ne sort pas', txt: 'On ne sort pas avec ce vent. Si on y est déjà, on rentre au port.' }
    };
    const rigFor = f => f <= 2 ? rigs.calme : f <= 4 ? rigs.appr : f === 5 ? rigs.un : f === 6 ? rigs.deux : rigs.port;
    function githeSvg(heel, mh, gf) {
      const mt = 144 - 112 * mh, gt = 150 - 100 * gf;
      return '<svg viewBox="0 0 300 240" role="img" aria-label="BiWi vue de l\'arrière, gîte d\'environ ' + Math.round(heel) + ' degrés">' +
        '<line x1="150" y1="20" x2="150" y2="172" stroke="var(--line)" stroke-width="2" stroke-dasharray="4 5"/>' +
        '<g transform="rotate(' + heel.toFixed(1) + ' 150 172)">' +
        '<polygon points="150,' + gt + ' ' + (150 + 12 + 70 * gf) + ',150 150,150" fill="var(--paper)" stroke="var(--ink)" stroke-width="2" opacity=".75"/>' +
        '<line x1="150" y1="26" x2="150" y2="150" stroke="var(--ink)" stroke-width="4"/>' +
        '<polygon points="150,' + mt + ' 150,144 ' + (150 + 62) + ',148" fill="var(--card)" stroke="var(--ink)" stroke-width="2"/>' +
        '<path d="M92 150 L208 150 L196 178 Q150 200 104 178 Z" fill="var(--card)" stroke="var(--ink)" stroke-width="3"/></g>' +
        '<path d="M0 176 Q25 166 50 176 T100 176 T150 176 T200 176 T250 176 T300 176 V240 H0 Z" fill="var(--sea-deep)" opacity=".85"/></svg>';
    }
    function T2(hd, sp) { return Object.assign({ heading: hd, spd: sp }, trimmed(hd, sp, 18, 0)); }
    const reefSteps = [
      { title: 'On se met au bon plein', short: 'Bon plein', ord: 'Se mettre au bon plein',
        why: 'voiles dans l\'axe, moins de pression, bateau stable',
        roles: [['bruno', 'prend un cap <b>au bon plein</b> (ici 55° du vent). La GV porte moins et ce sera plus facile à descendre.'], ['marie', 'vérifie la météo et prévient qu\'on prend un ris.']],
        said: [['bruno', 'Paré à prendre un ris ?'], ['martin', 'Paré !']],
        st: Object.assign({}, T2(55, 6.0)) },
      { title: 'On choque l\'écoute de GV', short: 'Choquer l\'écoute', ord: 'Choquer l\'écoute de GV',
        why: 'sans tension, la voile peut descendre facilement',
        roles: [['martin', '<b>choque</b> l\'écoute de grande voile : la voile faseye, plus de force dedans.']],
        st: Object.assign({}, T2(55, 6.0), { boom: 48, mainFlap: true }) },
      { title: 'On reprend la balancine', short: 'Reprendre la balancine', ord: 'Reprendre la balancine',
        why: 'elle porte la bôme quand la voile ne la tient plus',
        roles: [['martin', 'reprend la <b>' + term('Balancine', 'balancine') + '</b> : le câble qui porte la bôme depuis le haut du mât.']],
        note: 'Quand la GV descend, la bôme ne doit pas tomber dans le cockpit : la balancine la retient.',
        st: Object.assign({}, T2(55, 6.0), { boom: 48, mainFlap: true, bal: 1 }) },
      { title: 'On choque la drisse de GV', short: 'Choquer la drisse', ord: 'Choquer la drisse',
        why: 'la voile descend jusqu\'à l\'œillet d\'amure du ris',
        roles: [['thibaut', 'au pied du mât, <b>choque la ' + term('Drisse', 'drisse') + '</b> de grande voile : la GV descend d\'une bande de ris.']],
        note: 'Regarde à droite : la voile descend le long du mât, l\'œillet d\'amure du ris arrive au niveau du bas du mât.',
        st: Object.assign({}, T2(55, 6.0), { boom: 48, mainFlap: true, bal: 1, hy: 150, slack: 1, fold: 0.5 }) },
      { title: 'On croche l\'œillet d\'amure', short: 'Crocher l\'œillet d\'amure', ord: 'Crocher l\'œillet d\'amure',
        why: 'le nouveau point d\'amure du ris est accroché au pied du mât',
        roles: [['thibaut', '<b>croche</b> l\'œillet d\'amure du ris sur le crochet du vit-de-mulet (au pied du mât).']],
        st: Object.assign({}, T2(55, 6.0), { boom: 48, mainFlap: true, bal: 1, hy: 150, slack: 1, fold: 0.5, hook: 1 }) },
      { title: 'On reprend la drisse', short: 'Reprendre la drisse', ord: 'Reprendre la drisse',
        why: 'l\'avant de la voile est retendu',
        roles: [['martin', '<b>reprend la drisse</b> au winch : l\'avant de la voile est de nouveau bien tendu.']],
        st: Object.assign({}, T2(55, 6.0), { boom: 48, mainFlap: true, bal: 1, hy: 150, slack: 0, fold: 0.7, hook: 1 }) },
      { title: 'On borde la bosse de ris', short: 'Border la bosse de ris', ord: 'Border la bosse de ris',
        why: 'l\'arrière de la voile est ramené sur la bôme',
        roles: [['thibaut', '<b>borde la bosse de ris</b> : cette bosse tire l\'œillet de chute vers la bôme, la voile en trop se replie le long de la bôme.']],
        st: Object.assign({}, T2(55, 6.0), { boom: 48, mainFlap: true, bal: 1, hy: 150, slack: 0, fold: 1, hook: 1 }) },
      { title: 'On re-borde l\'écoute', short: 'Re-border l\'écoute', ord: 'Re-border l\'écoute de GV',
        why: 'la voile réduite travaille et le bateau repart',
        roles: [['martin', '<b>re-borde l\'écoute de GV</b> : la voile réduite porte à nouveau.'], ['bruno', 'reprend le cap voulu.']],
        st: Object.assign({}, T2(55, 5.4), { bal: 1, hy: 150, slack: 0, fold: 1, hook: 1 }) },
      { title: 'On choque la balancine', short: 'Choquer la balancine', ord: 'Choquer la balancine',
        why: 'la balancine ne doit pas gêner la bôme en route',
        roles: [['martin', '<b>choque la balancine</b> : elle ne doit plus tenir la bôme (sinon elle ferait un mauvais creux dans la GV).']],
        note: 'Voilà, le ris est pris. La toile est réduite, le bateau gîte moins et avance dans son assiette.',
        st: Object.assign({}, T2(55, 5.4), { bal: 0, hy: 150, slack: 0, fold: 1, hook: 1 }) }
    ];
    {
      const b = api.section(root, 'La prise de ris', { lead: 'Réduire la grande voile quand le vent monte.' });
      api.say(b, 'bruno', 'Prendre un ' + term('Ris') + ', c\'est réduire la surface de la grande voile en la repliant sur la bôme. Le vent forcit, le bateau gîte trop, la barre devient dure : on <b>réduit</b>. Le bon moment, c\'est quand on <b>y pense</b> : à partir de <b>force 5</b>, ou même avant si le vent monte. Plus tôt on réduit, plus c\'est facile, et on peut toujours remonter la voile.');
      api.say(b, 'thibaut', 'Moi je veux garder toute la toile, ça va plus vite !');
      api.say(b, 'bruno', 'Pas si le bateau est trop couché : un bateau qui gîte trop va moins vite et devient dur à tenir. On y voit mieux avec le schéma.');
      const fig = (Hh, name, pct, bands) => h('figure', null, h('div', { html: reefSvg(Hh, 'GV ' + name, pct, bands) }), h('figcaption', null, h('b', null, name), 'surface ' + pct));
      b.append(h('div', { class: 'manoeuvres-reefs' }, fig(100, 'Pleine', '100 %', true), fig(84, '1 ris', '≈ 70 %', false), fig(68, '2 ris', '≈ 45 %', false)));
      api.say(b, 'bruno', 'BiWi a <b>deux bandes de ris</b> sur sa GV (les lignes pointillées du premier schéma). À chaque ris, on réduit la hauteur de la voile, et le tissu en trop se replie sur la bôme.');

      // curseur de vent
      const out = h('div', { class: 'manoeuvres-rig' });
      const svgBox = h('div');
      const range = h('input', { type: 'range', class: 'manoeuvres-range', min: '4', max: '33', value: '8', step: '1', 'aria-label': 'Force du vent en nœuds' });
      const readout = h('div', { class: 'mono', style: { fontSize: '1.15rem', fontWeight: '500' } });
      let keep = false;
      const keepBtn = h('button', { class: 'btn small', type: 'button', 'aria-pressed': 'false', 'on:click': () => { keep = !keep; keepBtn.setAttribute('aria-pressed', String(keep)); keepBtn.classList.toggle('on', keep); upd(); } }, 'Et si on gardait toute la toile ?');
      function upd() {
        const kn = +range.value, bf = S.beaufort(kn);
        const r = rigFor(bf.force);
        const mh = keep ? 1 : [1, 0.83, 0.67][r.reef], gf = keep ? 1 : r.gen;
        const area = keep ? 1 : 0.55 * [1, 0.7, 0.45][r.reef] + 0.45 * r.gen;
        const heel = Math.min(55, 0.06 * kn * kn * area);
        const cmt = heel < 10 ? 'presque à plat' : heel < 20 ? 'gîte normale, le bateau est dans son assiette' : heel < 30 ? 'beaucoup : inconfortable, on réduit' : 'trop : barre dure, risque d\'auloffée, il faut réduire tout de suite';
        readout.textContent = kn + ' nœuds · force ' + bf.force + ' · ' + bf.nom;
        out.innerHTML = '';
        out.append(h('span', { class: 'eyebrow' }, 'Voilure conseillée'), h('span', { class: 'big' }, keep ? 'On garde tout : GV pleine + génois complet' : r.big),
          h('p', null, keep ? 'Voilà ce que donne toute la toile ' + (bf.force >= 5 ? 'avec ce vent : le bateau est couché, ce n\'est plus de la voile, c\'est du subi.' : 'avec ce vent : c\'est encore raisonnable.') : r.txt),
          h('p', { class: 'mono' }, 'Mer : ' + bf.mer.toLowerCase()),
          h('p', { class: 'manoeuvres-note' }, 'Repères : force 3 à 4 pour apprendre ; force 5, un ris ; force 6, deux ris et un débutant reste au port ; force 7 et plus, on ne sort pas.'),
          h('p', null, h('b', null, 'Gîte ≈ ' + Math.round(heel) + '° '), '(' + cmt + ')'));
        svgBox.innerHTML = githeSvg(heel, mh, gf);
        svgBox.firstChild.setAttribute('role', 'img');
      }
      range.addEventListener('input', upd);
      const box = h('div', { class: 'panel', style: { display: 'flex', flexDirection: 'column', gap: '10px' } },
        h('h3', { style: { fontSize: '1.4rem', textTransform: 'uppercase' } }, 'Quelle voilure pour quel vent ?'),
        h('label', null, 'Vent réel : ', readout), range, h('div', { class: 'manoeuvres-gite' }, svgBox, out), h('div', null, keepBtn));
      b.append(box); upd();

      api.callout(b, 'retenir', 'On prend un ris <b>quand on y pense</b>, pas quand c\'est trop tard : <b>force 5</b>, un ris ; <b>force 6</b>, deux ris (et un débutant reste au port). La manœuvre pas à pas est juste en dessous, pour aller plus loin.');
      const plusRis = h('details', { class: 'plus' }, h('summary', null, 'Pour aller plus loin : la manœuvre de prise de ris, pas à pas'));
      b.append(plusRis);
      api.say(plusRis, 'bruno', 'Maintenant, la manœuvre. On la fait <b>à l\'arrêt dans le vent</b> ou, comme ici, au <b>bon plein</b> : voilure peu chargée, bateau stable. À droite de l\'écran, tu vois la <b>voile de profil</b> et la manœuvre de la drisse.');
      stepper(plusRis, { label: 'Vue de dessus de BiWi au bon plein, avec à droite la grande voile de profil : prise d\'un ris en neuf étapes.', twd: 0, tws: 18, windLabel: 'Vent du nord · 18 nœuds', scale: 0.7, noDead: true, noTrail: true, steps: reefSteps,
        base: { x: 140, y: 235, heading: 55, spd: 6.0, boom: 12, genoa: 14, gen: 1, mainFlap: false, genoaFlap: false, hy: 110, slack: 0, fold: 0, hook: 0, bal: 0 },
        extra(ctx, C, s) {
          const mx = 400, by = 330, top = 100;
          ctx.save();
          ctx.lineCap = 'round'; ctx.lineJoin = 'round';
          // balancine
          ctx.lineWidth = 2.5;
          ctx.strokeStyle = s.bal > 0.5 ? C.accent : C.inkSoft; ctx.setLineDash(s.bal > 0.5 ? [] : [5, 6]);
          ctx.beginPath(); ctx.moveTo(mx, top); ctx.lineTo(mx + 120 + (s.hy - 110) * 0.5, by); ctx.stroke(); ctx.setLineDash([]);
          // voile
          const hy = s.hy, cx = mx + (by - hy) * 0.5;
          ctx.fillStyle = C.card; ctx.strokeStyle = C.ink; ctx.lineWidth = 2;
          ctx.beginPath(); ctx.moveTo(mx + 3, hy);
          if (s.slack > 0.01) { for (let i = 1; i <= 8; i++) { const yy = hy + (by - hy) * i / 8; ctx.lineTo(mx + 3 + Math.sin(i * 1.7) * 6 * s.slack, yy); } }
          else ctx.lineTo(mx + 3, by);
          ctx.lineTo(cx, by); ctx.closePath(); ctx.fill(); ctx.stroke();
          // pli de ris le long de la bôme
          if (s.fold > 0.02) {
            ctx.strokeStyle = C.accent; ctx.lineWidth = 3; ctx.beginPath();
            const n = 7, len = (cx - mx);
            for (let i = 0; i <= n; i++) { const xx = mx + 4 + len * i / n; const yy = by - 3 + (i % 2 ? 7 : 1) * s.fold; i ? ctx.lineTo(xx, yy) : ctx.moveTo(xx, yy); }
            ctx.stroke();
          }
          // mât et bôme
          ctx.strokeStyle = C.ink; ctx.lineWidth = 5; ctx.beginPath(); ctx.moveTo(mx, top - 8); ctx.lineTo(mx, by + 8); ctx.stroke();
          ctx.lineWidth = 5; ctx.beginPath(); ctx.moveTo(mx, by); ctx.lineTo(mx + 125, by); ctx.stroke();
          // drisse
          ctx.strokeStyle = C.inkSoft; ctx.lineWidth = 1.5; ctx.setLineDash([3, 4]); ctx.beginPath(); ctx.moveTo(mx + 6, top); ctx.lineTo(mx + 6, hy); ctx.stroke(); ctx.setLineDash([]);
          // œillet d'amure
          const oy = 290 + (hy - 110);
          ctx.fillStyle = s.hook > 0.5 ? C.yellow : C.card; ctx.strokeStyle = C.ink; ctx.lineWidth = 2.5;
          const ox = s.hook > 0.5 ? mx + 3 : mx + 3, oyy = s.hook > 0.5 ? by - 2 : Math.min(oy, by + 40);
          ctx.beginPath(); ctx.arc(ox, oyy, 7, 0, 7); ctx.fill(); ctx.stroke();
          ctx.fillStyle = C.ink; ctx.font = '700 ' + ctx.__fp(15) + 'px "Barlow Condensed", sans-serif'; ctx.textAlign = 'left';
          ctx.fillText('œillet d\'amure', mx + 14, by + 28);
          ctx.fillText('balancine', mx + 36, top + 18);
          ctx.restore();
        } });
      api.callout(plusRis, 'retenir', 'Ordre du ris : <b>bon plein</b> → <b>choquer l\'écoute</b> de GV → <b>reprendre la balancine</b> → <b>choquer la drisse</b> → <b>crocher l\'œillet d\'amure</b> → <b>reprendre la drisse</b> → <b>border la bosse de ris</b> → <b>re-border l\'écoute</b> → <b>choquer la balancine</b>. Et surtout : on prend un ris <b>quand on y pense</b>, pas quand c\'est trop tard.');
      orderGame(plusRis, { title: 'Mini-défi : l\'ordre du ris', intro: 'Neuf gestes, un seul bon ordre. Clique dans l\'ordre de la manœuvre.',
        items: reefSteps.map(s => ({ t: s.ord, why: s.why })) });
    }

    /* ======================================================
       5. ENVOYER LE SPI
       ====================================================== */
    const T3 = (hd, sp) => Object.assign({ heading: hd, spd: sp }, trimmed(hd, sp, TW, 0));
    const spiSteps = [
      { title: 'On prépare tout', short: 'Préparer', ord: 'Préparer',
        why: 'avant de hisser, tout doit être passé dans le bon sens',
        roles: [['thibaut', 'à l\'avant, installe le <b>tangon</b> côté <b>au vent</b> (bâbord ici, puisque le vent vient de bâbord) et vérifie que bras, écoute et drisse sont bien passés, sans croisement.'], ['martin', 'prépare l\'écoute et le bras au winch.'], ['bruno', 'prévient l\'équipage et garde le cap.']],
        said: [['bruno', 'Paré à envoyer le spi ?'], ['thibaut', 'Paré !']],
        note: 'Le tangon est perpendiculaire au <b>vent apparent</b> (il bouge avec lui) : c\'est ce qu\'on voit à l\'écran.',
        st: Object.assign({ x: 170, y: 125, tang: 1 }, T3(115, 6.5)) },
      { title: 'On abat au grand largue', short: 'Abattre au grand largue', ord: 'Abattre au grand largue',
        why: 'le spi se gonfle mal au près ou au travers',
        roles: [['bruno', '<b>abat</b> jusqu\'au grand largue (ici cap 150°) : c\'est l\'allure où le spi marche bien.'], ['martin', 'choque la GV et le génois à leur réglage de portant.']],
        st: Object.assign({ x: 195, y: 155, tang: 1 }, T3(150, 6.6)) },
      { title: 'On envoie la drisse, vite', short: 'Envoyer la drisse', ord: 'Envoyer la drisse',
        why: 'on hisse vite pour que la voile ne se mette pas en torche',
        roles: [['thibaut', '<b>hisse la drisse vite</b>, d\'un trait, au pied du mât : le spi sort de sa chaussette ou de son sac.'], ['bruno', 'tient le cap.']],
        note: 'Pour l\'instant, le spi n\'est pas gonflé : il ' + term('Faseyer', 'faseye') + ' devant le bateau.',
        st: Object.assign({ x: 225, y: 195, tang: 1, hoist: 1, fill: 0 }, T3(150, 6.6)) },
      { title: 'On borde le bras, puis l\'écoute', short: 'Border bras puis écoute', ord: 'Border le bras puis l\'écoute',
        why: 'on place d\'abord le tangon (bras), puis on règle la voile (écoute)',
        roles: [['martin', '<b>borde le bras</b> : le tangon est tiré vers l\'avant, perpendiculaire au vent apparent. Puis il <b>borde l\'écoute</b> jusqu\'à ce que la voile soit gonflée.'], ['toi', 'tu aides au winch et tu regardes le bord d\'attaque du spi : s\'il rentre, il faut <b>border</b> l\'écoute.']],
        said: [['bruno', 'Borde !']],
        note: 'Réglage : on <b>choque</b> l\'écoute jusqu\'à ce que le bord d\'attaque commence à rentrer, puis on <b>borde</b> un peu pour qu\'il se redresse.',
        st: Object.assign({ x: 255, y: 240, tang: 1, hoist: 1, fill: 1 }, T3(150, 7.6)) },
      { title: 'On roule le génois', short: 'Rouler le génois', ord: 'Rouler le génois',
        why: 'il est masqué par le spi et ne sert plus à rien',
        roles: [['thibaut', '<b>roule le génois</b> sur son enrouleur : il ne sert plus, la GV et le spi suffisent.']],
        st: Object.assign({ x: 285, y: 285, tang: 1, hoist: 1, fill: 1, gen: 0 }, T3(150, 7.6)) },
      { title: 'L\'affalage', short: 'Affaler', ord: 'Affaler',
        why: 'on rentre le spi derrière la GV, à l\'abri',
        roles: [['bruno', 'annonce, puis garde le cap.'], ['thibaut', 'dérouler le génois, détacher le tangon, <b>affaler</b> : on rentre le spi <b>sous le vent, derrière la GV</b> (à l\'abri), en choquant la drisse doucement pendant que le spi est ramené.'], ['martin', '<b>choque</b> le bras en grand ; on récupère le spi par l\'écoute.']],
        said: [['bruno', 'Paré à affaler ?'], ['thibaut', 'Paré !'], ['bruno', 'Affale !']],
        st: Object.assign({ x: 310, y: 325, tang: 0, hoist: 0.3, fill: 0, lee: 1, gen: 1 }, T3(150, 6.4)) }
    ];
    {
      const b0 = api.section(root, 'Envoyer le spi', { lead: 'Pour aller plus loin : pas indispensable pour ta première sortie.' });
      const b = h('details', { class: 'plus' }, h('summary', null, 'Pour aller plus loin : envoyer le spi'));
      b0.append(b);
      api.say(b, 'bruno', 'Le ' + term('Spinnaker', 'spi') + ' est une grande voile légère, ronde, qu\'on hisse devant le bateau quand le vent vient de l\'arrière : du <b>largue</b> au <b>vent arrière</b>. Elle tire le bateau en avant, là où le génois n\'est plus efficace. On la tient avec un <b>' + term('Tangon', 'tangon') + '</b>, un tube qui pointe côté <b>au vent</b>, <b>perpendiculaire au vent apparent</b>.');
      api.say(b, 'marie', 'Le spi se prépare à l\'avance, avec soin. La manœuvre est simple si chacun fait son geste au bon moment.');
      stepper(b, { label: 'Vue de dessus de BiWi au grand largue avec le spi : préparation, abattre, envoi de la drisse, bras et écoute, génois roulé, affalage.', twd: 0, tws: TW, windLabel: 'Vent du nord · 12 nœuds', steps: spiSteps, noDead: true, noTrail: false, scale: 0.8,
        base: { x: 170, y: 125, heading: 115, spd: 6.5, boom: 40, genoa: 40, gen: 1, mainFlap: false, genoaFlap: false, tang: 0, hoist: 0, fill: 0, lee: 0 },
        extra(ctx, C, s, now) {
          const sc = 0.8, ap = S.apparent(s.spd, s.heading, TW, 0);
          const ws = ap.awa < 0 ? -1 : 1;
          const th = (ap.awa < 0 ? ap.awa + 90 : ap.awa - 90) * D2R;
          ctx.save(); ctx.translate(s.x, s.y); ctx.rotate(s.heading * D2R); ctx.scale(sc, sc);
          const M = { x: 0, y: -16 }, L = 46;
          const Tw = { x: M.x + L * Math.sin(th), y: M.y - L * Math.cos(th) };
          const Cl = { x: -ws * 34, y: -4 };
          if (s.hoist > 0.05) {
            const hs = 0.25 + 0.75 * Math.min(1, s.hoist), lee = s.lee || 0;
            const tr = p => ({ x: M.x + (p.x - M.x) * hs * (1 - 0.6 * lee) + (-ws) * 16 * lee, y: M.y + (p.y - M.y) * hs * (1 - 0.6 * lee) + 22 * lee });
            const a = tr(Tw), c = tr(Cl);
            const fillK = Math.max(0, Math.min(1, s.fill));
            const wob = fillK < 0.5 ? Math.sin(now / 90) * 9 + Math.sin(now / 53) * 5 : 0;
            const fwd = (30 + 55 * fillK) * hs * (1 - 0.5 * lee);
            const mid = { x: (a.x + c.x) / 2 + wob, y: Math.min(a.y, c.y) - fwd + Math.abs(wob) * 0.3 };
            ctx.globalAlpha = 0.6; ctx.fillStyle = C.accent;
            ctx.beginPath(); ctx.moveTo(a.x, a.y); ctx.quadraticCurveTo(mid.x, mid.y - fwd * 0.35, c.x, c.y); ctx.quadraticCurveTo((a.x + c.x) / 2, (a.y + c.y) / 2 + 4, a.x, a.y); ctx.fill();
            ctx.globalAlpha = 1; ctx.strokeStyle = C.accent; ctx.lineWidth = 2 / sc; ctx.stroke();
            // écoute du spi
            ctx.strokeStyle = C.ink; ctx.lineWidth = 1.3 / sc; ctx.beginPath(); ctx.moveTo(c.x, c.y); ctx.lineTo(-ws * 14, 44); ctx.stroke(); // vers la hanche sous le vent
          }
          if (s.tang > 0.5) {
            ctx.strokeStyle = C.ink; ctx.lineWidth = 4 / sc; ctx.lineCap = 'round';
            ctx.beginPath(); ctx.moveTo(M.x, M.y); ctx.lineTo(Tw.x, Tw.y); ctx.stroke();
            ctx.lineWidth = 1.3 / sc; ctx.beginPath(); ctx.moveTo(Tw.x, Tw.y); ctx.lineTo(ws * 6, 36); ctx.stroke(); // bras
            ctx.fillStyle = C.yellow; ctx.beginPath(); ctx.arc(Tw.x, Tw.y, 3.5 / sc * 1.3, 0, 7); ctx.fill();
          }
          ctx.restore();
          if (s.tang > 0.5) { ctx.save(); ctx.font = '700 ' + ctx.__fp(15) + 'px "Barlow Condensed", sans-serif'; ctx.fillStyle = C.ink; ctx.fillText('tangon (côté vent)', Math.max(10, s.x - 150), Math.max(100, s.y - 70)); ctx.restore(); }
        } });
      api.callout(b, 'retenir', 'Le spi sert aux allures <b>portantes</b> (du largue au vent arrière). Tangon côté <b>au vent</b>, perpendiculaire au vent apparent. Pour l\'envoyer : <b>préparer</b> → <b>abattre</b> au grand largue → <b>drisse</b> vite → <b>bras</b> puis <b>écoute</b> → <b>rouler le génois</b>. On affale <b>sous le vent, derrière la GV</b>.');
      api.callout(b, 'attention', 'Quand on débute, on <b>n\'envoie pas le spi par vent fort</b> (à partir de force 4 environ) : une voile aussi grande et mal gérée peut coucher le bateau (auloffée) ou se déchirer. Dans le doute, on s\'en tient à la GV et au génois, bien réglés.');
    }

    /* ======================================================
       6. QUIZ
       ====================================================== */
    {
      const b = api.section(root, 'Quiz', { lead: 'Vérifie ce que tu as retenu.' });
      api.quiz(b, 'manoeuvres');
    }

    /* ---------- boucle d'animation ---------- */
    function tick(now) {
      if (!alive) return;
      raf = requestAnimationFrame(tick);
      for (const p of players) p.frame(now);
    }
    raf = requestAnimationFrame(tick);

    return () => {
      alive = false;
      cancelAnimationFrame(raf);
      timers.forEach(clearTimeout); timers.clear();
      roList.forEach(r => r.disconnect()); roList.length = 0;
      players.length = 0;
    };
  }
});
})();
