/**
 * Dessin d'un élément texte : plusieurs couleurs dans une phrase, contour, ombre, bandeau,
 * révélation lettre par lettre ou mot par mot, et trait qui barre le texte.
 */
import React from 'react';
import type { StyleAnimation } from '../effets/dessin-types.ts';
import { nombreVisible } from '../effets/outils.ts';
import type { ElementTexte, Morceau } from './schema.ts';

/** Transforme le champ « texte » (chaîne ou morceaux) en liste de morceaux colorés. */
export const versMorceaux = (texte: ElementTexte['texte'], couleurParDefaut: string): Required<Morceau>[] =>
  (typeof texte === 'string' ? [{ texte }] : texte).map((m) => ({ texte: m.texte, couleur: m.couleur ?? couleurParDefaut }));

/**
 * Coupe les morceaux pour ne garder que la part visible du texte (machine à écrire, mot par mot).
 * Les espaces et retours à la ligne comptent comme des lettres pour un rythme régulier.
 */
export const couperMorceaux = (morceaux: Required<Morceau>[], part: number, par: 'lettre' | 'mot'): Required<Morceau>[] => {
  const complet = morceaux.map((m) => m.texte).join('');
  let limite: number;
  if (par === 'lettre') {
    limite = nombreVisible([...complet].length, part);
  } else {
    // Positions de fin de chaque mot ; on montre les N premiers mots.
    const fins = [...complet.matchAll(/\S+/g)].map((m) => (m.index ?? 0) + m[0].length);
    const n = nombreVisible(fins.length, part);
    limite = n === 0 ? 0 : fins[n - 1];
  }
  const resultat: Required<Morceau>[] = [];
  let restant = limite;
  for (const m of morceaux) {
    if (restant <= 0) break;
    const lettres = [...m.texte];
    resultat.push({ texte: lettres.slice(0, restant).join(''), couleur: m.couleur });
    restant -= lettres.length;
  }
  return resultat;
};

const ALIGNEMENTS = { gauche: 'left', centre: 'center', droite: 'right' } as const;

/** `largeurScene` : largeur de la scène en points, pour calculer la largeur maximale (en %). */
export const Texte: React.FC<{ element: ElementTexte; style: StyleAnimation; largeurScene: number }> = ({ element, style, largeurScene }) => {
  const morceaux = versMorceaux(element.texte, element.couleur);
  // La version complète reste en place mais invisible : la boîte garde sa taille finale,
  // le texte ne « saute » donc pas pendant la machine à écrire.
  const revelation = style.revelationTexte;
  const visibles = revelation ? couperMorceaux(morceaux, revelation.part, revelation.par) : morceaux;

  const ombre = element.ombre ? `${element.ombre.x}px ${element.ombre.y}px ${element.ombre.flou}px ${element.ombre.couleur}` : undefined;
  const commun: React.CSSProperties = {
    fontFamily: `'${element.police}'`,
    fontSize: element.taille,
    fontWeight: element.graisse,
    fontStyle: element.italique ? 'italic' : 'normal',
    lineHeight: element.interligne,
    letterSpacing: element.espacement,
    textAlign: ALIGNEMENTS[element.alignement],
    whiteSpace: 'pre-wrap',
    textShadow: ombre,
    WebkitTextStroke: element.contour ? `${element.contour.epaisseur}px ${element.contour.couleur}` : undefined,
    paintOrder: 'stroke fill',
  };

  const bandeau = element.fond;
  return (
    <div
      style={{
        position: 'relative',
        width: 'max-content',
        maxWidth: (element.largeurMax / 100) * largeurScene,
        padding: bandeau ? bandeau.marge : 0,
        background: bandeau?.couleur,
        borderRadius: bandeau?.arrondi,
      }}
    >
      {/* Texte complet invisible : il donne sa taille à la boîte. */}
      <div style={{ ...commun, visibility: revelation ? 'hidden' : 'visible' }}>
        {morceaux.map((m, i) => (
          <span key={i} style={{ color: m.couleur }}>{m.texte}</span>
        ))}
      </div>
      {revelation ? (
        <div style={{ ...commun, position: 'absolute', inset: bandeau ? bandeau.marge : 0 }}>
          {visibles.map((m, i) => (
            <span key={i} style={{ color: m.couleur }}>{m.texte}</span>
          ))}
        </div>
      ) : null}
      {style.barre ? (
        <div
          style={{
            position: 'absolute',
            left: bandeau ? bandeau.marge : 0,
            top: '52%',
            height: style.barre.epaisseur,
            width: `calc(${Math.max(0, Math.min(1, style.barre.part)) * 100}% - ${bandeau ? 2 * bandeau.marge : 0}px)`,
            background: style.barre.couleur,
            borderRadius: style.barre.epaisseur,
            transform: 'rotate(-3deg)',
          }}
        />
      ) : null}
    </div>
  );
};
