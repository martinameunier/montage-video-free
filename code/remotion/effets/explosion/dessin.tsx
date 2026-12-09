/** Dessin de l'effet « Explosion graphique ». */
import React from 'react';
import { ralentir } from '../outils.ts';
import { definirCalque } from '../dessin-types.ts';
import type { Reglages } from '../types.ts';
import type { fiche } from './fiche.ts';

export const dessin = definirCalque<Reglages<typeof fiche>>({
  genre: 'calque',
  Composant: ({ reglages, image, fps }) => {
    const p = ralentir(image / (0.5 * fps));
    const fondu = 1 - Math.max(0, (image / fps - 0.3) / 0.4);
    const r = reglages.taille / 2;
    const traits = Array.from({ length: reglages.nombre }, (_, i) => {
      const a = (i / reglages.nombre) * Math.PI * 2;
      const debut = r * 0.25 + r * 0.55 * p;
      const fin = r * 0.4 + r * 0.6 * p;
      return <line key={i} x1={r + Math.cos(a) * debut} y1={r + Math.sin(a) * debut} x2={r + Math.cos(a) * fin} y2={r + Math.sin(a) * fin} stroke={reglages.couleur} strokeWidth={14 * (1 - p) + 4} strokeLinecap="round" />;
    });
    return (
      <svg width={reglages.taille} height={reglages.taille} style={{ opacity: Math.max(0, fondu), overflow: 'visible' }}>
        <circle cx={r} cy={r} r={r * 0.3 * p} fill="none" stroke={reglages.couleur} strokeWidth={10 * (1 - p) + 2} />
        {traits}
      </svg>
    );
  },
});
