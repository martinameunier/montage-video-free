/** Dessin de l'effet « Transition : iris ». */
import React from 'react';
import { AbsoluteFill } from 'remotion';
import { couverture, phaseRetour } from '../outils.ts';
import { definirCalque } from '../dessin-types.ts';
import type { Reglages } from '../types.ts';
import type { fiche } from './fiche.ts';

export const dessin = definirCalque<Reglages<typeof fiche>>({
  genre: 'calque',
  Composant: ({ reglages, image, dureeImages, largeur, hauteur }) => {
    const c = couverture(image / Math.max(1, dureeImages));
    // Rayon maximal : distance du centre au coin le plus éloigné.
    const cx = (reglages.x / 100) * largeur;
    const cy = (reglages.y / 100) * hauteur;
    const rMax = Math.hypot(Math.max(cx, largeur - cx), Math.max(cy, hauteur - cy));
    const r = rMax * (1 - c);
    return (
      <AbsoluteFill>
        <svg width={largeur} height={hauteur}>
          <path
            d={`M0 0H${largeur}V${hauteur}H0Z M${cx - r} ${cy} a${r} ${r} 0 1 0 ${2 * r} 0 a${r} ${r} 0 1 0 ${-2 * r} 0Z`}
            fill={reglages.couleur}
            fillRule="evenodd"
          />
          {r > 1 && reglages.epaisseurBordure > 0 ? (
            <circle cx={cx} cy={cy} r={r} fill="none" stroke={reglages.bordure} strokeWidth={reglages.epaisseurBordure} />
          ) : null}
        </svg>
      </AbsoluteFill>
    );
  },
});
