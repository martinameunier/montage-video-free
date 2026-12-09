/**
 * Visionneuse : tout le montage en plein écran, avec le son, lu en boucle depuis le début.
 * Elle a son propre lecteur, indépendant de l'aperçu de l'éditeur, et suit les changements
 * du projet en direct (par exemple quand Claude le modifie). Échap ou « Fermer » pour sortir.
 */
import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Player, type CallbackListener, type PlayerRef } from '@remotion/player';
import { Projet } from '../../../remotion/projet/Projet.tsx';
import { dimensionsFormat } from '../../../remotion/projet/format.ts';
import { dureeEnImages, schemaProjet, type ProjetSaisi } from '../../../remotion/projet/schema.ts';
import { reprendreApresSaut, type HistoireLecture } from '../logique/visionnage.ts';

type Proprietes = { projet: ProjetSaisi; lecteur: React.RefObject<PlayerRef | null>; fermer: () => void };

export const Visionneuse: React.FC<Proprietes> = ({ projet, lecteur, fermer }) => {
  const cadre = useRef<HTMLDivElement>(null);
  // On garde le dernier projet valide : une saisie incomplète ne doit pas couper la lecture.
  const complet = useMemo(() => schemaProjet.safeParse(projet), [projet]);
  const [affiche, setAffiche] = useState(projet);
  useEffect(() => {
    if (complet.success) setAffiche(projet);
  }, [complet, projet]);
  const format = dimensionsFormat(schemaProjet.safeParse(affiche).data?.format);
  const duree = Math.max(1, dureeEnImages(schemaProjet.parse(affiche), format.fps));
  const proprietes = useMemo(() => ({ projet: affiche, baseMedias: `${window.location.origin}/` }), [affiche]);

  // Plein écran à l'ouverture ; quitter le plein écran (Échap) ferme la visionneuse.
  useEffect(() => {
    const zone = cadre.current;
    zone?.requestFullscreen?.().catch(() => {});
    const changement = () => {
      if (!document.fullscreenElement) fermer();
    };
    document.addEventListener('fullscreenchange', changement);
    return () => {
      document.removeEventListener('fullscreenchange', changement);
      if (document.fullscreenElement) void document.exitFullscreen();
    };
  }, [fermer]);

  // Lecture continue : un saut dans la barre de progression relance la lecture.
  useEffect(() => {
    const l = lecteur.current;
    if (!l) return;
    const h: HistoireLecture = { lisaitAvantPause: false, instantPause: null, instantSaut: null };
    let lit = false;
    const verifier = () => {
      if (!l.isPlaying() && reprendreApresSaut(h)) {
        h.instantPause = null;
        l.play();
      }
    };
    const surLecture: CallbackListener<'play'> = () => (lit = true);
    const surPause: CallbackListener<'pause'> = () => {
      Object.assign(h, { lisaitAvantPause: lit, instantPause: Date.now() });
      lit = false;
      setTimeout(verifier, 300);
    };
    const surSaut: CallbackListener<'seeked'> = () => {
      h.instantSaut = Date.now();
      setTimeout(verifier, 300);
    };
    l.addEventListener('play', surLecture);
    l.addEventListener('pause', surPause);
    l.addEventListener('seeked', surSaut);
    l.seekTo(0);
    l.play();
    return () => {
      l.removeEventListener('play', surLecture);
      l.removeEventListener('pause', surPause);
      l.removeEventListener('seeked', surSaut);
    };
  }, [lecteur]);

  return (
    <div className="visionneuse" ref={cadre}>
      <Player
        ref={lecteur}
        component={Projet}
        inputProps={proprietes}
        durationInFrames={duree}
        fps={format.fps}
        compositionWidth={format.largeur}
        compositionHeight={format.hauteur}
        style={{ width: '100%', height: '100%' }}
        controls
        loop
        allowFullscreen={false}
        clickToPlay
        acknowledgeRemotionLicense
      />
      <button type="button" className="fermer-visionneuse" onClick={fermer} title="Fermer (Échap)">✕ Fermer</button>
    </div>
  );
};
