// Fabrique une copie propre du logiciel, prête à être publiée : seulement les fichiers suivis
// par Git (ni .env, ni dossier de travail, ni node_modules), SANS l'historique Git, qui
// contient des noms, des adresses et des liens privés. Puis vérifie qu'aucune donnée
// personnelle ne reste. Ce script ne publie rien : il prépare un dossier.
//
//   npm run copie-publique -- ../Montage-public [--adresse=https://github.com/compte/depot]
//
// --adresse remplace l'adresse du dépôt privé dans la documentation par celle du dépôt public.
import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { fichierInterdit, reperer, type Alerte } from './verifier-donnees-personnelles.ts';

// Dossier du logiciel (parent de « code ») : la copie publique comprend tout ce que suit Git.
const racine = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');
const ADRESSE_PRIVEE = 'https://github.com/martinameunier/montage-video-free';
/** Fichiers qui contiennent volontairement des exemples de données personnelles (non vérifiés). */
const EXEMPLES = ['scripts/verifier-donnees-personnelles.ts', 'tests/donnees-personnelles.test.ts', 'package-lock.json'];
const args = process.argv.slice(2);
const cible = path.resolve(args.find((a) => !a.startsWith('--')) ?? path.join(racine, '..', 'Montage-public'));
const adresse = args.find((a) => a.startsWith('--adresse='))?.slice('--adresse='.length);

if (fs.existsSync(cible) && fs.readdirSync(cible).length) {
  console.error(`Le dossier ${cible} existe déjà et n'est pas vide : choisis-en un autre (rien n'a été modifié).`);
  process.exit(1);
}

const fichiers = execFileSync('git', ['ls-files', '-z'], { cwd: racine, encoding: 'utf8' }).split('\0').filter(Boolean);
const alertes: Alerte[] = [];
let copies = 0;
for (const f of fichiers) {
  if (fichierInterdit(f)) {
    console.warn(`Ignoré (ne doit jamais être publié) : ${f}`);
    continue;
  }
  const source = path.join(racine, f);
  if (!fs.existsSync(source)) continue; // supprimé mais pas encore validé
  const destination = path.join(cible, f);
  fs.mkdirSync(path.dirname(destination), { recursive: true });
  const contenu = fs.readFileSync(source);
  const texte = contenu.includes(0) ? null : contenu.toString('utf8'); // fichier binaire : copié tel quel
  if (texte !== null && adresse && texte.includes(ADRESSE_PRIVEE)) {
    fs.writeFileSync(destination, texte.replaceAll(ADRESSE_PRIVEE, adresse.replace(/\/$/, '')));
  } else {
    fs.writeFileSync(destination, contenu);
  }
  fs.chmodSync(destination, fs.statSync(source).mode);
  if (texte !== null && !EXEMPLES.includes(f)) alertes.push(...reperer(f, fs.readFileSync(destination, 'utf8')));
  copies++;
}

console.log(`\n${copies} fichiers copiés dans ${cible} (sans historique Git).`);
if (alertes.length) {
  console.log(`\n⚠ ${alertes.length} passage(s) à vérifier avant de publier :`);
  for (const a of alertes) console.log(`  ${a.fichier}:${a.ligne}  ${a.raison} : ${a.extrait}`);
  process.exitCode = 2;
} else {
  console.log('Aucune donnée personnelle repérée.');
}
if (!adresse) console.log(`\nAstuce : --adresse=<adresse du dépôt public> remplace ${ADRESSE_PRIVEE} dans la documentation.`);
console.log('\nÉtapes suivantes : voir docs/PUBLICATION.md.');
