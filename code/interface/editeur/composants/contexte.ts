/** Données partagées par tous les panneaux de l'éditeur : polices, médias et format du projet. */
import { createContext } from 'react';
import type { ModeleFormat } from '../../../remotion/projet/format.ts';
import type { Media, Police } from '../api.ts';

export const ContexteEditeur = createContext<{ polices: Police[]; medias: Media[]; modele: ModeleFormat }>({ polices: [], medias: [], modele: 'vertical' });
