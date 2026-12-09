/**
 * Projet d'exemple : sert de valeur par défaut à la composition « Projet » dans Remotion Studio,
 * de modèle de départ et de base aux tests. Il n'utilise aucun fichier média, pour fonctionner partout.
 * Il montre aussi « parFormat » : la mise en page est resserrée dans les formats moins hauts.
 */
import type { ProjetSaisi } from './schema.ts';

export const PROJET_EXEMPLE: ProjetSaisi = {
  nom: 'Exemple : quiz',
  serie: 'Quiz',
  duree: 8,
  fond: { type: 'degrade', couleurs: ['#1D2A4A', '#0B0F1C'], forme: 'radial' },
  elements: [
    { id: 'braises', type: 'effet', effet: 'braises', debut: 0, duree: 8, piste: 0 },
    {
      id: 'titre',
      type: 'texte',
      texte: [{ texte: 'QUIZ ' }, { texte: 'DU JOUR', couleur: '#E8B64C' }],
      police: 'Montserrat',
      graisse: 900,
      italique: true,
      taille: 110,
      y: 27,
      parFormat: { paysage: { y: 15 }, carre: { y: 13 }, portrait: { y: 18 } },
      debut: 0,
      duree: 8,
      piste: 2,
      contour: { couleur: '#000000', epaisseur: 6 },
      entree: { effet: 'pop', duree: 0.5 },
      mouvements: [{ effet: 'flottement' }],
    },
    {
      id: 'question',
      type: 'texte',
      texte: 'Quelle est la planète la plus proche du Soleil ?',
      police: 'Lora',
      graisse: 600,
      taille: 72,
      y: 47,
      parFormat: { paysage: { y: 34 }, carre: { y: 33 }, portrait: { y: 38 } },
      debut: 0.6,
      duree: 7.4,
      piste: 2,
      fond: { couleur: '#000000AA' },
      entree: { effet: 'machine-a-ecrire', duree: 1.6 },
    },
    {
      id: 'sondage',
      type: 'effet',
      effet: 'sondage',
      reglages: { question: 'Vos votes', option1: 'Mercure', pourcentage1: 58, option2: 'Vénus', pourcentage2: 42 },
      y: 70,
      parFormat: { paysage: { y: 70 }, carre: { y: 70 }, portrait: { y: 72 } },
      debut: 2.4,
      duree: 5.6,
      piste: 3,
      entree: { effet: 'glisser', duree: 0.4 },
    },
    { id: 'camera', type: 'effet', effet: 'zoom-camera', reglages: { zoom: 1.08, montee: 1 }, debut: 0, duree: 8 },
    { id: 'flash', type: 'effet', effet: 'flash', debut: 2.3, duree: 0.4, piste: 9 },
  ],
};
