// Tests du calcul des animations d'un élément et du découpage du texte.
import { describe, expect, it } from 'vitest';
import { calculerStyleElement, combinerStyles, styleEnCss } from '../remotion/projet/combiner.ts';
import { trouverAnimation } from '../remotion/projet/ElementRendu.tsx';
import { couperMorceaux, versMorceaux } from '../remotion/projet/Texte.tsx';

describe('combinerStyles', () => {
  it('multiplie opacités et échelles, additionne décalages et rotations', () => {
    const s = combinerStyles([{ opacite: 0.5, echelle: 2, dx: 10, rotation: 5 }, { opacite: 0.5, echelle: 1.5, dx: 5, rotation: -2 }]);
    expect(s).toMatchObject({ opacite: 0.25, echelle: 3, dx: 15, rotation: 3 });
  });
  it('garde la révélation de texte la plus en retard', () => {
    const s = combinerStyles([{ revelationTexte: { part: 0.8, par: 'lettre' } }, { revelationTexte: { part: 0.3, par: 'mot' } }]);
    expect(s.revelationTexte).toEqual({ part: 0.3, par: 'mot' });
  });
  it('concatène les filtres CSS', () => {
    expect(combinerStyles([{ filtre: 'blur(2px)' }, { filtre: 'grayscale(1)' }]).filtre).toBe('blur(2px) grayscale(1)');
  });
});

describe('calculerStyleElement', () => {
  const base = { duree: 3, fps: 30, largeur: 1080, hauteur: 1920, mouvements: [], trouver: trouverAnimation };

  it('joue le fondu d’entrée puis laisse l’élément visible', () => {
    const entree = { effet: 'fondu', duree: 1, reglages: {} };
    expect(calculerStyleElement({ ...base, temps: 0, entree }).opacite).toBeCloseTo(0);
    expect(calculerStyleElement({ ...base, temps: 2, entree }).opacite).toBe(1);
  });

  it('joue la sortie à la fin de l’affichage', () => {
    const sortie = { effet: 'fondu', duree: 1, reglages: {} };
    expect(calculerStyleElement({ ...base, temps: 1, sortie }).opacite).toBe(1);
    expect(calculerStyleElement({ ...base, temps: 3, sortie }).opacite).toBeCloseTo(0);
  });

  it('ignore un effet inconnu sans planter', () => {
    expect(calculerStyleElement({ ...base, temps: 1, mouvements: [{ effet: 'inconnu', reglages: {} }] }).opacite).toBe(1);
  });
});

it('transforme un style en CSS', () => {
  const css = styleEnCss({ dx: 10, dy: -5, echelle: 2, rotation: 15, flou: 3, opacite: 0.5 }, { echelle: 1.5, rotation: 5, opacite: 0.8 });
  expect(css.transform).toBe('translate(10px, -5px) rotate(20deg) scale(3, 3)');
  expect(css.filter).toBe('blur(3px)');
  expect(css.opacity).toBeCloseTo(0.4);
});

describe('texte en morceaux', () => {
  const morceaux = versMorceaux([{ texte: 'Alice ' }, { texte: 'et Bob', couleur: '#E8B64C' }], '#FFFFFF');

  it('donne une couleur à chaque morceau', () => {
    expect(morceaux).toEqual([{ texte: 'Alice ', couleur: '#FFFFFF' }, { texte: 'et Bob', couleur: '#E8B64C' }]);
    expect(versMorceaux('Bonjour', '#000')).toEqual([{ texte: 'Bonjour', couleur: '#000' }]);
  });

  it('coupe le texte lettre par lettre ou mot par mot', () => {
    const texte = (m: { texte: string }[]) => m.map((x) => x.texte).join('');
    expect(texte(couperMorceaux(morceaux, 0, 'lettre'))).toBe('');
    expect(texte(couperMorceaux(morceaux, 1, 'lettre'))).toBe('Alice et Bob');
    expect(texte(couperMorceaux(morceaux, 0.5, 'lettre')).length).toBeGreaterThan(5);
    expect(texte(couperMorceaux(morceaux, 0.4, 'mot')).trim()).toBe('Alice');
  });
});
