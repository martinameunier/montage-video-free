/** Dessin de l'effet « Aberration chromatique ». */
import React from 'react';
import { definirFiltre } from '../dessin-types.ts';
import type { Reglages } from '../types.ts';
import type { fiche } from './fiche.ts';

export const dessin = definirFiltre<Reglages<typeof fiche>>({
  genre: 'filtre',
  Enveloppe: ({ reglages, image, idElement, children }) => {
    const id = `aberration-${idElement}`;
    const d = reglages.vibration ? reglages.decalage * (0.6 + 0.4 * Math.sin(image * 1.7)) : reglages.decalage;
    return (
      <div style={{ filter: `url(#${id})` }}>
        <svg width={0} height={0} style={{ position: 'absolute' }}>
          <filter id={id} colorInterpolationFilters="sRGB" x="-10%" y="-10%" width="120%" height="120%">
            {/* On isole chaque couleur, on décale le rouge et le bleu, puis on les additionne. */}
            <feColorMatrix in="SourceGraphic" type="matrix" values="1 0 0 0 0  0 0 0 0 0  0 0 0 0 0  0 0 0 1 0" result="rouge" />
            <feOffset in="rouge" dx={-d} dy={0} result="rougeDecale" />
            <feColorMatrix in="SourceGraphic" type="matrix" values="0 0 0 0 0  0 1 0 0 0  0 0 0 0 0  0 0 0 1 0" result="vert" />
            <feColorMatrix in="SourceGraphic" type="matrix" values="0 0 0 0 0  0 0 0 0 0  0 0 1 0 0  0 0 0 1 0" result="bleu" />
            <feOffset in="bleu" dx={d} dy={0} result="bleuDecale" />
            <feComposite in="rougeDecale" in2="vert" operator="arithmetic" k2={1} k3={1} result="rv" />
            <feComposite in="rv" in2="bleuDecale" operator="arithmetic" k2={1} k3={1} />
          </filter>
        </svg>
        {children}
      </div>
    );
  },
});
