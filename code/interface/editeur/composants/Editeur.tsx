/**
 * L'éditeur d'un projet : il assemble les panneaux (barre d'outils en haut, bibliothèque à
 * gauche, aperçu au centre, propriétés à droite, timeline en bas) et relie leurs actions au
 * projet. L'historique, l'enregistrement, l'export et les raccourcis sont dans « crochets/ ».
 */
import React, { useCallback, useEffect, useRef, useState } from 'react';
import type { CallbackListener, PlayerRef } from '@remotion/player';
import { dimensionsFormat, type ModeleFormat } from '../../../remotion/projet/format.ts';
import { api, type Media, type Police } from '../api.ts';
import { useEnregistrementAuto } from '../crochets/enregistrementAuto.ts';
import { useExportVideo } from '../crochets/exportVideo.ts';
import { useHistoriqueProjet } from '../crochets/historiqueProjet.ts';
import { useRaccourcis } from '../crochets/raccourcis.ts';
import { useSuiviServeur } from '../crochets/suiviServeur.ts';
import { peutAnnuler, peutRetablir } from '../logique/historique.ts';
import { ajouterElement, dupliquerElement, modifierSelonFormat, nouvelElement, supprimerElement, trouverElement, valeursDansFormat, type Ajout, type ElementSaisi } from '../logique/projet.ts';
import { Apercu } from './Apercu.tsx';
import { BarreOutils } from './BarreOutils.tsx';
import { Bibliotheque } from './Bibliotheque.tsx';
import { ContexteEditeur } from './contexte.ts';
import { ProprietesElement } from './ProprietesElement.tsx';
import { ProprietesProjet } from './ProprietesProjet.tsx';
import { Timeline } from './Timeline.tsx';
import { Visionneuse } from './Visionneuse.tsx';

/** Champs de temps : toujours communs à tous les formats. */
const CHAMPS_TEMPS = ['nom', 'debut', 'duree', 'piste'];

export const Editeur: React.FC<{ id: string; retour: () => void }> = ({ id, retour }) => {
  const { historique, charger, changer, changerEnCours, terminer, annuler, retablir } = useHistoriqueProjet();
  const [erreurChargement, setErreurChargement] = useState<string | null>(null);
  const [polices, setPolices] = useState<Police[]>([]);
  const [medias, setMedias] = useState<Media[]>([]);
  const [selection, setSelection] = useState<string | null>(null);
  const [propreAuFormat, setPropreAuFormat] = useState(false);
  const [temps, setTemps] = useState(0);
  const [zoom, setZoom] = useState(60);
  const lecteur = useRef<PlayerRef>(null);
  const lecteurVisionneuse = useRef<PlayerRef>(null);
  const [visionnage, setVisionnage] = useState(false);
  const fermerVisionneuse = useCallback(() => setVisionnage(false), []);

  const projet = historique?.present;
  const format = dimensionsFormat(projet?.format as never);
  const modele = (projet?.format?.modele ?? 'vertical') as ModeleFormat;
  const element = projet && selection ? trouverElement(projet, selection) : undefined;
  const { etat: enregistrement, enregistrerMaintenant, noterVersionExterne } = useEnregistrementAuto(id, projet);
  const { travail, exporter } = useExportVideo(id, enregistrerMaintenant);

  useEffect(() => {
    api.lireProjet(id).then((p) => {
      charger(p);
      // Zoom de départ : toute la vidéo tient dans la largeur de la timeline.
      setZoom(Math.round(Math.min(400, Math.max(10, (window.innerWidth - 120) / p.duree))));
    }, (e: Error) => setErreurChargement(e.message));
    api.listerPolices().then(setPolices, () => {});
    api.listerMedias().then(setMedias, () => {});
  }, [id, charger]);

  // Claude (MCP) ou une autre fenêtre a changé le projet ou importé un média : on recharge.
  // La nouvelle version devient une étape d'annulation, et l'aperçu continue de jouer.
  useSuiviServeur(id, {
    projet: () =>
      api.lireProjet(id).then((p) => {
        noterVersionExterne(p);
        changer(p);
      }, () => {}),
    medias: () => api.listerMedias().then(setMedias, () => {}),
  });

  /** Ouvre la visionneuse : tout le montage depuis le début, en plein écran et avec le son. */
  const visionner = () => {
    lecteur.current?.pause();
    setVisionnage(true);
  };

  // La tête de lecture de la timeline suit le lecteur.
  useEffect(() => {
    const l = lecteur.current;
    if (!l) return;
    const suivre: CallbackListener<'frameupdate'> = (e) => setTemps(e.detail.frame / format.fps);
    const apresSaut: CallbackListener<'seeked'> = (e) => setTemps(e.detail.frame / format.fps);
    l.addEventListener('frameupdate', suivre);
    l.addEventListener('seeked', apresSaut);
    return () => {
      l.removeEventListener('frameupdate', suivre);
      l.removeEventListener('seeked', apresSaut);
    };
  }, [format.fps, historique !== null]);

  const aller = (t: number) => {
    lecteur.current?.seekTo(Math.round(t * format.fps));
    setTemps(t);
  };

  /** Modifie l'élément sélectionné, en tenant compte des ajustements par format. */
  const modifierChoisi = (changements: Record<string, unknown>, enCours = false) => {
    if (!projet || !element) return;
    const temporel = Object.keys(changements).every((c) => CHAMPS_TEMPS.includes(c));
    const suivant = modifierSelonFormat(projet, element.id, modele, changements, propreAuFormat && !temporel);
    if (enCours) changerEnCours(suivant);
    else changer(suivant, `${element.id}.${Object.keys(changements).join(',')}`);
  };

  const ajouter = (ajout: Ajout, debut = temps, piste?: number) => {
    if (!projet) return;
    const e = nouvelElement(projet, ajout, debut);
    if (piste !== undefined) e.piste = piste;
    changer(ajouterElement(projet, e));
    setSelection(e.id);
  };

  const supprimerChoisi = () => {
    if (!projet || !element) return;
    changer(supprimerElement(projet, element.id));
    setSelection(null);
  };

  const dupliquerChoisi = () => {
    const copie = projet && element ? dupliquerElement(projet, element.id) : null;
    if (!copie) return;
    changer(copie.projet);
    setSelection(copie.id);
  };

  const importer = async (fichiers: File[]) => {
    for (const f of fichiers) await api.importerMedia(f);
    setMedias(await api.listerMedias());
  };

  useRaccourcis({
    annuler,
    retablir,
    dupliquer: dupliquerChoisi,
    supprimer: supprimerChoisi,
    lectureOuPause: () => (visionnage ? lecteurVisionneuse : lecteur).current?.toggle(),
    visionner,
    deselectionner: () => setSelection(null),
  });

  if (erreurChargement) {
    return (
      <div className="message-plein">
        <p className="erreur">Impossible d'ouvrir le projet : {erreurChargement}</p>
        <button type="button" onClick={retour}>Retour aux projets</button>
      </div>
    );
  }
  if (!historique || !projet) return <div className="message-plein">Chargement du projet…</div>;

  return (
    <ContexteEditeur.Provider value={{ polices, medias, modele }}>
      <div className="editeur">
        <BarreOutils
          nom={projet.nom}
          retour={retour}
          annuler={peutAnnuler(historique) ? annuler : undefined}
          retablir={peutRetablir(historique) ? retablir : undefined}
          enregistrement={enregistrement}
          travail={travail}
          exporter={() => void exporter()}
          visionner={visionner}
        />
        <aside className="gauche">
          <Bibliotheque
            ajouter={(a) => ajouter(a)}
            choisirMusique={(chemin) => changer({ ...projet, musique: { ...(projet.musique ?? {}), fichier: chemin } })}
            importer={importer}
          />
        </aside>
        <main className="centre">
          <Apercu
            projet={projet}
            lecteur={lecteur}
            selection={element ? (valeursDansFormat(element, modele) as ElementSaisi) : undefined}
            deplacer={(x, y) => modifierChoisi({ x, y }, true)}
            finDeplacement={terminer}
          />
        </main>
        <aside className="droite">
          {element ? (
            <ProprietesElement
              key={element.id}
              element={element}
              modele={modele}
              propreAuFormat={propreAuFormat}
              changerPropreAuFormat={setPropreAuFormat}
              modifier={(c) => modifierChoisi(c)}
              dupliquer={dupliquerChoisi}
              supprimer={supprimerChoisi}
            />
          ) : (
            <ProprietesProjet
              projet={projet}
              modifierProjet={(p) => changer(p, 'projet')}
              premiereImage={medias.find((m) => m.type === 'images')?.chemin}
              premiereMusique={medias.find((m) => m.type === 'musiques')?.chemin}
            />
          )}
        </aside>
        <footer className="bas">
          <Timeline
            projet={projet}
            selection={selection}
            temps={temps}
            zoom={zoom}
            changerZoom={setZoom}
            selectionner={setSelection}
            aller={aller}
            changerEnCours={changerEnCours}
            terminer={terminer}
            poser={(a, debut, piste) => ajouter(a, debut, piste)}
          />
        </footer>
        {visionnage ? <Visionneuse projet={projet} lecteur={lecteurVisionneuse} fermer={fermerVisionneuse} /> : null}
      </div>
    </ContexteEditeur.Provider>
  );
};
