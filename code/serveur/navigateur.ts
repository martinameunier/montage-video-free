/**
 * Ouvre une adresse dans le navigateur habituel de l'utilisateur (Windows, Mac ou Linux).
 * Utilisé au démarrage quand OUVRIR_NAVIGATEUR=1 (lanceurs de l'installation sans Docker).
 */
import { spawn } from 'node:child_process';

/** Commande qui ouvre une adresse sur ce système. Fonction pure, testée unitairement. */
export const commandeOuverture = (systeme: string, adresse: string): [string, string[]] => {
  // explorer.exe ouvre une adresse web dans le navigateur par défaut, sans souci de guillemets.
  if (systeme === 'win32') return ['explorer.exe', [adresse]];
  if (systeme === 'darwin') return ['open', [adresse]];
  return ['xdg-open', [adresse]];
};

/** Ouvre l'adresse sans attendre ; un échec (pas de navigateur) est simplement ignoré. */
export const ouvrirNavigateur = (adresse: string): void => {
  const [commande, args] = commandeOuverture(process.platform, adresse);
  const enfant = spawn(commande, args, { stdio: 'ignore', detached: true });
  enfant.on('error', () => console.log(`Ouvre ${adresse} dans ton navigateur.`));
  enfant.unref();
};
