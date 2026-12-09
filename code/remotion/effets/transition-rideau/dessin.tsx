/** Dessin de l'effet « Transition : rideau ». */
import React from 'react';
import { AbsoluteFill } from 'remotion';
import { couverture, phaseRetour } from '../outils.ts';
import { definirCalque } from '../dessin-types.ts';
import type { Reglages } from '../types.ts';
import type { fiche } from './fiche.ts';

export const dessin = definirCalque<Reglages<typeof fiche>>({
  genre: 'calque',
  Composant: ({ reglages, image, dureeImages }) => {
    const c = couverture(image / Math.max(1, dureeImages), 0.15);
    const horizontal = reglages.sens === 'horizontal';
    const tissu = reglages.plis
      ? `repeating-linear-gradient(${horizontal ? 90 : 0}deg, rgba(0,0,0,0.35) 0 12px, rgba(255,255,255,0.08) 30px, rgba(0,0,0,0.35) 60px)`
      : 'none';
    const panneau = (cote: 1 | -1): React.CSSProperties => ({
      position: 'absolute',
      background: `${tissu}, ${reglages.couleur}`,
      ...(horizontal
        ? { top: 0, bottom: 0, width: '50%', left: cote < 0 ? 0 : '50%', transform: `translateX(${cote * (1 - c) * 100}%)` }
        : { left: 0, right: 0, height: '50%', top: cote < 0 ? 0 : '50%', transform: `translateY(${cote * (1 - c) * 100}%)` }),
      boxShadow: '0 0 40px rgba(0,0,0,0.6)',
    });
    return (
      <AbsoluteFill>
        <div style={panneau(-1)} />
        <div style={panneau(1)} />
      </AbsoluteFill>
    );
  },
});
