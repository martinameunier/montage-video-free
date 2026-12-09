/** Glisser-déposer de la bibliothèque vers la timeline : ce qu'on transporte et comment. */
import type React from 'react';
import type { Ajout } from '../logique/projet.ts';

/** Type des données transportées (un objet Ajout en JSON). */
export const TYPE_AJOUT = 'application/x-montage-ajout';

/** Rend un objet « glissable » vers la timeline. */
export const glissable = (ajout: Ajout) => ({
  draggable: true,
  onDragStart: (e: React.DragEvent) => {
    e.dataTransfer.setData(TYPE_AJOUT, JSON.stringify(ajout));
    e.dataTransfer.effectAllowed = 'copy';
  },
});
