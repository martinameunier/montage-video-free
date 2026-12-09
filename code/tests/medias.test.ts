// Tests de la bibliothèque de médias, dans un dossier temporaire.
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { beforeEach, describe, expect, it } from 'vitest';
import { creerMedias, nettoyerNom, typeDepuisNom } from '../serveur/medias.ts';

describe('nettoyerNom', () => {
  it('retire les dossiers, donc empêche de sortir de la bibliothèque', () => {
    expect(nettoyerNom('../../etc/passwd.png')).toBe('passwd.png');
    expect(nettoyerNom('C:\\Users\\Utilisateur\\photo.png')).toBe('photo.png');
  });

  it('remplace les caractères interdits sous Windows et retire les points en tête', () => {
    expect(nettoyerNom('qui?est:là*.png')).toBe('qui_est_là_.png');
    expect(nettoyerNom('..cache.png')).toBe('cache.png');
  });

  it('limite la longueur à 150 caractères', () => {
    expect(nettoyerNom('a'.repeat(300) + '.png')).toHaveLength(150);
  });
});

describe('typeDepuisNom', () => {
  it.each([
    ['portrait.PNG', 'images'],
    ['theme.mp3', 'musiques'],
    ['capture.mov', 'videos'],
    ['notes.txt', null],
    ['sans-extension', null],
  ])('%s → %s', (nom, attendu) => expect(typeDepuisNom(nom)).toBe(attendu));
});

describe('creerMedias', () => {
  let dossier: string;
  beforeEach(() => {
    dossier = fs.mkdtempSync(path.join(os.tmpdir(), 'medias-'));
  });

  it('range chaque fichier dans son dossier', () => {
    const medias = creerMedias(dossier);
    const image = medias.enregistrer('Portrait Alice.png', Buffer.from('png'));
    const musique = medias.enregistrer('theme.mp3', Buffer.from('mp3'));
    expect(image.chemin).toBe('medias/images/Portrait Alice.png');
    expect(musique.chemin).toBe('medias/musiques/theme.mp3');
    expect(fs.readFileSync(path.join(dossier, 'images', 'Portrait Alice.png'), 'utf8')).toBe('png');
  });

  it('n’écrase jamais un fichier existant', () => {
    const medias = creerMedias(dossier);
    medias.enregistrer('photo.png', Buffer.from('1'));
    expect(medias.enregistrer('photo.png', Buffer.from('2')).nom).toBe('photo (2).png');
    expect(medias.enregistrer('photo.png', Buffer.from('3')).nom).toBe('photo (3).png');
  });

  it('refuse les types inconnus, les fichiers vides et les noms vides', () => {
    const medias = creerMedias(dossier);
    expect(() => medias.enregistrer('virus.exe', Buffer.from('x'))).toThrow(/non pris en charge/);
    expect(() => medias.enregistrer('vide.png', Buffer.alloc(0))).toThrow(/vide/);
    expect(() => medias.enregistrer('', Buffer.from('x'))).toThrow(/manquant/);
  });

  it('liste les médias et filtre par type', () => {
    const medias = creerMedias(dossier);
    medias.enregistrer('a.png', Buffer.from('a'));
    medias.enregistrer('b.mp3', Buffer.from('b'));
    fs.writeFileSync(path.join(dossier, 'images', 'intrus.txt'), 'ignoré');
    expect(medias.lister().map((m) => m.nom).sort()).toEqual(['a.png', 'b.mp3']);
    expect(medias.lister('musiques').map((m) => m.nom)).toEqual(['b.mp3']);
  });
});
