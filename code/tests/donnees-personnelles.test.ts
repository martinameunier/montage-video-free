// Tests du repérage des données personnelles avant publication (scripts/verifier-donnees-personnelles.ts).
import { describe, expect, it } from 'vitest';
import { fichierInterdit, reperer } from '../scripts/verifier-donnees-personnelles.ts';

const raisons = (texte: string) => reperer('f.md', texte).map((a) => a.raison);

describe('repérage des données personnelles', () => {
  it('repère les adresses, liens privés, chemins personnels et secrets', () => {
    expect(raisons('écris à prenom.nom@gmail.com')).toEqual(['adresse e-mail']);
    expect(raisons('voir https://claude.ai/code/session_0123abc')).toEqual(['lien vers une session ou un projet Claude']);
    expect(raisons('Claude-Session: xyz')).toEqual(['ligne de signature de commit']);
    expect(raisons('cd /Users/jean/Documents')).toEqual(['chemin d’un dossier personnel (Linux ou Mac)']);
    expect(raisons('C:\\Users\\Jean\\photo.png')).toEqual(['chemin d’un dossier personnel (Windows)']);
    expect(raisons('poste DESKTOP-AB12CD3')).toEqual(['nom d’ordinateur Windows']);
    expect(raisons('jeton ghp_abcdefghijklmnopqrstuvwxyz0123')).toEqual(['clé ou jeton secret']);
  });

  it('laisse passer le contenu normal du logiciel', () => {
    expect(raisons('import { z } from "zod";\nconst x = "@fontsource/inter";')).toEqual([]);
    expect(raisons('contact@example.com, C:\\Users\\Utilisateur\\photo.png, /home/user, ~/Documents/Montage')).toEqual([]);
    expect(raisons('@echo off')).toEqual([]);
  });

  it('donne le fichier et la ligne', () => {
    expect(reperer('notes.md', 'a\nb a@b.fr')).toEqual([{ fichier: 'notes.md', ligne: 2, raison: 'adresse e-mail', extrait: 'a@b.fr' }]);
  });

  it('refuse les fichiers de secrets et les données de l’utilisateur', () => {
    expect(fichierInterdit('.env')).toBe(true);
    expect(fichierInterdit('config/ca.crt')).toBe(true);
    expect(fichierInterdit('donnees/projets/a.json')).toBe(true);
    expect(fichierInterdit('README.md')).toBe(false);
    expect(fichierInterdit('docs/env.md')).toBe(false);
  });
});
