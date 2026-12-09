/** Dessin de l'effet « Transition : glitch ». */
import React from 'react';
import { AbsoluteFill } from 'remotion';
import { aleatoire, couverture, graineDepuisTexte } from '../outils.ts';
import { definirCalque } from '../dessin-types.ts';
import type { Reglages } from '../types.ts';
import type { fiche } from './fiche.ts';

export const dessin = definirCalque<Reglages<typeof fiche>>({
  genre: 'calque',
  Composant: ({ reglages, image, dureeImages, idElement }) => {
    const c = couverture(image / Math.max(1, dureeImages), 0.1);
    // Les bandes changent toutes les 2 images pour un aspect saccadé.
    const tirage = aleatoire(graineDepuisTexte(idElement) + Math.floor(image / 2));
    return (
      <AbsoluteFill>
        {Array.from({ length: reglages.densite }, (_, i) => {
          if (tirage() > c * 1.1) return null;
          const haut = tirage() * 100;
          const hauteur = 1 + tirage() * 12 * (0.3 + c);
          const decalage = (tirage() - 0.5) * 60;
          const largeur = c >= 0.98 ? 100 : 30 + tirage() * 90;
          return (
            <div
              key={i}
              style={{
                position: 'absolute',
                top: `${haut}%`,
                left: `${decalage + (100 - largeur) / 2}%`,
                width: `${largeur}%`,
                height: `${hauteur}%`,
                background: reglages.couleurs[Math.floor(tirage() * reglages.couleurs.length)] ?? '#000',
                mixBlendMode: i % 3 === 0 ? 'difference' : 'normal',
              }}
            />
          );
        })}
        <AbsoluteFill style={{ background: reglages.couleurs[reglages.couleurs.length - 1] ?? '#000', opacity: c >= 0.98 ? 1 : 0 }} />
      </AbsoluteFill>
    );
  },
});
