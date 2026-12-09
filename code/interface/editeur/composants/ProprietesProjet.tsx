/** Panneau de droite quand rien n'est sélectionné : nom, durée, format, fond et musique du projet. */
import React from 'react';
import { MODELES_FORMAT, type ModeleFormat } from '../../../remotion/projet/format.ts';
import { schemaFond, schemaMusique, type ProjetSaisi } from '../../../remotion/projet/schema.ts';
import { enJsonSchema } from '../logique/effets.ts';
import { avecValeur, champsDepuisSchema, type Champ } from '../logique/formulaire.ts';
import { changerDuree } from '../logique/projet.ts';
import { Champs } from './Champs.tsx';
import { Section } from './Section.tsx';

const CHAMPS_GENERAL: Champ[] = [
  { cle: 'nom', libelle: 'Nom', genre: 'texte', facultatif: false },
  { cle: 'serie', libelle: 'Série ou catégorie', genre: 'texte', facultatif: true, aide: 'Libre : Quiz, Tutoriel, Annonce…' },
  { cle: 'duree', libelle: 'Durée totale (s)', genre: 'nombre', min: 0.5, max: 600, pas: 0.1, facultatif: false },
];
const CHAMPS_TAILLE: Champ[] = [
  { cle: 'largeur', libelle: 'Largeur (px, paire)', genre: 'nombre', min: 240, max: 4096, pas: 2, facultatif: false },
  { cle: 'hauteur', libelle: 'Hauteur (px, paire)', genre: 'nombre', min: 240, max: 4096, pas: 2, facultatif: false },
];
const CHAMPS_MUSIQUE = champsDepuisSchema(enJsonSchema(schemaMusique));
const FONDS = schemaFond.options.map((o) => ({ type: o.shape.type.value, champs: champsDepuisSchema(enJsonSchema(o), ['type']) }));
const NOMS_FONDS: Record<string, string> = { couleur: 'Couleur unie', degrade: 'Dégradé', image: 'Image' };

type Proprietes = { projet: ProjetSaisi; modifierProjet: (p: ProjetSaisi) => void; premiereImage?: string; premiereMusique?: string };

export const ProprietesProjet: React.FC<Proprietes> = ({ projet, modifierProjet, premiereImage, premiereMusique }) => {
  const format: Record<string, unknown> & { modele: ModeleFormat } = { modele: 'vertical', imagesParSeconde: 30, ...(projet.format ?? {}) };
  const fond = (projet.fond ?? { type: 'couleur' }) as Record<string, unknown> & { type: string };
  const brut = projet as Record<string, unknown>;
  const changerFormat = (changements: Record<string, unknown>) =>
    modifierProjet({ ...projet, format: Object.entries(changements).reduce((f, [cle, v]) => avecValeur(f, cle, v), format) as ProjetSaisi['format'] });
  const choisirFond = (type: string) => modifierProjet({ ...projet, fond: (type === 'image' ? { type, fichier: premiereImage ?? '' } : { type }) as ProjetSaisi['fond'] });

  return (
    <div className="proprietes">
      <h2>Projet</h2>
      <p className="note">Clique sur un élément (dans l'aperçu ou la timeline) pour le modifier.</p>
      <Section titre="Général">
        <Champs
          champs={CHAMPS_GENERAL}
          valeurs={brut}
          changer={(cle, v) => {
            if (cle !== 'duree') modifierProjet(avecValeur(brut, cle, v) as ProjetSaisi);
            else if (typeof v === 'number') modifierProjet(changerDuree(projet, v));
          }}
        />
      </Section>

      <Section titre="Format" aide="Les positions sont en % et les tailles en points : la vidéo s'adapte toute seule au format choisi.">
        <div className="champs">
          <label className="champ">
            <span className="libelle">Modèle</span>
            <select value={format.modele} onChange={(e) => changerFormat({ modele: e.target.value })}>
              {Object.entries(MODELES_FORMAT).map(([id, m]) => (
                <option key={id} value={id}>{m.libelle}</option>
              ))}
            </select>
          </label>
          <label className="champ">
            <span className="libelle">Images par seconde</span>
            <select value={String(format.imagesParSeconde)} onChange={(e) => changerFormat({ imagesParSeconde: Number(e.target.value) })}>
              {[24, 25, 30, 50, 60].map((n) => (
                <option key={n} value={n}>{n}</option>
              ))}
            </select>
          </label>
          <label className="champ case">
            <input
              type="checkbox"
              checked={format.largeur !== undefined}
              onChange={(e) => {
                const m = MODELES_FORMAT[format.modele];
                changerFormat(e.target.checked ? { largeur: m.largeur, hauteur: m.hauteur } : { largeur: undefined, hauteur: undefined });
              }}
            />
            <span className="libelle">Taille sur mesure</span>
          </label>
        </div>
        {format.largeur !== undefined ? <Champs champs={CHAMPS_TAILLE} valeurs={format} changer={(cle, v) => changerFormat({ [cle]: v })} /> : null}
      </Section>

      <Section titre="Fond">
        <label className="champ">
          <span className="libelle">Type</span>
          <select value={fond.type} onChange={(e) => choisirFond(e.target.value)}>
            {FONDS.map((f) => (
              <option key={f.type} value={f.type}>{NOMS_FONDS[f.type] ?? f.type}</option>
            ))}
          </select>
        </label>
        <Champs
          champs={FONDS.find((f) => f.type === fond.type)?.champs ?? []}
          valeurs={fond}
          changer={(cle, v) => modifierProjet({ ...projet, fond: avecValeur(fond, cle, v) as ProjetSaisi['fond'] })}
        />
      </Section>

      <Section titre="Musique" aide="Ajoutée à l'export (l'aperçu la joue aussi).">
        <label className="champ case">
          <input
            type="checkbox"
            checked={projet.musique !== undefined}
            disabled={!projet.musique && !premiereMusique}
            onChange={(e) => modifierProjet(avecValeur(brut, 'musique', e.target.checked ? { fichier: premiereMusique } : undefined) as ProjetSaisi)}
          />
          <span className="libelle">{premiereMusique || projet.musique ? 'Musique de fond' : 'Importe d’abord une musique (bibliothèque)'}</span>
        </label>
        {projet.musique ? (
          <Champs champs={CHAMPS_MUSIQUE} valeurs={projet.musique} changer={(cle, v) => modifierProjet({ ...projet, musique: avecValeur(projet.musique!, cle, v) })} />
        ) : null}
      </Section>
    </div>
  );
};
