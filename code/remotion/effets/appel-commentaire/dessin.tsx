/** Dessin de l'effet « Appel à commenter ». */
import React from 'react';
import { rebondir } from '../outils.ts';
import { definirCalque } from '../dessin-types.ts';
import type { Reglages } from '../types.ts';
import type { fiche } from './fiche.ts';

export const dessin = definirCalque<Reglages<typeof fiche>>({
  genre: 'calque',
  Composant: ({ reglages, image, fps }) => {
    const apparition = rebondir(image / (0.4 * fps), 0.5);
    const pulsation = 1 + Math.sin((image / fps) * Math.PI * 2) * 0.03;
    const t = reglages.taille;
    return (
      <div style={{ display: 'flex', alignItems: 'center', gap: t * 0.4, background: reglages.couleur, color: reglages.couleurTexte, borderRadius: t, padding: `${t * 0.35}px ${t * 0.7}px`, fontFamily: "'Montserrat'", fontWeight: 800, fontSize: t, transform: `scale(${apparition * pulsation})`, whiteSpace: 'nowrap', boxShadow: '0 10px 30px rgba(0,0,0,0.4)' }}>
        <svg width={t * 1.1} height={t} viewBox="0 0 24 22">
          <path d="M3 2h18a2 2 0 0 1 2 2v11a2 2 0 0 1-2 2H10l-5 4v-4H3a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2z" fill={reglages.couleurTexte} />
        </svg>
        {reglages.texte}
      </div>
    );
  },
});
