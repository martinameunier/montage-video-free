/** Dessin de l'effet « Compte à rebours ». */
import React from 'react';
import { rebondir } from '../outils.ts';
import { definirCalque } from '../dessin-types.ts';
import type { Reglages } from '../types.ts';
import type { fiche } from './fiche.ts';

export const dessin = definirCalque<Reglages<typeof fiche>>({
  genre: 'calque',
  Composant: ({ reglages, image, fps }) => {
    const seconde = Math.floor(image / fps);
    const local = (image % fps) / fps;
    const valeur = reglages.depart - seconde;
    const texte = valeur > 0 ? String(valeur) : reglages.fin;
    if (!texte) return null;
    return (
      <div style={{ fontFamily: `'${reglages.police}'`, fontWeight: 900, fontSize: reglages.taille, color: reglages.couleur, transform: `scale(${rebondir(local / 0.3, 0.6)})`, opacity: 1 - Math.max(0, local - 0.75) * 4, textShadow: '0 12px 0 rgba(0,0,0,0.4)', lineHeight: 1, whiteSpace: 'nowrap' }}>
        {texte}
      </div>
    );
  },
});
