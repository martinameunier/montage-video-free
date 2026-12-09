// Tests des petites fonctions de calcul partagées par les effets.
import { describe, expect, it } from 'vitest';
import {
  aleatoire, borner, couleurEnRvb, couverture, douce, graineDepuisTexte, matriceDuotone, matriceTeinte,
  melanger, nombreVisible, phaseRetour, positionEnBoucle, rebondir, ralentir, accelerer,
} from '../remotion/effets/outils.ts';

describe('bornes et mélanges', () => {
  it('borne une valeur', () => {
    expect(borner(-1)).toBe(0);
    expect(borner(2)).toBe(1);
    expect(borner(5, 0, 10)).toBe(5);
  });
  it('mélange deux valeurs', () => {
    expect(melanger(10, 20, 0.5)).toBe(15);
  });
});

describe('courbes d’animation', () => {
  it('partent de 0 et arrivent à 1', () => {
    for (const courbe of [douce, ralentir, accelerer]) {
      expect(courbe(0)).toBeCloseTo(0);
      expect(courbe(1)).toBeCloseTo(1);
    }
  });
  it('rebondir dépasse 1 puis revient à 1', () => {
    const valeurs = Array.from({ length: 101 }, (_, i) => rebondir(i / 100, 0.6));
    expect(Math.max(...valeurs)).toBeGreaterThan(1);
    expect(rebondir(1, 0.6)).toBeCloseTo(1);
    expect(rebondir(0, 0.6)).toBeCloseTo(0);
  });
});

describe('hasard reproductible', () => {
  it('donne la même suite pour la même graine (le rendu doit être identique à chaque image)', () => {
    const a = aleatoire(42);
    const b = aleatoire(42);
    const suiteA = [a(), a(), a()];
    expect([b(), b(), b()]).toEqual(suiteA);
    suiteA.forEach((v) => expect(v).toBeGreaterThanOrEqual(0));
    suiteA.forEach((v) => expect(v).toBeLessThan(1));
  });
  it('donne une graine stable à partir d’un texte', () => {
    expect(graineDepuisTexte('titre')).toBe(graineDepuisTexte('titre'));
    expect(graineDepuisTexte('titre')).not.toBe(graineDepuisTexte('sous-titre'));
  });
});

describe('couleurs', () => {
  it('lit une couleur hexadécimale courte ou longue (composantes de 0 à 1)', () => {
    const [r, v, b] = couleurEnRvb('#FF8000');
    expect([r, b]).toEqual([1, 0]);
    expect(v).toBeCloseTo(128 / 255);
    expect(couleurEnRvb('#fff')).toEqual([1, 1, 1]);
  });
  it('produit des matrices de 20 nombres pour feColorMatrix', () => {
    expect(matriceTeinte('#FF0000', 1).trim().split(/\s+/)).toHaveLength(20);
    expect(matriceDuotone('#000000', '#FFFFFF').trim().split(/\s+/)).toHaveLength(20);
  });
});

describe('aides diverses', () => {
  it('fait boucler une position dans la hauteur', () => {
    const p = positionEnBoucle(0, 100, 30, 1000);
    expect(p).toBeGreaterThanOrEqual(-50);
    expect(p).toBeLessThanOrEqual(1050);
  });
  it('compte les éléments visibles', () => {
    expect(nombreVisible(10, 0.5)).toBe(5);
    expect(nombreVisible(10, 2)).toBe(10);
  });
  it('couvre l’écran au milieu d’une transition et le découvre aux extrémités', () => {
    expect(couverture(0)).toBeCloseTo(0);
    expect(couverture(0.5)).toBe(1);
    expect(couverture(1)).toBeCloseTo(0);
    expect(couverture(0.25)).toBeGreaterThan(0);
    expect(phaseRetour(0.4)).toBe(false);
    expect(phaseRetour(0.6)).toBe(true);
  });
});
