/** Dessin de l'effet « Glitch d’écran ». */
import React from 'react';
import { AbsoluteFill } from 'remotion';
import { aleatoire } from '../outils.ts';
import { definirCalque } from '../dessin-types.ts';
import type { Reglages } from '../types.ts';
import type { fiche } from './fiche.ts';

export const dessin = definirCalque<Reglages<typeof fiche>>({
  genre: 'calque',
  Composant: ({ reglages, image, fps, largeur, hauteur }) => {
    const hasard = aleatoire(Math.floor((image / fps) * reglages.frequence) + 11);
    const bandes = Array.from({ length: Math.round(3 + reglages.intensite * 10) }, (_, i) => {
      const y = hasard() * hauteur;
      const h = 4 + hasard() * 60 * reglages.intensite;
      const couleur = ['#FF0040', '#00F0FF', '#FFFFFF', '#00FF66'][Math.floor(hasard() * 4)];
      return <rect key={i} x={(hasard() - 0.5) * 200} y={y} width={largeur} height={h} fill={couleur} opacity={0.15 + hasard() * 0.4} />;
    });
    return (
      <AbsoluteFill style={{ mixBlendMode: 'screen' }}>
        <svg width={largeur} height={hauteur}>{hasard() < 0.25 + reglages.intensite * 0.5 ? bandes : null}</svg>
      </AbsoluteFill>
    );
  },
});
