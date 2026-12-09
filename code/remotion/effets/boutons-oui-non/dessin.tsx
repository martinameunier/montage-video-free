/** Dessin de l'effet « Boutons OUI / NON ». */
import React from 'react';
import { rebondir } from '../outils.ts';
import { definirCalque } from '../dessin-types.ts';
import type { Reglages } from '../types.ts';
import type { fiche } from './fiche.ts';

export const dessin = definirCalque<Reglages<typeof fiche>>({
  genre: 'calque',
  Composant: ({ reglages, image, fps }) => {
    const choisi = reglages.choix !== 'aucun' && image >= reglages.momentChoix * fps;
    const bouton = (libelle: string, couleur: string, cote: 'gauche' | 'droite', retard: number) => {
      const apparition = rebondir((image - retard * fps) / (0.4 * fps), 0.5);
      const actif = choisi && reglages.choix === cote;
      const eteint = choisi && reglages.choix !== cote;
      return (
        <div
          style={{
            transform: `scale(${apparition * (actif ? 1.12 : 1)})`,
            opacity: eteint ? 0.35 : 1,
            background: couleur,
            color: '#FFFFFF',
            fontFamily: `'${reglages.police}'`,
            fontWeight: 900,
            fontSize: reglages.taille,
            padding: `${reglages.taille * 0.3}px ${reglages.taille * 0.7}px`,
            borderRadius: reglages.taille * 0.45,
            boxShadow: actif ? `0 0 0 8px #FFFFFF, 0 0 50px ${couleur}` : '0 12px 0 rgba(0,0,0,0.35)',
            minWidth: reglages.taille * 3,
            textAlign: 'center',
          }}
        >
          {libelle}
        </div>
      );
    };
    return (
      <div style={{ display: 'flex', gap: reglages.taille * 0.6 }}>
        {bouton(reglages.gauche, reglages.couleurGauche, 'gauche', 0)}
        {bouton(reglages.droite, reglages.couleurDroite, 'droite', 0.12)}
      </div>
    );
  },
});
