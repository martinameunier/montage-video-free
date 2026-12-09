// Construit l'éditeur visuel (interface/editeur, en React + TypeScript) en un seul fichier
// JavaScript que le navigateur sait lire : build/editeur/editeur.js.
// Lancé par « npm run preparer » (donc pendant la construction de l'image Docker).
// « --surveiller » reconstruit à chaque modification (pratique pendant le développement).
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import * as esbuild from 'esbuild';

const racine = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const surveiller = process.argv.includes('--surveiller');

const options: esbuild.BuildOptions = {
  entryPoints: [path.join(racine, 'interface/editeur/main.tsx')],
  outfile: path.join(racine, 'build/editeur/editeur.js'),
  bundle: true,
  format: 'esm',
  target: 'es2022',
  jsx: 'automatic',
  minify: !surveiller,
  sourcemap: true,
  // Les fichiers JSON du dossier public (liste des polices) sont lus tels quels.
  loader: { '.json': 'json' },
  define: { 'process.env.NODE_ENV': JSON.stringify(surveiller ? 'development' : 'production') },
  logLevel: 'info',
};

if (surveiller) {
  const contexte = await esbuild.context(options);
  await contexte.watch();
  console.log('Éditeur : reconstruction automatique à chaque modification (Ctrl + C pour arrêter).');
} else {
  await esbuild.build(options);
  console.log('Éditeur prêt : build/editeur/editeur.js');
}
