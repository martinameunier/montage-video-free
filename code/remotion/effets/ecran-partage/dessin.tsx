/** Dessin de l'effet « Écran partagé ». */
import React from 'react';
import { Img } from 'remotion';
import { ralentir } from '../outils.ts';
import { definirCalque } from '../dessin-types.ts';
import type { Reglages } from '../types.ts';
import type { fiche } from './fiche.ts';

export const dessin = definirCalque<Reglages<typeof fiche>>({
  genre: 'calque',
  Composant: ({ reglages, urlMedia, largeur, hauteur, image, fps }) => {
    const p = ralentir(image / (0.5 * fps));
    // En automatique : l'une au-dessus de l'autre si la vidéo est verticale, côte à côte sinon.
    const vertical = reglages.sens === 'auto' ? hauteur >= largeur : reglages.sens === 'vertical';
    const moitie = (fichier: string, libelle: string, couleur: string, premier: boolean) => (
      <div style={{ position: 'relative', flex: 1, overflow: 'hidden', background: '#111', transform: vertical ? `translateX(${(1 - p) * (premier ? -100 : 100)}%)` : `translateY(${(1 - p) * (premier ? -100 : 100)}%)` }}>
        {fichier ? <Img src={urlMedia(fichier)} style={{ width: '100%', height: '100%', objectFit: 'cover' }} /> : null}
        <div style={{ position: 'absolute', left: 0, right: 0, bottom: 40, textAlign: 'center', fontFamily: "'Montserrat'", fontWeight: 900, fontStyle: 'italic', fontSize: 90, color: couleur, textShadow: '0 6px 0 rgba(0,0,0,0.6)' }}>{libelle}</div>
      </div>
    );
    return (
      <div style={{ width: largeur, height: hauteur, display: 'flex', flexDirection: vertical ? 'column' : 'row', gap: 12, background: '#F4EFE6' }}>
        {moitie(reglages.fichier1, reglages.libelle1, reglages.couleur1, true)}
        {moitie(reglages.fichier2, reglages.libelle2, reglages.couleur2, false)}
      </div>
    );
  },
});
