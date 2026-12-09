/**
 * Planche de tous les effets : calcule une image de chaque effet (sur le projet de démonstration)
 * et les écrit dans un dossier, avec une page HTML qui les montre toutes.
 *
 * Utilisation : npm run preparer (une fois), puis npm run planche -- [dossier de sortie] [effet…]
 * Format : ajouter --format=paysage (ou carre, portrait) ; vertical par défaut.
 * Sert à vérifier d'un coup d'œil qu'aucun effet n'est cassé après une modification.
 */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { renderStill, selectComposition } from '@remotion/renderer';
import { listerFiches } from '../remotion/effets/registre.ts';
import { projetDemonstration } from '../remotion/projet/demonstration.ts';
import { MODELES_FORMAT, type ModeleFormat } from '../remotion/projet/format.ts';

const racine = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const moteur = path.join(racine, 'build/moteur');
const options = process.argv.slice(2);
const modele = (options.find((o) => o.startsWith('--format='))?.slice(9) ?? 'vertical') as ModeleFormat;
if (!MODELES_FORMAT[modele]) throw new Error(`Format inconnu : ${modele}. Formats : ${Object.keys(MODELES_FORMAT).join(', ')}.`);
const [sortie = path.join(racine, 'donnees/planche-effets'), ...choisis] = options.filter((o) => !o.startsWith('--'));
const navigateur = process.env.NAVIGATEUR || null;

/**
 * Moment montré : une entrée presque finie, une transition en train de couvrir l'écran,
 * un élément graphique juste après une apparition, le reste au milieu.
 */
const momentPour = (usage: string | undefined, famille: string) =>
  famille === 'transition' ? 0.3 : famille === 'element' ? 0.58 : usage === 'entree' ? 0.7 : usage === 'sortie' ? 0.6 : 0.5;

fs.mkdirSync(sortie, { recursive: true });
const fiches = listerFiches().filter((f) => choisis.length === 0 || choisis.includes(f.id));
const lignes: string[] = [];
for (const fiche of fiches) {
  const projet = projetDemonstration(fiche.id, undefined, { modele })!;
  const inputProps = { projet, baseMedias: 'http://localhost:3000/' };
  const composition = await selectComposition({ serveUrl: moteur, id: 'Projet', inputProps, browserExecutable: navigateur });
  const image = Math.floor(composition.durationInFrames * momentPour(fiche.usages?.[0], fiche.famille));
  await renderStill({ composition, serveUrl: moteur, inputProps, frame: image, output: path.join(sortie, `${fiche.id}.png`), scale: 0.25, browserExecutable: navigateur });
  lignes.push(`<figure><img src="${fiche.id}.png"><figcaption><b>${fiche.nom}</b><br>${fiche.id} · ${fiche.famille}</figcaption></figure>`);
  console.log(`✓ ${fiche.id}`);
}
fs.writeFileSync(
  path.join(sortie, 'index.html'),
  `<!doctype html><meta charset="utf-8"><title>Planche des effets</title><style>body{font:14px sans-serif;background:#111;color:#eee;display:flex;flex-wrap:wrap;gap:12px;padding:12px}figure{margin:0;width:270px}img{width:270px;max-height:270px;object-fit:contain;border-radius:6px}</style>${lignes.join('\n')}`,
);
console.log(`Planche écrite : ${path.join(sortie, 'index.html')} (${fiches.length} effets)`);
