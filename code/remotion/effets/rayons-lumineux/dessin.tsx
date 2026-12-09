/** Dessin de l'effet « Rayons lumineux ». */
import React from 'react';
import { AbsoluteFill } from 'remotion';
import { definirCalque } from '../dessin-types.ts';
import type { Reglages } from '../types.ts';
import type { fiche } from './fiche.ts';

export const dessin = definirCalque<Reglages<typeof fiche>>({
  genre: 'calque',
  Composant: ({ reglages, image, fps, largeur, hauteur, idElement }) => {
    const angleDepart = (image / fps) * reglages.vitesse;
    const loin = Math.hypot(largeur, hauteur);
    const id = `rayons-${idElement}`;
    // Centre donné en % de la scène, converti en points.
    const x = (reglages.centreX / 100) * largeur;
    const y = (reglages.centreY / 100) * hauteur;
    const rayons = Array.from({ length: reglages.nombre }, (_, i) => {
      const a = ((angleDepart + (i * 360) / reglages.nombre) * Math.PI) / 180;
      const demi = Math.PI / reglages.nombre / 2;
      return <polygon key={i} points={`${x},${y} ${x + Math.cos(a - demi) * loin},${y + Math.sin(a - demi) * loin} ${x + Math.cos(a + demi) * loin},${y + Math.sin(a + demi) * loin}`} fill={`url(#${id})`} />;
    });
    return (
      <AbsoluteFill style={{ opacity: reglages.opacite, mixBlendMode: 'screen' }}>
        <svg width={largeur} height={hauteur}>
          <defs>
            <radialGradient id={id} cx={x} cy={y} r={loin * 0.6} gradientUnits="userSpaceOnUse">
              <stop offset="0" stopColor={reglages.couleur} stopOpacity={1} />
              <stop offset="1" stopColor={reglages.couleur} stopOpacity={0} />
            </radialGradient>
          </defs>
          {rayons}
        </svg>
      </AbsoluteFill>
    );
  },
});
