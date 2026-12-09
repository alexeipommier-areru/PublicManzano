// Point d'entrée de rendre.bat et apercu.bat.
// Usage : node moteur/lancer.mjs rendre|apercu [episode] [options de rendu]
// Sans nom d'épisode : liste les dossiers de episodes\ (le plus récent en premier) et demande lequel lancer.
import fs from 'node:fs'; import path from 'node:path'; import readline from 'node:readline/promises';
import { spawnSync, spawn } from 'node:child_process';
const ROOT = process.cwd(), EPS = path.join(ROOT, 'episodes');
const [action, nom, ...reste] = process.argv.slice(2);
const node = (args) => spawnSync(process.execPath, args, { stdio: 'inherit' }).status === 0;

async function choisir() {
  const liste = fs.readdirSync(EPS).filter((d) => d !== 'modele' && fs.existsSync(path.join(EPS, d, 'scenario.js')))
    .map((d) => ({ d, t: fs.statSync(path.join(EPS, d, 'scenario.js')).mtimeMs })).sort((a, b) => b.t - a.t).map((x) => x.d);
  if (!liste.length) { console.log('Aucun épisode : créez un dossier dans episodes\\ et déposez-y scenario.js et donnees.js.'); return null; }
  console.log(`\nÉpisodes trouvés (le plus récemment modifié en premier) :`);
  liste.forEach((d, i) => console.log(`  ${i + 1}. ${d}`));
  const rl = readline.createInterface({ input: process.stdin, output: process.stdout });
  const r = (await rl.question(`\nNuméro de l'épisode à ${action === 'rendre' ? 'rendre' : 'regarder'} (Entrée = 1) : `)).trim();
  rl.close();
  const i = r === '' ? 0 : parseInt(r, 10) - 1;
  if (!(i >= 0 && i < liste.length)) { console.log('Numéro inconnu.'); return null; }
  return liste[i];
}

// Plans du jeu : ils viennent du zip DucMaison-KitVideo-plans.zip, à dézipper dans ce dossier.
function verifierPlans() {
  const dir = path.join(ROOT, 'plans');
  const aDesImages = (d) => fs.existsSync(d) && fs.readdirSync(d).some((p) => { const q = path.join(d, p); return fs.statSync(q).isDirectory() && fs.readdirSync(q).some((f) => f.endsWith('.jpg')); });
  if (aDesImages(dir)) { spawnSync(process.execPath, ['moteur/indexer-plans.mjs'], { stdio: 'ignore' }); return true; }
  // Windows « Extraire tout » crée souvent un sous-dossier au nom du zip : on le cherche pour aider.
  const ailleurs = fs.readdirSync(ROOT).map((d) => path.join(ROOT, d, 'plans')).find((d) => d !== dir && aDesImages(d));
  console.log('\nLes plans du jeu sont introuvables dans ' + dir + '.');
  if (ailleurs) console.log('Ils sont dans ' + ailleurs + ' : déplacez ce dossier « plans » directement dans le dossier du kit (à côté de rendre.bat), puis relancez.');
  else console.log('Dézippez DucMaison-KitVideo-plans.zip dans le dossier du kit, à côté de rendre.bat : vous devez obtenir plans\\maisons_ete\\000.jpg, etc.');
  return false;
}
if (!verifierPlans()) process.exit(1);

const ep = nom || await choisir();
if (!ep) process.exit(1);
if (!node(['moteur/preparer.mjs', ep])) process.exit(1);
if (action === 'rendre') {
  console.log(`\nRendu de ${ep}…`);
  if (!node(['moteur/rendu.mjs', '--film', `episodes/${ep}`, '--format', '9x16', '--video-only', ...reste])) process.exit(1);
  node(['moteur/rendu.mjs', '--film', `episodes/${ep}`, '--format', '9x16', '--poster']);
  console.log(`\nTerminé : sorties\\${ep}`);
  if (process.platform === 'win32') spawn('explorer', [path.join('sorties', ep)], { detached: true, stdio: 'ignore' }).unref();
} else {
  const url = `http://127.0.0.1:8765/episodes/${ep}/index.html`;
  if (process.platform === 'win32') setTimeout(() => spawn('cmd', ['/c', 'start', '', url], { detached: true, stdio: 'ignore' }).unref(), 1500);
  spawnSync(process.execPath, ['moteur/serveur.mjs', ep], { stdio: 'inherit' });
}
