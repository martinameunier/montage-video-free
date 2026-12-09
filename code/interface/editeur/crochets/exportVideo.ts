/** Crochet React qui lance l'export du projet et suit sa progression jusqu'au fichier MP4. */
import { useState } from 'react';
import { api, type Travail } from '../api.ts';

/** Intervalle entre deux nouvelles de l'export, en millisecondes. */
const INTERVALLE = 1000;

export const useExportVideo = (id: string, avantExport: () => Promise<void>) => {
  const [travail, setTravail] = useState<Travail | null>(null);
  const exporter = async () => {
    try {
      await avantExport();
      let t = await api.exporter(id);
      setTravail(t);
      while (t.etat === 'en cours') {
        await new Promise((r) => setTimeout(r, INTERVALLE));
        t = await api.suivreExport(t.id);
        setTravail(t);
      }
    } catch (e) {
      setTravail({ id: '', etat: 'erreur', etape: '', progression: 0, fichier: null, erreur: (e as Error).message });
    }
  };
  return { travail, exporter };
};
