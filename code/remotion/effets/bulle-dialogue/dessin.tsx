/** Dessin de l'effet « Bulle de dialogue ». */
import React from 'react';
import { rebondir } from '../outils.ts';
import { definirCalque } from '../dessin-types.ts';
import type { Reglages } from '../types.ts';
import type { fiche } from './fiche.ts';

export const dessin = definirCalque<Reglages<typeof fiche>>({
  genre: 'calque',
  Composant: ({ reglages, image, fps }) => {
    const apparition = rebondir(image / (0.35 * fps), 0.5);
    const enHaut = reglages.pointe.startsWith('haut');
    const aGauche = reglages.pointe.endsWith('gauche');
    const cri = reglages.forme === 'cri';
    return (
      <div style={{ position: 'relative', transform: `scale(${apparition})`, transformOrigin: `${aGauche ? '15%' : '85%'} ${enHaut ? '0%' : '100%'}` }}>
        <div
          style={{
            background: reglages.couleurFond,
            color: reglages.couleurTexte,
            fontFamily: `'${reglages.police}'`,
            fontSize: reglages.taille,
            fontWeight: cri ? 700 : 400,
            maxWidth: reglages.largeurMax,
            padding: `${reglages.taille * 0.5}px ${reglages.taille * 0.7}px`,
            borderRadius: reglages.forme === 'pensee' ? '50%' : cri ? 8 : reglages.taille * 0.8,
            border: `5px solid ${reglages.couleurTexte}`,
            textAlign: 'center',
            lineHeight: 1.2,
            transform: cri ? 'rotate(-2deg)' : undefined,
          }}
        >
          {reglages.texte}
        </div>
        {reglages.forme === 'pensee' ? (
          [0, 1].map((i) => (
            <div key={i} style={{ position: 'absolute', [enHaut ? 'top' : 'bottom']: -30 - i * 34, [aGauche ? 'left' : 'right']: 60 - i * 24, width: 32 - i * 12, height: 32 - i * 12, borderRadius: '50%', background: reglages.couleurFond, border: `5px solid ${reglages.couleurTexte}` }} />
          ))
        ) : (
          <svg width={70} height={60} style={{ position: 'absolute', [enHaut ? 'top' : 'bottom']: -52, [aGauche ? 'left' : 'right']: 70, transform: `scale(${aGauche ? 1 : -1}, ${enHaut ? -1 : 1})` }}>
            <path d="M 4 0 L 20 56 L 52 0" fill={reglages.couleurFond} stroke={reglages.couleurTexte} strokeWidth={5} strokeLinejoin="round" />
            <rect x={6} y={-6} width={44} height={9} fill={reglages.couleurFond} />
          </svg>
        )}
      </div>
    );
  },
});
