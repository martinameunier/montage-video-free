// Charge toutes les polices libres copiées dans public/polices.
// Le moteur attend qu'elles soient prêtes avant de dessiner la première image.
import { loadFont } from '@remotion/fonts';
import { staticFile } from 'remotion';
import liste from '../public/polices/polices.json';

type Fichier = { graisse: number; style: string; url: string };
type Police = { nom: string; fichiers: Fichier[] };

let chargement: Promise<void> | null = null;

export const chargerPolices = () => {
  if (!chargement) {
    chargement = Promise.all(
      (liste.polices as Police[]).flatMap((p) =>
        p.fichiers.map((f) =>
          loadFont({ family: p.nom, url: staticFile(f.url), weight: String(f.graisse), style: f.style })
        )
      )
    ).then(() => undefined);
  }
  return chargement;
};
