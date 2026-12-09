/**
 * Composition « Projet » : joue un projet de vidéo décrit par un fichier JSON.
 *
 * Elle reçoit le projet et l'adresse des médias dans ses propriétés (inputProps). Sa durée et
 * son format sont calculés à partir du projet (calculateMetadata) : un projet de 15 s à 30 i/s
 * donne 450 images, en 1080 × 1920 ou 1920 × 1080 selon le format choisi.
 *
 * La scène est dessinée en « points » (petit côté = 1080, voir format.ts) puis agrandie ou
 * réduite d'un bloc à la taille réelle de la vidéo.
 */
import React from 'react';
import { AbsoluteFill, Html5Audio, Img, Sequence, interpolate, useCurrentFrame, useVideoConfig, type CalculateMetadataFunction } from 'remotion';
import { DESSINS } from '../effets/registre-dessins.tsx';
import { trouverFiche } from '../effets/registre.ts';
import { combinerStyles, styleEnCss } from './combiner.ts';
import { ElementRendu, trouverAnimation } from './ElementRendu.tsx';
import { dimensionsFormat, type Dimensions } from './format.ts';
import { dureeEnImages, projetPourFormat, schemaProjet, secondesEnImages, type Fond, type Projet as TypeProjet, type ProjetSaisi } from './schema.ts';

export type ProprietesProjet = {
  /** Le projet (tel qu'enregistré ; les valeurs par défaut sont ajoutées ici). */
  projet: ProjetSaisi;
  /** Adresse de base des médias, par exemple « http://localhost:3000/ ». */
  baseMedias: string;
};

/** Transforme « medias/images/x y.png » en adresse complète, en encodant chaque partie du chemin. */
export const urlMediaDepuis = (base: string) => (fichier: string): string => {
  if (/^(https?:|data:)/.test(fichier)) return fichier;
  const chemin = fichier.replace(/^\/+/, '').split('/').map(encodeURIComponent).join('/');
  return `${base.replace(/\/?$/, '/')}${chemin}`;
};

/** Le fond de la vidéo : couleur, dégradé ou image (floutée et assombrie au besoin). */
const DessinFond: React.FC<{ fond: Fond; urlMedia: (f: string) => string }> = ({ fond, urlMedia }) => {
  if (fond.type === 'couleur') return <AbsoluteFill style={{ background: fond.couleur }} />;
  if (fond.type === 'degrade') {
    const liste = fond.couleurs.join(', ');
    const fonds = { radial: `radial-gradient(circle at 50% 45%, ${liste})`, vertical: `linear-gradient(180deg, ${liste})`, diagonal: `linear-gradient(135deg, ${liste})` };
    return <AbsoluteFill style={{ background: fonds[fond.forme] }} />;
  }
  return (
    <AbsoluteFill style={{ background: '#000' }}>
      <Img
        src={urlMedia(fond.fichier)}
        style={{ width: '100%', height: '100%', objectFit: 'cover', filter: fond.flou ? `blur(${fond.flou}px)` : undefined, transform: fond.flou ? 'scale(1.08)' : undefined }}
      />
      {fond.assombrir > 0 ? <AbsoluteFill style={{ background: `rgba(0,0,0,${fond.assombrir})` }} /> : null}
    </AbsoluteFill>
  );
};

/** Style de caméra (secousse, zoom…) produit par les effets « caméra » actifs à cette image. */
const styleCamera = (projet: TypeProjet, image: number, fps: number, scene: Dimensions) => {
  const styles = projet.elements
    .filter((el) => el.type === 'effet' && trouverFiche(el.effet)?.genre === 'camera')
    .flatMap((el) => {
      if (el.type !== 'effet') return [];
      const debut = secondesEnImages(el.debut, fps);
      const fin = debut + secondesEnImages(el.duree, fps);
      if (image < debut || image >= fin || !DESSINS[el.effet]) return [];
      const trouve = trouverAnimation({ effet: el.effet, reglages: el.reglages });
      if (!trouve) return [];
      const temps = (image - debut) / fps;
      return [trouve.dessin.calculer({ progression: temps / el.duree, temps, duree: el.duree, usage: 'mouvement', reglages: trouve.reglages, fps, largeur: scene.largeurScene, hauteur: scene.hauteurScene })];
    });
  return styleEnCss(combinerStyles(styles), { echelle: 1, rotation: 0, opacite: 1 });
};

export const Projet: React.FC<ProprietesProjet> = ({ projet: saisi, baseMedias }) => {
  const image = useCurrentFrame();
  const { fps } = useVideoConfig();
  // Le projet complété, avec les ajustements propres à son format.
  const projet = projetPourFormat(schemaProjet.parse(saisi));
  const urlMedia = urlMediaDepuis(baseMedias);
  const scene = dimensionsFormat(projet.format);
  const camera = styleCamera(projet, image, fps, scene);

  // Les éléments sont dessinés piste par piste : la piste 0 au fond, les suivantes par-dessus.
  const elements = projet.elements.map((el, ordre) => ({ el, ordre })).sort((a, b) => a.el.piste - b.el.piste || a.ordre - b.ordre);
  const total = dureeEnImages(projet, fps);
  const musique = projet.musique;

  return (
    <AbsoluteFill style={{ background: '#000', overflow: 'hidden' }}>
      {/* Scène en points, mise à la taille réelle de la vidéo par un seul agrandissement. */}
      <div
        style={{
          position: 'absolute',
          left: 0,
          top: 0,
          width: scene.largeurScene,
          height: scene.hauteurScene,
          transform: `scale(${scene.echelle})`,
          transformOrigin: 'top left',
          overflow: 'hidden',
        }}
      >
      <AbsoluteFill style={{ transform: camera.transform, filter: camera.filter, transformOrigin: 'center' }}>
        <DessinFond fond={projet.fond} urlMedia={urlMedia} />
        {elements.map(({ el }) => (
          <Sequence key={el.id} from={secondesEnImages(el.debut, fps)} durationInFrames={Math.max(1, secondesEnImages(el.duree, fps))} layout="none" name={el.nom ?? el.id}>
            <ElementRendu element={el} urlMedia={urlMedia} scene={scene} />
          </Sequence>
        ))}
      </AbsoluteFill>
      </div>
      {musique ? (
        // La musique sert à l'aperçu ; à l'export, elle est ajoutée par FFmpeg (voir serveur/encodage.ts).
        <Html5Audio
          src={urlMedia(musique.fichier)}
          trimBefore={secondesEnImages(musique.debutDansFichier, fps)}
          volume={(f) =>
            musique.volume *
            Math.min(
              musique.fonduEntree > 0 ? interpolate(f, [0, musique.fonduEntree * fps], [0, 1], { extrapolateRight: 'clamp' }) : 1,
              musique.fonduSortie > 0 ? interpolate(f, [total - musique.fonduSortie * fps, total], [1, 0], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' }) : 1,
            )
          }
        />
      ) : null}
    </AbsoluteFill>
  );
};

/** Durée et format de la composition, calculés à partir du projet. */
export const metadonneesProjet: CalculateMetadataFunction<ProprietesProjet> = ({ props }) => {
  const projet = schemaProjet.parse(props.projet);
  const { largeur, hauteur, fps } = dimensionsFormat(projet.format);
  return { durationInFrames: dureeEnImages(projet, fps), fps, width: largeur, height: hauteur };
};
