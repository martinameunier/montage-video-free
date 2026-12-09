/** Dessin de l'effet « Tampon encreur ». */
import React from 'react';
import { accelerer, melanger } from '../outils.ts';
import { definirCalque } from '../dessin-types.ts';
import type { Reglages } from '../types.ts';
import type { fiche } from './fiche.ts';

export const dessin = definirCalque<Reglages<typeof fiche>>({
  genre: 'calque',
  Composant: ({ reglages, image, fps, idElement }) => {
    const p = Math.min(1, image / (0.3 * fps));
    const echelle = melanger(2.4, 1, accelerer(p));
    const choc = p >= 1 ? Math.sin((image - 0.3 * fps) * 2.2) * Math.max(0, 1 - (image - 0.3 * fps) / 8) * 3 : 0;
    const id = `encre-${idElement}`;
    return (
      <div style={{ transform: `rotate(${reglages.inclinaison + choc}deg) scale(${echelle})`, opacity: Math.min(1, p * 4), filter: `url(#${id})` }}>
        <svg width={0} height={0} style={{ position: 'absolute' }}>
          {/* Texture d'encre : on ronge un peu les bords avec du bruit. */}
          <filter id={id}>
            <feTurbulence type="fractalNoise" baseFrequency="0.9" numOctaves={2} seed={3} result="bruit" />
            <feColorMatrix in="bruit" type="matrix" values="0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  0 0 0 -2.2 1.6" result="trous" />
            <feComposite in="SourceGraphic" in2="trous" operator="in" />
          </filter>
        </svg>
        <div
          style={{
            fontFamily: `'${reglages.police}'`,
            fontSize: reglages.taille,
            color: reglages.couleur,
            border: `${reglages.epaisseurCadre}px solid ${reglages.couleur}`,
            borderRadius: reglages.taille * 0.15,
            padding: `${reglages.taille * 0.05}px ${reglages.taille * 0.3}px`,
            letterSpacing: reglages.taille * 0.05,
            whiteSpace: 'nowrap',
            lineHeight: 1.1,
          }}
        >
          {reglages.texte}
        </div>
      </div>
    );
  },
});
