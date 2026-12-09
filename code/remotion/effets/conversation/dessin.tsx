/** Dessin de l'effet « Conversation par messages ». */
import React from 'react';
import { rebondir } from '../outils.ts';
import { definirCalque } from '../dessin-types.ts';
import type { Reglages } from '../types.ts';
import type { fiche } from './fiche.ts';

export const dessin = definirCalque<Reglages<typeof fiche>>({
  genre: 'calque',
  Composant: ({ reglages, image, fps }) => (
    <div style={{ width: reglages.largeur, display: 'flex', flexDirection: 'column', gap: 18, fontFamily: "'Inter'" }}>
      {reglages.messages.map((m, i) => {
        const p = rebondir((image - i * reglages.intervalle * fps) / (0.3 * fps), 0.3);
        if (p <= 0) return null;
        const droite = m.cote === 'droite';
        return (
          <div key={i} style={{ alignSelf: droite ? 'flex-end' : 'flex-start', maxWidth: '78%', background: droite ? reglages.couleurDroite : reglages.couleurGauche, color: droite ? '#FFFFFF' : '#111111', fontSize: 44, padding: '22px 30px', borderRadius: 36, borderBottomRightRadius: droite ? 8 : 36, borderBottomLeftRadius: droite ? 36 : 8, transform: `scale(${p})`, transformOrigin: droite ? 'right bottom' : 'left bottom' }}>
            {m.texte}
          </div>
        );
      })}
    </div>
  ),
});
