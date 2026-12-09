// Tests du choix des dossiers de l'utilisateur (travail et exports).
import path from 'node:path';
import { describe, expect, it } from 'vitest';
import { dossierExports, dossierTravail } from '../serveur/dossiers.ts';

const code = path.resolve('/logiciel/code');

describe('dossiers', () => {
  it('range les exports à la racine du logiciel par défaut', () => {
    expect(dossierExports({ MONTAGE_DOSSIER: '/travail' }, code)).toBe(path.resolve('/logiciel/exports'));
  });
  it('suit MONTAGE_EXPORTS, puis le dossier de travail dans Docker', () => {
    expect(dossierExports({ MONTAGE_EXPORTS: '/ailleurs/videos', DONNEES: '/donnees' }, code)).toBe(path.resolve('/ailleurs/videos'));
    expect(dossierExports({ DONNEES: '/donnees' }, code)).toBe(path.resolve('/donnees/exports'));
  });
  it('choisit le dossier de travail', () => {
    expect(dossierTravail({ DONNEES: '/donnees', MONTAGE_DOSSIER: '/travail' }, code)).toBe(path.resolve('/donnees'));
    expect(dossierTravail({ MONTAGE_DOSSIER: '/travail' }, code)).toBe(path.resolve('/travail'));
    expect(dossierTravail({}, code)).toBe(path.resolve('/logiciel/code/donnees'));
  });
});
