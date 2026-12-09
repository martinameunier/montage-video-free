/** Dessin de l'effet « Onomatopée ». */
import React from 'react';
import { rebondir } from '../outils.ts';
import { definirCalque } from '../dessin-types.ts';
import type { Reglages } from '../types.ts';
import type { fiche } from './fiche.ts';

export const dessin = definirCalque<Reglages<typeof fiche>>({
  genre: 'calque',
  Composant: ({ reglages, image, fps }) => {
    const arrivee = rebondir(image / (0.35 * fps), 0.7);
    const vibration = Math.sin(image * 1.9) * 3 * Math.max(0, 1 - image / (0.5 * fps));
    const pointes = 14;
    const etoile = Array.from({ length: pointes * 2 }, (_, i) => {
      const r = i % 2 === 0 ? 1 : 0.62 + (i % 4 === 1 ? 0.08 : 0);
      const a = (i / (pointes * 2)) * Math.PI * 2;
      return `${50 + Math.cos(a) * 50 * r},${50 + Math.sin(a) * 50 * r}`;
    }).join(' ');
    return (
      <div style={{ position: 'relative', transform: `rotate(${reglages.inclinaison + vibration}deg) scale(${arrivee})` }}>
        {reglages.eclat ? (
          <svg viewBox="0 0 100 100" style={{ position: 'absolute', left: '50%', top: '50%', width: '150%', height: '240%', transform: 'translate(-50%, -50%)', overflow: 'visible' }} preserveAspectRatio="none">
            <polygon points={etoile} fill={reglages.couleurEclat} stroke={reglages.contour} strokeWidth={1.5} vectorEffect="non-scaling-stroke" />
          </svg>
        ) : null}
        <div
          style={{
            position: 'relative',
            fontFamily: `'${reglages.police}'`,
            fontSize: reglages.taille,
            color: reglages.couleur,
            WebkitTextStroke: `${reglages.taille / 14}px ${reglages.contour}`,
            paintOrder: 'stroke fill',
            textShadow: `${reglages.taille / 25}px ${reglages.taille / 20}px 0 ${reglages.contour}`,
            whiteSpace: 'nowrap',
            letterSpacing: reglages.taille / 30,
            lineHeight: 1,
          }}
        >
          {reglages.texte}
        </div>
      </div>
    );
  },
});
