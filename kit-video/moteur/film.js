// Le Duc maison : MOTEUR COMMUN des vidéos verticales 9:16. NE PAS modifier pour changer un texte ou une durée :
// tout est dans episodes/<épisode>/scenario.js (et donnees.js pour les courbes). Chaque type de scène est une fonction
// (ctx, p, S, IMG) de l'objet V plus bas, p = temps écoulé dans la scène (s). Catalogue : CATALOGUE-SCENES.md.
import * as M from './motion.js';
import { NJEU } from '../plans/index.js';   // nombre d'images par plan filmé du jeu (30 i/s, plans/<plan>/000.jpg…)
const EPISODE = new URL('./', location.href);   // le dossier de l'épisode ouvert (episodes/<épisode>/)
const SC = await import(new URL('scenario.js', EPISODE).href);
const DON = await import(new URL('donnees.js', EPISODE).href).catch(() => ({}));
const STYLE_DEFAUT = { papier: '#f4efe4', encre: '#2b2418', doux: '#7a6e5c', accent: '#8a3b12', or: '#c99a1e', vert: '#3f7a3a', bleu: '#3c6fb0', rouge: '#b23a3a' };
const SCENES = SC.SCENES, C = { ...STYLE_DEFAUT, ...(SC.STYLE || {}) };
const COURBES = DON.COURBES || {}, MORAL = DON.MORAL || {}, TOURS = DON.TOURS || {};
const PLAN = (nom, i) => new URL(`../plans/${nom}/${String(i).padStart(3, '0')}.jpg`, import.meta.url).href;

const { W, H, E, prog, lerp, clamp, spring, SPRING, font, fill, rrect, cover, hash01 } = M;
const D = 'Display', U = 'UI';

// ---------------------------------------------------------------- frise des scènes et images
let t0 = 0;
const FRISE = SCENES.map((s) => { const r = { ...s, debut: t0 }; t0 += s.duree; return r; });
const IMAGES = {};
SCENES.forEach((s) => {
  ['image', 'gauche', 'droite'].forEach((k) => { if (s[k]) IMAGES[s[k]] = new URL(`images/${s[k]}.png`, EPISODE).href; });   // images fixes propres à l'épisode
  [...(s.jeux || []), ...(s.jeu ? [s.jeu] : [])].forEach((j) => {
    if (!NJEU[j]) { console.error('Plan du jeu inconnu : ' + j + ' (dossier plans/)'); return; }
    for (let i = 0; i < NJEU[j]; i++) IMAGES[`${j}_${i}`] = PLAN(j, i);
  });
});

// ---------------------------------------------------------------- texte
const sp = (p, d = 0, cfg = SPRING.gentle) => spring(Math.max(0, p - d), cfg);
function mots(ctx, str, x, y, taille, poids, fam, couleur, p, d = 0, align = 'center', ecart = 0.06) {
  // une ou plusieurs lignes (séparées par |), chaque mot arrive l'un après l'autre, comme dit à voix haute
  const lignes = str.split('|'); ctx.font = font(taille, poids, fam); ctx.textBaseline = 'alphabetic';
  let n = 0;
  lignes.forEach((l, li) => {
    const ws = l.split(' '), larg = ws.map((w) => ctx.measureText(w + ' ').width), tot = larg.reduce((a, b) => a + b, 0) - ctx.measureText(' ').width;
    let xx = align === 'center' ? x - tot / 2 : x;
    ws.forEach((w, wi) => {
      const k = clamp(sp(p, d + n * ecart, SPRING.snappy));
      if (k > 0) { ctx.globalAlpha = k; ctx.fillStyle = couleur; ctx.fillText(w, xx, y + li * taille * 1.2 + (1 - k) * taille * 0.5); ctx.globalAlpha = 1; }
      xx += larg[wi]; n++;
    });
  });
  return lignes.length * taille * 1.2;
}
function largeur(ctx, str, taille, poids, fam) { ctx.font = font(taille, poids, fam); return Math.max(...str.split('|').map((l) => ctx.measureText(l).width)); }
// légende parlée sur une carte papier (plans filmés et captures)
function legende(ctx, S, p, y = H * 0.68) {
  const t = 80, n = S.texte.split('|').length, w = Math.min(W - 80, largeur(ctx, S.texte, t, 700, D) + 110), h = n * t * 1.2 + 70;
  y = Math.min(y, 1470 - h + t + 20);   // reste au-dessus de l'interface des réseaux sociaux
  const k = clamp(sp(p, 0.05)); ctx.globalAlpha = 0.93 * k; ctx.fillStyle = C.papier; rrect(ctx, (W - w) / 2, y - t - 20 + (1 - k) * 40, w, h, 28); ctx.fill(); ctx.globalAlpha = 1;
  mots(ctx, S.texte, W / 2, y + 12, t, 700, D, C.encre, p, 0.15, 'center', 0.09);
}
const titreHaut = (ctx, S, p, y = H * 0.17, taille = 80, couleur = C.encre) => mots(ctx, S.texte, W / 2, y, taille, 700, D, couleur, p, 0.1, 'center', 0.08);
function sortie(ctx, p, duree) { const k = prog(p, duree - 0.3, duree); if (k > 0) { ctx.globalAlpha = k; fill(ctx, C.papier); ctx.globalAlpha = 1; } }
const logZoom = (S, p) => (S.zoom ? Math.exp(lerp(Math.log(S.zoom[0]), Math.log(S.zoom[1]), E.inOutSine(clamp(p / S.duree)))) : 1);
// plan filmé : on fond chaque image dans la suivante pour un mouvement fluide
function film(ctx, IMG, nom, p, duree, opts, R = [0, 0, W, H]) {
  const n = NJEU[nom], f = Math.min(p * 30, n - 1), i = Math.min(n - 2, Math.floor(f)), r = f - i, a = ctx.globalAlpha;
  if (IMG[`${nom}_${i}`]) cover(ctx, IMG[`${nom}_${i}`], R[0], R[1], R[2], R[3], opts);
  if (r > 0 && IMG[`${nom}_${i + 1}`]) { ctx.globalAlpha = r * a; cover(ctx, IMG[`${nom}_${i + 1}`], R[0], R[1], R[2], R[3], opts); ctx.globalAlpha = a; }
}

// ---------------------------------------------------------------- visuels
const V = {
  tours(ctx, p, S) {   // une grandeur tour par tour (habitants, trésor…) pour un ou deux Ducs ; zone des N derniers tours
    fill(ctx, C.papier);
    const h = titreHaut(ctx, S, p, H * 0.14, 74);
    if (S.sous_texte) mots(ctx, S.sous_texte, W / 2, H * 0.14 + h + 6, 40, 600, U, C.doux, p, 0.5, 'center', 0.03);
    const x0 = W * 0.15, x1 = W * 0.92, y0 = H * 0.7, y1 = H * 0.36, mx = S.max, T = S.T || 80;
    const Y = (v) => lerp(y0, y1, v / mx), X = (t) => lerp(x0, x1, t / T);
    if (S.zone) { const kz = prog(p, 0.6, 1.2); ctx.globalAlpha = 0.18 * kz; ctx.fillStyle = C.or; ctx.fillRect(X(T - S.zone), y1 - 20, X(T) - X(T - S.zone), y0 - y1 + 20); ctx.globalAlpha = kz;
      ctx.font = font(34, 700, U); ctx.fillStyle = C.or; ctx.textAlign = 'center'; { const zw = ctx.measureText(S.zone_nom || '').width; ctx.fillText(S.zone_nom || '', Math.min((X(T - S.zone) + X(T)) / 2, W - 24 - zw / 2), y1 - 32); }; ctx.textAlign = 'left'; ctx.globalAlpha = 1; }
    ctx.lineWidth = 2; ctx.font = font(38, 600, U); ctx.textAlign = 'right';
    S.graduations.forEach((v) => { ctx.strokeStyle = '#d9cfbd'; ctx.beginPath(); ctx.moveTo(x0, Y(v)); ctx.lineTo(x1, Y(v)); ctx.stroke(); ctx.fillStyle = C.doux; ctx.fillText(v.toLocaleString('fr-FR'), x0 - 14, Y(v) + 12); });
    ctx.textAlign = 'left';
    if (S.hivers) { const kh = prog(p, S.hivers_debut ?? 0.6, (S.hivers_debut ?? 0.6) + 0.6); for (let a = 9; a < T; a += 12) { ctx.globalAlpha = 0.22 * kh; ctx.fillStyle = C.bleu; ctx.fillRect(X(a), y1 - 10, X(Math.min(T, a + 3)) - X(a), y0 - y1 + 10); }
      ctx.globalAlpha = kh; ctx.font = font(34, 700, U); ctx.fillStyle = C.bleu; ctx.textAlign = 'center'; ctx.fillText('hiver', X(10.5), y1 - 22); ctx.textAlign = 'left'; ctx.globalAlpha = 1; }
    const COUL = [C.accent, C.bleu], k = E.inOutSine(prog(p, 0.9, S.duree - 1.6));
    S.series.forEach((nom, i) => {
      const d = TOURS[nom][S.donnee], neuf = S.nouvelles ? S.nouvelles.includes(nom) : true, n = neuf ? Math.max(1, Math.floor(k * T)) : T;
      ctx.strokeStyle = COUL[i]; ctx.lineWidth = 8; ctx.lineJoin = 'round'; ctx.beginPath();
      for (let t = 1; t <= n; t++) { const x = X(t), y = Y(d[t]); t > 1 ? ctx.lineTo(x, y) : ctx.moveTo(x, y); }
      ctx.stroke();
      ctx.fillStyle = COUL[i]; ctx.beginPath(); ctx.arc(X(n), Y(d[n]), 13, 0, 7); ctx.fill();
      ctx.font = font(50, 700, D); ctx.textAlign = 'center'; { const autres = S.series.filter((o) => o !== nom).map((o) => { const od = TOURS[o][S.donnee], on = (S.nouvelles ? S.nouvelles.includes(o) : true) ? n : T; return od[Math.min(on, T)]; });
        const dessous = autres.some((v) => v > d[n] && Math.abs(Y(v) - Y(d[n])) < 70);
        ctx.fillText(String(Math.round(d[n])).replace('.', ','), clamp(X(n), x0 + 60, x1 - 40), dessous ? Y(d[n]) + 62 : Y(d[n]) - 26); } ctx.textAlign = 'left';
      const xl = x0 + i * 440, yl = y0 + 100; ctx.fillRect(xl, yl - 16, 50, 9); ctx.font = font(44, 700, D); ctx.fillText(S.noms[i], xl + 64, yl);
    });
    ctx.font = font(38, 600, U); ctx.fillStyle = C.doux; ctx.textAlign = 'right'; ctx.fillText('tour ' + Math.max(1, Math.round(k * T)) + ' / ' + T, x1, y0 + 50); ctx.textAlign = 'left';
    if (S.conclusion) mots(ctx, S.conclusion, W / 2, H * 0.84, 62, 700, D, C.accent, p, S.duree - 2.2, 'center', 0.08);
  },
  courbes(ctx, p, S) {   // plusieurs méthodes sur le même graphique (données réelles, % du Duc de départ)
    fill(ctx, C.papier);
    const h = titreHaut(ctx, S, p, H * 0.14, 74);
    if (S.sous_texte) mots(ctx, S.sous_texte, W / 2, H * 0.14 + h + 6, 40, 600, U, C.doux, p, 0.5, 'center', 0.03);
    const x0 = W * 0.16, x1 = W * 0.92, y0 = H * 0.7, y1 = H * 0.34, mn = 95, mx = 140;
    const Y = (v) => lerp(y0, y1, (v - mn) / (mx - mn));
    ctx.lineWidth = 2; ctx.font = font(38, 600, U); ctx.textAlign = 'right';
    [100, 110, 120, 130, 140].forEach((v) => { ctx.strokeStyle = v === 100 ? C.doux : '#d9cfbd'; ctx.beginPath(); ctx.moveTo(x0, Y(v)); ctx.lineTo(x1, Y(v)); ctx.stroke(); ctx.fillStyle = C.doux; ctx.fillText((v === 100 ? '' : '+') + (v - 100) + ' %', x0 - 14, Y(v) + 12); });
    ctx.textAlign = 'left'; ctx.font = font(36, 600, U); ctx.fillStyle = C.doux; ctx.fillText('Duc de départ', x0 + 8, Y(100) + 40);
    const COUL = { classique: C.encre, secousse: '#7a6e5c', iles: C.bleu, es: C.accent }, NOM = { classique: 'classique', secousse: 'secousses', iles: 'îles', es: 'stratégies d’évolution' };
    const k = E.inOutSine(prog(p, 0.9, S.duree - 1.4));
    if (S.marques) S.marques.forEach((g, mi) => { const x = lerp(x0, x1, g / 150), a = clamp((k * 150 - g) / 5); if (a <= 0) return; ctx.globalAlpha = a; ctx.strokeStyle = '#c0392b'; ctx.lineWidth = 3; ctx.setLineDash([8, 8]); ctx.beginPath(); ctx.moveTo(x, y1); ctx.lineTo(x, y0); ctx.stroke(); ctx.setLineDash([]); ctx.font = font(34, 700, U); ctx.fillStyle = '#c0392b'; ctx.textAlign = 'center'; ctx.fillText(mi === 0 ? 'secousses' : '', x + 60, y1 - 12); ctx.textAlign = 'left'; ctx.globalAlpha = 1; });
    S.series.forEach((nom, i) => {
      const d = COURBES[nom], neuf = S.nouvelles ? S.nouvelles.includes(nom) : i === S.series.length - 1, n = neuf ? Math.max(1, Math.floor(k * 150)) : 150;
      ctx.strokeStyle = COUL[nom]; ctx.lineWidth = neuf ? 9 : 6; ctx.globalAlpha = neuf ? 1 : 0.55; ctx.lineJoin = 'round'; ctx.beginPath();
      for (let j = 0; j <= n; j++) { const x = lerp(x0, x1, j / 150), y = Y(d[j]); j ? ctx.lineTo(x, y) : ctx.moveTo(x, y); }
      ctx.stroke(); ctx.globalAlpha = 1;
      const xl = x0 + (i % 2) * 360, yl = y0 + 100 + Math.floor(i / 2) * 64;
      ctx.fillStyle = COUL[nom]; ctx.fillRect(xl, yl - 16, 50, 9); ctx.font = font(42, 700, D); ctx.fillText(NOM[nom], xl + 64, yl);
    });
    ctx.font = font(38, 600, U); ctx.fillStyle = C.doux; ctx.textAlign = 'right'; ctx.fillText('génération ' + Math.round(k * 150), x1, y0 + 50); ctx.textAlign = 'left';
    if (S.conclusion) mots(ctx, S.conclusion, W / 2, H * 0.86, 66, 700, D, C.accent, p, S.duree - 2.4, 'center', 0.08);
  },
  cerveau(ctx, p, S) {   // entrées -> (neurones) -> décisions ; mode entrees | sorties | formule | reseau
    fill(ctx, C.papier);
    const h0 = titreHaut(ctx, S, p, H * 0.13, 70);
    const EN = ['la saison', 'grain par habitant', 'bois par habitant', 'or du trésor', 'moral moyen', 'logements libres', 'fin de partie', 'son énergie', 'son moral', 'sa bourse'];
    const SO = ['cultiver', 'couper du bois', 'atelier', 'bâtir', 'se reposer', 'salaire', 'prix', 'prix du grain', 'ration'];
    const top = H * 0.13 + h0 + 40, yE = (i) => top + 40 + i * 92, yS = (i) => top + 70 + i * 102, xE = 420, xS = 680, xH = 550;
    const mode = S.mode, avecS = mode !== 'entrees', lien = mode === 'formule' || mode === 'reseau', res = mode === 'reseau';
    const kE = (i) => mode === 'entrees' ? clamp(sp(p, 0.8 + i * 0.18, SPRING.snappy)) : 1;
    const kS = (i) => mode === 'sorties' ? clamp(sp(p, 0.8 + i * 0.18, SPRING.snappy)) : avecS ? 1 : 0;
    const kL = lien ? E.outCubic(prog(p, 1.4, 3.2)) : 0;
    const NH = 16, yHn = (j) => top + 40 + j * (yE(9) - top - 40) / (NH - 1);
    // liens
    if (kL > 0) {
      ctx.lineCap = 'round';
      const trait = (x1, y1, x2, y2, w, cle) => { const v = hash01(cle, 11) * 2 - 1; ctx.globalAlpha = kL * (0.12 + 0.5 * Math.abs(v)); ctx.strokeStyle = v > 0 ? C.bleu : C.rouge; ctx.lineWidth = 1 + 4 * Math.abs(v) * w; ctx.beginPath(); ctx.moveTo(x1, y1); ctx.lineTo(x2, y2); ctx.stroke(); };
      if (!res) { for (let i = 0; i < 10; i++) for (let o = 0; o < 9; o++) trait(xE, yE(i), xS, yS(o), 1, i * 31 + o); }
      else { for (let i = 0; i < 10; i++) for (let j = 0; j < NH; j++) trait(xE, yE(i), xH, yHn(j), 0.7, i * 57 + j + 500); for (let j = 0; j < NH; j++) for (let o = 0; o < 9; o++) trait(xH, yHn(j), xS, yS(o), 0.7, j * 41 + o + 900); }
      ctx.globalAlpha = 1;
      // petites impulsions qui circulent
      const kP = prog(p, 3.2, 3.8);
      if (kP > 0) for (let q = 0; q < 14; q++) {
        const u = (p * 0.6 + hash01(q, 5)) % 1, i = Math.floor(hash01(q, 6) * 10), o = Math.floor(hash01(q, 8) * 9), j = Math.floor(hash01(q, 9) * NH);
        let x, y; if (!res) { x = lerp(xE, xS, u); y = lerp(yE(i), yS(o), u); } else if (u < 0.5) { x = lerp(xE, xH, u * 2); y = lerp(yE(i), yHn(j), u * 2); } else { x = lerp(xH, xS, u * 2 - 1); y = lerp(yHn(j), yS(o), u * 2 - 1); }
        ctx.globalAlpha = kP * Math.sin(u * Math.PI); ctx.fillStyle = C.or; ctx.beginPath(); ctx.arc(x, y, 9, 0, 7); ctx.fill();
      }
      ctx.globalAlpha = 1;
    }
    // neurones du milieu
    if (res) for (let j = 0; j < NH; j++) { const k = clamp(sp(p, 0.6 + j * 0.05, SPRING.bouncy)); ctx.globalAlpha = k; ctx.fillStyle = C.encre; ctx.beginPath(); ctx.arc(xH, yHn(j), 13 * k + 2, 0, 7); ctx.fill(); ctx.fillStyle = C.or; ctx.beginPath(); ctx.arc(xH, yHn(j), 6 * k, 0, 7); ctx.fill(); ctx.globalAlpha = 1; }
    // entrées
    ctx.font = font(40, 600, U); ctx.textAlign = 'right';
    EN.forEach((n, i) => { const k = kE(i); if (k <= 0) return; ctx.globalAlpha = clamp(k * 1.5); const hab = i >= 7;
      ctx.fillStyle = hab ? C.accent : C.encre; ctx.fillText(n, xE - 34 - (1 - k) * 60, yE(i) + 14);
      ctx.fillStyle = hab ? C.accent : C.vert; ctx.beginPath(); ctx.arc(xE, yE(i), 15, 0, 7); ctx.fill(); });
    ctx.globalAlpha = kE(9); ctx.fillStyle = C.doux; ctx.font = font(36, 600, U); ctx.fillText('… 51 en tout', xE - 34, yE(9) + 80);
    // décisions
    ctx.textAlign = 'left'; ctx.font = font(40, 600, U);
    SO.forEach((n, o) => { const k = kS(o); if (k <= 0) return; ctx.globalAlpha = clamp(k * 1.5); const lev = o >= 5;
      ctx.fillStyle = lev ? C.or : C.accent; rrect(ctx, xS - 15, yS(o) - 15, 30, 30, 6); ctx.fill();
      ctx.fillStyle = C.encre; ctx.fillText(n, xS + 34 + (1 - k) * 60, yS(o) + 14); });
    ctx.globalAlpha = avecS ? kS(8) : 0; ctx.fillStyle = C.doux; ctx.font = font(36, 600, U); ctx.fillText('… 13 en tout', xS + 34, yS(8) + 80);
    ctx.globalAlpha = 1; ctx.textAlign = 'left';
    if (S.sous_texte) mots(ctx, S.sous_texte, W / 2, Math.max(H * 0.79, yE(9) + 190), 46, 600, U, C.accent, p, mode === 'entrees' ? 3.2 : 2.6, 'center', 0.05);
  },
  generation(ctx, p, S) {   // 100 Ducs : jouer, classer, garder les 10 meilleurs, enfants mutés, recommencer
    fill(ctx, C.papier);
    titreHaut(ctx, S, p, H * 0.13, 74);
    const cols = 10, g = 78, x0 = W / 2 - (cols - 1) * g / 2, y0 = H * 0.3, ph = S.phase;
    const score = (i) => hash01(i, 21) * 0.85 + 0.1;
    const rang = [...Array(100).keys()].sort((a, b) => score(b) - score(a)), rangDe = []; rang.forEach((i, r) => { rangDe[i] = r; });
    const pos = (r) => [x0 + (r % cols) * g, y0 + Math.floor(r / cols) * g];
    const kJ = ph === 'jouer' ? prog(p, 1.6, 5.0) : 1;
    const kC = ph === 'classer' ? E.inOutCubic(prog(p, 0.9, 3.2)) : ph === 'jouer' ? 0 : 1;
    const kG = ph === 'garder' ? prog(p, 0.9, 1.8) : (ph === 'enfants' || ph === 'boucle') ? 1 : 0;
    const kN = ph === 'enfants' ? prog(p, 4.2, 7.0) : ph === 'boucle' ? 1 : 0;
    const bonhomme = (x, y, col, a, s = 1) => { ctx.globalAlpha = a; ctx.fillStyle = col; ctx.beginPath(); ctx.arc(x, y - 14 * s, 13 * s, 0, 7); ctx.fill(); ctx.beginPath(); ctx.ellipse(x, y + 12 * s, 17 * s, 19 * s, 0, 0, 7); ctx.fill(); };
    // tournoi illustré (phase enfants) : 4 Ducs tirés au sort, le meilleur est copié
    const tour = ph === 'enfants' ? Math.floor(clamp((p - 1.0) / 1.5, 0, 1.999)) : -1, kT = ph === 'enfants' ? prog(p, 1.0 + tour * 1.5, 1.6 + tour * 1.5) : 0;
    const tires = tour >= 0 && p < 4.2 ? [0, 1, 2, 3].map((q) => 10 + Math.floor(hash01(q + tour * 10, 33) * 90)) : [];
    const gagnant = tires.length ? tires.reduce((a, b) => (a < b ? a : b)) : -1;
    if (ph === 'secousse') {   // les 90 non-élites tremblent et changent de couleur, puis la plupart disparaissent
      const kS = prog(p, 1.0, 2.0), kE = prog(p, 4.0, 5.5);
      for (let r = 0; r < 100; r++) { const [x, y] = pos(r), el = r < 10, j = el ? 0 : kS * (1 - kE) * 9;
        const dx = Math.sin(p * 40 + r) * j, dy = Math.cos(p * 37 + r * 2) * j * 0.6, mort = !el && kE > 0 && hash01(r, 9) < 0.92;
        bonhomme(x + dx, y + dy, el ? C.or : kS > 0 ? (hash01(r, Math.floor(p * 8)) > 0.5 ? '#c0392b' : C.accent) : C.encre, mort ? lerp(1, 0.15, kE) : 1); }
      ctx.globalAlpha = 1;
      if (S.sous_texte) mots(ctx, S.sous_texte, W / 2, H * 0.8, 42, 600, U, C.accent, p, 1.4, 'center', 0.04);
      return;
    }
    if (ph === 'iles') {   // 4 îles de 25, couleurs différentes, migration en flèches
      const CI = [C.encre, C.bleu, C.accent, C.vert], NI = ['Duc 4.1', 'Duc 3.1', 'Duc secoué', 'hasard'], bx = [W * 0.28, W * 0.72, W * 0.72, W * 0.28], by = [H * 0.36, H * 0.36, H * 0.6, H * 0.6];
      const kM = prog(p, 3.0, 4.2), kC2 = prog(p, 4.6, 6.5);
      for (let k = 0; k < 4; k++) {
        const kk = clamp(sp(p, 0.4 + k * 0.3, SPRING.bouncy)); ctx.globalAlpha = kk; ctx.fillStyle = '#e8dcc4'; ctx.beginPath(); ctx.ellipse(bx[k], by[k] + 10, 210, 190, 0, 0, 7); ctx.fill();
        for (let q = 0; q < 25; q++) { const x = bx[k] - 120 + (q % 5) * 60, y = by[k] - 110 + Math.floor(q / 5) * 56; bonhomme(x, y, hash01(q + k * 25, 5) < kC2 ? C.encre : CI[k], kk, 0.75); }
        ctx.globalAlpha = kk; ctx.font = font(40, 700, U); ctx.fillStyle = CI[k]; ctx.textAlign = 'center'; ctx.fillText(NI[k], bx[k], by[k] + 200); ctx.textAlign = 'left';
      }
      if (kM > 0) for (let k = 0; k < 4; k++) { const a = k, b = (k + 1) % 4, u = (p * 0.5) % 1, x = lerp(bx[a], bx[b], u), y = lerp(by[a], by[b], u) - Math.sin(u * Math.PI) * 60;
        if (u > 0.3 && u < 0.7) bonhomme(x, y, C.or, kM * Math.sin((u - 0.3) / 0.4 * Math.PI), 0.9); }
      ctx.globalAlpha = 1;
      if (S.sous_texte) mots(ctx, S.sous_texte, W / 2, H * 0.8, 42, 600, U, C.accent, p, 1.2, 'center', 0.04);
      return;
    }
    if (ph === 'es') {   // un Duc au centre, 100 variantes autour ; le centre glisse vers les variantes qui ont réussi
      const kA = clamp(sp(p, 0.8)), kN = prog(p, 2.2, 3.0), kD = E.inOutCubic(prog(p, 3.6, 6.0)), cx0 = W / 2, cy0 = H * 0.5, ang = -0.6;
      const cx = cx0 + Math.cos(ang) * 150 * kD, cy = cy0 + Math.sin(ang) * 150 * kD;
      for (let q = 0; q < 50; q++) { const a = q / 50 * Math.PI * 2, rr = 170 + hash01(q, 3) * 110;
        [1, -1].forEach((sg) => { const x = cx + sg * Math.cos(a) * rr * kA, y = cy + sg * Math.sin(a) * rr * kA, bon = Math.cos(a - ang) * sg;
          const col = kN > 0 ? (bon > 0.2 ? C.vert : bon < -0.2 ? '#c0392b' : C.doux) : C.encre; bonhomme(x, y, col, kA * 0.9, 0.55); }); }
      bonhomme(cx, cy, C.or, 1, 2.2);
      if (kD > 0) { ctx.globalAlpha = kD; ctx.strokeStyle = C.or; ctx.lineWidth = 8; ctx.beginPath(); ctx.moveTo(cx0, cy0); ctx.lineTo(cx, cy); ctx.stroke(); ctx.globalAlpha = 1; }
      ctx.globalAlpha = kN; ctx.font = font(38, 700, U); ctx.textAlign = 'center'; ctx.fillStyle = C.vert; ctx.fillText('mieux', cx0 + Math.cos(ang) * 400, cy0 + Math.sin(ang) * 400); ctx.fillStyle = '#c0392b'; ctx.fillText('moins bien', cx0 - Math.cos(ang) * 400, cy0 - Math.sin(ang) * 400 + 30); ctx.textAlign = 'left'; ctx.globalAlpha = 1;
      if (S.sous_texte) mots(ctx, S.sous_texte, W / 2, H * 0.8, 42, 600, U, C.accent, p, 1.2, 'center', 0.04);
      return;
    }
    for (let i = 0; i < 100; i++) {
      const r = rangDe[i], [xa, ya] = pos(i), [xb, yb] = pos(r), x = lerp(xa, xb, kC), y = lerp(ya, yb, kC);
      const app = ph === 'jouer' ? clamp(sp(p, 0.3 + i * 0.008, SPRING.snappy)) : 1, elite = r < 10;
      let col = C.encre, a = app;
      if (kG > 0) { if (elite) col = C.or; else a = lerp(1, 0.2, kG); }
      if (kN > 0 && !elite && hash01(i, 4) < kN) { col = C.accent; a = 1; }
      if (ph === 'boucle' && !elite) col = hash01(i, Math.floor(p * 6)) > 0.5 ? C.accent : '#a8552a';
      if (tires.includes(r)) { a = 1; col = r === gagnant ? C.accent : C.encre; }
      bonhomme(x, y, col, a);
      if (tires.includes(r)) { ctx.globalAlpha = kT; ctx.strokeStyle = r === gagnant ? C.accent : C.doux; ctx.lineWidth = 5; ctx.beginPath(); ctx.arc(x, y, 40, 0, 7); ctx.stroke(); }
      if (kJ > 0 && ph !== 'boucle' && kN === 0) {   // barre d'or gagné sous chaque Duc
        const l = 60 * score(i) * clamp(kJ * 1.4 - hash01(i, 2) * 0.4); ctx.globalAlpha = a * 0.9; ctx.fillStyle = C.or; ctx.fillRect(x - 30, y + 34, l, 7);
      }
    }
    ctx.globalAlpha = 1;
    if (ph === 'garder' || ph === 'enfants') { const k = ph === 'garder' ? prog(p, 1.2, 1.8) : 1; ctx.globalAlpha = k; ctx.strokeStyle = C.or; ctx.lineWidth = 4; rrect(ctx, x0 - 50, y0 - 50, (cols - 1) * g + 100, 100, 20); ctx.stroke();
      ctx.font = font(40, 700, U); ctx.fillStyle = C.or; ctx.textAlign = 'center'; ctx.fillText('gardés', W / 2, y0 - 66); ctx.textAlign = 'left'; ctx.globalAlpha = 1; }
    // mutation : les poids du parent, dont quelques-uns bougent
    if (ph === 'enfants') {
      const k = clamp(sp(p, 2.0)), yb = y0 + 10 * g + 10, n = 30, bw = 24, xb0 = W / 2 - n * bw / 2;
      ctx.globalAlpha = k; ctx.font = font(36, 600, U); ctx.fillStyle = C.doux; ctx.textAlign = 'center'; ctx.fillText('les poids de la copie', W / 2, yb + 115); ctx.textAlign = 'left';
      for (let q = 0; q < n; q++) { const v = hash01(q, 71) * 2 - 1, mute = hash01(q, 72) < 0.12, dv = mute ? (hash01(q, 73) - 0.5) * 0.9 * E.inOutCubic(prog(p, 2.8, 3.6)) : 0, w = v + dv;
        ctx.fillStyle = mute && dv !== 0 ? C.accent : w > 0 ? C.bleu : C.rouge; ctx.fillRect(xb0 + q * bw, yb + 40 - Math.max(0, w) * 40, bw - 6, Math.abs(w) * 40 + 2); }
      ctx.globalAlpha = 1;
    }
    if (ph === 'jouer') { const k = clamp(sp(p, 1.4)); ctx.globalAlpha = k; ctx.font = font(44, 700, U); ctx.fillStyle = C.or; ctx.textAlign = 'center'; ctx.fillText('or gagné', W / 2, y0 + 10 * g + 30); ctx.textAlign = 'left'; ctx.globalAlpha = 1; }
    if (ph === 'boucle') { const n = Math.round(1 + 999 * E.inCubic(prog(p, 1.2, S.duree - 0.6))); ctx.textAlign = 'center'; ctx.font = font(120, 700, D); ctx.fillStyle = C.encre; ctx.fillText('génération ' + n.toLocaleString('fr-FR'), W / 2, y0 + 10 * g + 90); ctx.textAlign = 'left'; }
    if (S.sous_texte) mots(ctx, S.sous_texte, W / 2, ph === 'enfants' ? H * 0.835 : H * 0.8, 42, 600, U, C.accent, p, ph === 'enfants' ? 1.2 : 3.0, 'center', 0.04);
  },
  jeu(ctx, p, S, IMG) {
    fill(ctx, C.encre);
    film(ctx, IMG, S.jeu, p, S.duree, { zoom: logZoom(S, p) });
    legende(ctx, S, p);
  },
  jeuanim(ctx, p, S, IMG) {   // plan du jeu + animations posées dessus (S.effets) ; positions en fractions de l'image [x, y]
    fill(ctx, C.encre);
    const z = logZoom(S, p);
    film(ctx, IMG, S.jeu, p, S.duree, { zoom: z });
    const P = ([u, v]) => [W / 2 + (u - 0.5) * W * z, H / 2 + (v - 0.5) * H * z];
    const piece = (x, y, a = 1, r = 20) => { ctx.globalAlpha = a; ctx.fillStyle = C.or; ctx.beginPath(); ctx.ellipse(x, y, r, r * 0.8, 0, 0, 7); ctx.fill(); ctx.strokeStyle = '#8a6a10'; ctx.lineWidth = 3; ctx.stroke(); ctx.globalAlpha = 1; };
    const bulle = (x, y, txt, coul, a, taille = 46) => { ctx.font = font(taille, 700, U); const w = ctx.measureText(txt).width + 40, h = taille + 28;
      ctx.globalAlpha = a * 0.95; ctx.fillStyle = C.papier; rrect(ctx, x - w / 2, y - h / 2, w, h, 18); ctx.fill(); ctx.strokeStyle = coul; ctx.lineWidth = 4; ctx.stroke();
      ctx.globalAlpha = a; ctx.fillStyle = coul; ctx.textAlign = 'center'; ctx.fillText(txt, x, y + taille * 0.36); ctx.textAlign = 'left'; ctx.globalAlpha = 1; };
    (S.effets || []).forEach((F, fi) => {
      const d0 = F.debut ?? 0.8, d1 = F.fin ?? S.duree, on = prog(p, d0, d0 + 0.4) * (1 - prog(p, d1 - 0.4, d1));
      if (on <= 0) return;
      if (F.type === 'neige') {
        for (let i = 0; i < (F.n || 70); i++) { const x = hash01(i, 41) * W, vit = 120 + hash01(i, 43) * 160, y = ((hash01(i, 47) * H + p * vit) % H), r = 4 + hash01(i, 53) * 6;
          ctx.globalAlpha = on * 0.85; ctx.fillStyle = '#ffffff'; ctx.beginPath(); ctx.arc(x + Math.sin(p * 1.5 + i) * 14, y, r, 0, 7); ctx.fill(); }
        ctx.globalAlpha = 1;
      } else if (F.type === 'pieces') {   // pièces qui partent de F.de vers chaque point de F.vers, en boucle ; F.n pièces par trajet par seconde
        const [xa, ya] = P(F.de), per = 1 / (F.n || 1.5);
        F.vers.forEach((cible, ci) => { const [xb, yb] = P(cible);
          for (let k = 0; k < 6; k++) { const t0 = d0 + ci * 0.17 + k * per, u = (p - t0) / 1.1; if (u < 0 || u > 1 || t0 > d1 - 1.1) continue;
            const e = E.inOutSine(u), x = lerp(xa, xb, e), y = lerp(ya, yb, e) - Math.sin(Math.PI * e) * 140;
            piece(x, y, on * Math.min(1, (1 - u) * 4), F.taille || 20); } });
      } else if (F.type === 'moral') {   // badges qui montent (+) ou descendent (−) au-dessus d'habitants
        F.points.forEach((pt, i) => { const [x, y] = P(pt), per = F.periode || 1.6, t = p - d0 - i * 0.35; if (t < 0) return;
          const u = (t % per) / per, plus = F.sens !== '-';
          bulle(x, y - 40 + (plus ? -u : u) * 90, F.texte || (plus ? '+ moral' : '− moral'), plus ? C.vert : C.rouge, on * Math.sin(Math.PI * u), F.taille || 40); });
      } else if (F.type === 'etiquette') {   // une étiquette fixe qui pointe un endroit
        const [x, y] = P(F.point), k = clamp(sp(p, d0, SPRING.snappy)), dy = F.dy ?? -110;
        ctx.globalAlpha = on; ctx.strokeStyle = C.papier; ctx.lineWidth = 5; ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x, y + dy * k + (dy < 0 ? 30 : -30)); ctx.stroke(); ctx.globalAlpha = 1;
        bulle(x, y + dy * k, F.texte, F.couleur ? C[F.couleur] || F.couleur : C.encre, on, F.taille || 44);
      } else if (F.type === 'compteur') {   // « salaire 3,5 → 1,5 » : la valeur glisse de F.de à F.a
        const [x, y] = P(F.point), k = E.inOutSine(prog(p, d0 + 0.5, d0 + 2.0)), v = lerp(F.de, F.a, k);
        const txt = F.nom + ' ' + v.toFixed(F.decimales ?? 1).replace('.', ',') + (F.unite || '');
        bulle(x, y, txt, F.a < F.de ? C.rouge : C.vert, on, F.taille || 58);
      }
    });
    if (S.texte) legende(ctx, S, p, S.texte_y ?? H * 0.14);
    if (S.sous_texte) { const k = clamp(sp(p, 0.6)); const t = S.sous_texte.split('|'); ctx.font = font(44, 700, U); const w = Math.max(...t.map((l) => ctx.measureText(l).width)) + 60, h = t.length * 56 + 34, y = S.sous_y ?? H * 0.74;
      ctx.globalAlpha = 0.9 * k; ctx.fillStyle = C.encre; rrect(ctx, (W - w) / 2, y - 50, w, h, 20); ctx.fill(); ctx.globalAlpha = k; ctx.fillStyle = C.papier; ctx.textAlign = 'center'; t.forEach((l, i) => ctx.fillText(l, W / 2, y + i * 56)); ctx.textAlign = 'left'; ctx.globalAlpha = 1; }
  },
  village(ctx, p, S, IMG) {
    fill(ctx, C.papier);
    const [cx, cy] = S.centre || [0.5, 0.5], w = W - 60, h = w * 760 / 1280, k = clamp(sp(p, 0));
    if (IMG[S.image]) cover(ctx, IMG[S.image], 30, H * 0.2 + (1 - k) * 50, w, h, { fx: cx, fy: cy, zoom: logZoom(S, p), radius: 26 });
    legende(ctx, S, p, H * 0.62);
  },
  titre(ctx, p, S) {
    fill(ctx, C.encre);
    const k = clamp(sp(p, 0.1));
    ctx.strokeStyle = C.or; ctx.lineWidth = 4; ctx.beginPath(); ctx.moveTo(W / 2 - 330 * k, H * 0.48); ctx.lineTo(W / 2 + 330 * k, H * 0.48); ctx.stroke();
    mots(ctx, S.texte.toUpperCase(), W / 2, H * 0.44, 118, 700, D, C.papier, p, 0.2, 'center', 0.15);
    mots(ctx, S.sous_texte, W / 2, H * 0.535, 56, 600, U, C.or, p, 0.8, 'center', 0.05);
  },
  texte(ctx, p, S) {
    fill(ctx, C.papier);
    const h = mots(ctx, S.texte, W / 2, H * 0.42, 112, 700, D, C.encre, p, 0.1, 'center', 0.14);
    if (S.sous_texte) mots(ctx, S.sous_texte, W / 2, H * 0.42 + h + 30, 50, 600, U, C.accent, p, 1.3, 'center', 0.06);
  },
  cartes(ctx, p, S) {
    fill(ctx, C.papier);
    titreHaut(ctx, S, p);
    S.cartes.forEach((c, i) => {
      const trois = S.cartes.length > 2, k = clamp(sp(p, 0.9 + i * 0.6, SPRING.bouncy)), w = 880, h = trois ? 260 : 340;
      const x = (W - w) / 2 + (1 - k) * (i % 2 ? 500 : -500), y = H * (trois ? 0.29 : 0.33) + i * (trois ? 300 : 400);
      const coul = ['#7a4b22', '#3c6fb0', '#c99a1e'][i % 3], dy = trois ? -25 : 0, pas = trois ? 62 : 72;
      ctx.globalAlpha = clamp(k * 1.5); ctx.fillStyle = '#fffdf8'; rrect(ctx, x, y, w, h, 30); ctx.fill();
      ctx.strokeStyle = coul; ctx.lineWidth = 7; ctx.stroke();
      ctx.fillStyle = coul; ctx.beginPath(); ctx.arc(x + 95, y + 100 + dy, 48, 0, 7); ctx.fill();
      ctx.font = font(72, 700, D); ctx.fillStyle = C.encre; ctx.fillText(c.titre, x + 175, y + 125 + dy);
      c.lignes.forEach((l, j) => { ctx.globalAlpha = clamp(sp(p, 1.6 + i * 0.6 + j * 0.3)) * clamp(k * 1.5);
        ctx.font = font(56, 600, U); ctx.fillStyle = l.startsWith('+') ? C.vert : l.startsWith('−') ? '#b23a3a' : C.doux; ctx.fillText(l, x + 95, y + 225 + dy * 2 + j * pas); });
      ctx.globalAlpha = 1;
    });
  },
  economie(ctx, p, S) {
    fill(ctx, C.papier);
    titreHaut(ctx, S, p);
    const n = Math.floor(clamp((p - 0.8) / 3.2) * 14);
    let or = 0; for (let i = 0; i < n; i++) or += Math.max(1, 2.5 * (1 - 0.01 * i));
    const xb = W * 0.27, xt = W * 0.73, yb = H * 0.6, yt = H * 0.52;
    for (let i = 0; i < 14; i++) {   // bûches qui partent vers le trésor
      const d = 0.8 + i * 0.23, k = E.inOutCubic(prog(p, d, d + 0.6));
      if (k >= 1) continue;
      const x0 = xb - 100 + (i % 3) * 100, y0 = yb - Math.floor(i / 3) * 46;
      const x = lerp(x0, xt, k), y = lerp(y0, yt, k) - Math.sin(k * Math.PI) * 220;
      ctx.fillStyle = i % 2 ? '#8a5a2b' : '#6e4420'; rrect(ctx, x - 44, y - 18, 88, 36, 10); ctx.fill();
    }
    ctx.fillStyle = C.or; for (let i = 0; i < Math.min(30, n * 2); i++) { ctx.beginPath(); ctx.ellipse(xt - 75 + (i % 6) * 30, yt + 60 - Math.floor(i / 6) * 13, 24, 10, 0, 0, 7); ctx.fill(); }
    ctx.textAlign = 'center'; ctx.font = font(120, 700, D); ctx.fillStyle = C.encre; ctx.fillText(Math.round(or) + ' or', xt, H * 0.43);
    ctx.font = font(50, 600, U); ctx.fillStyle = C.doux; ctx.fillText('bois', xb, yb + 110); ctx.fillText('trésor', xt, yb + 110); ctx.textAlign = 'left';
  },
  salaire(ctx, p, S) {
    fill(ctx, C.papier);
    titreHaut(ctx, S, p);
    const x0 = W * 0.12, x1 = W * 0.88, y = H * 0.48, v = lerp(2, 0, E.inOutCubic(prog(p, 2.4, 4.4)));
    ctx.strokeStyle = '#d9cfbd'; ctx.lineWidth = 18; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(x0, y); ctx.lineTo(x1, y); ctx.stroke();
    ctx.textAlign = 'center';
    for (let i = 0; i <= 5; i++) { ctx.font = font(48, 600, U); ctx.fillStyle = C.doux; ctx.fillText(i + ' or', lerp(x0, x1, i / 5), y + 90); }
    const xa = lerp(x0, x1, S.attendu / 5); ctx.strokeStyle = C.vert; ctx.lineWidth = 5; ctx.setLineDash([12, 10]); ctx.beginPath(); ctx.moveTo(xa, y - 100); ctx.lineTo(xa, y + 30); ctx.stroke(); ctx.setLineDash([]);
    ctx.font = font(50, 700, U); ctx.fillStyle = C.vert; ctx.fillText('attendu', xa, y - 120);
    ctx.fillStyle = C.accent; ctx.beginPath(); ctx.arc(lerp(x0, x1, v / 5), y, 38, 0, 7); ctx.fill();
    for (let i = 0; i < 6; i++) {   // le moral des habitants suit le salaire
      const m = clamp(0.62 - (2 - v) * 0.24 + 0.05 * Math.sin(i * 1.7)), x = W / 2 - 410 + i * 140, yy = H * 0.63;
      ctx.fillStyle = 'rgba(0,0,0,.12)'; rrect(ctx, x, yy, 120, 40, 8); ctx.fill();
      ctx.fillStyle = m < 0.25 ? '#d84a3c' : m < 0.4 ? '#e0a43c' : '#4caf50'; rrect(ctx, x, yy, 120 * Math.max(0.08, m), 40, 8); ctx.fill();
    }
    ctx.font = font(50, 600, U); ctx.fillStyle = C.doux; ctx.fillText('leur moral', W / 2, H * 0.63 + 110); ctx.textAlign = 'left';
  },
  grille(ctx, p, S) {
    fill(ctx, C.papier);
    titreHaut(ctx, S, p);
    const cols = 20, g = 44, x0 = W / 2 - (cols - 1) * g / 2, y0 = H * 0.3;
    const meil = 197, balaie = prog(p, 0.9, 4.0), garde = prog(p, 4.2, 5.0);
    for (let i = 0; i < S.nombre; i++) {
      const on = i / S.nombre < balaie, x = x0 + (i % cols) * g, y = y0 + Math.floor(i / cols) * g;
      ctx.globalAlpha = i === meil ? 1 : on ? lerp(1, 0.15, garde) : 0.18;
      ctx.fillStyle = i === meil && garde > 0 ? C.or : on ? C.accent : C.doux; ctx.beginPath(); ctx.arc(x, y, i === meil ? 12 + garde * 18 : 12, 0, 7); ctx.fill();
    }
    ctx.globalAlpha = 1;
  },
  regle(ctx, p, S) {
    fill(ctx, C.papier);
    mots(ctx, S.texte, W / 2, H * 0.34, 90, 700, D, C.doux, p, 0.1);
    const v = Math.round(S.valeur * E.outCubic(prog(p, 0.7, 2.5)));
    ctx.font = font(210, 700, D); ctx.fillStyle = C.or; ctx.textAlign = 'center'; ctx.fillText(v.toLocaleString('fr-FR') + ' or', W / 2, H * 0.5); ctx.textAlign = 'left';
    const k = E.outCubic(prog(p, 2.5, 3.4)); ctx.strokeStyle = C.or; ctx.lineWidth = 5; ctx.setLineDash([18, 12]);
    ctx.beginPath(); ctx.moveTo(W / 2 - W * 0.42 * k, H * 0.535); ctx.lineTo(W / 2 + W * 0.42 * k, H * 0.535); ctx.stroke(); ctx.setLineDash([]);
    mots(ctx, S.sous_texte, W / 2, H * 0.6, 52, 600, U, C.encre, p, 1.3, 'center', 0.05);
  },
  evolution(ctx, p, S) {
    fill(ctx, C.papier);
    titreHaut(ctx, S, p);
    const cols = 10, g = 82, x0 = W / 2 - (cols - 1) * g / 2, y0 = H * 0.36;
    const tri = prog(p, 2.4, 3.3), naissance = prog(p, 3.7, 5.0);
    for (let i = 0; i < 100; i++) {
      const elite = hash01(i, 7) > 0.9, x = x0 + (i % cols) * g, y = y0 + Math.floor(i / cols) * g;
      const apparait = clamp(sp(p, 0.3 + i * 0.012, SPRING.snappy)), nouveau = !elite && naissance > hash01(i, 3);
      ctx.globalAlpha = (nouveau ? 1 : elite ? 1 : lerp(1, 0.12, tri)) * apparait;
      ctx.fillStyle = elite ? C.or : nouveau ? C.accent : C.encre;
      ctx.beginPath(); ctx.arc(x, y - 10, 15, 0, 7); ctx.fill(); ctx.beginPath(); ctx.ellipse(x, y + 19, 19, 22, 0, 0, 7); ctx.fill();
    }
    ctx.globalAlpha = 1;
  },
  courbe(ctx, p, S) {
    fill(ctx, C.papier);
    const h = titreHaut(ctx, S, p, H * 0.17, 76);
    if (S.sous_texte) mots(ctx, S.sous_texte, W / 2, H * 0.17 + h + 10, 40, 600, U, C.doux, p, 0.6, 'center', 0.03);
    const d = COURBES[S.courbe], x0 = W * 0.15, x1 = W * 0.9, y0 = H * 0.74, y1 = H * 0.38, max = S.max || 2000, un = S.unite || ' or';
    const k = E.inOutSine(prog(p, 0.8, S.duree - 1.2)), n = Math.max(1, Math.floor(k * (d.length - 1)));
    ctx.strokeStyle = '#d9cfbd'; ctx.lineWidth = 2; ctx.font = font(40, 600, U); ctx.fillStyle = C.doux; ctx.textAlign = 'right';
    (S.graduations || [0, 500, 1000, 1500, 2000]).forEach((v) => { const y = lerp(y0, y1, v / max); ctx.beginPath(); ctx.moveTo(x0, y); ctx.lineTo(x1, y); ctx.stroke(); ctx.fillText(v + (S.unite === ' %' ? ' %' : ''), x0 - 18, y + 14); });
    if (S.repere != null) { const yr = lerp(y0, y1, S.repere / max); ctx.save(); ctx.strokeStyle = C.or; ctx.lineWidth = 4; ctx.setLineDash([16, 12]); ctx.beginPath(); ctx.moveTo(x0, yr); ctx.lineTo(x1, yr); ctx.stroke(); ctx.restore();
      ctx.font = font(46, 700, U); ctx.fillStyle = C.or; ctx.textAlign = 'left'; ctx.fillText(S.repere_nom || '', x0 + 10, yr - 18); }
    ctx.strokeStyle = C.accent; ctx.lineWidth = 9; ctx.lineJoin = 'round'; ctx.beginPath();
    for (let i = 0; i <= n; i++) { const x = lerp(x0, x1, i / (d.length - 1)), y = lerp(y0, y1, d[i] / max); i ? ctx.lineTo(x, y) : ctx.moveTo(x, y); }
    ctx.stroke();
    const xl = lerp(x0, x1, n / (d.length - 1)), yl = lerp(y0, y1, d[n] / max);
    ctx.fillStyle = C.accent; ctx.beginPath(); ctx.arc(xl, yl, 16, 0, 7); ctx.fill();
    ctx.textAlign = 'center'; ctx.font = font(60, 700, D); ctx.fillStyle = C.encre; ctx.fillText(Math.round(d[n]) + un, clamp(xl, x0 + 120, x1 - 120), yl - 36);
    ctx.font = font(46, 600, U); ctx.fillStyle = C.doux; ctx.fillText('génération ' + Math.round(n * S.generations / (d.length - 1)), W / 2, y0 + 90); ctx.textAlign = 'left';
  },
  barres(ctx, p, S) {
    fill(ctx, C.papier);
    titreHaut(ctx, S, p, H * 0.16, 76);
    const n = S.barres.length, serre = n > 5, x0 = W * 0.08, x1 = W * 0.76, max = S.max || 1800, mn = S.min || 0, un = S.unite || '', h = serre ? 46 : 62, pas = serre ? 110 : 150, y0 = H * (serre ? 0.25 : 0.33);
    S.barres.forEach((b, i) => {
      const k = E.outCubic(prog(p, 0.9 + i * 0.55, 1.9 + i * 0.55)), y = y0 + i * pas, l = (x1 - x0) * ((b.valeur - mn) / (max - mn)) * k;
      ctx.globalAlpha = clamp(k * 3);
      ctx.font = font(serre ? 40 : 46, 600, U); ctx.fillStyle = C.encre; ctx.fillText(b.nom, x0, y - 12);
      ctx.fillStyle = b.duc ? C.accent : b.repere ? C.or : '#b8ab93'; rrect(ctx, x0, y, Math.max(1, l), h, 12); ctx.fill();
      ctx.font = font(serre ? 46 : 54, 700, D); ctx.fillStyle = C.encre; ctx.fillText(Math.round(mn + (b.valeur - mn) * k).toLocaleString('fr-FR') + un, x0 + l + 18, y + h * 0.78);
      ctx.globalAlpha = 1;
    });
    const rep = S.barres.find((b) => b.repere), xr = x0 + (x1 - x0) * (rep.valeur - mn) / (max - mn), kr = prog(p, 2.3, 2.9);
    if (kr > 0) { ctx.globalAlpha = kr; ctx.strokeStyle = C.or; ctx.lineWidth = 5; ctx.setLineDash([14, 10]); ctx.beginPath(); ctx.moveTo(xr, y0 + pas - 60); ctx.lineTo(xr, y0 + (S.barres.length - 1) * pas + h + 20); ctx.stroke(); ctx.setLineDash([]); ctx.globalAlpha = 1; }
    mots(ctx, S.conclusion, W / 2, y0 + (n - 1) * pas + h + 140, serre ? 80 : 88, 700, D, C.accent, p, 0.9 + S.barres.length * 0.55 + 0.5, 'center', 0.12);
  },
  duojeu(ctx, p, S, IMG) {   // deux plans filmés du jeu l'un au-dessus de l'autre, même cadrage, avec nom et détails
    fill(ctx, C.encre);
    mots(ctx, S.texte, W / 2, H * 0.1, 70, 700, D, C.papier, p, 0.05, 'center', 0.08);
    const w = W * 0.92, h = 610, x = (W - w) / 2;
    S.jeux.forEach((nom, i) => {
      const k = clamp(sp(p, 0.3 + i * 0.5)), y = H * 0.14 + i * 830;
      ctx.globalAlpha = k; film(ctx, IMG, nom, p, S.duree, { radius: 22, zoom: S.zoom_cadre || 1.25, fx: 0.5, fy: 0.42 }, [x, y + (1 - k) * 60, w, h]);
      mots(ctx, S.noms[i], W / 2, y + h + 72, 58, 700, D, i ? '#7fb0e8' : C.or, p, 0.8 + i * 0.5, 'center', 0.05);
      mots(ctx, S.details[i], W / 2, y + h + 130, 42, 600, U, C.papier, p, 1.3 + i * 0.5, 'center', 0.04);
      ctx.globalAlpha = 1;
    });
  },
  duo(ctx, p, S, IMG) {
    fill(ctx, C.encre);
    mots(ctx, S.texte, W / 2, H * 0.15, 76, 700, D, C.papier, p, 0.05, 'center', 0.08);
    const w = W * 0.9, h = 430, x = (W - w) / 2, haut = S.texte.split('|').length > 1 ? H * 0.23 : H * 0.19;
    [S.gauche, S.droite].forEach((im, i) => {
      const k = clamp(sp(p, 0.4 + i * 0.35)), y = haut + i * 600;
      ctx.globalAlpha = k; if (IMG[im]) cover(ctx, IMG[im], x, y + (1 - k) * 60, w, h, { radius: 22, zoom: 1.45, fx: 0.35, fy: 0.5 });
      mots(ctx, S.noms[i], W / 2, y + h + 70, 58, 700, D, i ? '#e08a54' : C.or, p, 0.9 + i * 0.35, 'center', 0.05);
      mots(ctx, S.details[i], W / 2, y + h + 128, 44, 600, U, C.papier, p, 1.4 + i * 0.35, 'center', 0.04);
      ctx.globalAlpha = 1;
    });
  },
  fin(ctx, p, S, IMG) {
    fill(ctx, C.encre);
    if (S.jeu) { film(ctx, IMG, S.jeu, p, S.duree, { zoom: 1.15 }); ctx.globalAlpha = 0.45; fill(ctx, C.encre); ctx.globalAlpha = 1; }
    mots(ctx, S.texte, W / 2, H * 0.4, 60, 600, U, C.or, p, 0.1);
    mots(ctx, S.sous_texte, W / 2, H * 0.48, 104, 700, D, C.papier, p, 0.5, 'center', 0.1);
    const k = clamp(sp(p, 1.4)); ctx.globalAlpha = k; ctx.font = font(44, 600, U); ctx.fillStyle = C.papier; ctx.textAlign = 'center'; ctx.fillText('Le Duc maison · Val-Clair', W / 2, H * 0.74); ctx.textAlign = 'left'; ctx.globalAlpha = 1;
  },
  moral(ctx, p, S) {   // moral moyen des habitants, tour par tour, pour deux Ducs (données : donnees.js > MORAL)
    fill(ctx, C.papier);
    const V9 = H > W, T = V9 ? 76 : 64;
    const h = mots(ctx, S.texte, W / 2, H * (V9 ? 0.17 : 0.12), T, 700, D, C.encre, p, 0.1, 'center', 0.08);
    if (S.sous_texte) mots(ctx, S.sous_texte, W / 2, H * (V9 ? 0.17 : 0.12) + h + 6, V9 ? 42 : 44, 600, U, C.doux, p, 0.6, 'center', 0.03);
    const x0 = W * (V9 ? 0.15 : 0.1), x1 = W * (V9 ? 0.92 : 0.86), y0 = H * (V9 ? 0.7 : 0.86), y1 = H * (V9 ? 0.36 : 0.3), max = 80, fs = V9 ? 40 : 36;
    ctx.lineWidth = 2; ctx.font = font(fs, 600, U); ctx.textAlign = 'right';
    [0, 20, 40, 60, 80].forEach((v) => { const y = lerp(y0, y1, v / max); ctx.strokeStyle = '#d9cfbd'; ctx.beginPath(); ctx.moveTo(x0, y); ctx.lineTo(x1, y); ctx.stroke(); ctx.fillStyle = C.doux; ctx.fillText(v + '', x0 - 16, y + 12); });
    const ys = lerp(y0, y1, S.seuil / max);
    ctx.save(); ctx.strokeStyle = '#c0392b'; ctx.lineWidth = 4; ctx.setLineDash([14, 10]); ctx.beginPath(); ctx.moveTo(x0, ys); ctx.lineTo(x1, ys); ctx.stroke(); ctx.restore();
    ctx.textAlign = 'left'; ctx.font = font(fs, 700, U); ctx.fillStyle = '#c0392b'; ctx.fillText(S.seuil_nom, x0 + 10, ys + fs + 8);
    const k = E.inOutSine(prog(p, 0.8, S.duree - 1.6));
    S.series.forEach((nom, i) => {
      const d = MORAL[nom], n = Math.max(1, Math.floor(k * (d.length - 1))), coul = i ? C.accent : C.or;
      ctx.strokeStyle = coul; ctx.lineWidth = V9 ? 8 : 7; ctx.lineJoin = 'round'; ctx.beginPath();
      for (let j = 0; j <= n; j++) { const x = lerp(x0, x1, j / (d.length - 1)), y = lerp(y0, y1, d[j] / max); j ? ctx.lineTo(x, y) : ctx.moveTo(x, y); }
      ctx.stroke();
      const yl = y0 + (V9 ? 90 : 70), xl = x0 + i * (V9 ? 300 : 280);   // légende sous le graphique
      ctx.fillStyle = coul; ctx.fillRect(xl, yl - 16, 50, 8); ctx.font = font(V9 ? 48 : 44, 700, D); ctx.fillStyle = coul; ctx.textAlign = 'left'; ctx.fillText(S.noms[i], xl + 64, yl);
    });
    ctx.font = font(fs, 600, U); ctx.fillStyle = C.doux; ctx.textAlign = 'right'; ctx.fillText('tour ' + Math.round(1 + k * 49) + ' / 50', x1, y0 + (V9 ? 90 : 70)); ctx.textAlign = 'left';
  },
  saisons(ctx, p, S) {   // les 4 saisons et ce que rapporte un champ
    fill(ctx, C.papier);
    titreHaut(ctx, S, p);
    const w = 440, h = 420, gx = 40, x0 = (W - 2 * w - gx) / 2, y0 = H * 0.3;
    S.saisons.forEach((sa, i) => {
      const k = clamp(sp(p, 0.8 + i * 0.7, SPRING.bouncy)), x = x0 + (i % 2) * (w + gx), y = y0 + Math.floor(i / 2) * (h + gx) + (1 - k) * 80;
      ctx.globalAlpha = clamp(k * 1.5); ctx.fillStyle = sa.couleur; rrect(ctx, x, y, w, h, 30); ctx.fill();
      ctx.textAlign = 'center'; ctx.font = font(64, 700, D); ctx.fillStyle = sa.encre || C.encre; ctx.fillText(sa.nom, x + w / 2, y + 90);
      const n = Math.round(sa.rendement * 4);   // sacs de grain
      for (let j = 0; j < n; j++) { const kk = clamp(sp(p, 1.3 + i * 0.7 + j * 0.12, SPRING.snappy)); ctx.globalAlpha = kk * clamp(k * 1.5);
        ctx.fillStyle = '#c99a1e'; rrect(ctx, x + 60 + (j % 3) * 110, y + 250 - Math.floor(j / 3) * 70 - (1 - kk) * 30, 90, 60, 14); ctx.fill(); }
      ctx.globalAlpha = clamp(k * 1.5); ctx.font = font(48, 700, U); ctx.fillStyle = sa.encre || C.encre; ctx.fillText(sa.texte, x + w / 2, y + h - 40);
      ctx.globalAlpha = 1; ctx.textAlign = 'left';
    });
  },
  schema(ctx, p, S) {   // schémas animés : mode 'note' (or × moral = note) ou 'iles' (deux îles, ponts, rattrapage)
    fill(ctx, C.papier);
    const h0 = titreHaut(ctx, S, p, H * 0.13, 74);
    if (S.sous_texte) mots(ctx, S.sous_texte, W / 2, H * 0.13 + h0 + 10, 42, 600, U, C.doux, p, 0.5, 'center', 0.03);
    const duc = (x, y, r, k, mix) => {   // un Duc = un rond ; mix = moitié or, moitié moral (enfant croisé)
      if (k <= 0) return; const rr = r * Math.min(1, k);
      ctx.save(); ctx.globalAlpha = clamp(k);
      if (mix) { ctx.fillStyle = C.or; ctx.beginPath(); ctx.arc(x, y, rr, Math.PI / 2, Math.PI * 1.5); ctx.fill(); ctx.fillStyle = C.bleu; ctx.beginPath(); ctx.arc(x, y, rr, -Math.PI / 2, Math.PI / 2); ctx.fill(); }
      else { ctx.fillStyle = mix === false ? C.bleu : C.or; ctx.beginPath(); ctx.arc(x, y, rr, 0, 7); ctx.fill(); }
      ctx.strokeStyle = C.encre; ctx.lineWidth = 3; ctx.beginPath(); ctx.arc(x, y, rr, 0, 7); ctx.stroke(); ctx.restore();
    };
    if (S.mode === 'note') {   // lignes : [{ nom, or: 0..1, moral: 0..1, note }]
      const y0 = H * 0.36, pas = 330, bx = 330, bw = 560;
      S.lignes.forEach((L, i) => {
        const y = y0 + i * pas, d = 0.8 + i * 1.6, k1 = E.outCubic(prog(p, d, d + 0.8)), k2 = E.outCubic(prog(p, d + 0.4, d + 1.2)), k3 = prog(p, d + 1.2, d + 1.6);
        ctx.globalAlpha = clamp(sp(p, d - 0.3)); ctx.font = font(52, 700, D); ctx.fillStyle = C.encre; ctx.textAlign = 'left'; ctx.fillText(L.nom, 60, y); ctx.globalAlpha = 1;
        [['or', C.or, L.or, k1], ['moral', C.bleu, L.moral, k2]].forEach(([nm, coul, v, k], j) => {
          const yy = y + 50 + j * 90; ctx.font = font(40, 600, U); ctx.fillStyle = C.doux; ctx.globalAlpha = clamp(k * 3); ctx.fillText(nm, 80, yy + 42);
          ctx.fillStyle = '#e4dccb'; rrect(ctx, bx - 120, yy, bw, 60, 14); ctx.fill();
          ctx.fillStyle = coul; rrect(ctx, bx - 120, yy, Math.max(14, bw * v * k), 60, 14); ctx.fill(); ctx.globalAlpha = 1;
        });
        ctx.globalAlpha = clamp(k2 * 2); ctx.font = font(90, 700, D); ctx.fillStyle = C.doux; ctx.textAlign = 'center'; ctx.fillText('×', bx + bw - 40 + 0, y + 132); ctx.globalAlpha = 1;
        if (k3 > 0) { ctx.globalAlpha = k3; ctx.font = font(110, 700, D); ctx.fillStyle = L.note < 50 ? C.rouge : C.accent; ctx.fillText(String(Math.round(L.note * E.outCubic(k3))), W - 110, y + 150); ctx.font = font(34, 600, U); ctx.fillStyle = C.doux; ctx.fillText('points', W - 110, y + 195); ctx.globalAlpha = 1; }
        ctx.textAlign = 'left';
      });
    } else {   // mode 'iles' : options ponts (true), rattrape (true)
      const cy = H * 0.49, cx = [W * 0.25, W * 0.75], rx = 200, ry = 290, N = 12;
      const kI = E.outCubic(prog(p, 0.2, 1.0));
      ctx.fillStyle = '#cfe0ea'; ctx.globalAlpha = kI; rrect(ctx, 20, cy - ry - 60, W - 40, 2 * ry + 120, 60); ctx.fill();
      cx.forEach((x, i) => { ctx.fillStyle = '#a9c98a'; ctx.beginPath(); ctx.ellipse(x, cy, rx * kI, ry * kI, 0, 0, 7); ctx.fill(); ctx.strokeStyle = '#7da35c'; ctx.lineWidth = 5; ctx.stroke(); });
      ctx.globalAlpha = 1;
      const pos = (ile, j) => { const a = hash01(ile * 97 + j, 3) * Math.PI * 2, r = 0.25 + 0.6 * Math.sqrt(hash01(ile * 97 + j, 7)); return [cx[ile] + Math.cos(a) * r * (rx - 40) * 0.9, cy + Math.sin(a) * r * (ry - 40)]; };
      const kP = S.ponts ? E.outCubic(prog(p, S.ponts_debut || 0.6, (S.ponts_debut || 0.6) + 0.7)) : 0;
      if (kP > 0) {   // le pont
        const xa = cx[0] + rx - 20, xb = cx[1] - rx + 20, xm = lerp(xa, xb, kP);
        ctx.fillStyle = '#8a5a2b'; ctx.fillRect(xa, cy - 26, xm - xa, 52); ctx.strokeStyle = '#5e3c1a'; ctx.lineWidth = 6; ctx.beginPath(); ctx.moveTo(xa, cy - 26); ctx.lineTo(xm, cy - 26); ctx.moveTo(xa, cy + 26); ctx.lineTo(xm, cy + 26); ctx.stroke();
        ctx.lineWidth = 3; for (let x = xa + 14; x < xm; x += 22) { ctx.beginPath(); ctx.moveTo(x, cy - 24); ctx.lineTo(x, cy + 24); ctx.stroke(); }
      }
      const kR = S.rattrape ? E.inOutSine(prog(p, S.rattrape_debut || 1.2, S.duree - 1.8)) : 0;
      for (let ile = 0; ile < 2; ile++) for (let j = 0; j < N; j++) {
        const [x, y] = pos(ile, j), k = clamp(sp(p, 0.6 + (ile * N + j) * 0.03, SPRING.snappy));
        const devient = S.rattrape && ile === 1 && hash01(j, 21) < 0.75 && kR > hash01(j, 23) * 0.9 + 0.05;
        duc(x, y, 24, k, devient ? true : ile === 1 ? false : undefined);
      }
      if (kP > 0 && S.ponts) {   // des parents traversent, un enfant croisé apparaît de l'autre côté
        const d0 = (S.ponts_debut || 0.6) + 0.8;
        for (let m = 0; m < 4; m++) {
          const t0 = d0 + m * 1.1, u = prog(p, t0, t0 + 0.9), versDroite = m % 2 === 0;
          const xa = cx[0] + rx - 10, xb = cx[1] - rx + 10;
          if (u > 0 && u < 1) duc(versDroite ? lerp(xa, xb, E.inOutSine(u)) : lerp(xb, xa, E.inOutSine(u)), cy - 2, 22, 1, versDroite ? undefined : false);
          if (u >= 1) { const [x, y] = pos(versDroite ? 1 : 0, N + m); duc(x, y, 24, clamp(sp(p, t0 + 0.9, SPRING.snappy)), true); }
        }
      }
      ctx.globalAlpha = kI; ctx.font = font(48, 700, D); ctx.textAlign = 'center';
      ctx.fillStyle = C.or; ctx.fillText(S.noms ? S.noms[0] : 'Ducs « or »', cx[0], cy + ry + 120);
      ctx.fillStyle = C.bleu; ctx.fillText(S.noms ? S.noms[1] : 'Ducs « moral »', cx[1], cy + ry + 120); ctx.globalAlpha = 1;
      if (S.rattrape) {   // niveau du meilleur Duc de chaque île
        const yb = cy + ry + 170, bw = 380, niv = [S.niveaux ? S.niveaux[0] : 1, lerp(S.niveaux ? S.niveaux[1] : 0.3, S.niveaux ? S.niveaux[2] : 0.97, kR)];
        ctx.font = font(34, 600, U); ctx.fillStyle = C.doux; ctx.fillText('niveau du meilleur Duc de chaque île', W / 2, yb + 100);
        niv.forEach((v, i) => { const x = cx[i] - bw / 2; ctx.fillStyle = '#e4dccb'; rrect(ctx, x, yb, bw, 50, 12); ctx.fill(); ctx.fillStyle = i ? C.bleu : C.or; rrect(ctx, x, yb, Math.max(12, bw * v), 50, 12); ctx.fill(); });
      }
      ctx.textAlign = 'left';
      if (S.legende_mix && kP > 0) { const kl = prog(p, (S.ponts_debut || 0.6) + 1.8, (S.ponts_debut || 0.6) + 2.3); if (kl > 0) { ctx.globalAlpha = kl; duc(W / 2 - 230, H * 0.83 - 14, 24, 1, true); ctx.font = font(42, 600, U); ctx.fillStyle = C.encre; ctx.fillText(S.legende_mix, W / 2 - 190, H * 0.83); ctx.globalAlpha = 1; } }
    }
    if (S.conclusion) mots(ctx, S.conclusion, W / 2, H * 0.87, 62, 700, D, C.accent, p, S.duree - 2.2, 'center', 0.08);
  },
  circuit(ctx, p, S) {   // l'or qui sort du trésor (salaires) et qui y revient (grain racheté)
    fill(ctx, C.papier);
    titreHaut(ctx, S, p);
    const dec = S.texte.split('|').length > 2 ? 70 : 0, yT = H * 0.36 + dec, yH = H * 0.64 + dec, cx = W / 2, k = clamp(sp(p, 0.4));
    const chemin = (u, gauche) => { const a = gauche ? [cx - 70, yT + 60] : [cx + 70, yH - 60], b = gauche ? [cx - 70, yH - 60] : [cx + 70, yT + 60], c = [gauche ? W * 0.3 : W * 0.7, (yT + yH) / 2];
      return [(1 - u) * (1 - u) * a[0] + 2 * u * (1 - u) * c[0] + u * u * b[0], (1 - u) * (1 - u) * a[1] + 2 * u * (1 - u) * c[1] + u * u * b[1]]; };
    ctx.globalAlpha = k; ctx.lineWidth = 6; ctx.setLineDash([4, 14]); ctx.lineCap = 'round';
    [true, false].forEach((g) => { ctx.strokeStyle = g ? C.accent : C.vert; ctx.beginPath(); for (let u = 0; u <= 1.001; u += 0.05) { const [x, y] = chemin(u, g); u ? ctx.lineTo(x, y) : ctx.moveTo(x, y); } ctx.stroke(); });
    ctx.setLineDash([]);
    // trésor et habitants
    ctx.fillStyle = C.or; ctx.beginPath(); ctx.ellipse(cx, yT, 120, 60, 0, 0, 7); ctx.fill(); ctx.fillStyle = '#a77d12'; ctx.beginPath(); ctx.ellipse(cx, yT - 14, 120, 60, 0, 0, 7); ctx.fill(); ctx.fillStyle = C.or; ctx.beginPath(); ctx.ellipse(cx, yT - 24, 112, 52, 0, 0, 7); ctx.fill();
    ctx.textAlign = 'center'; ctx.font = font(56, 700, D); ctx.fillStyle = C.encre; ctx.fillText('trésor', cx, yT - 100);
    for (let i = 0; i < 5; i++) { const x = cx - 160 + i * 80, y = yH; ctx.fillStyle = '#7a4b22'; ctx.beginPath(); ctx.arc(x, y - 22, 20, 0, 7); ctx.fill(); ctx.beginPath(); ctx.ellipse(x, y + 22, 26, 30, 0, 0, 7); ctx.fill(); }
    ctx.font = font(56, 700, D); ctx.fillStyle = C.encre; ctx.fillText('habitants', cx, yH + 120);
    // pièces en mouvement
    const go = prog(p, 1.0, 1.6), retour = prog(p, S.retour_debut || 2.6, (S.retour_debut || 2.6) + 0.6), fuite = S.fuite ? prog(p, S.fuite_debut || 2.0, (S.fuite_debut || 2.0) + 0.6) : 0;
    for (let j = 0; j < 7; j++) {
      const u = ((p * 0.45 + j / 7) % 1);
      if (go > 0) { const [x, y] = chemin(u, true); ctx.globalAlpha = go; ctx.fillStyle = C.or; ctx.beginPath(); ctx.ellipse(x, y, 22, 14, 0, 0, 7); ctx.fill(); }
      if (retour > 0 && (!S.fuite || j % 2)) { const [x, y] = chemin(u, false); ctx.globalAlpha = retour; ctx.fillStyle = C.or; ctx.beginPath(); ctx.ellipse(x, y, 22, 14, 0, 0, 7); ctx.fill(); }
      if (fuite > 0 && j % 2 === 0) { const x = cx + 200 + u * (W * 0.5), y = yH + 10 + u * 40; ctx.globalAlpha = fuite * (1 - u); ctx.fillStyle = '#b23a3a'; ctx.beginPath(); ctx.ellipse(x, y, 22, 14, 0, 0, 7); ctx.fill(); }
    }
    ctx.globalAlpha = 1;
    // compteurs
    const n1 = Math.round(S.salaires * E.outCubic(go)), n2 = Math.round(S.rachete * E.outCubic(retour));
    const ym = (yT + yH) / 2;
    if (go > 0 && S.salaires) { ctx.globalAlpha = go; ctx.textAlign = 'left'; ctx.fillStyle = C.accent; ctx.font = font(46, 700, U); ctx.fillText('salaires', 50, ym - 30); ctx.font = font(60, 700, D); ctx.fillText(n1 + ' or', 50, ym + 40); }
    if (retour > 0 && S.rachete) { ctx.globalAlpha = retour; ctx.textAlign = 'right'; ctx.fillStyle = C.vert; ctx.font = font(46, 700, U); ctx.fillText('grain acheté', W - 50, ym - 30); ctx.font = font(60, 700, D); ctx.fillText(n2 + ' or', W - 50, ym + 40); }
    ctx.textAlign = 'center';
    if (fuite > 0) { ctx.globalAlpha = fuite; ctx.font = font(46, 700, U); ctx.fillStyle = '#b23a3a'; ctx.fillText(S.fuite, W * 0.74, yH + 210); }
    ctx.globalAlpha = 1; ctx.textAlign = 'left';
    if (S.bilan) mots(ctx, S.bilan, W / 2, H * 0.77, 64, 700, D, C.accent, p, S.bilan_debut || 4.5, 'center', 0.08);
  },
};

M.film({
  fonts: [font(100, 700, D), font(40, 600, U)],
  images: IMAGES,
  hits: [],
  samples: 2,
  draw(ctx, u, t, IMG) {
    let S = FRISE[FRISE.length - 1];
    for (const s of FRISE) if (t >= s.debut && t < s.debut + s.duree) { S = s; break; }
    const p = t - S.debut;
    (V[S.visuel] || V.texte)(ctx, p, S, IMG);
    if (S !== FRISE[FRISE.length - 1]) sortie(ctx, p, S.duree);
  },
});
