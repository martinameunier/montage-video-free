/**
 * Dessin d'un élément du projet (texte, image, vidéo ou effet) avec sa position,
 * ses animations (entrée, sortie, mouvements) et ses filtres.
 *
 * Ce composant est placé dans une <Sequence> : useCurrentFrame() compte donc les images
 * depuis l'apparition de l'élément.
 */
import React from 'react';
import { Img, OffthreadVideo, useCurrentFrame, useVideoConfig } from 'remotion';
import type { Dimensions } from './format.ts';
import type { DessinAnimation, DessinCalque, DessinFiltre, ProprietesEffet } from '../effets/dessin-types.ts';
import { DESSINS } from '../effets/registre-dessins.tsx';
import { reglagesComplets, trouverFiche } from '../effets/registre.ts';
import { calculerStyleElement, styleEnCss } from './combiner.ts';
import type { EffetApplique, Element } from './schema.ts';
import { Texte } from './Texte.tsx';

/** Trouve le dessin d'une animation et ses réglages complets ; null si l'effet est inconnu ou mal réglé. */
export const trouverAnimation = (effet: EffetApplique): { dessin: DessinAnimation<unknown>; reglages: unknown } | null => {
  const dessin = DESSINS[effet.effet];
  if (!dessin || (dessin.genre !== 'animation' && dessin.genre !== 'camera')) return null;
  try {
    return { dessin, reglages: reglagesComplets(effet.effet, effet.reglages) };
  } catch {
    return null;
  }
};

type Contexte = Omit<ProprietesEffet<unknown>, 'reglages'>;

/** Contenu propre à chaque type d'élément. */
const Contenu: React.FC<{ element: Element; style: ReturnType<typeof calculerStyleElement>; contexte: Contexte }> = ({ element, style, contexte }) => {
  switch (element.type) {
    case 'texte':
      return <Texte element={element} style={style} largeurScene={contexte.largeur} />;
    case 'image':
      return (
        <Img
          src={contexte.urlMedia(element.fichier)}
          style={{
            display: 'block',
            width: element.pleinEcran ? contexte.largeur : element.largeur,
            height: element.pleinEcran ? contexte.hauteur : element.hauteur,
            objectFit: element.ajustement === 'couvrir' ? 'cover' : 'contain',
            borderRadius: element.arrondi,
            imageRendering: element.pixelArt ? 'pixelated' : 'auto',
          }}
        />
      );
    case 'video':
      return (
        <OffthreadVideo
          src={contexte.urlMedia(element.fichier)}
          muted
          trimBefore={Math.round(element.debutDansFichier * contexte.fps)}
          playbackRate={element.vitesse}
          style={{
            display: 'block',
            width: element.pleinEcran ? contexte.largeur : element.largeur ?? contexte.largeur,
            height: element.pleinEcran ? contexte.hauteur : element.hauteur,
            objectFit: element.ajustement === 'couvrir' ? 'cover' : 'contain',
          }}
        />
      );
    case 'effet': {
      const dessin = DESSINS[element.effet] as DessinCalque<unknown> | undefined;
      if (!dessin || dessin.genre !== 'calque') return null;
      let reglages: unknown;
      try {
        reglages = reglagesComplets(element.effet, element.reglages);
      } catch {
        return null;
      }
      return <dessin.Composant {...contexte} reglages={reglages} />;
    }
  }
};

export const ElementRendu: React.FC<{ element: Element; urlMedia: (fichier: string) => string; scene: Dimensions }> = ({ element, urlMedia, scene }) => {
  const image = useCurrentFrame();
  const { fps } = useVideoConfig();
  const largeur = scene.largeurScene;
  const hauteur = scene.hauteurScene;

  // Les effets « caméra » ne se dessinent pas : ils agissent sur toute la scène (voir Projet.tsx).
  if (element.type === 'effet' && trouverFiche(element.effet)?.genre === 'camera') return null;

  const style = calculerStyleElement({
    temps: image / fps,
    duree: element.duree,
    fps,
    largeur,
    hauteur,
    entree: element.entree,
    sortie: element.sortie,
    mouvements: element.mouvements,
    trouver: trouverAnimation,
  });
  const css = styleEnCss(style, { echelle: element.echelle, rotation: element.rotation, opacite: element.opacite });
  const contexte: Contexte = { image, fps, dureeImages: Math.round(element.duree * fps), largeur, hauteur, urlMedia, idElement: element.id };

  // Les filtres enveloppent le contenu, le premier de la liste à l'intérieur.
  let contenu: React.ReactNode = <Contenu element={element} style={style} contexte={contexte} />;
  for (const filtre of element.filtres) {
    const dessin = DESSINS[filtre.effet] as DessinFiltre<unknown> | undefined;
    if (!dessin || dessin.genre !== 'filtre') continue;
    let reglages: unknown;
    try {
      reglages = reglagesComplets(filtre.effet, filtre.reglages);
    } catch {
      continue;
    }
    contenu = <dessin.Enveloppe {...contexte} reglages={reglages}>{contenu}</dessin.Enveloppe>;
  }

  // Les superpositions et transitions occupent tout l'écran ; les autres éléments sont centrés sur (x, y).
  const famille = element.type === 'effet' ? trouverFiche(element.effet)?.famille : undefined;
  const pleinEcran =
    famille === 'superposition' || famille === 'transition' || ((element.type === 'image' || element.type === 'video') && element.pleinEcran);
  return (
    <div
      style={
        pleinEcran
          ? { position: 'absolute', inset: 0, ...css, transformOrigin: 'center' }
          : { position: 'absolute', left: (element.x / 100) * largeur, top: (element.y / 100) * hauteur, width: 0, height: 0 }
      }
    >
      {pleinEcran ? (
        contenu
      ) : (
        <div style={{ position: 'absolute', left: 0, top: 0, transform: `translate(-50%, -50%) ${css.transform}`, opacity: css.opacity, filter: css.filter, clipPath: css.clipPath, transformOrigin: 'center' }}>
          {contenu}
        </div>
      )}
    </div>
  );
};
