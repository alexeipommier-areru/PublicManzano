// Complète un dossier d'épisode : il suffit d'y déposer scenario.js (et donnees.js si l'épisode a des courbes).
// index.html et beats.json sont copiés du modèle, film.json est créé. Appelé par apercu.bat et rendre.bat.
import fs from 'node:fs'; import path from 'node:path';
const ep = process.argv[2];
if (!ep) { console.error('Usage : node moteur/preparer.mjs <episode>'); process.exit(1); }
const ROOT = process.cwd(), DIR = path.join(ROOT, 'episodes', ep), MODELE = path.join(ROOT, 'episodes', 'modele');
if (!fs.existsSync(path.join(DIR, 'scenario.js'))) {
  console.error(`Pas de scenario.js dans episodes\\${ep}. Créez ce dossier et déposez-y scenario.js et donnees.js.`);
  process.exit(1);
}
for (const f of ['index.html', 'beats.json'])
  if (!fs.existsSync(path.join(DIR, f))) fs.copyFileSync(path.join(MODELE, f), path.join(DIR, f));
if (!fs.existsSync(path.join(DIR, 'film.json')))
  fs.writeFileSync(path.join(DIR, 'film.json'), JSON.stringify({ titre: ep, formats: ['9x16'], poster: null }, null, 1));
