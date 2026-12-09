// Copie les polices libres (installées par npm depuis Fontsource) dans public/polices,
// avec leur licence, et produit la liste utilisée par le moteur et par l'interface.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const racine = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const catalogue = JSON.parse(fs.readFileSync(path.join(racine, 'polices/catalogue.json'), 'utf8'));
const sortie = path.join(racine, 'public/polices');

fs.rmSync(sortie, { recursive: true, force: true });
fs.mkdirSync(sortie, { recursive: true });

const liste = [];
const css = [];
let manquants = 0;

for (const p of catalogue.polices) {
  const paquet = path.join(racine, 'node_modules/@fontsource', p.id);
  if (!fs.existsSync(paquet)) {
    console.warn(`! Paquet absent : @fontsource/${p.id}`);
    manquants++;
    continue;
  }
  const dossier = path.join(sortie, p.id);
  fs.mkdirSync(dossier, { recursive: true });
  const licence = ['LICENSE', 'LICENSE.txt', 'OFL.txt'].map((f) => path.join(paquet, f)).find((f) => fs.existsSync(f));
  if (licence) fs.copyFileSync(licence, path.join(dossier, 'LICENCE.txt'));

  const fichiers = [];
  for (const graisse of p.graisses) {
    for (const style of p.styles) {
      const nom = `${p.id}-latin-${graisse}-${style}.woff2`;
      const source = path.join(paquet, 'files', nom);
      if (!fs.existsSync(source)) {
        console.warn(`! Fichier absent : ${nom}`);
        manquants++;
        continue;
      }
      fs.copyFileSync(source, path.join(dossier, nom));
      const url = `polices/${p.id}/${nom}`;
      fichiers.push({ graisse, style, url });
      css.push(`@font-face{font-family:'${p.nom}';font-style:${style};font-weight:${graisse};font-display:swap;src:url('/${url}') format('woff2');}`);
    }
  }
  liste.push({ id: p.id, nom: p.nom, categorie: p.categorie, licence: p.licence, fichiers });
}

fs.writeFileSync(path.join(sortie, 'polices.json'), JSON.stringify({ categories: catalogue.categories, polices: liste }, null, 2));
fs.writeFileSync(path.join(sortie, 'polices.css'), css.join('\n') + '\n');
console.log(`Polices copiées : ${liste.length} familles, ${css.length} fichiers${manquants ? `, ${manquants} manquant(s)` : ''}.`);
