// Tests des petites fonctions de l'export (le rendu complet est testé à la main ou dans Docker).
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { expect, it } from 'vitest';
import { concurrence, horodatage, normaliserImages } from '../serveur/export.ts';

it('horodate les fichiers sans caractères interdits sous Windows', () => {
  expect(horodatage(new Date('2026-12-07T09:16:48Z'))).toBe('2026-12-07-09-16-48');
});

it('renomme les images dans l’ordre des numéros, pas dans l’ordre alphabétique', () => {
  const dossier = fs.mkdtempSync(path.join(os.tmpdir(), 'images-'));
  for (const n of [10, 2, 1]) fs.writeFileSync(path.join(dossier, `element-${n}.jpeg`), String(n));
  expect(normaliserImages(dossier)).toBe('image-%05d.jpeg');
  expect(fs.readFileSync(path.join(dossier, 'image-00001.jpeg'), 'utf8')).toBe('1');
  expect(fs.readFileSync(path.join(dossier, 'image-00002.jpeg'), 'utf8')).toBe('2');
  expect(fs.readFileSync(path.join(dossier, 'image-00003.jpeg'), 'utf8')).toBe('10');
});

it('lit le nombre d’images calculées en même temps (CONCURRENCE), sinon laisse Remotion choisir', () => {
  expect(concurrence('3')).toBe(3);
  expect(concurrence('')).toBeNull();
  expect(concurrence(undefined)).toBeNull();
  expect(concurrence('0')).toBeNull();
  expect(concurrence('beaucoup')).toBeNull();
});
