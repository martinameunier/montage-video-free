/**
 * Timeline : une ligne par piste (la plus haute au premier plan), une barre par élément.
 *
 * - Glisser une barre la déplace dans le temps et d'une piste à l'autre.
 * - Glisser un bord change le début ou la fin.
 * - Les bords s'aimantent aux autres éléments, au début, à la fin et à la tête de lecture.
 * - Un clic sur la règle (ou dans le vide) déplace la tête de lecture.
 * - On peut y déposer un média ou un effet tiré depuis la bibliothèque.
 */
import React, { useRef } from 'react';
import type { ProjetSaisi } from '../../../remotion/projet/schema.ts';
import {
  deplacerElement,
  elementsDe,
  nomCourt,
  pisteDe,
  pisteMax,
  redimensionnerElement,
  reperesAimantation,
  type Ajout,
  type ElementSaisi,
} from '../logique/projet.ts';
import { TYPE_AJOUT } from './glisser.ts';
import { aimanter, borner, enPixels, enSecondes, formaterTemps, pasGraduation } from '../logique/temps.ts';

/** Hauteur d'une piste, en pixels. */
const HAUTEUR_PISTE = 34;
/** Largeur de la colonne des numéros de piste. */
const MARGE_GAUCHE = 56;
/** Distance d'aimantation, en pixels. */
const AIMANTATION_PX = 8;


type Proprietes = {
  projet: ProjetSaisi;
  selection: string | null;
  temps: number;
  zoom: number;
  changerZoom: (zoom: number) => void;
  selectionner: (id: string | null) => void;
  aller: (secondes: number) => void;
  /** Changement en cours (glissement), puis changement terminé. */
  changerEnCours: (p: ProjetSaisi) => void;
  terminer: () => void;
  poser: (ajout: Ajout, debut: number, piste: number) => void;
};

const COULEURS: Record<ElementSaisi['type'], string> = { texte: '#e8b64c', image: '#4fa3ff', video: '#a06bff', effet: '#4cc38a' };

export const Timeline: React.FC<Proprietes> = (props) => {
  const { projet, selection, temps, zoom, changerZoom, selectionner, aller, changerEnCours, terminer, poser } = props;
  const zone = useRef<HTMLDivElement>(null);
  const elements = elementsDe(projet);
  // Une piste vide de plus en haut, pour pouvoir y glisser un élément.
  const nombrePistes = pisteMax(projet) + 2;
  const largeur = enPixels(projet.duree, zoom);
  const ligneDePiste = (piste: number) => (nombrePistes - 1 - piste) * HAUTEUR_PISTE;

  /** Position de la souris → instant (s) et piste. */
  const lirePosition = (clientX: number, clientY: number) => {
    const cadre = zone.current!.getBoundingClientRect();
    const x = clientX - cadre.left + zone.current!.scrollLeft - MARGE_GAUCHE;
    const y = clientY - cadre.top + zone.current!.scrollTop - HAUTEUR_PISTE; // sous la règle
    return {
      t: borner(enSecondes(x, zoom), 0, projet.duree),
      piste: borner(nombrePistes - 1 - Math.floor(y / HAUTEUR_PISTE), 0, nombrePistes - 1),
    };
  };

  /** Glissement d'une barre (mode « deplacer ») ou d'un de ses bords. */
  const commencer = (ev: React.PointerEvent, e: ElementSaisi, mode: 'deplacer' | 'debut' | 'fin') => {
    ev.stopPropagation();
    ev.preventDefault();
    selectionner(e.id);
    const cible = ev.currentTarget as HTMLElement;
    cible.setPointerCapture(ev.pointerId);
    const depart = { x: ev.clientX, y: ev.clientY, debut: e.debut, duree: e.duree, piste: pisteDe(e) };
    const reperes = [...reperesAimantation(projet, e.id), temps];
    const seuil = enSecondes(AIMANTATION_PX, zoom);
    let bouge = false;
    const bouger = (m: PointerEvent) => {
      const dt = enSecondes(m.clientX - depart.x, zoom);
      if (!bouge && Math.abs(m.clientX - depart.x) + Math.abs(m.clientY - depart.y) < 3) return;
      bouge = true;
      if (mode === 'deplacer') {
        // On aimante le début, sinon la fin.
        let debut = depart.debut + dt;
        const debutAimante = aimanter(debut, reperes, seuil);
        if (debutAimante !== debut) debut = debutAimante;
        else debut = aimanter(debut + depart.duree, reperes, seuil) - depart.duree;
        const piste = borner(depart.piste - Math.round((m.clientY - depart.y) / HAUTEUR_PISTE), 0, nombrePistes - 1);
        changerEnCours(deplacerElement(projet, e.id, debut, piste));
      } else {
        const bord = mode === 'debut' ? depart.debut + dt : depart.debut + depart.duree + dt;
        changerEnCours(redimensionnerElement(projet, e.id, mode, aimanter(bord, reperes, seuil)));
      }
    };
    const finir = () => {
      cible.removeEventListener('pointermove', bouger);
      cible.removeEventListener('pointerup', finir);
      if (bouge) terminer();
    };
    cible.addEventListener('pointermove', bouger);
    cible.addEventListener('pointerup', finir);
  };

  /** Clic dans la règle ou le vide : tête de lecture (et on peut la faire glisser). */
  const cliquerFond = (ev: React.PointerEvent) => {
    if (ev.button !== 0) return;
    selectionner(null);
    const cible = ev.currentTarget as HTMLElement;
    cible.setPointerCapture(ev.pointerId);
    aller(lirePosition(ev.clientX, ev.clientY).t);
    const bouger = (m: PointerEvent) => aller(lirePosition(m.clientX, m.clientY).t);
    const finir = () => {
      cible.removeEventListener('pointermove', bouger);
      cible.removeEventListener('pointerup', finir);
    };
    cible.addEventListener('pointermove', bouger);
    cible.addEventListener('pointerup', finir);
  };

  const deposer = (ev: React.DragEvent) => {
    const donnees = ev.dataTransfer.getData(TYPE_AJOUT);
    if (!donnees) return;
    ev.preventDefault();
    const { t, piste } = lirePosition(ev.clientX, ev.clientY);
    poser(JSON.parse(donnees) as Ajout, t, piste);
  };

  const pas = pasGraduation(zoom);
  const graduations = Array.from({ length: Math.floor(projet.duree / pas) + 1 }, (_, i) => i * pas);

  return (
    <div className="timeline">
      <div className="outils-timeline">
        <span>
          {formaterTemps(temps)} / {formaterTemps(projet.duree)}
        </span>
        <label>
          Zoom
          <input type="range" min={10} max={400} value={zoom} onChange={(e) => changerZoom(Number(e.target.value))} />
        </label>
        <small>Glisser une barre pour la déplacer, ses bords pour la raccourcir. Déposer ici un média ou un effet.</small>
      </div>
      <div
        className="pistes"
        ref={zone}
        onDragOver={(ev) => ev.dataTransfer.types.includes(TYPE_AJOUT) && ev.preventDefault()}
        onDrop={deposer}
      >
        <div className="contenu-pistes" style={{ width: MARGE_GAUCHE + largeur + 40, height: HAUTEUR_PISTE * (nombrePistes + 1) }}>
          {/* Règle */}
          <div className="regle" style={{ left: MARGE_GAUCHE, width: largeur, height: HAUTEUR_PISTE }} onPointerDown={cliquerFond}>
            {graduations.map((g) => (
              <span key={g} className="graduation" style={{ left: enPixels(g, zoom) }}>
                {formaterTemps(g).replace(/\.0$/, '')}
              </span>
            ))}
          </div>
          {/* Fond des pistes et numéros */}
          {Array.from({ length: nombrePistes }, (_, i) => nombrePistes - 1 - i).map((piste) => (
            <React.Fragment key={piste}>
              <div className="numero-piste" style={{ top: HAUTEUR_PISTE + ligneDePiste(piste), height: HAUTEUR_PISTE, width: MARGE_GAUCHE }}>
                {piste === nombrePistes - 1 ? '+' : `P${piste}`}
              </div>
              <div
                className="fond-piste"
                style={{ top: HAUTEUR_PISTE + ligneDePiste(piste), left: MARGE_GAUCHE, width: largeur, height: HAUTEUR_PISTE }}
                onPointerDown={cliquerFond}
              />
            </React.Fragment>
          ))}
          {/* Éléments */}
          {elements.map((e) => (
            <div
              key={e.id}
              className={`barre-element${e.id === selection ? ' choisi' : ''}`}
              title={`${nomCourt(e)} (${e.type}) · ${e.debut} s → ${Math.round((e.debut + e.duree) * 100) / 100} s`}
              style={{
                left: MARGE_GAUCHE + enPixels(e.debut, zoom),
                width: Math.max(6, enPixels(e.duree, zoom)),
                top: HAUTEUR_PISTE + ligneDePiste(pisteDe(e)) + 3,
                height: HAUTEUR_PISTE - 6,
                background: COULEURS[e.type],
              }}
              onPointerDown={(ev) => commencer(ev, e, 'deplacer')}
            >
              <span className="bord" onPointerDown={(ev) => commencer(ev, e, 'debut')} />
              <span className="nom-barre">{nomCourt(e)}</span>
              <span className="bord droit" onPointerDown={(ev) => commencer(ev, e, 'fin')} />
            </div>
          ))}
          {/* Tête de lecture */}
          <div className="tete" style={{ left: MARGE_GAUCHE + enPixels(temps, zoom), height: HAUTEUR_PISTE * (nombrePistes + 1) }} />
        </div>
      </div>
    </div>
  );
};

