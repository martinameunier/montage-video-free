/** Dessin de l'effet « Photo Polaroid ». */
import React from 'react';
import { Img } from 'remotion';
import { ralentir } from '../outils.ts';
import { definirCalque } from '../dessin-types.ts';
import type { Reglages } from '../types.ts';
import type { fiche } from './fiche.ts';

export const dessin = definirCalque<Reglages<typeof fiche>>({
  genre: 'calque',
  Composant: ({ reglages, urlMedia, image, fps }) => {
    const p = ralentir(image / (0.5 * fps));
    return (
      <div style={{ width: reglages.largeur, background: '#FAFAF5', padding: `${reglages.largeur * 0.05}px ${reglages.largeur * 0.05}px ${reglages.largeur * 0.2}px`, boxShadow: '0 25px 50px rgba(0,0,0,0.5)', transform: `rotate(${reglages.inclinaison * p + (1 - p) * -15}deg) scale(${0.8 + 0.2 * p})`, opacity: Math.min(1, p * 2), position: 'relative' }}>
        <div style={{ width: '100%', aspectRatio: '1 / 1', background: '#222', overflow: 'hidden' }}>
          {reglages.fichier ? <Img src={urlMedia(reglages.fichier)} style={{ width: '100%', height: '100%', objectFit: 'cover' }} /> : null}
        </div>
        <div style={{ position: 'absolute', left: 0, right: 0, bottom: reglages.largeur * 0.05, textAlign: 'center', fontFamily: "'Caveat'", fontWeight: 700, fontSize: reglages.largeur * 0.085, color: '#333' }}>{reglages.legende}</div>
      </div>
    );
  },
});
