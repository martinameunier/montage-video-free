/** Dessin de l'effet « Étiquette « Contenu généré par IA » ». */
import React from 'react';
import { definirCalque } from '../dessin-types.ts';
import type { Reglages } from '../types.ts';
import type { fiche } from './fiche.ts';

export const dessin = definirCalque<Reglages<typeof fiche>>({
  genre: 'calque',
  Composant: ({ reglages }) => (
    <div style={{ background: '#000000AA', color: '#FFFFFFDD', fontFamily: "'Inter'", fontSize: reglages.taille, padding: '8px 18px', borderRadius: 999, whiteSpace: 'nowrap' }}>{reglages.texte}</div>
  ),
});
