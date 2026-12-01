/* Module 1 — Le bateau (guide : Bruno) */
(function () {
'use strict';
CSLH.registerModule({
  id: 'bateau',
  render(root, api) {
    const h = api.h, t = api.term;
    const timers = [];
    const offs = [];
    const later = (fn, ms) => { const id = setTimeout(fn, ms); timers.push(id); return id; };
    const shuffle = a => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
    const rnd = (a, b) => a + Math.random() * (b - a);

    /* ------------------------------------------------------------------ styles */
    if (!document.getElementById('bateau-style')) {
      const st = document.createElement('style');
      st.id = 'bateau-style';
      st.textContent = `
.bateau-id{display:grid;grid-template-columns:repeat(auto-fit,minmax(150px,1fr));gap:10px}
.bateau-id>div{background:var(--card);border:1px solid var(--line);border-top:4px solid var(--accent);border-radius:var(--radius);padding:10px 12px}
.bateau-id small{display:block;font-family:var(--f-display);font-weight:600;font-size:.78rem;text-transform:uppercase;letter-spacing:.1em;color:var(--accent)}
.bateau-id b{font-family:var(--f-display);font-size:1.45rem;line-height:1.1;display:block}
.bateau-id span{font-size:.9rem;color:var(--ink-soft);line-height:1.3;display:block}
.bateau-bt{display:block;width:100%;max-width:440px;height:auto;margin:0 auto}
.bateau-split{display:grid;grid-template-columns:minmax(0,1.9fr) minmax(250px,1fr);gap:14px;align-items:start}
@media (max-width:820px){.bateau-split{grid-template-columns:minmax(0,1fr)}}
.bateau-frame{border:1px solid var(--line);border-radius:var(--radius);overflow:auto;background:var(--paper);-webkit-overflow-scrolling:touch}
.bateau-frame svg{display:block;width:100%;height:auto}
.bateau-frame.zoom svg{width:220%}
.bateau-frame.zoom{max-height:520px}
.bateau-fiche,.bateau-findbox{background:var(--card);border:2px solid var(--ink);border-radius:var(--radius);padding:14px;display:flex;flex-direction:column;gap:9px;min-width:0}
.bateau-fiche h3{font-size:1.55rem;text-transform:uppercase;display:flex;gap:10px;align-items:center}
.bateau-fiche h3 i{font-style:normal;font-family:var(--f-mono);font-size:.95rem;background:var(--accent);color:var(--accent-ink);border-radius:50%;min-width:30px;height:30px;display:grid;place-items:center;flex:none}
.bateau-fiche .lab{font-family:var(--f-display);font-weight:700;text-transform:uppercase;letter-spacing:.09em;font-size:.82rem;color:var(--accent);display:block}
.bateau-fiche p{max-width:60ch}
.bateau-fiche .who{display:grid;grid-template-columns:36px 1fr;gap:10px;align-items:center;background:var(--sea);border-radius:var(--radius);padding:8px 10px}
.bateau-fiche .empty{color:var(--ink-soft)}
.bateau-count{font-family:var(--f-mono);font-size:.82rem;color:var(--ink-soft)}
.bateau-hud{font-size:.88rem;color:var(--ink-soft)}
.bateau-ask{font-family:var(--f-display);font-size:1.5rem;line-height:1.15}
.bateau-ask b{color:var(--accent);text-transform:uppercase}
.bateau-fb{min-height:3.1em}
.bateau-fb.ok{color:var(--tribord)}
.bateau-fb.ko{color:var(--babord)}
.bateau-fb b{font-weight:700}
.bateau-svg{background:var(--paper)}
.bateau-svg text{font-family:var(--f-display)}
.bateau-hot{cursor:pointer;outline:none}
.bateau-hot .hit{fill:rgba(0,0,0,0);r:25px}
.bateau-hot .dot{fill:var(--accent);stroke:var(--card);stroke-width:2.5;r:15px;transition:fill .15s}
.bateau-hot .ring{fill:none;stroke:var(--accent);stroke-width:2.5;r:15px;transform-box:fill-box;transform-origin:center;animation:bateau-pulse 1.9s ease-out infinite;pointer-events:none}
.bateau-hot text{fill:var(--accent-ink);font-family:var(--f-mono);font-weight:700;font-size:16px;text-anchor:middle;dominant-baseline:central;pointer-events:none}
.bateau-hot.is-seen .dot{fill:var(--ink)}
.bateau-hot.is-seen .ring,.bateau-svg.find .bateau-hot .ring{display:none}
.bateau-hot.is-sel .dot{fill:var(--accent);stroke:var(--ink);stroke-width:4}
.bateau-hot.is-ok .dot{fill:var(--tribord);stroke:var(--ink);stroke-width:3}
.bateau-hot.is-ko .dot{fill:var(--babord);stroke:var(--ink);stroke-width:3}
.bateau-hot:focus-visible .dot{stroke:var(--ink);stroke-width:4}
.bateau-hot:hover .dot{stroke:var(--ink)}
.bateau-lead{stroke:var(--ink);stroke-width:1.5;stroke-dasharray:4 3;pointer-events:none}
.bateau-anchor{fill:var(--accent);stroke:var(--card);stroke-width:1.5;pointer-events:none}
@keyframes bateau-pulse{0%{transform:scale(1);opacity:.75}100%{transform:scale(2.1);opacity:0}}
.bateau-svg [data-part]:not(.bateau-hot){cursor:pointer}
.bateau-svg .is-sel :is(path,line,polyline,rect,ellipse,circle):not(.bateau-hitl){stroke:var(--accent);stroke-width:3.5}
.bateau-svg .is-ok :is(path,line,polyline,rect,ellipse,circle):not(.bateau-hitl){stroke:var(--tribord);stroke-width:4.5}
.bateau-svg .is-ko :is(path,line,polyline,rect,ellipse,circle):not(.bateau-hitl){stroke:var(--babord);stroke-width:4.5}
@media (max-width:640px){
  .bateau-hot .hit{r:34px}.bateau-hot .dot,.bateau-hot .ring{r:21px}.bateau-hot text{font-size:21px}
}
.bateau-tabs{display:flex;gap:8px;flex-wrap:wrap}
.bateau-q{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:8px}
.bateau-q .btn{text-align:left;border-radius:var(--radius);min-height:48px;font-weight:600;border-width:2px}
.bateau-q .btn.ok{border-color:var(--tribord);background:color-mix(in srgb,var(--tribord) 18%,var(--card));color:var(--ink)}
.bateau-q .btn.ko{border-color:var(--babord);background:color-mix(in srgb,var(--babord) 16%,var(--card));color:var(--ink)}
@media (max-width:420px){.bateau-q{grid-template-columns:minmax(0,1fr)}}
.bateau-tri{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:12px}
.bateau-col{background:var(--card);border:2px solid var(--line);border-radius:var(--radius);padding:10px;display:flex;flex-direction:column;gap:8px;min-width:0}
.bateau-col.dormant{border-top:6px solid var(--c-bruno)}
.bateau-col.courant{border-top:6px solid var(--c-martin)}
.bateau-col .place{white-space:normal;text-align:center;line-height:1.15}
.bateau-col small{color:var(--ink-soft);line-height:1.3}
.bateau-col .liste{display:flex;flex-wrap:wrap;gap:6px;min-height:36px;align-content:flex-start}
.bateau-pool{display:flex;flex-wrap:wrap;gap:8px;padding:10px;border:2px dashed var(--line);border-radius:var(--radius);min-height:58px}
.bateau-tag{border:2px solid var(--ink);background:var(--card);color:var(--ink);border-radius:999px;padding:6px 14px;font-weight:700;min-height:44px;cursor:pointer;font-size:1rem}
.bateau-tag.on{background:var(--ink);color:var(--paper)}
.bateau-tag.ko{border-color:var(--babord);background:color-mix(in srgb,var(--babord) 18%,var(--card));color:var(--ink);animation:bateau-shake .4s}
.bateau-tag.ok{border-color:var(--tribord);background:color-mix(in srgb,var(--tribord) 14%,var(--card));cursor:default;min-height:36px;padding:3px 12px;font-size:.92rem}
@keyframes bateau-shake{20%{transform:translateX(-6px)}40%{transform:translateX(6px)}60%{transform:translateX(-4px)}80%{transform:translateX(4px)}}
@media (max-width:480px){.bateau-tri{grid-template-columns:minmax(0,1fr)}}
.bateau-sails{display:grid;grid-template-columns:repeat(auto-fit,minmax(200px,1fr));gap:10px}
.bateau-sails>div{background:var(--card);border:1px solid var(--line);border-radius:var(--radius);padding:10px 12px}
.bateau-sails b{font-family:var(--f-display);font-size:1.25rem;text-transform:uppercase;display:block}
.bateau-sails span{font-size:.92rem;color:var(--ink-soft);line-height:1.35;display:block}
.bateau-sails em{font-style:normal;font-family:var(--f-mono);font-size:.78rem;color:var(--accent)}
.bateau-sec-note{font-size:.85rem;color:var(--ink-soft)}
.bateau-svg.ess .adv{display:none}
.bateau-fiche .chip,.bateau-lh .btn{min-height:44px}
.bateau-oneline{font-family:var(--f-display);font-size:1.15rem;margin:0}
.bateau-gd{display:flex;flex-direction:column;gap:10px}
.bateau-gd .row2{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:8px}
.bateau-gd .btn{min-height:48px;font-weight:600}
.bateau-gd .btn.ok{border-color:var(--tribord);background:color-mix(in srgb,var(--tribord) 18%,var(--card));color:var(--ink)}
.bateau-gd .btn.ko{border-color:var(--babord);background:color-mix(in srgb,var(--babord) 16%,var(--card));color:var(--ink)}
`;
      document.head.appendChild(st);
    }

    /* ------------------------------------------------------------------ données : parties du bateau */
    /* hs = position du point cliquable, an = point d'ancrage sur la pièce (trait de repère) */
    const PARTS = [
      { id: 'gv', name: 'Grande voile (GV)', hs: [320, 255],
        def: 'La grande voile (GV) est la voile triangulaire placée derrière le mât. Son bord avant est accroché au mât, son bord du bas à la bôme.',
        role: 'C\'est la voile principale de BiWi : elle pousse le bateau et l\'équilibre. On la règle avec l\'écoute de grande voile, et on la réduit avec les ris quand le vent forcit.',
        who: ['bruno', 'Bruno la règle tout en barrant : l\'écoute de GV est à portée de sa main.'] },
      { id: 'latte', name: 'Latte', hs: [372, 150],
        def: 'Une latte est une baguette souple glissée dans une poche de la voile, près de la chute (le bord arrière).',
        role: 'Elle soutient le bord arrière de la voile : sans latte, la chute se creuserait vers l\'intérieur. Avec elles, la voile garde sa forme et gagne un peu de surface.',
        who: ['thibaut', 'Thibaut en a oublié une dans le coffre un jour. Maintenant, on les compte avant de hisser.'] },
      { id: 'ris', name: 'Bande de ris', hs: [385, 232],
        def: 'Une bande de ris est un renfort cousu en travers de la grande voile, avec un œillet à chaque bout. BiWi en a deux.',
        role: 'Quand le vent forcit, on abaisse la voile jusqu\'à une bande de ris et on l\'attache : la voile devient plus petite et le bateau moins couché.',
        who: ['bruno', 'Bruno décide quand « on prend un ris ». Martin et Thibaut le font au pied du mât.'] },
      { id: 'mat', name: 'Mât', hs: [470, 78],
        def: 'Le mât est le grand tube en aluminium planté au milieu du bateau. Il porte les voiles en hauteur.',
        role: 'Il tient debout grâce au gréement dormant : étai, pataras et haubans. Au sommet, la girouette indique d\'où vient le vent.',
        who: ['bruno', 'Bruno inspecte le mât et son gréement avant chaque sortie.'] },
      { id: 'spreader', name: 'Barre de flèche', hs: [430, 125], an: [459, 134],
        def: 'Les barres de flèche sont de courtes barres horizontales fixées sur le mât, à mi-hauteur. Les haubans passent par leur extrémité.',
        role: 'Elles écartent les haubans du mât pour mieux le retenir sur les côtés, comme des bras qui l\'étayent.',
        who: ['bruno', 'Personne n\'y touche en route. Bruno les contrôle au port, quand quelqu\'un monte au mât.'] },
      { id: 'hauban', name: 'Hauban', hs: [425, 192], an: [448, 190],
        def: 'Un hauban est un câble en inox qui relie le haut du mât au bord du bateau, de chaque côté.',
        role: 'Il empêche le mât de tomber sur le côté, surtout quand BiWi gîte. C\'est du gréement dormant : on ne le manœuvre pas en navigation.',
        who: ['bruno', 'Bruno règle leur tension au port, avec des ridoirs.'] },
      { id: 'etai', name: 'Étai', hs: [655, 205], an: [609, 213],
        def: 'L\'étai est le câble qui va du haut du mât jusqu\'à l\'étrave (l\'avant).',
        role: 'Il retient le mât côté avant. Sur BiWi, le génois est enroulé autour de l\'étai grâce à un enrouleur.',
        who: ['thibaut', 'Thibaut, à l\'avant, surveille l\'enrouleur quand on déroule ou qu\'on enroule le génois.'] },
      { id: 'pataras', name: 'Pataras', hs: [235, 185], an: [288, 205],
        def: 'Le pataras est le câble qui va du haut du mât jusqu\'à l\'arrière du bateau.',
        role: 'Il retient le mât côté arrière. En le tendant, on tend aussi l\'étai : cela change la forme des voiles.',
        who: ['bruno', 'Bruno le règle (souvent avec un palan) selon la force du vent.'] },
      { id: 'bome', name: 'Bôme', hs: [345, 313], an: [345, 284],
        def: 'La bôme est la barre horizontale fixée au mât, qui tient le bas de la grande voile.',
        role: 'Elle permet d\'orienter la voile : l\'écoute de GV la retient. Elle passe au-dessus du cockpit quand on change de bord : baisse la tête !',
        who: ['martin', 'Martin le répète à chaque manœuvre : « Attention à la bôme ! »'] },
      { id: 'genois', name: 'Génois', hs: [545, 268],
        def: 'Le génois est la voile triangulaire de l\'avant. Il est accroché à l\'étai et déborde derrière le mât. Sur BiWi, il s\'enroule sur lui-même.',
        role: 'Il donne beaucoup de puissance, surtout au près. On règle sa surface en l\'enroulant plus ou moins, et son angle avec ses deux écoutes.',
        who: ['martin', 'Martin est au winch : il borde l\'écoute de génois, du côté sous le vent.'] },
      { id: 'roof', name: 'Roof (rouf)', hs: [507, 352],
        def: 'Le roof est la partie surélevée du pont qui forme le toit de la cabine. Les hublots y laissent entrer la lumière.',
        role: 'Il abrite la cabine : couchettes, cuisine, table à cartes. La descente, à l\'arrière, permet d\'y entrer depuis le cockpit.',
        who: ['marie', 'Marie y prépare la navigation, à la table à cartes.'] },
      { id: 'cockpit', name: 'Cockpit', hs: [275, 357],
        def: 'Le cockpit est la zone creuse à l\'arrière du pont, où l\'équipage se tient en navigation.',
        role: 'C\'est le poste de pilotage : la barre, les winchs et les écoutes sont à portée de main. On règle presque tout sans quitter cet endroit.',
        who: ['bruno', 'Bruno barre, Martin est au winch, et toi tu vas te faire une place entre les deux !'] },
      { id: 'barre', name: 'Barre à roue', hs: [240, 316], an: [228, 318],
        def: 'La barre à roue est la roue du cockpit : elle commande le safran, sous le bateau.',
        role: 'Tu tournes la roue à droite, l\'étrave part à droite, comme une voiture. Le barreur règle ainsi le cap.',
        who: ['bruno', 'Bruno barre. Il te laissera la roue plus tard, promis.'] },
      { id: 'pulpit', name: 'Balcon avant', hs: [700, 288], an: [680, 316],
        def: 'Le balcon avant (ou pulpit) est la rambarde en tube inox placée à l\'étrave.',
        role: 'Il te retient quand tu travailles à l\'avant : amarres, ancre, génois. À l\'avant, on garde toujours une main pour soi.',
        who: ['thibaut', 'Thibaut est souvent à l\'avant pour les amarres et l\'ancre.'] },
      { id: 'pushpit', name: 'Balcon arrière', hs: [130, 268], an: [160, 309],
        def: 'Le balcon arrière (ou pushpit) est la rambarde en tube inox placée à la poupe, autour du cockpit.',
        role: 'Il protège l\'arrière du cockpit. C\'est là que la bouée fer à cheval est accrochée, prête à servir.',
        who: ['marie', 'Marie vérifie à chaque départ que tout ce qui est accroché dessus est en place.'] },
      { id: 'bouee', name: 'Bouée fer à cheval', hs: [66, 322], an: [104, 330],
        def: 'La bouée fer à cheval est une grosse bouée en forme de U, de couleur jaune pour être vue de loin.',
        role: 'En cas d\'homme à la mer, on la lance tout de suite vers la personne. Elle flotte et sert de repère. Elle est près du barreur.',
        who: ['marie', 'Marie contrôle qu\'elle est libre et facile à décrocher, sans qu\'on ait à la chercher.'] },
      { id: 'lifeline', name: 'Chandeliers et filières', hs: [590, 300], an: [575, 324],
        def: 'Les chandeliers sont les petits poteaux plantés sur le bord du pont. Les filières sont les câbles tendus entre eux, tout autour du bateau.',
        role: 'Ils forment une barrière qui te retient si tu glisses. On ne s\'assoit pas dessus et on n\'y accroche pas sa longe : pour cela, il y a les lignes de vie.',
        who: ['bruno', 'Bruno vérifie leur tension avant de quitter le port.'] },
      { id: 'echelle', name: 'Jupe et échelle de bain', hs: [78, 398], an: [118, 400],
        def: 'La jupe est la plateforme ouverte au bas de la poupe. L\'échelle de bain est accrochée au milieu.',
        role: 'Elle sert à descendre se baigner et surtout à remonter à bord depuis l\'eau, par exemple un équipier tombé à la mer.',
        who: ['thibaut', 'Thibaut est le premier à l\'eau quand on s\'arrête pour se baigner.'] },
      { id: 'safran', name: 'Safran', hs: [178, 470],
        def: 'Le safran est la plaque verticale immergée à l\'arrière de la coque. Il pivote autour d\'un axe.',
        role: 'Il dirige le bateau : quand tu tournes la barre, il dévie l\'eau et l\'étrave change de direction. Il ne fonctionne que si le bateau avance.',
        who: ['bruno', 'Bruno le sent à la barre : « Le bateau répond mieux quand il a de la vitesse. »'] },
      { id: 'quille', name: 'Quille', hs: [495, 482],
        def: 'La quille est la grande aile lestée fixée sous la coque, avec un bulbe lourd en bas.',
        role: 'Son poids redresse le bateau quand il gîte, et sa forme l\'empêche de glisser sur le côté sous la poussée du vent. Elle descend à 1,9 m sous la surface : c\'est le tirant d\'eau de BiWi.',
        who: ['marie', 'Marie surveille la sonde : BiWi a besoin de beaucoup d\'eau sous la quille.'] },
      { id: 'coque', name: 'Coque', hs: [655, 372],
        def: 'La coque est le corps du bateau, celui qui flotte. L\'avant s\'appelle l\'étrave, l\'arrière la poupe.',
        role: 'Elle porte tout le reste. Sa forme fend l\'eau à l\'avant et la laisse filer à l\'arrière.',
        who: ['thibaut', 'Thibaut passe l\'éponge sur la coque blanche en rentrant au port.'] },
      { id: 'flottaison', name: 'Ligne de flottaison', hs: [300, 401],
        def: 'La ligne de flottaison est la ligne où l\'eau touche la coque quand le bateau est à l\'arrêt.',
        role: 'Au-dessus, ce sont les « œuvres mortes ». En dessous, les « œuvres vives » : la partie immergée. Un bateau trop chargé s\'enfonce et la ligne monte.',
        who: ['marie', 'Marie y pense en chargeant les vivres : « Pas trop lourd ! »'] },
      { id: 'pare', name: 'Pare-battage', hs: [405, 384],
        def: 'Un pare-battage est un gros boudin gonflable que l\'on suspend le long de la coque.',
        role: 'Il protège la coque des chocs contre le quai ou un autre bateau. On l\'installe avant d\'arriver au port et on le rentre en navigation.',
        who: ['thibaut', 'Thibaut les installe avant l\'arrivée. Il oublie parfois de les rentrer au départ.'] }
    ];
    PARTS.push({ id: 'winch', name: 'Winch', hs: [300, 302], an: [312, 330],
      def: 'Un winch est un tambour métallique qui tourne dans un seul sens, fixé dans le cockpit. On y enroule l\'écoute de quelques tours.',
      role: 'Il démultiplie ta force : tu peux border le génois même quand il tire fort. Le frottement du bout sur le tambour le retient : tu le règles en tirant ou en relâchant, sans jamais glisser les doigts entre le bout et le tambour.',
      who: ['martin', 'Martin est au winch : il borde l\'écoute de génois, du côté sous le vent.'] });
    /* parcours essentiel : ces pièces d'abord (numéros 1 à 12) ; le reste est « pour aller plus loin » */
    const CORE = ['coque', 'cockpit', 'barre', 'winch', 'bome', 'gv', 'genois', 'mat', 'lifeline', 'bouee', 'echelle', 'pare'];
    PARTS.forEach(p => { p.adv = !CORE.includes(p.id); });
    PARTS.sort((a, b) => (a.adv - b.adv) || (CORE.indexOf(a.id) - CORE.indexOf(b.id)));
    PARTS.forEach((p, i) => { p.n = i + 1; });
    const NCORE = CORE.length;
    const PBY = {}; PARTS.forEach(p => { PBY[p.id] = p; });

    /* ------------------------------------------------------------------ géométrie du dessin de profil (coordonnées « bateau », ligne de flottaison à y = 400) */
    const DK = [];
    for (let i = 0; i <= 200; i++) {
      const tt = i / 200, u = 1 - tt;
      DK.push([u * u * u * 120 + 3 * u * u * tt * 300 + 3 * u * tt * tt * 520 + tt * tt * tt * 705,
               u * u * u * 352 + 3 * u * u * tt * 368 + 3 * u * tt * tt * 368 + tt * tt * tt * 338]);
    }
    function deckY(x) {
      for (let i = 1; i < DK.length; i++) if (DK[i][0] >= x) { const a = DK[i - 1], b = DK[i]; return a[1] + (b[1] - a[1]) * (x - a[0]) / (b[0] - a[0]); }
      return 338;
    }
    const GVH = [475, 44], GVT = [473, 286], GVC = [248, 277], GVK = [330, 160];
    function leechPt(tt) { const u = 1 - tt; return [u * u * GVC[0] + 2 * u * tt * GVK[0] + tt * tt * GVH[0], u * u * GVC[1] + 2 * u * tt * GVK[1] + tt * tt * GVH[1]]; }
    function leechX(y) { let lo = 0, hi = 1; for (let i = 0; i < 30; i++) { const m = (lo + hi) / 2; if (leechPt(m)[1] > y) lo = m; else hi = m; } return leechPt((lo + hi) / 2)[0]; }
    const f1 = n => Math.round(n * 10) / 10;

    function stay(part, x1, y1, x2, y2, w) {
      return `<g data-part="${part}"><line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="var(--ink)" stroke-width="${w || 2.2}"/>` +
        `<line class="bateau-hitl" x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="transparent" stroke-width="20"/></g>`;
    }
    function hotspot(p, label) {
      let s = '';
      const ac = p.adv ? ' adv' : '';
      if (p.an) s += `<line class="bateau-lead${ac}" x1="${p.an[0]}" y1="${p.an[1]}" x2="${p.hs[0]}" y2="${p.hs[1]}"/><circle class="bateau-anchor${ac}" cx="${p.an[0]}" cy="${p.an[1]}" r="4"/>`;
      s += `<g class="bateau-hot${ac}" data-part="${p.id}" tabindex="0" role="button" aria-label="${label}">` +
        `<circle class="hit" cx="${p.hs[0]}" cy="${p.hs[1]}" r="25"/><circle class="ring" cx="${p.hs[0]}" cy="${p.hs[1]}" r="15"/>` +
        `<circle class="dot" cx="${p.hs[0]}" cy="${p.hs[1]}" r="15"/><text x="${p.hs[0]}" y="${p.hs[1] + 1}">${p.n}</text></g>`;
      return s;
    }

    function profileSVG() {
      const hullD = 'M120 352 C300 368 520 368 705 338 Q693 378 645 402 C590 424 440 430 330 428 C250 426 180 418 140 405 Z';
      let waves1 = 'M0 400', waves2 = 'M-30 404';
      for (let i = 0; i < 22; i++) { waves1 += i ? ' t40 0' : ' q20 -7 40 0'; waves2 += i ? ' t44 0' : ' q22 -6 44 0'; }
      let s = `<svg class="bateau-svg" viewBox="0 0 800 600" role="img" aria-label="BiWi vu de profil, étrave à droite, avec des points cliquables">`;
      s += `<defs><clipPath id="bateau-hullclip"><path d="${hullD}"/></clipPath></defs>`;
      s += `<g transform="translate(0 40)">`;
      s += `<rect x="0" y="-40" width="800" height="440" fill="var(--paper)"/>`;
      // eau (arrière-plan)
      s += `<path d="${waves1} L800 560 L0 560 Z" fill="var(--sea-deep)" opacity=".55" pointer-events="none"/>`;
      // quille
      s += `<g data-part="quille"><path d="M450 426 L548 424 L524 496 L480 498 Z" fill="var(--ink-soft)" stroke="var(--ink)" stroke-width="2"/><ellipse cx="500" cy="507" rx="40" ry="9" fill="var(--ink-soft)" stroke="var(--ink)" stroke-width="2"/></g>`;
      // safran
      s += `<g data-part="safran"><path d="M172 410 L193 414 L187 482 L168 480 Z" fill="var(--ink-soft)" stroke="var(--ink)" stroke-width="2"/></g>`;
      // jupe et échelle
      s += `<g data-part="echelle" fill="none" stroke="var(--ink-soft)" stroke-linecap="round"><path d="M106 398 L140 398" stroke-width="6"/><path d="M114 398 L116 436 M128 398 L130 436" stroke-width="3"/><path d="M114 410 H128 M115 421 H129 M116 432 H130" stroke-width="3"/><path class="bateau-hitl" d="M104 396 L142 396 L142 438 L104 438 Z" stroke="transparent" fill="transparent"/></g>`;
      // coque
      s += `<g data-part="coque"><path d="${hullD}" fill="var(--card)" stroke="var(--ink)" stroke-width="3" stroke-linejoin="round"/>` +
        `<g clip-path="url(#bateau-hullclip)"><rect x="100" y="400" width="640" height="60" fill="var(--accent)" opacity=".32" stroke="none"/><rect x="100" y="395" width="640" height="5" fill="var(--accent)" stroke="none"/>` +
        `<path d="M122 365 C300 381 520 381 700 351" fill="none" stroke="var(--accent)" stroke-width="3" opacity=".85"/></g>` +
        `<text x="470" y="395" font-size="16" font-weight="700" font-style="italic" fill="var(--ink)" stroke="none" style="letter-spacing:.06em" pointer-events="none">BiWi</text></g>`;
      // eau (premier plan)
      s += `<path d="${waves2} L830 560 L-30 560 Z" fill="var(--sea-deep)" opacity=".5" pointer-events="none"/>`;
      s += `<path d="${waves1} " fill="none" stroke="var(--ink-soft)" stroke-width="1.5" opacity=".6" pointer-events="none" transform="translate(0 0)"/>`;
      // ligne de flottaison
      s += `<g data-part="flottaison"><line x1="132" y1="400" x2="655" y2="400" stroke="var(--accent)" stroke-width="3" stroke-dasharray="10 6"/><line class="bateau-hitl" x1="132" y1="400" x2="655" y2="400" stroke="transparent" stroke-width="16"/></g>`;
      // pare-battages
      [235, 405, 560].forEach(x => {
        const y = deckY(x);
        s += `<g data-part="pare"><line x1="${x}" y1="${f1(y)}" x2="${x}" y2="${f1(y + 8)}" stroke="var(--ink)" stroke-width="1.6"/><rect x="${x - 7}" y="${f1(y + 7)}" width="14" height="30" rx="7" fill="var(--paper)" stroke="var(--ink)" stroke-width="2"/></g>`;
      });
      // roof
      s += `<g data-part="roof"><path d="M322 364 L340 334 L512 336 L537 362 Z" fill="var(--sea)" stroke="var(--ink)" stroke-width="3" stroke-linejoin="round"/>` +
        `<rect x="354" y="344" width="34" height="15" rx="6" fill="var(--sea-deep)" stroke="var(--ink)" stroke-width="2"/><rect x="399" y="344" width="34" height="15" rx="6" fill="var(--sea-deep)" stroke="var(--ink)" stroke-width="2"/><rect x="444" y="344" width="34" height="15" rx="6" fill="var(--sea-deep)" stroke="var(--ink)" stroke-width="2"/>` +
        `<path d="M326 364 L338 340 L348 340 L348 364 Z" fill="var(--ink-soft)" opacity=".55" stroke="var(--ink)" stroke-width="1.5"/></g>`;
      // cockpit, winch, écoute de GV
      s += `<g data-part="cockpit"><path d="M182 359 L186 342 L320 341 L322 363 Z" fill="var(--sea)" stroke="var(--ink)" stroke-width="3" stroke-linejoin="round"/><line x1="192" y1="352" x2="316" y2="352" stroke="var(--ink-soft)" stroke-width="2"/>` +
        `<line x1="296" y1="283" x2="296" y2="341" stroke="var(--ink)" stroke-width="1.6"/><rect x="291" y="329" width="10" height="7" rx="2" fill="var(--ink-soft)" stroke="var(--ink)" stroke-width="1.5"/></g>`;
      s += `<g data-part="winch"><rect x="306" y="330" width="13" height="11" rx="2" fill="var(--card)" stroke="var(--ink)" stroke-width="2"/><line x1="319" y1="333" x2="327" y2="327" stroke="var(--ink)" stroke-width="2.5" stroke-linecap="round"/><rect class="bateau-hitl" x="300" y="322" width="32" height="22" fill="transparent" stroke="none"/></g>`;
      // barre à roue
      let spokes = '';
      for (let a = 0; a < 4; a++) { const r = a * 45 * Math.PI / 180; spokes += `<line x1="${f1(212 - 19 * Math.cos(r))}" y1="${f1(320 - 19 * Math.sin(r))}" x2="${f1(212 + 19 * Math.cos(r))}" y2="${f1(320 + 19 * Math.sin(r))}" stroke="var(--ink)" stroke-width="2"/>`; }
      s += `<g data-part="barre"><line x1="212" y1="342" x2="212" y2="330" stroke="var(--ink)" stroke-width="5" stroke-linecap="round"/><circle cx="212" cy="320" r="19" fill="none" stroke="var(--ink)" stroke-width="3.5"/>${spokes}<circle cx="212" cy="320" r="4" fill="var(--ink)"/></g>`;
      // grande voile
      const gvPath = `M${GVH} L${GVT} L${GVC} Q${GVK} ${GVH} Z`;
      s += `<g data-part="gv"><path d="${gvPath}" fill="color-mix(in srgb, var(--sea) 45%, var(--card))" stroke="var(--ink)" stroke-width="2" stroke-linejoin="round"/>` +
        `<path d="M475 44 L475 74 L${f1(leechPt(0.93)[0])} ${f1(leechPt(0.93)[1])} Z" fill="var(--accent)" opacity=".5" stroke="none"/>` +
        `<path d="M473 286 L473 262 L450 284 Z" fill="var(--accent)" opacity=".5" stroke="none"/>` +
        `<path d="M248 277 L284 277 L${f1(leechPt(0.08)[0])} ${f1(leechPt(0.08)[1])} Z" fill="var(--accent)" opacity=".5" stroke="none"/>` +
        `<line x1="472" y1="44" x2="473" y2="286" stroke="var(--ink)" stroke-width="3.5"/>` +
        `<line x1="248" y1="278" x2="472" y2="286" stroke="var(--ink)" stroke-width="3"/></g>`;
      // bandes de ris
      let ris = '';
      [232, 178].forEach(ly => { const ex = f1(leechX(ly - 5)); ris += `<line x1="474" y1="${ly}" x2="${ex}" y2="${ly - 5}" stroke="var(--ink-soft)" stroke-width="6" opacity=".5"/><circle cx="472" cy="${ly}" r="4" fill="var(--ink)"/><circle cx="${ex}" cy="${ly - 5}" r="4" fill="var(--ink)"/>`; });
      s += `<g data-part="ris">${ris}</g>`;
      // lattes
      let lat = '';
      [262, 208, 154, 102].forEach(y => { const x0 = f1(leechX(y)); lat += `<line x1="${x0}" y1="${y}" x2="${f1(x0 + 66)}" y2="${y}" stroke="var(--ink)" stroke-width="3.2" stroke-linecap="round"/>`; });
      s += `<g data-part="latte">${lat}</g>`;
      // mât
      s += `<g data-part="mat"><rect x="466" y="26" width="9" height="311" rx="3" fill="var(--ink-soft)" stroke="var(--ink)" stroke-width="2"/><line x1="470" y1="26" x2="470" y2="10" stroke="var(--ink)" stroke-width="2"/><path d="M470 10 L488 14 L470 18 Z" fill="var(--accent)" stroke="none"/></g>`;
      // bôme
      s += `<g data-part="bome"><line x1="472" y1="290" x2="240" y2="281" stroke="var(--ink-soft)" stroke-width="9" stroke-linecap="round"/><line x1="472" y1="290" x2="240" y2="281" stroke="var(--ink)" stroke-width="2"/></g>`;
      // gréement dormant
      s += stay('pataras', 470, 28, 140, 350);
      s += `<g data-part="spreader"><line x1="470" y1="134" x2="446" y2="138" stroke="var(--ink)" stroke-width="4" stroke-linecap="round"/><line x1="470" y1="232" x2="446" y2="236" stroke="var(--ink)" stroke-width="4" stroke-linecap="round"/>` +
        `<line class="bateau-hitl" x1="470" y1="134" x2="446" y2="138" stroke="transparent" stroke-width="20"/></g>`;
      s += `<g data-part="hauban"><polyline points="471,30 447,138 446,236 455,336" fill="none" stroke="var(--ink)" stroke-width="2.2"/><polyline class="bateau-hitl" points="471,30 447,138 446,236 455,336" fill="none" stroke="transparent" stroke-width="20"/></g>`;
      // génois
      s += `<g data-part="genois"><path d="M484.5 45 Q440 170 415 312 Q560 338 692 325 Z" fill="var(--card)" fill-opacity=".92" stroke="var(--ink)" stroke-width="2" stroke-linejoin="round"/>` +
        `<path d="M484.5 45 L488 70 L476 64 Z" fill="var(--accent)" opacity=".5" stroke="none"/><path d="M692 325 L676 326 L690 308 Z" fill="var(--accent)" opacity=".5" stroke="none"/>` +
        `<path d="M415 312 L450 316 L426 280 Z" fill="var(--accent)" opacity=".5" stroke="none"/>` +
        `<line x1="415" y1="312" x2="320" y2="334" stroke="var(--ink)" stroke-width="1.6" stroke-dasharray="5 3"/></g>`;
      s += stay('etai', 472, 28, 700, 336);
      // balcons, chandeliers et filières, bouée
      const xs = [250, 330, 410, 490, 570, 640];
      const top = [[178, 310]].concat(xs.map(x => [x, f1(deckY(x) - 30)]), [[648, 318]]);
      const low = [[181, 332]].concat(xs.map(x => [x, f1(deckY(x) - 15)]), [[646, 334]]);
      let lf = `<polyline points="${top.map(p => p.join(',')).join(' ')}" fill="none" stroke="var(--ink)" stroke-width="1.8"/><polyline points="${low.map(p => p.join(',')).join(' ')}" fill="none" stroke="var(--ink)" stroke-width="1.4"/>`;
      xs.forEach(x => { lf += `<line x1="${x}" y1="${f1(deckY(x))}" x2="${x}" y2="${f1(deckY(x) - 30)}" stroke="var(--ink)" stroke-width="3" stroke-linecap="round"/>`; });
      s += `<g data-part="lifeline">${lf}<polyline class="bateau-hitl" points="${top.map(p => p.join(',')).join(' ')}" fill="none" stroke="transparent" stroke-width="22"/></g>`;
      s += `<g data-part="pushpit" fill="none" stroke="var(--ink)" stroke-width="3.2" stroke-linecap="round" stroke-linejoin="round"><path d="M138 354 L134 316 Q134 308 144 308 L178 310 L182 352"/><path class="bateau-hitl" d="M138 354 L134 316 Q134 308 144 308 L178 310 L182 352" stroke="transparent" stroke-width="20"/></g>`;
      s += `<g data-part="pulpit" fill="none" stroke="var(--ink)" stroke-width="3.2" stroke-linecap="round" stroke-linejoin="round"><path d="M642 347 L648 318 L692 316 Q706 322 706 338"/><path class="bateau-hitl" d="M642 347 L648 318 L692 316 Q706 322 706 338" stroke="transparent" stroke-width="20"/></g>`;
      s += `<g data-part="bouee"><line x1="131" y1="326" x2="136" y2="320" stroke="var(--ink)" stroke-width="2"/><path d="M108 344 A15 15 0 1 1 128 344" fill="none" stroke="var(--ink)" stroke-width="12" stroke-linecap="round"/><path d="M108 344 A15 15 0 1 1 128 344" fill="none" stroke="var(--buoy-yellow)" stroke-width="7.5" stroke-linecap="round"/></g>`;
      // repères avant / arrière
      s += `<text x="108" y="548" font-size="17" font-weight="600" fill="var(--ink-soft)" style="letter-spacing:.1em" pointer-events="none">ARRIÈRE (poupe)</text>`;
      s += `<text x="702" y="548" text-anchor="end" font-size="17" font-weight="600" fill="var(--ink-soft)" style="letter-spacing:.1em" pointer-events="none">AVANT (étrave) ▶</text>`;
      // points cliquables + traits de repère
      PARTS.forEach(p => { s += hotspot(p, p.n + ''); });
      s += `</g></svg>`;
      return s;
    }

    /* ------------------------------------------------------------------ données : schéma de voile */
    const SAIL_PARTS = {
      tetiere: { name: 'Têtière (point de drisse)', def: 'Le coin du haut de la voile. Il est renforcé : la drisse s\'y accroche pour hisser la voile.' },
      amure: { name: 'Point d\'amure', def: 'Le coin du bas, côté avant. Il est fixé solidement au bateau : c\'est le point qui ne bouge pas.' },
      ecoute: { name: 'Point d\'écoute', def: 'Le coin du bas, côté arrière. L\'écoute s\'y attache : en la bordant ou en la choquant, tu règles la voile.' },
      guindant: { name: 'Guindant', def: 'Le bord avant de la voile, de la têtière au point d\'amure. C\'est le bord qui coupe le vent en premier.' },
      chute: { name: 'Chute', def: 'Le bord arrière de la voile, de la têtière au point d\'écoute. C\'est par là que le vent s\'échappe.' },
      bordure: { name: 'Bordure', def: 'Le bord du bas de la voile, entre le point d\'amure et le point d\'écoute.' },
      bords: { name: 'Bords latéraux (bords d\'attaque)', def: 'Le spi est symétrique : ses deux bords du côté se ressemblent. Celui du côté du tangon, qui reçoit le vent en premier, est le bord d\'attaque.' }
    };
    const SAILS = {
      gv: {
        label: 'Grande voile',
        ids: ['tetiere', 'amure', 'ecoute', 'guindant', 'chute', 'bordure'],
        place: {
          tetiere: 'Sur la GV, la drisse la tire jusqu\'en haut du mât.',
          amure: 'Sur la GV, il est fixé au pied du mât, au bout avant de la bôme.',
          ecoute: 'Sur la GV, il est tiré en arrière, au bout de la bôme : l\'écoute de GV retient la bôme.',
          guindant: 'Sur la GV, il longe le mât et coulisse dans sa rainure.',
          chute: 'Sur la GV, c\'est elle qui porte les lattes.',
          bordure: 'Sur la GV, elle longe la bôme.'
        },
        hs: { tetiere: [300, 52], amure: [301, 282], ecoute: [100, 282], guindant: [301, 168], chute: [203, 166], bordure: [200, 280] },
        an: { guindant: [320, 168], chute: [180, 158], bordure: [200, 296] }
      },
      genois: {
        label: 'Génois',
        ids: ['tetiere', 'amure', 'ecoute', 'guindant', 'chute', 'bordure'],
        place: {
          tetiere: 'Sur le génois, elle monte en haut de l\'étai, près du mât.',
          amure: 'Sur le génois, il est fixé à l\'étrave, en bas de l\'étai.',
          ecoute: 'Sur le génois, deux écoutes y sont attachées, une de chaque côté. On borde celle du côté sous le vent.',
          guindant: 'Sur le génois, il longe l\'étai et s\'enroule autour avec l\'enrouleur.',
          chute: 'Sur le génois, c\'est le bord libre, derrière.',
          bordure: 'Sur le génois, elle est libre : il n\'y a pas de bôme.'
        },
        hs: { tetiere: [248, 56], amure: [324, 284], ecoute: [128, 272], guindant: [286, 168], chute: [168, 170], bordure: [222, 262] },
        an: { guindant: [290, 166], chute: [172, 160], bordure: [225, 290] }
      },
      spi: {
        label: 'Spi',
        ids: ['tetiere', 'amure', 'ecoute', 'bordure', 'bords'],
        place: {
          tetiere: 'Sur le spi, elle est accrochée à la drisse de spi, en tête de mât.',
          amure: 'Sur le spi, c\'est le coin du côté du tangon, tenu par le bras.',
          ecoute: 'Sur le spi, c\'est le coin du côté sous le vent, tenu par l\'écoute de spi.',
          bordure: 'Sur le spi, c\'est le bas de la voile, entre ses deux coins.',
          bords: 'Quand on empanne, le tangon change de côté et les deux bords échangent leur rôle.'
        },
        hs: { tetiere: [210, 58], amure: [318, 282], ecoute: [102, 282], bordure: [210, 282], bords: [316, 150] },
        an: { bords: [330, 150], bordure: [210, 300] }
      }
    };
    function sailSVG(key) {
      const S = SAILS[key];
      let s = `<svg class="bateau-svg" viewBox="0 0 420 380" role="img" aria-label="Voile triangulaire avec ses coins et ses bords">`;
      s += `<rect width="420" height="380" fill="var(--paper)"/>`;
      s += `<text x="404" y="364" text-anchor="end" font-size="16" font-weight="600" fill="var(--ink-soft)" style="letter-spacing:.1em" pointer-events="none">AVANT ▶</text>`;
      const hit = (id, d) => `<path class="bateau-hitl" d="${d}" fill="none" stroke="transparent" stroke-width="26" data-part="${id}"/>`;
      const edge = (id, d) => `<g data-part="${id}"><path d="${d}" fill="none" stroke="var(--ink)" stroke-width="4" stroke-linecap="round"/>${hit(id, d)}</g>`;
      const corner = (id, x, y) => `<g data-part="${id}"><circle cx="${x}" cy="${y}" r="9" fill="var(--accent)" stroke="var(--ink)" stroke-width="2"/><circle class="bateau-hitl" cx="${x}" cy="${y}" r="22" fill="transparent" stroke="none"/></g>`;
      let H, T, C, body = '';
      if (key === 'gv') {
        H = [320, 36]; T = [320, 296]; C = [80, 296];
        s += `<rect x="321" y="22" width="11" height="310" rx="3" fill="var(--ink-soft)" stroke="var(--ink)" stroke-width="2"/><rect x="60" y="300" width="272" height="10" rx="4" fill="var(--ink-soft)" stroke="var(--ink)" stroke-width="2"/><text x="352" y="190" font-size="16" fill="var(--ink-soft)" pointer-events="none" transform="rotate(90 352 190)" text-anchor="middle">mât</text><text x="196" y="332" font-size="16" fill="var(--ink-soft)" text-anchor="middle" pointer-events="none">bôme</text>`;
        s += `<path d="M320 36 L320 296 L80 296 Q160 150 320 36 Z" fill="var(--card)" stroke="none"/>`;
        s += edge('guindant', 'M320 36 L320 296') + edge('chute', 'M80 296 Q160 150 320 36') + edge('bordure', 'M80 296 L320 296');
        s += `<g stroke="var(--ink-soft)" stroke-width="2.5" opacity=".7" pointer-events="none"><line x1="116" y1="250" x2="190" y2="250"/><line x1="144" y1="200" x2="214" y2="200"/><line x1="176" y1="150" x2="238" y2="150"/></g>`;
      } else if (key === 'genois') {
        H = [240, 36]; T = [340, 296]; C = [110, 284];
        s += `<line x1="232" y1="14" x2="352" y2="326" stroke="var(--ink-soft)" stroke-width="4"/>`;
        s += `<path d="M240 36 L340 296 L110 284 Q170 170 240 36 Z" fill="var(--card)" stroke="none"/>`;
        s += edge('guindant', 'M240 36 L340 296') + edge('chute', 'M110 284 Q170 170 240 36') + edge('bordure', 'M110 284 L340 296');
      } else {
        H = [210, 36]; T = [330, 296]; C = [90, 296];
        s += `<path d="M210 36 C350 66 362 200 330 296 L90 296 C58 200 70 66 210 36 Z" fill="var(--card)" stroke="none" fill-opacity=".95"/>`;
        s += edge('bords', 'M210 36 C350 66 362 200 330 296') + edge('bords', 'M210 36 C70 66 58 200 90 296') + edge('bordure', 'M90 296 L330 296');
        s += `<path d="M210 36 C350 66 362 200 330 296 L90 296 C58 200 70 66 210 36 Z" fill="var(--accent)" opacity=".12" stroke="none" pointer-events="none"/>`;
        s += `<line x1="330" y1="296" x2="386" y2="270" stroke="var(--ink-soft)" stroke-width="5" stroke-linecap="round" pointer-events="none"/><text x="388" y="262" font-size="16" fill="var(--ink-soft)" text-anchor="end" pointer-events="none">tangon</text>`;
      }
      s += corner('tetiere', H[0], H[1]) + corner('amure', T[0], T[1]) + corner('ecoute', C[0], C[1]);
      S.ids.forEach((id, i) => {
        const p = { id, n: i + 1, hs: S.hs[id], an: S.an[id] };
        s += hotspot(p, (i + 1) + '');
      });
      s += '</svg>';
      return s;
    }

    /* ------------------------------------------------------------------ outils d'interface */
    function renderFiche(box, p, extra) {
      box.innerHTML = '';
      const head = h('h3', null, h('i', null, p.n), p.name);
      const add = (...k) => k.filter(Boolean).forEach(n => box.append(n));
      add(head,
        h('div', null, h('span', { class: 'lab' }, 'Ce que c\'est'), h('p', null, p.def)),
        p.role ? h('div', null, h('span', { class: 'lab' }, 'À quoi ça sert à bord'), h('p', null, p.role)) : null,
        extra ? h('div', null, h('span', { class: 'lab' }, 'Sur cette voile'), h('p', null, extra)) : null,
        p.who ? h('div', { class: 'who' }, api.avatar(p.who[0], 34), h('span', null, p.who[1])) : null);
    }

    /* Jeu « Retrouve-le » générique : on donne un nom, tu cliques la bonne pièce. */
    function makeFinder(box, cfg) {
      const hud = h('div', { class: 'bateau-hud mono' });
      const ask = h('div', { class: 'bateau-ask' });
      const fb = h('div', { class: 'bateau-fb', role: 'status', 'aria-live': 'polite' });
      const next = h('button', { class: 'btn primary', type: 'button', 'on:click': () => advance() }, 'Suivant');
      const sayEl = api.say(null, 'bruno', 'Je te donne un nom, tu touches la bonne pièce.');
      const sayBody = () => sayEl.querySelector('.bubble > div:last-child');
      box.append(hud, ask, fb, h('div', null, next), sayEl);
      let order = [], i = 0, score = 0, target = null, answered = false, finished = false, active = false;
      next.style.display = 'none';
      function start() {
        active = true; finished = false;
        const ids = cfg.getIds();
        order = shuffle(ids).slice(0, cfg.rounds ? Math.min(cfg.rounds, ids.length) : ids.length);
        i = 0; score = 0; show();
        sayBody().innerHTML = 'Je te donne un nom, tu touches la bonne pièce. ' + order.length + ' questions.';
      }
      function show() {
        cfg.clear();
        if (i >= order.length) return end();
        target = order[i]; answered = false;
        hud.textContent = 'Question ' + (i + 1) + ' / ' + order.length + ' · Score ' + score;
        ask.innerHTML = 'Touche : <b></b>';
        ask.querySelector('b').textContent = cfg.label(target);
        fb.className = 'bateau-fb'; fb.textContent = '';
        next.style.display = 'none';
      }
      function end() {
        finished = true; target = null;
        const n = order.length, r = score / n;
        hud.textContent = 'Terminé';
        ask.innerHTML = 'Score : <b>' + score + ' / ' + n + '</b>';
        fb.className = 'bateau-fb'; fb.textContent = '';
        sayBody().innerHTML = r >= 0.9 ? 'Parfait ! Tu connais BiWi comme ta poche. Passe à la suite.'
          : r >= 0.7 ? 'Très bien, matelot. Rejoue une partie pour fixer les dernières pièces.'
          : r >= 0.5 ? 'Pas mal pour un début. Repasse en mode « Explorer » puis réessaie.'
          : 'On reprend ensemble : repasse en mode « Explorer », lis les fiches, puis reviens.';
        next.textContent = 'Rejouer'; next.style.display = '';
      }
      function advance() { if (finished) { next.textContent = 'Suivant'; start(); } else { i++; show(); } }
      function answer(id) {
        if (!active || answered || finished) return;
        answered = true;
        const ok = id === target;
        if (ok) score++;
        cfg.mark(id, ok ? 'ok' : 'ko');
        if (!ok) cfg.mark(target, 'ok');
        fb.className = 'bateau-fb ' + (ok ? 'ok' : 'ko');
        fb.innerHTML = '';
        fb.append(h('b', null, ok ? 'Oui ! ' : 'Non. '), ok ? cfg.def(target) : 'Tu as touché « ' + cfg.label(id) + ' ». « ' + cfg.label(target) + ' » est en vert sur le schéma.');
        sayBody().textContent = ok ? cfg.ok(target) : cfg.ko(id, target);
        hud.textContent = 'Question ' + (i + 1) + ' / ' + order.length + ' · Score ' + score;
        next.textContent = i + 1 < order.length ? 'Suivant' : 'Voir mon score';
        next.style.display = ''; next.focus({ preventScroll: true });
      }
      function stop() { active = false; cfg.clear(); }
      return { start, stop, answer, get active() { return active; } };
    }

    /* ================================================================== SECTION 1 */
    {
      const b = api.section(root, 'Bienvenue à bord', { lead: 'Ton bateau pour la saison : BiWi.' });
      api.say(b, 'bruno', `Bienvenue sur <b>BiWi</b> ! C'est un voilier de croisière de <b>12 mètres</b>, avec un seul mât. Il a trois voiles : une ${t('Grande voile', 'grande voile')} (on dit aussi <b>GV</b>), un ${t('Génois', 'génois')} sur enrouleur et un ${t('Spi', 'spi')} pour les allures portantes. Et aussi un moteur, pour les manœuvres de port.`);
      b.append(h('p', { class: 'bateau-oneline' }, '12 m · 1 mât · GV (grande voile) · génois · spi · moteur diesel'));
      api.say(b, 'martin', `Moi, j'ai mis une semaine à ne plus confondre la gauche et la droite sur un bateau. Mon truc : le mot <b>BATTERIE</b> se lit de gauche à droite. <b>BA</b> au début, c'est ${t('Bâbord')}, à gauche. <b>TRI</b>, c'est ${t('Tribord')}, à droite.`);
      b.append(h('div', { html:
        `<svg class="bateau-bt" viewBox="0 0 320 230" role="img" aria-label="BiWi vue du dessus : bâbord à gauche en rouge, tribord à droite en vert, l'avant en haut">` +
        `<rect x="2" y="2" width="316" height="226" rx="12" fill="var(--sea)"/>` +
        `<rect x="2" y="2" width="158" height="226" rx="12" fill="var(--babord)" opacity=".14"/><rect x="160" y="2" width="158" height="226" rx="12" fill="var(--tribord)" opacity=".14"/>` +
        `<g transform="translate(160 120) scale(1.12)"><path d="M0 -60 C18 -38 21 -5 19 25 L17 58 L-17 58 L-19 25 C-21 -5 -18 -38 0 -60Z" fill="var(--card)" stroke="var(--ink)" stroke-width="2"/><path d="M-10 -22 L10 -22 L12 18 L-12 18 Z M-12 24 H12 V50 H-12 Z" fill="var(--ink)" opacity=".13"/><circle cx="-8" cy="-46" r="3.4" fill="var(--babord)"/><circle cx="8" cy="-46" r="3.4" fill="var(--tribord)"/></g>` +
        `<text x="160" y="22" text-anchor="middle" font-size="16" font-weight="700" fill="var(--ink)" style="font-family:var(--f-display);letter-spacing:.12em">▲ AVANT</text>` +
        `<text x="76" y="112" text-anchor="middle" font-size="40" font-weight="700" fill="var(--babord)" style="font-family:var(--f-display)">BA</text>` +
        `<text x="76" y="140" text-anchor="middle" font-size="17" font-weight="600" fill="var(--ink)" style="font-family:var(--f-display);letter-spacing:.06em">BÂBORD</text><text x="76" y="162" text-anchor="middle" font-size="14" fill="var(--ink-soft)" style="font-family:var(--f-body)">gauche · feu rouge</text>` +
        `<text x="244" y="112" text-anchor="middle" font-size="40" font-weight="700" fill="var(--tribord)" style="font-family:var(--f-display)">TRI</text>` +
        `<text x="244" y="140" text-anchor="middle" font-size="17" font-weight="600" fill="var(--ink)" style="font-family:var(--f-display);letter-spacing:.06em">TRIBORD</text><text x="244" y="162" text-anchor="middle" font-size="14" fill="var(--ink-soft)" style="font-family:var(--f-body)">droite · feu vert</text>` +
        `<text x="160" y="220" text-anchor="middle" font-size="14" fill="var(--ink-soft)" style="font-family:var(--f-body)">en regardant vers l'avant</text></svg>` }));
      {
        const QS = [
          { q: 'Tu regardes vers l\'avant du bateau. Un objet est à ta <b>gauche</b>. De quel côté du bateau est-il ?', a: 'babord', e: 'À gauche en regardant vers l\'avant : bâbord (BA), feu rouge.' },
          { q: 'Quel côté du bateau porte le <b>feu vert</b> ?', a: 'tribord', e: 'Le feu vert est à tribord (TRI), à droite.' },
          { q: 'Tu regardes vers l\'avant. Un objet est à ta <b>droite</b>. De quel côté du bateau est-il ?', a: 'tribord', e: 'À droite en regardant vers l\'avant : tribord (TRI), feu vert.' }
        ];
        let qi = 0, good = 0;
        const gq = h('div', { class: 'bateau-ask' });
        const gfb = h('div', { class: 'bateau-fb', role: 'status', 'aria-live': 'polite' });
        const gb = [['babord', 'Bâbord (gauche)'], ['tribord', 'Tribord (droite)']].map(([k, l]) => { const bt = h('button', { class: 'btn', type: 'button', 'on:click': () => ans(k, bt) }, l); bt.dataset.k = k; return bt; });
        const gnx = h('button', { class: 'btn primary', type: 'button', 'on:click': () => { if (qi >= QS.length) { qi = 0; good = 0; gb.forEach(x => { x.style.display = ''; }); } else qi++; show(); } }, 'Suite');
        function show() {
          gb.forEach(x => { x.disabled = false; x.className = 'btn'; });
          gnx.textContent = 'Suite';
          gfb.className = 'bateau-fb'; gnx.style.display = 'none';
          if (qi >= QS.length) { gq.textContent = 'Bien joué : ' + good + ' / ' + QS.length + '.'; gfb.textContent = good === QS.length ? 'Tu ne confondras plus la gauche et la droite !' : 'Relis BATTERIE : BA à gauche, TRI à droite. Tu peux rejouer.'; gb.forEach(x => { x.style.display = 'none'; }); gnx.textContent = 'Rejouer'; gnx.style.display = ''; return; }
          gq.innerHTML = 'Question ' + (qi + 1) + ' / ' + QS.length + ' : ' + QS[qi].q; gfb.textContent = '';
        }
        function ans(k, bt) {
          const Q = QS[qi], ok = k === Q.a; if (ok) good++;
          gb.forEach(x => { x.disabled = true; if (x.dataset.k === Q.a) x.classList.add('ok'); });
          if (!ok) bt.classList.add('ko');
          gfb.className = 'bateau-fb ' + (ok ? 'ok' : 'ko'); gfb.innerHTML = ''; gfb.append(h('b', null, ok ? 'Oui ! ' : 'Non. '), Q.e);
          gnx.textContent = qi + 1 < QS.length ? 'Suite' : 'Voir le résultat'; gnx.style.display = '';
        }
        show();
        b.append(h('div', { class: 'panel bateau-gd' }, h('b', null, 'Gauche ou droite ? Trois questions'), gq, h('div', { class: 'row2' }, gb), gfb, h('div', null, gnx)));
      }
      api.callout(b, 'retenir', `<ul><li>BiWi : voilier de 12 m, un mât, trois voiles (grande voile, génois, spi) et un moteur.</li><li>${t('Bâbord')} = gauche = rouge. ${t('Tribord')} = droite = vert. Toujours en regardant vers l'avant, pas depuis ta place.</li><li>Mot-clé : <b>BATTERIE</b>, de gauche à droite.</li></ul>`);
    }

    /* ================================================================== SECTION 2 */
    let selectedId = null;
    {
      const b = api.section(root, 'Le bateau de profil', { lead: 'Touche un numéro pour découvrir la pièce.' });
      api.say(b, 'bruno', `Voici BiWi vu de côté, l'étrave à droite. Dans le mode <b>Explorer</b>, touche un numéro : la fiche te dit ce que c'est, à quoi ça sert et qui s'en occupe à bord. Je te montre d'abord les <b>${NCORE} pièces essentielles</b> ; le bouton « Toutes les pièces » ajoute les autres, pour aller plus loin. Quand tu te sens prêt, passe au mode <b>Retrouve-le</b> : je te donne un nom et tu touches la bonne pièce.`);
      b.append(h('p', { class: 'bateau-sec-note' }, 'Schéma simplifié : le mât est un peu raccourci pour tenir dans l\'écran.'));

      let mode = 'explore', all = false;
      const isMobile = window.matchMedia && window.matchMedia('(max-width:640px)').matches;
      const inSet = id => all || !PBY[id].adv;
      const btnE = h('button', { class: 'btn on', type: 'button', 'aria-pressed': 'true', 'on:click': () => setMode('explore') }, 'Explorer');
      const btnF = h('button', { class: 'btn', type: 'button', 'aria-pressed': 'false', 'on:click': () => setMode('find') }, 'Retrouve-le');
      const btnZ = h('button', { class: 'btn', type: 'button', 'aria-pressed': 'false', 'on:click': () => { const z = frame.classList.toggle('zoom'); btnZ.classList.toggle('on', z); btnZ.setAttribute('aria-pressed', z); btnZ.textContent = z ? 'Voir en entier' : 'Agrandir le schéma'; } }, 'Agrandir le schéma');
      const btnA = h('button', { class: 'btn', type: 'button', 'aria-pressed': 'false', 'on:click': () => setAll(!all) }, 'Toutes les pièces (' + PARTS.length + ')');
      const countEl = h('span', { class: 'bateau-count', 'aria-live': 'polite' });
      b.append(h('div', { class: 'controls' }, btnE, btnF, btnZ, btnA), countEl);

      const frame = h('div', { class: 'bateau-frame', html: profileSVG() });
      const svg = frame.querySelector('svg');
      svg.classList.add('ess');
      if (isMobile) { frame.classList.add('zoom'); btnZ.classList.add('on'); btnZ.setAttribute('aria-pressed', 'true'); btnZ.textContent = 'Voir en entier'; }
      const fiche = h('div', { class: 'bateau-fiche', 'aria-live': 'polite' });
      const findBox = h('div', { class: 'bateau-findbox' });
      findBox.hidden = true;
      const side = h('div', { class: 'bateau-side', style: { display: 'flex', flexDirection: 'column', gap: '12px', minWidth: '0' } }, fiche, findBox);
      b.append(h('div', { class: 'bateau-split' }, frame, side));

      const seen = new Set();
      const partsEls = id => svg.querySelectorAll('[data-part="' + id + '"]');
      function mark(id, state) { partsEls(id).forEach(el => el.classList.add('is-' + state)); }
      function unmark(states) { svg.querySelectorAll('[class*="is-"]').forEach(el => states.forEach(s => el.classList.remove('is-' + s))); }
      function refreshCount() { const tot = PARTS.filter(p => inSet(p.id)).length; countEl.textContent = 'Découvertes : ' + [...seen].filter(inSet).length + ' / ' + tot + (all ? '' : ' (essentielles)'); }
      function setAll(v) {
        all = v; svg.classList.toggle('ess', !all);
        btnA.classList.toggle('on', all); btnA.setAttribute('aria-pressed', all);
        btnA.textContent = all ? 'Seulement l\'essentiel (' + NCORE + ')' : 'Toutes les pièces (' + PARTS.length + ')';
        if (mode === 'find') { unmark(['ok', 'ko']); finder.start(); } else { unmark(['sel']); selectedId = null; showPlaceholder(); }
        refreshCount();
      }
      function refreshSeen() { seen.forEach(id => svg.querySelectorAll('.bateau-hot[data-part="' + id + '"]').forEach(el => el.classList.add('is-seen'))); }

      function showPlaceholder() {
        fiche.innerHTML = '';
        fiche.append(h('h3', null, 'Touche un numéro'), h('p', { class: 'empty' }, 'Chaque point numéroté du schéma est une pièce de BiWi. Les points qui pulsent n\'ont pas encore été découverts.'));
        const det = h('details', isMobile ? { open: '' } : null, h('summary', { style: { cursor: 'pointer', fontWeight: '600', minHeight: '44px', display: 'flex', alignItems: 'center' } }, 'Voir la liste des pièces'));
        const list = h('div', { style: { display: 'flex', flexWrap: 'wrap', gap: '6px', marginTop: '8px' } });
        PARTS.filter(p => inSet(p.id)).forEach(p => list.append(h('button', { class: 'chip', type: 'button', 'on:click': () => pick(p.id) }, p.n + ' · ' + p.name)));
        det.append(list); fiche.append(det);
      }
      function pick(id) {
        if (mode === 'find') { finder.answer(id); return; }
        const p = PBY[id];
        if (!inSet(id)) setAll(true);
        unmark(['sel']);
        selectedId = id; seen.add(id); mark(id, 'sel'); refreshSeen();
        renderFiche(fiche, p);
        refreshCount();
        if (PARTS.filter(q => inSet(q.id)).every(q => seen.has(q.id))) fiche.append(h('p', null, h('b', null, all ? 'Tu as tout vu ! Passe au mode « Retrouve-le ».' : 'Tu as vu les pièces essentielles ! Passe au mode « Retrouve-le », ou touche « Toutes les pièces » pour aller plus loin.')));
        try { fiche.scrollIntoView({ block: 'nearest', behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' }); } catch (e) {}
      }
      svg.addEventListener('click', e => { const el = e.target.closest && e.target.closest('[data-part]'); if (el) pick(el.getAttribute('data-part')); });
      svg.addEventListener('keydown', e => { if ((e.key === 'Enter' || e.key === ' ') && e.target.classList && e.target.classList.contains('bateau-hot')) { e.preventDefault(); pick(e.target.getAttribute('data-part')); } });

      const finder = makeFinder(findBox, {
        getIds: () => PARTS.filter(p => inSet(p.id)).map(p => p.id),
        rounds: 10,
        label: id => PBY[id].name,
        def: id => PBY[id].def,
        mark, clear: () => unmark(['ok', 'ko']),
        ok: id => ({ gv: 'Oui, la GV : c\'est elle qu\'on réduit avec les ris.', etai: 'Bien vu. N\'oublie pas : l\'étai tient le mât, il ne bouge pas.', genois: 'Le génois, c\'est la voile de devant. Martin est au winch !', bome: 'Bien vu. Et tu gardes la tête basse !', safran: 'Oui, le safran : ce qui dirige, sous l\'eau.', quille: 'Oui, la quille : le poids qui redresse BiWi.' }[id] || 'Bien vu, matelot.'),
        ko: (id, tg) => 'Pas grave. Tu as touché « ' + PBY[id].name + ' ». Relis la fiche de « ' + PBY[tg].name + ' » en mode Explorer.'
      });

      function setMode(m) {
        mode = m;
        btnE.classList.toggle('on', m === 'explore'); btnF.classList.toggle('on', m === 'find');
        btnE.setAttribute('aria-pressed', m === 'explore'); btnF.setAttribute('aria-pressed', m === 'find');
        svg.classList.toggle('find', m === 'find');
        svg.querySelectorAll('.bateau-hot').forEach(el => { const p = PBY[el.getAttribute('data-part')]; el.setAttribute('aria-label', m === 'find' ? 'Point ' + p.n : p.n + ' : ' + p.name); });
        unmark(['sel', 'ok', 'ko']);
        if (m === 'find') { fiche.hidden = true; findBox.hidden = false; finder.start(); }
        else { finder.stop(); findBox.hidden = true; fiche.hidden = false; selectedId = null; showPlaceholder(); }
      }
      svg.querySelectorAll('.bateau-hot').forEach(el => { const p = PBY[el.getAttribute('data-part')]; el.setAttribute('aria-label', p.n + ' : ' + p.name); });
      showPlaceholder(); refreshCount();

      api.callout(b, 'retenir', `<ul><li>${t('Gréement dormant')} : mât, étai, pataras, haubans, barres de flèche. Il ne bouge pas.</li><li>Sous l'eau : la quille (stabilité) et le safran (direction).</li><li>La ${t('Bôme')} balaye le cockpit : on baisse la tête à chaque changement de bord.</li><li>La bouée fer à cheval reste libre, au balcon arrière.</li></ul>`);
    }

    /* ================================================================== SECTION 3 */
    {
      const b = api.section(root, 'Vu du dessus : bâbord, tribord, avant, arrière', { lead: 'Où est-il, par rapport à BiWi ?' });
      api.say(b, 'bruno', `En mer, on ne dit pas « à gauche » ou « à droite » : on donne la position par rapport à l'axe du bateau. On découpe l'horizon autour de BiWi : <b>droit devant</b>, <b>sur l'avant</b>, <b>par le travers</b>, <b>sur l'arrière</b>, <b>droit derrière</b>. Et on précise le côté : bâbord ou tribord.`);
      api.say(b, 'marie', `La nuit, les feux t'aident : <b style="color:var(--babord)">rouge à bâbord</b>, <b style="color:var(--tribord)">vert à tribord</b>, et blanc à l'arrière. Si tu vois le feu rouge d'un bateau, c'est son côté bâbord qui est tourné vers toi.`);

      const W = 640, H = 440, CX = 320, CY = 220;
      const canvas = h('canvas', { class: 'stage', role: 'img', 'aria-label': 'BiWi vue du dessus avec un objet autour' });
      const ctx = api.setupCanvas(canvas, W, H);
      const SECT = [
        { id: 'devant', label: 'Droit devant', rng: [-8, 8], side: null, exp: 'Droit devant : dans l\'axe de l\'étrave, à moins de 10° de chaque côté.' },
        { id: 'avant-tribord', label: 'Sur l\'avant tribord', rng: [14, 64], side: 'tribord', exp: 'Sur l\'avant : entre l\'étrave et le travers.' },
        { id: 'travers-tribord', label: 'Par le travers tribord', rng: [72, 108], side: 'tribord', exp: 'Par le travers : à angle droit de l\'axe du bateau (autour de 90°).' },
        { id: 'arriere-tribord', label: 'Sur l\'arrière tribord', rng: [118, 166], side: 'tribord', exp: 'Sur l\'arrière : entre le travers et la poupe.' },
        { id: 'derriere', label: 'Droit derrière', rng: [172, 188], side: null, exp: 'Droit derrière : dans l\'axe, vers la poupe.' },
        { id: 'arriere-babord', label: 'Sur l\'arrière bâbord', rng: [-166, -118], side: 'bâbord', exp: 'Sur l\'arrière : entre le travers et la poupe.' },
        { id: 'travers-babord', label: 'Par le travers bâbord', rng: [-108, -72], side: 'bâbord', exp: 'Par le travers : à angle droit de l\'axe du bateau (autour de 90°).' },
        { id: 'avant-babord', label: 'Sur l\'avant bâbord', rng: [-64, -14], side: 'bâbord', exp: 'Sur l\'avant : entre l\'étrave et le travers.' }
      ];
      const SBY = {}; SECT.forEach(s => { SBY[s.id] = s; });
      const KINDS = [
        { k: 'bouee', n: 'La bouée jaune' }, { k: 'cargo', n: 'Le cargo' }, { k: 'phare', n: 'Le phare' }, { k: 'voilier', n: 'Le voilier' }
      ];
      let heading = 0, obj = null, aide = true, answered = false, good = 0, total = 0, bag = [];
      const fpx = px => { const r = canvas.clientWidth / W; return Math.round(r > 0 ? Math.max(px, 13 / r) : px); };
      const rad = d => d * Math.PI / 180;
      const pt = (brg, r) => [CX + r * Math.sin(rad(brg)), CY - r * Math.cos(rad(brg))];

      function drawObj(o) {
        const C = api.colors();
        const [x, y] = pt(heading + o.b, o.r);
        ctx.save(); ctx.translate(x, y);
        ctx.lineWidth = 2; ctx.strokeStyle = C.ink;
        if (o.k === 'bouee') {
          ctx.fillStyle = C.yellow; ctx.beginPath(); ctx.arc(0, 0, 11, 0, 7); ctx.fill(); ctx.stroke();
          ctx.fillStyle = C.ink; ctx.beginPath(); ctx.arc(0, 0, 3, 0, 7); ctx.fill();
        } else if (o.k === 'cargo') {
          ctx.fillStyle = C.inkSoft; ctx.beginPath(); ctx.moveTo(-30, -9); ctx.lineTo(24, -9); ctx.lineTo(34, 0); ctx.lineTo(24, 9); ctx.lineTo(-30, 9); ctx.closePath(); ctx.fill(); ctx.stroke();
          ctx.fillStyle = C.card; ctx.fillRect(-26, -6, 10, 12); ctx.strokeRect(-26, -6, 10, 12);
          ctx.fillStyle = C.babord; ctx.fillRect(-10, -6, 28, 12); ctx.strokeRect(-10, -6, 28, 12);
        } else if (o.k === 'phare') {
          ctx.fillStyle = C.card; ctx.beginPath(); ctx.moveTo(-7, 14); ctx.lineTo(-4, -12); ctx.lineTo(4, -12); ctx.lineTo(7, 14); ctx.closePath(); ctx.fill(); ctx.stroke();
          ctx.fillStyle = C.babord; ctx.fillRect(-5.5, -2, 11, 6);
          ctx.fillStyle = C.yellow; ctx.beginPath(); ctx.arc(0, -17, 5, 0, 7); ctx.fill(); ctx.stroke();
        } else {
          ctx.fillStyle = C.card; ctx.beginPath(); ctx.moveTo(-22, 10); ctx.lineTo(24, 10); ctx.lineTo(16, 18); ctx.lineTo(-16, 18); ctx.closePath(); ctx.fill(); ctx.stroke();
          ctx.fillStyle = C.paper; ctx.beginPath(); ctx.moveTo(0, 8); ctx.lineTo(0, -26); ctx.lineTo(18, 8); ctx.closePath(); ctx.fill(); ctx.stroke();
          ctx.beginPath(); ctx.moveTo(-3, 8); ctx.lineTo(-3, -16); ctx.lineTo(-18, 8); ctx.closePath(); ctx.fill(); ctx.stroke();
        }
        ctx.restore();
        ctx.save(); ctx.font = '600 ' + fpx(14) + 'px "Source Sans 3", system-ui, sans-serif'; ctx.textAlign = 'center'; ctx.fillStyle = C.ink;
        ctx.fillText(o.n, x, y + (o.k === 'phare' ? 30 : 32));
        ctx.restore();
      }
      function wedge(a0, a1, color, alpha) {
        ctx.beginPath(); ctx.moveTo(CX, CY);
        ctx.arc(CX, CY, 205, rad(heading + a0 - 90), rad(heading + a1 - 90));
        ctx.closePath(); ctx.globalAlpha = alpha; ctx.fillStyle = color; ctx.fill(); ctx.globalAlpha = 1;
      }
      function draw() {
        const C = api.colors();
        ctx.clearRect(0, 0, W, H);
        ctx.fillStyle = C.sea; ctx.fillRect(0, 0, W, H);
        ctx.strokeStyle = C.line; ctx.lineWidth = 1; ctx.setLineDash([3, 6]);
        [90, 150, 200].forEach(r => { ctx.beginPath(); ctx.arc(CX, CY, r, 0, 7); ctx.stroke(); });
        ctx.setLineDash([]);
        if (aide) {
          wedge(10, 67.5, C.tribord, .16); wedge(67.5, 112.5, C.tribord, .07); wedge(112.5, 170, C.tribord, .16);
          wedge(-67.5, -10, C.babord, .16); wedge(-112.5, -67.5, C.babord, .07); wedge(-170, -112.5, C.babord, .16);
          ctx.strokeStyle = C.inkSoft; ctx.lineWidth = 1.2; ctx.setLineDash([5, 5]);
          [10, 67.5, 112.5, 170, -10, -67.5, -112.5, -170].forEach(a => { const p = pt(heading + a, 205); ctx.beginPath(); ctx.moveTo(CX, CY); ctx.lineTo(p[0], p[1]); ctx.stroke(); });
          ctx.setLineDash([]);
          ctx.fillStyle = C.ink; ctx.font = '600 ' + fpx(13) + 'px "Source Sans 3", system-ui, sans-serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
          [[40, 'avant'], [90, 'travers'], [140, 'arrière']].forEach(([a, tx]) => {
            [1, -1].forEach(sg => { const p = pt(heading + sg * a, 100); ctx.fillText(tx, p[0], p[1]); });
          });
        }
        // axe du bateau
        ctx.strokeStyle = C.ink; ctx.lineWidth = 1.2; ctx.setLineDash([2, 4]);
        const f1p = pt(heading, 205), f2p = pt(heading + 180, 205);
        ctx.beginPath(); ctx.moveTo(f1p[0], f1p[1]); ctx.lineTo(f2p[0], f2p[1]); ctx.stroke(); ctx.setLineDash([]);
        api.drawBoatTop(ctx, { x: CX, y: CY, heading, scale: 1 });
        // étiquettes de bord
        const loc = (lx, ly) => { const c = Math.cos(rad(heading)), s = Math.sin(rad(heading)); return [CX + lx * c - ly * s, CY + lx * s + ly * c]; };
        ctx.font = '700 ' + fpx(15) + 'px "Barlow Condensed", "Arial Narrow", sans-serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
        let p = loc(-70, 6); ctx.fillStyle = C.babord; ctx.fillText('BÂBORD', p[0], p[1]);
        p = loc(70, 6); ctx.fillStyle = C.tribord; ctx.fillText('TRIBORD', p[0], p[1]);
        p = loc(0, -84); ctx.fillStyle = C.ink; ctx.fillText('▲ AVANT', p[0], p[1]);
        if (obj) drawObj(obj);
      }
      function nextObj() {
        if (!bag.length) bag = shuffle(SECT.map(s => s.id));
        const s = SBY[bag.pop()];
        const kind = KINDS[Math.floor(Math.random() * KINDS.length)];
        obj = { k: kind.k, n: kind.n, sect: s.id, b: Math.round(rnd(s.rng[0], s.rng[1])), r: rnd(140, 178) };
        heading = Math.floor(Math.random() * 12) * 30;
        answered = false;
        qText.innerHTML = '<b>' + kind.n + '</b> est autour de BiWi. Où est-il ?';
        fb.className = 'bateau-fb'; fb.textContent = 'La proue (▲ AVANT) pointe à ' + String(heading).padStart(3, '0') + '° : mais tu réponds par rapport au bateau, pas à l\'écran.';
        btns.forEach(bt => { bt.disabled = false; bt.className = 'btn'; });
        nx.style.display = 'none';
        draw();
      }
      function answer(sid, bt) {
        if (answered) return; answered = true; total++;
        const ok = sid === obj.sect, rs = SBY[obj.sect], cs = SBY[sid];
        if (ok) good++;
        btns.forEach(x => { x.disabled = true; if (x.dataset.s === obj.sect) x.classList.add('ok'); });
        if (!ok) bt.classList.add('ko');
        const ang = Math.abs(obj.b);
        let msg = obj.n + ' est à ' + (ang > 90 ? (180 - ang) + '° de l\'axe vers l\'arrière' : ang + '° de l\'étrave') + (rs.side ? ', côté ' + rs.side + (rs.side === 'tribord' ? ' (à ta droite, feu vert)' : ' (à ta gauche, feu rouge)') : '') + '. ' + rs.exp;
        if (!ok) {
          if (rs.side && cs.side && rs.side !== cs.side) msg = 'Mauvais côté : tu as mélangé bâbord et tribord. Pense à BATTERIE : BA à gauche, TRI à droite. ' + msg;
          else if (rs.side && cs.side) msg = 'Bon côté, mais pas le bon secteur. ' + msg;
          else msg = 'Pas tout à fait. ' + msg;
        }
        fb.className = 'bateau-fb ' + (ok ? 'ok' : 'ko'); fb.innerHTML = '';
        fb.append(h('b', null, ok ? 'Exact ! ' : ''), msg);
        score.textContent = 'Score : ' + good + ' / ' + total;
        nx.style.display = ''; nx.focus({ preventScroll: true });
      }
      const qText = h('div', { class: 'bateau-ask' });
      const fb = h('div', { class: 'bateau-fb', role: 'status', 'aria-live': 'polite' });
      const score = h('span', { class: 'bateau-count' }, 'Score : 0 / 0');
      const btns = SECT.map(s => { const bt = h('button', { class: 'btn', type: 'button', 'on:click': () => answer(s.id, bt) }, s.label); bt.dataset.s = s.id; return bt; });
      const nx = h('button', { class: 'btn primary', type: 'button', 'on:click': nextObj }, 'Objet suivant');
      const aideBtn = h('button', { class: 'btn small on', type: 'button', 'aria-pressed': 'true', 'on:click': () => { aide = !aide; aideBtn.classList.toggle('on', aide); aideBtn.setAttribute('aria-pressed', aide); draw(); } }, 'Afficher les secteurs');
      const qBox = h('div', { class: 'panel', style: { display: 'flex', flexDirection: 'column', gap: '10px' } }, qText, h('div', { class: 'bateau-q' }, btns), fb, h('div', { class: 'controls' }, nx, aideBtn), score);
      b.append(h('div', { class: 'row' }, h('div', { class: 'grow', style: { flexBasis: '340px' } }, canvas), h('div', { class: 'grow', style: { flexBasis: '300px' } }, qBox)));
      const mq = window.matchMedia ? window.matchMedia('(prefers-color-scheme: dark)') : null;
      if (mq && mq.addEventListener) { mq.addEventListener('change', draw); offs.push(() => mq.removeEventListener('change', draw)); }
      nextObj();
      if (window.ResizeObserver) { const ro = new ResizeObserver(() => draw()); ro.observe(canvas); offs.push(() => ro.disconnect()); }
      b.append(h('p', { class: 'bateau-sec-note' }, 'Au-delà de 112,5° de chaque côté, on ne voit plus que le feu blanc de poupe.'));
      api.callout(b, 'retenir', `<ul><li>On repère un objet par rapport à l'axe de BiWi : <b>droit devant</b>, <b>sur l'avant</b>, <b>par le travers</b>, <b>sur l'arrière</b>, <b>droit derrière</b>.</li><li>On ajoute le côté : ${t('Bâbord')} (gauche, rouge) ou ${t('Tribord')} (droite, vert).</li><li>Le travers, c'est à angle droit de l'axe du bateau, autour de 90°.</li></ul>`);
    }

    /* ================================================================== SECTION 4 */
    {
      const b = api.section(root, 'Ce qui bouge et ce qui tient', { lead: 'Gréement dormant ou gréement courant ?' });
      api.say(b, 'bruno', `Tout ce qui tient le mât debout, on l'appelle le ${t('Gréement dormant', 'gréement dormant')} : étai, pataras, haubans. Ça ne bouge pas en navigation. Tout ce qu'on manœuvre pour les voiles, c'est le ${t('Gréement courant', 'gréement courant')} : les ${t('Drisse', 'drisses')} montent les voiles, les ${t('Écoute', 'écoutes')} les règlent.`);
      api.say(b, 'martin', `Donc l'écoute, c'est une corde ?`);
      api.say(b, 'bruno', `À bord, on dit un <b>bout</b> (on prononce « boute »). Le mot « corde » n'existe pas sur un bateau, sauf pour la cloche. Retiens aussi : un bout porte le nom de sa fonction.`);

      const ITEMS = [
        { t: 'Étai', c: 'dormant', e: 'L\'étai tient le mât vers l\'avant. Il ne se manœuvre pas : dormant.' },
        { t: 'Pataras', c: 'dormant', e: 'Le pataras tient le mât vers l\'arrière, câble fixe : dormant.' },
        { t: 'Hauban', c: 'dormant', e: 'Le hauban tient le mât sur le côté, toujours tendu : dormant.' },
        { t: 'Drisse de GV', c: 'courant', e: 'La drisse hisse la voile le long du mât. On la manœuvre : courant.' },
        { t: 'Drisse de génois', c: 'courant', e: 'Même fonction que pour la GV : elle monte la voile d\'avant. Courant.' },
        { t: 'Écoute de GV', c: 'courant', e: 'L\'écoute règle l\'angle de la grande voile, on la borde ou on la choque : courant.' },
        { t: 'Écoute de génois', c: 'courant', e: 'Elle règle l\'angle du génois, depuis le winch : courant.' },
        { t: 'Drisse de spi', c: 'courant', e: 'Elle monte le spi. On la manœuvre : courant.', adv: true },
        { t: 'Balancine', c: 'courant', adv: true, e: 'La balancine retient le bout de la bôme vers le haut quand on affale la GV. On la manœuvre : courant.' },
        { t: 'Hale-bas', c: 'courant', adv: true, e: 'Le hale-bas tire la bôme vers le bas pour tendre la voile. Réglable : courant.' },
        { t: 'Bosse de ris', c: 'courant', adv: true, e: 'La bosse de ris tire la voile vers la bôme quand on prend un ris. On la manœuvre : courant.' }
      ,{ t: 'Bas-hauban', c: 'dormant', adv: true, e: 'Un bas-hauban soutient le mât plus bas que les haubans principaux. Câble fixe : dormant.' }
      ];
      let advOn = false;
      const nAdv = ITEMS.filter(x => x.adv).length;
      let pool = [], selIdx = null, errors = 0, placed = 0;
      const poolEl = h('div', { class: 'bateau-pool' });
      const fb = h('div', { class: 'bateau-fb', role: 'status', 'aria-live': 'polite' }, 'Touche une étiquette, puis la colonne où elle va.');
      const lists = {};
      function mkCol(cls, title, small) {
        const lst = h('div', { class: 'liste' });
        lists[cls] = lst;
        return h('div', { class: 'bateau-col ' + cls }, h('button', { class: 'btn place', type: 'button', 'on:click': () => place(cls) }, title), h('small', null, small), lst);
      }
      const cols = h('div', { class: 'bateau-tri' },
        mkCol('dormant', 'Gréement dormant', 'Il tient le mât. Il ne bouge pas en navigation.'),
        mkCol('courant', 'Gréement courant', 'Il se manœuvre : il monte, descend ou règle les voiles.'));
      const resultBox = h('div');
      function build() {
        pool = shuffle(ITEMS.filter(x => advOn || !x.adv)).map((it, i) => Object.assign({ id: i }, it));
        selIdx = null; errors = 0; placed = 0;
        lists.dormant.innerHTML = ''; lists.courant.innerHTML = ''; resultBox.innerHTML = '';
        fb.className = 'bateau-fb'; fb.textContent = 'Touche une étiquette, puis la colonne où elle va.';
        drawPool();
      }
      function drawPool() {
        poolEl.innerHTML = '';
        pool.filter(it => !it.done).forEach(it => {
          const bt = h('button', { class: 'bateau-tag' + (selIdx === it.id ? ' on' : ''), type: 'button', 'aria-pressed': selIdx === it.id ? 'true' : 'false', 'on:click': () => { selIdx = selIdx === it.id ? null : it.id; drawPool(); } }, it.t);
          bt.dataset.id = it.id;
          poolEl.append(bt);
        });
        if (!poolEl.children.length) poolEl.append(h('span', { class: 'bateau-count' }, 'Toutes les étiquettes sont classées.'));
      }
      function place(cls) {
        if (selIdx == null) { fb.className = 'bateau-fb'; fb.textContent = 'Choisis d\'abord une étiquette, puis touche la colonne.'; return; }
        const it = pool.find(x => x.id === selIdx);
        if (it.c === cls) {
          it.done = true; placed++; selIdx = null;
          lists[cls].append(h('span', { class: 'bateau-tag ok' }, it.t));
          fb.className = 'bateau-fb ok'; fb.innerHTML = ''; fb.append(h('b', null, 'Oui ! '), it.e);
          drawPool();
          if (placed === pool.length) finish();
        } else {
          errors++;
          fb.className = 'bateau-fb ko'; fb.innerHTML = ''; fb.append(h('b', null, 'Non. '), it.e);
          const bt = poolEl.querySelector('[data-id="' + it.id + '"]');
          if (bt) { bt.classList.remove('ko'); void bt.offsetWidth; bt.classList.add('ko'); }
        }
      }
      function finish() {
        resultBox.innerHTML = '';
        resultBox.append(api.say(null, 'bruno', errors === 0 ? 'Sans faute ! Tu as bien compris la différence : ce qui tient, ce qui bouge.' : errors <= 3 ? 'Bien joué, avec ' + errors + ' erreur' + (errors > 1 ? 's' : '') + '. Souviens-toi : si on le manœuvre, c\'est du courant.' : 'Tu as fait ' + errors + ' erreurs, c\'est normal au début. Relis : ce qui tient le mât = dormant, ce qu\'on tire ou relâche = courant.'),
          h('div', { style: { marginTop: '10px' } }, h('button', { class: 'btn', type: 'button', 'on:click': build }, 'Recommencer')));
      }
      const advBtn = h('button', { class: 'btn', type: 'button', 'aria-pressed': 'false', 'on:click': () => { advOn = !advOn; advBtn.setAttribute('aria-pressed', advOn); advBtn.classList.toggle('on', advOn); advBtn.textContent = advOn ? 'Retirer les ' + nAdv + ' termes avancés' : 'Ajouter ' + nAdv + ' termes avancés au jeu'; build(); } }, 'Ajouter ' + nAdv + ' termes avancés au jeu');
      b.append(poolEl, cols, fb, resultBox,
        h('details', { class: 'plus' }, h('summary', null, 'Pour aller plus loin'), h('p', { class: 'bateau-sec-note' }, 'Termes de skipper : balancine, hale-bas, bosse de ris, bas-hauban, drisse de spi. Pas indispensable pour ta première sortie.'), h('div', { class: 'controls' }, advBtn)));
      build();
      api.callout(b, 'retenir', `<ul><li><b>Dormant</b> (étai, pataras, haubans) : il tient le mât, il ne bouge pas.</li><li><b>Courant</b> : ce qu'on manœuvre. Les <b>drisses</b> montent les voiles, les <b>écoutes</b> les règlent.</li><li>À bord, une corde s'appelle un <b>bout</b>.</li></ul>`);
    }

    /* ================================================================== SECTION 5 */
    {
      const b = api.section(root, 'Les voiles de BiWi', { lead: 'Trois voiles, trois coins, trois bords.' });
      api.say(b, 'bruno', `Toutes les voiles triangulaires ont les mêmes noms. Trois <b>coins</b> : la ${t('Têtière', 'têtière')} en haut, le ${t("Point d'amure", "point d'amure")} en bas devant, le ${t("Point d'écoute", "point d'écoute")} en bas derrière. Et trois <b>bords</b> : le ${t('Guindant', 'guindant')} devant, la ${t('Chute', 'chute')} derrière, la ${t('Bordure', 'bordure')} en bas.`);
      b.append(h('div', { class: 'bateau-sails', html:
        '<div><b>Grande voile</b><em>derrière le mât</em><span>Accrochée au mât et à la bôme. Lattes et deux bandes de ris pour la réduire. Elle sert à toutes les allures.</span></div>' +
        '<div><b>Génois</b><em>devant le mât</em><span>Accroché à l\'étai, enroulé sur son enrouleur. Grande voile d\'avant : elle déborde derrière le mât. Très efficace au près.</span></div>' +
        '<div><b>Spi</b><em>au portant</em><span>Grande voile légère et symétrique, tenue par un tangon. Réservé aux allures portantes : du largue au vent arrière.</span></div>' }));
      api.say(b, 'martin', `Et si je veux savoir lequel est l'amure et lequel est l'écoute ?`);
      api.say(b, 'bruno', `Choisis une voile, touche les numéros pour les révéler, ou passe en mode « Teste-moi » : je te dis un nom, tu touches la bonne partie.`);

      let key = 'gv', mode = 'explore';
      const tabs = h('div', { class: 'bateau-tabs' });
      const tabBtns = {};
      Object.keys(SAILS).forEach(k => { const tb = h('button', { class: 'btn' + (k === key ? ' on' : ''), type: 'button', 'on:click': () => setSail(k) }, SAILS[k].label); tabBtns[k] = tb; tabs.append(tb); });
      const mE = h('button', { class: 'btn small on', type: 'button', 'on:click': () => setMode('explore') }, 'Révéler');
      const mF = h('button', { class: 'btn small', type: 'button', 'on:click': () => setMode('find') }, 'Teste-moi');
      b.append(h('div', { class: 'row', style: { alignItems: 'center' } }, tabs, h('div', { class: 'controls', style: { flex: '0 1 auto' } }, mE, mF)));
      const frame = h('div', { class: 'bateau-frame', style: { maxWidth: '100%' } });
      const fiche = h('div', { class: 'bateau-fiche', 'aria-live': 'polite' });
      const findBox = h('div', { class: 'bateau-findbox' }); findBox.hidden = true;
      b.append(h('div', { class: 'bateau-split' }, frame, h('div', { style: { display: 'flex', flexDirection: 'column', gap: '12px', minWidth: 0 } }, fiche, findBox)));
      let svg;
      const seenS = new Set();
      const cur = () => SAILS[key];
      const pObj = id => ({ id, n: cur().ids.indexOf(id) + 1, name: SAIL_PARTS[id].name, def: SAIL_PARTS[id].def });
      function mark(id, state) { svg.querySelectorAll('[data-part="' + id + '"]').forEach(el => el.classList.add('is-' + state)); }
      function unmark(states) { svg.querySelectorAll('[class*="is-"]').forEach(el => states.forEach(s => el.classList.remove('is-' + s))); }
      function pick(id) {
        if (mode === 'find') { finder.answer(id); return; }
        if (!cur().ids.includes(id)) return;
        unmark(['sel']); mark(id, 'sel');
        seenS.add(key + id);
        svg.querySelectorAll('.bateau-hot[data-part="' + id + '"]').forEach(el => el.classList.add('is-seen'));
        renderFiche(fiche, pObj(id), cur().place[id]);
      }
      function placeholder() {
        fiche.innerHTML = '';
        fiche.append(h('h3', null, cur().label), h('p', { class: 'empty' }, 'Touche un numéro sur la voile : ' + cur().ids.length + ' parties à découvrir. Les coins sont les gros points magenta, les bords sont les traits épais.'));
      }
      function build() {
        frame.innerHTML = sailSVG(key); svg = frame.querySelector('svg');
        svg.addEventListener('click', e => { const el = e.target.closest && e.target.closest('[data-part]'); if (el) pick(el.getAttribute('data-part')); });
        svg.addEventListener('keydown', e => { if ((e.key === 'Enter' || e.key === ' ') && e.target.classList && e.target.classList.contains('bateau-hot')) { e.preventDefault(); pick(e.target.getAttribute('data-part')); } });
        svg.querySelectorAll('.bateau-hot').forEach(el => { const id = el.getAttribute('data-part'); el.setAttribute('aria-label', mode === 'find' ? 'Point ' + pObj(id).n : pObj(id).n + ' : ' + SAIL_PARTS[id].name); });
        svg.classList.toggle('find', mode === 'find');
      }
      const finder = makeFinder(findBox, {
        getIds: () => cur().ids,
        label: id => SAIL_PARTS[id].name,
        def: id => SAIL_PARTS[id].def,
        mark: (id, s) => mark(id, s), clear: () => unmark(['ok', 'ko']),
        ok: id => 'Bien vu : ' + SAIL_PARTS[id].name.toLowerCase() + '. ' + (cur().place[id] || ''),
        ko: (id, tg) => 'Tu as touché ' + SAIL_PARTS[id].name.toLowerCase() + '. Repasse en mode « Révéler » pour revoir ' + SAIL_PARTS[tg].name.toLowerCase() + '.'
      });
      function setSail(k) {
        key = k; Object.keys(tabBtns).forEach(x => tabBtns[x].classList.toggle('on', x === k));
        finder.stop(); build();
        if (mode === 'find') finder.start(); else placeholder();
      }
      function setMode(m) {
        mode = m; mE.classList.toggle('on', m === 'explore'); mF.classList.toggle('on', m === 'find');
        finder.stop(); build();
        if (m === 'find') { fiche.hidden = true; findBox.hidden = false; finder.start(); }
        else { findBox.hidden = true; fiche.hidden = false; placeholder(); }
      }
      build(); placeholder();
      api.callout(b, 'retenir', `<ul><li>Trois <b>coins</b> : ${t('Têtière', 'têtière')} (en haut, la drisse), ${t("Point d'amure", "point d'amure")} (devant, fixé au bateau), ${t("Point d'écoute", "point d'écoute")} (derrière, l'écoute).</li><li>Trois <b>bords</b> : ${t('Guindant', 'guindant')} (avant), ${t('Chute', 'chute')} (arrière), ${t('Bordure', 'bordure')} (bas).</li><li>Si le guindant faseye (bat), c'est que la voile est trop choquée.</li></ul>`);
    }

    /* ================================================================== SECTION 6 */
    {
      const b = api.section(root, 'Quiz', { lead: 'Valide ton badge Mousse (60 % requis).' });
      api.say(b, 'bruno', 'Dernière étape : quelques questions pour vérifier que tu connais BiWi. Relis les sections si tu hésites.');
      api.quiz(b, 'bateau');
    }

    return () => {
      timers.forEach(clearTimeout);
      offs.forEach(f => { try { f(); } catch (e) {} });
    };
  }
});
})();
