// Prépare le moteur d'animation une fois pour toutes (lancé pendant la construction de l'image Docker).
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { bundle } from '@remotion/bundler';

const racine = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const sortie = path.join(racine, 'build/moteur');

await bundle({
  entryPoint: path.join(racine, 'remotion/index.ts'),
  outDir: sortie,
  publicDir: path.join(racine, 'public'),
});
console.log(`Moteur prêt : ${sortie}`);
