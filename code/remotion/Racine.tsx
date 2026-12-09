import React from 'react';
import { Composition } from 'remotion';
import { VideoTest, type VideoTestProps } from './compositions/VideoTest';
import { chargerPolices } from './polices';
import { Projet, metadonneesProjet, type ProprietesProjet } from './projet/Projet.tsx';
import { PROJET_EXEMPLE } from './projet/exemple.ts';

chargerPolices();

// Format commun à toutes les vidéos : vertical 1080 × 1920, 30 images par seconde.
export const FORMAT = { width: 1080, height: 1920, fps: 30 };

export const Racine: React.FC = () => (
  <>
    <Composition
      id="VideoTest"
      component={VideoTest}
      durationInFrames={5 * FORMAT.fps}
      {...FORMAT}
      defaultProps={{ encodeur: 'aperçu' } satisfies VideoTestProps}
    />
    {/* Composition principale : joue n'importe quel projet (fichier JSON) reçu en propriétés. */}
    <Composition
      id="Projet"
      component={Projet}
      durationInFrames={PROJET_EXEMPLE.duree * FORMAT.fps}
      {...FORMAT}
      calculateMetadata={metadonneesProjet}
      defaultProps={{ projet: PROJET_EXEMPLE, baseMedias: 'http://localhost:3000/' } satisfies ProprietesProjet}
    />
  </>
);
