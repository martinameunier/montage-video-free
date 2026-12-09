// Tests de la bibliothèque d'effets : chaque effet doit être bien déclaré et ne jamais planter.
import fs from 'node:fs';
import path from 'node:path';
import React from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it } from 'vitest';
import { contenuRegistres, listerEffets } from '../scripts/generer-registre-effets.ts';
import { DESSINS } from '../remotion/effets/registre-dessins.tsx';
import { decrireEffet, listerFiches, reglagesComplets, trouverFiche, verifierUtilisation } from '../remotion/effets/registre.ts';
import { LIBELLES_FAMILLES } from '../remotion/effets/types.ts';
import type { DessinAnimation, DessinCalque, DessinFiltre, StyleAnimation } from '../remotion/effets/dessin-types.ts';

const dossierEffets = path.resolve(import.meta.dirname, '../remotion/effets');
const fiches = listerFiches();

/** Familles autorisées pour chaque genre. */
const FAMILLES_PAR_GENRE: Record<string, string[]> = {
  animation: ['entree-sortie', 'mouvement', 'texte'],
  filtre: ['filtre'],
  calque: ['superposition', 'element', 'transition'],
  camera: ['camera'],
};

it('a des registres à jour (sinon : npm run effets)', () => {
  const { fiches: attendu1, dessins: attendu2 } = contenuRegistres(listerEffets());
  expect(fs.readFileSync(path.join(dossierEffets, 'registre-fiches.ts'), 'utf8')).toBe(attendu1);
  expect(fs.readFileSync(path.join(dossierEffets, 'registre-dessins.tsx'), 'utf8')).toBe(attendu2);
});

it('propose une grande bibliothèque d’effets', () => {
  expect(fiches.length).toBeGreaterThanOrEqual(90);
  for (const famille of Object.keys(LIBELLES_FAMILLES)) expect(listerFiches(famille).length, famille).toBeGreaterThan(0);
});

describe.each(fiches.map((f) => [f.id, f] as const))('effet %s', (id, fiche) => {
  it('est cohérent : identifiant = dossier, genre et famille compatibles, textes en français remplis', () => {
    expect(fs.existsSync(path.join(dossierEffets, id, 'fiche.ts'))).toBe(true);
    expect(fiche.id).toBe(id);
    expect(id).toMatch(/^[a-z0-9-]+$/);
    expect(FAMILLES_PAR_GENRE[fiche.genre]).toContain(fiche.famille);
    expect(fiche.nom.length).toBeGreaterThan(2);
    expect(fiche.description.length).toBeGreaterThan(20);
    expect(DESSINS[id]?.genre).toBe(fiche.genre === 'camera' ? 'camera' : fiche.genre);
  });

  it('a des valeurs par défaut pour tous ses réglages', () => {
    expect(() => reglagesComplets(id, {})).not.toThrow();
    expect(decrireEffet(fiche).reglages).toHaveProperty('type', 'object');
  });

  it('se calcule sans erreur du début à la fin', () => {
    const reglages = reglagesComplets(id, {});
    const dessin = DESSINS[id];
    const moments = [0, 0.1, 0.25, 0.5, 0.75, 0.9, 1];
    if (dessin.genre === 'animation' || dessin.genre === 'camera') {
      const usages = fiche.usages ?? ['entree', 'sortie', 'mouvement'];
      for (const usage of usages) {
        for (const p of moments) {
          const style: StyleAnimation = (dessin as DessinAnimation<unknown>).calculer({ progression: p, temps: p * 2, duree: 2, usage, reglages, fps: 30, largeur: 1080, hauteur: 1920 });
          for (const [cle, valeur] of Object.entries(style)) {
            if (typeof valeur === 'number') expect(Number.isFinite(valeur), `${cle} à ${p}`).toBe(true);
          }
        }
      }
      return;
    }
    // Vérifié en vertical et en paysage : un effet doit s'adapter à toutes les tailles de scène.
    for (const [largeur, hauteur] of [[1080, 1920], [1920, 1080]]) {
    const proprietes = { reglages, fps: 30, dureeImages: 60, largeur, hauteur, urlMedia: (f: string) => f, idElement: 'essai' };
    for (const p of moments) {
      const image = Math.round(p * 59);
      const html =
        dessin.genre === 'filtre'
          ? renderToStaticMarkup(React.createElement((dessin as DessinFiltre<unknown>).Enveloppe, { ...proprietes, image }, React.createElement('span', null, 'contenu')))
          : renderToStaticMarkup(React.createElement((dessin as DessinCalque<unknown>).Composant, { ...proprietes, image }));
      expect(html).not.toContain('NaN');
      if (dessin.genre === 'filtre') expect(html).toContain('contenu');
    }
    }
  });
});

describe('verifierUtilisation', () => {
  it('accepte un effet bien placé', () => {
    expect(verifierUtilisation('pop', 'entree', {}, 'texte')).toBeNull();
    expect(verifierUtilisation('lueur', 'filtres', {}, 'image')).toBeNull();
    expect(verifierUtilisation('neige', 'calque', {}, 'effet')).toBeNull();
    expect(verifierUtilisation('secousse-camera', 'calque', {}, 'effet')).toBeNull();
  });
  it('refuse un effet inconnu, mal placé ou mal réglé, avec un message en français', () => {
    expect(verifierUtilisation('inexistant', 'entree', {}, 'texte')).toContain('Effet inconnu');
    expect(verifierUtilisation('lueur', 'entree', {}, 'texte')).toContain('genre filtre');
    expect(verifierUtilisation('machine-a-ecrire', 'entree', {}, 'image')).toContain('élément texte');
    expect(verifierUtilisation('tampon', 'sortie', {}, 'texte')).toContain('usages possibles');
    expect(verifierUtilisation('pop', 'entree', { rebond: 'beaucoup' }, 'texte')).toContain('Réglages invalides');
  });
});

it('trouve une fiche par identifiant', () => {
  expect(trouverFiche('transition-iris')?.famille).toBe('transition');
  expect(trouverFiche('rien')).toBeUndefined();
});
