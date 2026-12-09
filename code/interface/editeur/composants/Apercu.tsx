/**
 * Aperçu en direct du projet avec le lecteur de Remotion (le même moteur que l'export :
 * ce qu'on voit ici est exactement ce qui sera exporté).
 *
 * Une poignée ronde permet de déplacer l'élément sélectionné directement dans l'image.
 */
import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Player, type PlayerRef } from '@remotion/player';
import { Projet } from '../../../remotion/projet/Projet.tsx';
import { dimensionsFormat } from '../../../remotion/projet/format.ts';
import { dureeEnImages, schemaProjet, type ProjetSaisi } from '../../../remotion/projet/schema.ts';
import { problemesEnTexte, verifierProjet } from '../../../remotion/projet/verifier.ts';
import { trouverFiche } from '../../../remotion/effets/registre.ts';
import type { ElementSaisi } from '../logique/projet.ts';
import { borner } from '../logique/temps.ts';

type Proprietes = {
  projet: ProjetSaisi;
  lecteur: React.RefObject<PlayerRef | null>;
  selection: ElementSaisi | undefined;
  /** Déplacement en cours (x, y en %) puis fin du déplacement. */
  deplacer: (x: number, y: number) => void;
  finDeplacement: () => void;
};

const BASE_MEDIAS = `${window.location.origin}/`;

/** Vrai si l'élément occupe tout l'écran (pas de poignée de déplacement). */
const pleinEcran = (e: ElementSaisi): boolean => {
  if ((e.type === 'image' || e.type === 'video') && (e.pleinEcran ?? e.type === 'video')) return true;
  if (e.type === 'effet') {
    const fiche = trouverFiche(e.effet);
    return !fiche || fiche.famille !== 'element';
  }
  return false;
};

export const Apercu: React.FC<Proprietes> = ({ projet, lecteur, selection, deplacer, finDeplacement }) => {
  // Le lecteur ne reçoit que des projets valides : pendant une saisie incomplète, on garde le
  // dernier projet valide et on affiche le problème.
  const verification = useMemo(() => verifierProjet(projet), [projet]);
  const [dernierValide, setDernierValide] = useState<ProjetSaisi>(projet);
  useEffect(() => {
    if (verification.ok) setDernierValide(projet);
  }, [verification, projet]);

  const affiche = verification.ok ? projet : dernierValide;
  const complet = useMemo(() => schemaProjet.safeParse(affiche), [affiche]);
  const format = dimensionsFormat(complet.success ? complet.data.format : undefined);

  // Taille d'affichage : la plus grande qui tient dans la zone, au bon rapport largeur/hauteur.
  const zone = useRef<HTMLDivElement>(null);
  const [place, setPlace] = useState({ largeur: 400, hauteur: 600 });
  useEffect(() => {
    if (!zone.current) return;
    const obs = new ResizeObserver(([entree]) => setPlace({ largeur: entree.contentRect.width, hauteur: entree.contentRect.height }));
    obs.observe(zone.current);
    return () => obs.disconnect();
  }, []);
  const echelle = Math.min(place.largeur / format.largeur, (place.hauteur - 50) / format.hauteur);
  const largeur = Math.max(100, format.largeur * echelle);
  const hauteur = Math.max(100, format.hauteur * echelle);

  const proprietesLecteur = useMemo(() => ({ projet: affiche, baseMedias: BASE_MEDIAS }), [affiche]);
  const duree = complet.success ? dureeEnImages(complet.data, format.fps) : 30;

  // Poignée de déplacement de l'élément sélectionné.
  const poignee = selection && !pleinEcran(selection) ? { x: selection.x ?? 50, y: selection.y ?? 50 } : null;
  const glisser = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!poignee) return;
    const cible = e.currentTarget; // React vide currentTarget après l'événement : on le garde
    const cadre = (cible.parentElement as HTMLElement).getBoundingClientRect();
    cible.setPointerCapture(e.pointerId);
    const bouger = (ev: PointerEvent) =>
      deplacer(
        Math.round(borner(((ev.clientX - cadre.left) / cadre.width) * 100, -20, 120) * 10) / 10,
        Math.round(borner(((ev.clientY - cadre.top) / cadre.height) * 100, -20, 120) * 10) / 10,
      );
    const finir = () => {
      cible.removeEventListener('pointermove', bouger);
      cible.removeEventListener('pointerup', finir);
      finDeplacement();
    };
    cible.addEventListener('pointermove', bouger);
    cible.addEventListener('pointerup', finir);
  };

  return (
    <div className="apercu" ref={zone}>
      <div className="cadre-lecteur" style={{ width: largeur, height: hauteur }}>
        <Player
          ref={lecteur}
          component={Projet}
          inputProps={proprietesLecteur}
          durationInFrames={duree}
          fps={format.fps}
          compositionWidth={format.largeur}
          compositionHeight={format.hauteur}
          style={{ width: largeur, height: hauteur }}
          controls
          loop
          clickToPlay={false}
          acknowledgeRemotionLicense
        />
        {poignee ? (
          <div className="poignee" style={{ left: `${poignee.x}%`, top: `${poignee.y}%` }} onPointerDown={glisser} title="Glisser pour déplacer l'élément" />
        ) : null}
      </div>
      {!verification.ok ? <div className="alerte">Aperçu figé : {problemesEnTexte(verification.problemes)}</div> : null}
    </div>
  );
};
