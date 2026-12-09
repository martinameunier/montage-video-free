/** Dessin de l'effet « Bokeh ». */
import React from 'react';
import { AbsoluteFill } from 'remotion';
import { aleatoire, graineDepuisTexte, positionEnBoucle } from '../outils.ts';
import { definirCalque } from '../dessin-types.ts';
import type { Reglages } from '../types.ts';
import type { fiche } from './fiche.ts';

export const dessin = definirCalque<Reglages<typeof fiche>>({
  genre: 'calque',
  Composant: ({ reglages, image, fps, largeur, hauteur, idElement }) => {
    const hasard = aleatoire(graineDepuisTexte(idElement));
    const temps = image / fps;
    const elements = Array.from({ length: reglages.nombre }, (_, i) => {
      const p = { x: hasard() * largeur, y: hasard() * hauteur, taille: hasard(), vitesse: hasard(), phase: hasard() * Math.PI * 2, teinte: hasard() };

      const y = positionEnBoucle(p.y, -reglages.vitesse * (0.3 + p.vitesse), temps, hauteur, 200);
      const x = p.x + Math.sin(temps * 0.3 + p.phase) * 80;
      const r = 30 + p.taille * 110;
      return <circle key={i} cx={x} cy={y} r={r} fill={reglages.couleur} opacity={0.15 + p.teinte * 0.35} style={{ filter: `blur(${8 + p.taille * 14}px)` }} />;

    });
    return (
      <AbsoluteFill style={{ opacity: reglages.opacite }}>
        <svg width={largeur} height={hauteur}>{elements}</svg>
      </AbsoluteFill>
    );
  },
});
