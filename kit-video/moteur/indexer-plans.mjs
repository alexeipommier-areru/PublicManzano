// Réécrit plans/index.js (nombre d'images de chaque plan filmé). Lancé par tourner.bat après un tournage.
import fs from 'node:fs'; import path from 'node:path';
const dir = path.join(process.cwd(), 'plans'), N = {};
for (const p of fs.readdirSync(dir).sort()) { const d = path.join(dir, p); if (fs.statSync(d).isDirectory()) N[p] = fs.readdirSync(d).filter((f) => f.endsWith('.jpg')).length; }
fs.writeFileSync(path.join(dir, 'index.js'), '// Généré par moteur/indexer-plans.mjs : nombre d\'images par plan (30 images par seconde)\nexport const NJEU = ' + JSON.stringify(N) + ';\n');
console.log(N);
