/**
 * Écrit les registres d'effets à partir des dossiers de remotion/effets/.
 *
 * Chaque sous-dossier qui contient fiche.ts et dessin.tsx est un effet. Ce script produit :
 * - remotion/effets/registre-fiches.ts  (lu par le serveur, le MCP et le moteur) ;
 * - remotion/effets/registre-dessins.tsx (lu par le moteur seulement).
 *
 * Utilisation :
 *   node scripts/generer-registre-effets.ts             écrit les registres
 *   node scripts/generer-registre-effets.ts --verifier  échoue si les registres ne sont pas à jour
 */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const racine = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const dossierEffets = path.join(racine, 'remotion/effets');

const ENTETE = '// Fichier généré par scripts/generer-registre-effets.ts : ne pas modifier à la main.\n// Pour ajouter un effet, crée un dossier remotion/effets/<identifiant>/ avec fiche.ts et dessin.tsx.\n';

/** Nom de variable valide à partir d'un identifiant d'effet (« tampon-encreur » → « tampon_encreur »). */
const variable = (id: string) => id.replace(/[^a-zA-Z0-9]/g, '_');

/** Liste les identifiants d'effets (dossiers complets), triés par ordre alphabétique. */
export const listerEffets = (dossier = dossierEffets): string[] =>
  fs
    .readdirSync(dossier, { withFileTypes: true })
    .filter((e) => e.isDirectory())
    .map((e) => e.name)
    .filter((nom) => fs.existsSync(path.join(dossier, nom, 'fiche.ts')) && fs.existsSync(path.join(dossier, nom, 'dessin.tsx')))
    .sort();

/** Contenu des deux registres pour une liste d'identifiants. */
export const contenuRegistres = (ids: string[]) => ({
  fiches:
    ENTETE +
    ids.map((id) => `import { fiche as ${variable(id)} } from './${id}/fiche.ts';`).join('\n') +
    `\n\n/** Toutes les fiches d'effets, par ordre alphabétique d'identifiant. */\nexport const FICHES = [\n${ids.map((id) => `  ${variable(id)},`).join('\n')}\n];\n`,
  dessins:
    ENTETE +
    `import type { Dessin } from './dessin-types.ts';\n` +
    ids.map((id) => `import { dessin as ${variable(id)} } from './${id}/dessin.tsx';`).join('\n') +
    `\n\n/** Les dessins d'effets, rangés par identifiant. */\n// eslint-disable-next-line @typescript-eslint/no-explicit-any\nexport const DESSINS: Record<string, Dessin<any>> = {\n${ids.map((id) => `  '${id}': ${variable(id)},`).join('\n')}\n};\n`,
});

const principal = () => {
  const ids = listerEffets();
  const { fiches, dessins } = contenuRegistres(ids);
  const cibles = [
    [path.join(dossierEffets, 'registre-fiches.ts'), fiches],
    [path.join(dossierEffets, 'registre-dessins.tsx'), dessins],
  ] as const;

  if (process.argv.includes('--verifier')) {
    const perimes = cibles.filter(([fichier, contenu]) => !fs.existsSync(fichier) || fs.readFileSync(fichier, 'utf8') !== contenu);
    if (perimes.length) {
      console.error('Registres d’effets pas à jour : lance « npm run effets ».');
      process.exit(1);
    }
    console.log(`Registres d’effets à jour (${ids.length} effets).`);
    return;
  }
  for (const [fichier, contenu] of cibles) fs.writeFileSync(fichier, contenu);
  console.log(`Registres d’effets écrits : ${ids.length} effets.`);
};

if (process.argv[1] && fileURLToPath(import.meta.url) === path.resolve(process.argv[1])) principal();
