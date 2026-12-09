// Filme un plan du jeu (copie de tournage de Val-Clair) image par image, à 30 images par seconde.
// Usage (depuis la racine du kit, ou via tourner.bat) :
//   node jeu/tourner.mjs <plan> [nombre_d_images]          plan décrit dans jeu/plans.json
// Un plan = { x, y : case visée ; z : zoom ; t : heure du jour (0-1) ; day : jour (saison) ; dx, dy : travelling ;
//             warm : ms de jeu avant de filmer ; setup : code joué une fois (poser des bâtiments…) ; tick : code joué à chaque image }
// Sortie : plans/<plan>/000.jpg… puis plans/index.js est mis à jour.
import fs from 'node:fs'; import path from 'node:path';
import { createRequire } from 'node:module'; import { pathToFileURL } from 'node:url';
const ROOT = process.cwd(), req = createRequire(path.join(ROOT, 'package.json'));
const { chromium } = await import(pathToFileURL(req.resolve('playwright')).href).then((m) => m.default || m);
const PLANS = JSON.parse(fs.readFileSync(path.join(ROOT, 'jeu', 'plans.json'), 'utf8'));
const nom = process.argv[2];
if (!nom || !PLANS[nom]) { console.error('Plan inconnu. Plans disponibles : ' + Object.keys(PLANS).join(', ')); process.exit(1); }
const P = { n: 210, ...PLANS[nom] }; if (process.argv[3]) P.n = +process.argv[3];
async function lancerNavigateur(chromium, opts) {
  // Sous Windows on utilise Edge, déjà installé : pas besoin de télécharger Chromium.
  if (process.platform === 'win32') { try { return await chromium.launch({ ...opts, channel: 'msedge' }); } catch (e) { console.log('Edge introuvable, essai avec Chromium de Playwright…'); } }
  return chromium.launch(opts);
}
const b = await lancerNavigateur(chromium, { args: ['--use-gl=angle'] });
const p = await b.newPage({ viewport: { width: 540, height: 960 }, deviceScaleFactor: 2 });
p.on('pageerror', (e) => console.log('ERREUR', e.message));
await p.addInitScript(() => { window.__NET = 3; });   // terrain 3 fois plus fin (copie de tournage)
await p.clock.install();
await p.goto(pathToFileURL(path.join(ROOT, 'jeu', 'index.html')).href);
await p.clock.runFor(2500);
await p.addStyleTag({ content: 'body > *:not(#game){display:none!important}' });
await p.evaluate((P) => { window.__NOUI = 1; const V = window.__VC; if (P.setup) eval(P.setup); if (P.day) { V.S.day = P.day; V.S.time = P.day - 1 + P.t; } else V.S.time = P.t; V.S.speed = 1; V.cam.z = P.z; V.cam.x = (P.x - P.y) * 32; V.cam.y = (P.x + P.y) * 16; }, P);
await p.clock.runFor(P.warm || 1500);
const dir = path.join(ROOT, 'plans', nom); fs.rmSync(dir, { recursive: true, force: true }); fs.mkdirSync(dir, { recursive: true });
for (let i = 0; i < P.n; i++) {
  if (P.tick) await p.evaluate(([c, i]) => { const V = window.__VC; eval(c); }, [P.tick, i * 54 / P.n]);
  if (P.dx || P.dy) await p.evaluate(([P, i]) => { const V = window.__VC; const x = P.x + (P.dx || 0) * i / Math.max(1, P.n - 1), y = P.y + (P.dy || 0) * i / Math.max(1, P.n - 1); V.cam.x = (x - y) * 32; V.cam.y = (x + y) * 16; }, [P, i]);
  await p.screenshot({ path: path.join(dir, String(i).padStart(3, '0') + '.jpg'), type: 'jpeg', quality: 80 });
  await p.clock.runFor(Math.round((i + 1) * 100 / 3) - Math.round(i * 100 / 3));
  if (i % 30 === 0) process.stdout.write(`\r${nom} : image ${i + 1} / ${P.n}`);
}
await b.close();
console.log(`\n${nom} : ${P.n} images dans plans/${nom}`);
