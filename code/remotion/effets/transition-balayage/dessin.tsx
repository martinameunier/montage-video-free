/** Dessin de l'effet « Transition : balayage ». */
import React from 'react';
import { AbsoluteFill } from 'remotion';
import { couverture, phaseRetour } from '../outils.ts';
import { definirCalque } from '../dessin-types.ts';
import type { Reglages } from '../types.ts';
import type { fiche } from './fiche.ts';

export const dessin = definirCalque<Reglages<typeof fiche>>({
  genre: 'calque',
  Composant: ({ reglages, image, dureeImages }) => {
    const p = image / Math.max(1, dureeImages);
    const retour = phaseRetour(p);
    const horizontal = reglages.direction === 'gauche' || reglages.direction === 'droite';
    const signe = reglages.direction === 'gauche' || reglages.direction === 'haut' ? -1 : 1;
    return (
      <AbsoluteFill>
        {Array.from({ length: reglages.bandes }, (_, i) => {
          // Chaque bande a un petit retard pour donner un effet de vague.
          const decalage = i * 0.06;
          const q = Math.min(1, Math.max(0, (p - decalage) / (1 - decalage * reglages.bandes)));
          const c = couverture(q, 0.05);
          // À l'aller la bande entre d'un côté ; au retour elle sort de l'autre.
          const position = retour ? signe * (1 - c) * 100 : -signe * (1 - c) * 100;
          const couleur = i === reglages.bandes - 1 ? reglages.couleur : i % 2 === 0 ? reglages.couleur2 : reglages.couleur;
          return (
            <AbsoluteFill
              key={i}
              style={{
                background: couleur,
                transform: horizontal ? `translateX(${-position}%)` : `translateY(${-position}%)`,
              }}
            />
          );
        })}
      </AbsoluteFill>
    );
  },
});
