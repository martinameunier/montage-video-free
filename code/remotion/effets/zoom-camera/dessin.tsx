/** Dessin de l'effet « Zoom de caméra ». */
import { ralentir } from '../outils.ts';
import { definirAnimation } from '../dessin-types.ts';
import type { Reglages } from '../types.ts';
import type { fiche } from './fiche.ts';

export const dessin = definirAnimation<Reglages<typeof fiche>>({
  genre: 'camera',
  calculer: ({ progression, reglages, largeur, hauteur }) => {
    const p = reglages.montee > 0 ? ralentir(progression / reglages.montee) : 1;
    const zoom = 1 + (reglages.zoom - 1) * p;
    // Garder le point visé au même endroit : on décale la scène vers le centre.
    return { echelle: zoom, dx: ((50 - reglages.x) / 100) * largeur * (zoom - 1), dy: ((50 - reglages.y) / 100) * hauteur * (zoom - 1) };
  },
});
