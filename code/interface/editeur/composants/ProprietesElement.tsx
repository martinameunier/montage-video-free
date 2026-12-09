/**
 * Panneau de droite quand un élément est sélectionné : réglages de l'effet (élément « effet »),
 * contenu, temps et position, apparition, disparition, mouvements et filtres.
 * Les formulaires sont fabriqués à partir des schémas : un nouveau réglage apparaît tout seul.
 */
import React, { useMemo } from 'react';
import { trouverFiche } from '../../../remotion/effets/registre.ts';
import type { ModeleFormat } from '../../../remotion/projet/format.ts';
import { schemaElementEffet, schemaElementImage, schemaElementTexte, schemaElementVideo } from '../../../remotion/projet/schema.ts';
import { champsReglages, enJsonSchema } from '../logique/effets.ts';
import { avecValeur, champsDepuisSchema } from '../logique/formulaire.ts';
import { valeursDansFormat, type ElementSaisi } from '../logique/projet.ts';
import { Champs } from './Champs.tsx';
import { ChoixAnimation, ListeEffets, type Animation, type EffetApplique } from './ChoixEffets.tsx';
import { Section } from './Section.tsx';
import { BoutonVideoEffet } from './VideoEffet.tsx';

const SCHEMAS = {
  texte: enJsonSchema(schemaElementTexte),
  image: enJsonSchema(schemaElementImage),
  video: enJsonSchema(schemaElementVideo),
  effet: enJsonSchema(schemaElementEffet),
};
const NOMS = { texte: 'Texte', image: 'Image', video: 'Vidéo', effet: 'Effet' };

/** Champs de temps et de place, communs à tous les éléments. */
const CHAMPS_PLACE = ['nom', 'debut', 'duree', 'piste', 'x', 'y', 'echelle', 'rotation', 'opacite'];
/** Champs édités ailleurs dans ce panneau (ou pas à la main). */
const CHAMPS_A_PART = ['id', 'type', 'effet', 'reglages', 'entree', 'sortie', 'mouvements', 'filtres', 'parFormat'];

type Proprietes = {
  element: ElementSaisi;
  modele: ModeleFormat;
  propreAuFormat: boolean;
  changerPropreAuFormat: (oui: boolean) => void;
  modifier: (changements: Record<string, unknown>) => void;
  dupliquer: () => void;
  supprimer: () => void;
};

export const ProprietesElement: React.FC<Proprietes> = ({ element, modele, propreAuFormat, changerPropreAuFormat, modifier, dupliquer, supprimer }) => {
  const schema = SCHEMAS[element.type];
  const place = useMemo(() => champsDepuisSchema(schema).filter((c) => CHAMPS_PLACE.includes(c.cle)), [schema]);
  const contenu = useMemo(() => champsDepuisSchema(schema, [...CHAMPS_PLACE, ...CHAMPS_A_PART]), [schema]);
  const valeurs = valeursDansFormat(element, modele);
  const reglages = (valeurs.reglages ?? {}) as Record<string, unknown>;
  const changer = (cle: string, v: unknown) => modifier({ [cle]: v });
  const fiche = element.type === 'effet' ? trouverFiche(element.effet) : undefined;
  const ajustes = Object.keys(element.parFormat?.[modele] ?? {});

  return (
    <div className="proprietes">
      <div className="entete-proprietes">
        <h2>
          {fiche?.nom ?? NOMS[element.type]} <small>« {element.id} »</small>
        </h2>
        <div className="actions">
          <button type="button" className="secondaire" onClick={dupliquer} title="Ctrl + D">Dupliquer</button>
          <button type="button" className="danger" onClick={supprimer} title="Suppr">Supprimer</button>
        </div>
      </div>

      <label className="champ case format-seul" title="Coché : les changements de place, de taille ou de contenu ne valent que pour ce format.">
        <input type="checkbox" checked={propreAuFormat} onChange={(e) => changerPropreAuFormat(e.target.checked)} />
        <span>Modifier seulement en format {modele}</span>
      </label>
      {ajustes.length ? (
        <p className="note">
          Ajusté pour ce format : {ajustes.join(', ')}.{' '}
          <button type="button" className="lien" onClick={() => modifier(Object.fromEntries(ajustes.map((c) => [c, undefined])))}>
            Retirer ces ajustements
          </button>
        </p>
      ) : null}

      {fiche ? (
        <Section titre="Réglages de l'effet" aide={fiche.description}>
          <BoutonVideoEffet key={fiche.id} id={fiche.id} />
          <Champs champs={champsReglages(fiche.id)} valeurs={reglages} changer={(cle, v) => modifier({ reglages: avecValeur(reglages, cle, v) })} />
        </Section>
      ) : null}
      {contenu.length ? (
        <Section titre="Contenu">
          <Champs champs={contenu} valeurs={valeurs} changer={changer} />
        </Section>
      ) : null}
      <Section titre="Temps et position">
        <Champs champs={place} valeurs={valeurs} changer={changer} />
      </Section>
      <Section titre="Apparition">
        <ChoixAnimation emplacement="entree" element={element} valeur={valeurs.entree as Animation | undefined} changer={(v) => modifier({ entree: v })} />
      </Section>
      <Section titre="Disparition">
        <ChoixAnimation emplacement="sortie" element={element} valeur={valeurs.sortie as Animation | undefined} changer={(v) => modifier({ sortie: v })} />
      </Section>
      <Section titre="Mouvements continus">
        <ListeEffets emplacement="mouvements" element={element} valeur={(valeurs.mouvements ?? []) as EffetApplique[]} changer={(v) => modifier({ mouvements: v.length ? v : undefined })} />
      </Section>
      <Section titre="Filtres">
        <ListeEffets emplacement="filtres" element={element} valeur={(valeurs.filtres ?? []) as EffetApplique[]} changer={(v) => modifier({ filtres: v.length ? v : undefined })} />
      </Section>
    </div>
  );
};
