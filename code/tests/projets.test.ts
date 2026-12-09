// Tests de l'enregistrement des projets (dossier temporaire, aucun fichier de l’utilisateur touché).
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { beforeEach, describe, expect, it } from 'vitest';
import { creerProjets, identifiantDepuisNom, type Projets } from '../serveur/projets.ts';
import { schemaProjet } from '../remotion/projet/schema.ts';

const texte = (id: string, debut = 0) => ({ id, type: 'texte' as const, texte: id, debut, duree: 1 });

describe('projets', () => {
  let donnees: string;
  let projets: Projets;

  beforeEach(() => {
    donnees = fs.mkdtempSync(path.join(os.tmpdir(), 'projets-'));
    projets = creerProjets(path.join(donnees, 'projets'), donnees);
  });

  it('fabrique des identifiants simples à partir du nom', () => {
    expect(identifiantDepuisNom('Quiz : chapitre 1 !')).toBe('quiz-chapitre-1');
    expect(identifiantDepuisNom('Élan d’été')).toBe('elan-d-ete');
    expect(identifiantDepuisNom('???')).toBe('projet');
  });

  it('crée, liste et relit un projet', () => {
    const { id } = projets.creer({ nom: 'POV Alice', duree: 15, elements: [texte('a')] });
    expect(id).toBe('pov-alice');
    expect(projets.lister()).toMatchObject([{ id: 'pov-alice', nom: 'POV Alice', duree: 15, elements: 1 }]);
    expect(projets.lire(id).elements).toHaveLength(1);
    expect(projets.lireComplet(id).fond.type).toBe('couleur');
  });

  it('ne remplace jamais un projet existant à la création', () => {
    projets.creer({ nom: 'Quiz', duree: 10 });
    expect(projets.creer({ nom: 'Quiz', duree: 12 }).id).toBe('quiz-2');
    expect(projets.lire('quiz').duree).toBe(10);
  });

  it('refuse un projet invalide sans rien écrire', () => {
    expect(() => projets.creer({ nom: 'Mauvais', duree: 5, elements: [{ ...texte('a'), entree: { effet: 'inconnu' } }] })).toThrow('Effet inconnu');
    expect(projets.lister()).toEqual([]);
  });

  it('ajoute, modifie et supprime des éléments en gardant des sauvegardes', () => {
    const { id } = projets.creer({ nom: 'Episode', duree: 10 });
    projets.ajouterElement(id, texte('titre'));
    projets.modifierElement(id, 'titre', { texte: 'Nouveau', couleur: '#E8B64C' });
    expect(projets.lire(id).elements?.[0]).toMatchObject({ id: 'titre', texte: 'Nouveau', couleur: '#E8B64C', debut: 0 });
    projets.supprimerElement(id, 'titre');
    expect(projets.lire(id).elements).toEqual([]);
    const sauvegardes = fs.readdirSync(path.join(donnees, 'projets', '.sauvegardes'));
    expect(sauvegardes).toHaveLength(3);
  });

  it('espace les sauvegardes des enregistrements automatiques de l’éditeur', () => {
    const { id, projet } = projets.creer({ nom: 'Auto', duree: 10 });
    const dossierSauvegardes = path.join(donnees, 'projets', '.sauvegardes');
    for (let i = 1; i <= 5; i++) projets.enregistrer(id, { ...projet, duree: 10 + i }, { automatique: true });
    expect(fs.readdirSync(dossierSauvegardes)).toHaveLength(1);
    expect(projets.lire(id).duree).toBe(15);
    // Un enregistrement normal (MCP, interface) sauvegarde toujours.
    projets.enregistrer(id, { ...projet, duree: 20 });
    expect(fs.readdirSync(dossierSauvegardes)).toHaveLength(2);
  });

  it('donne des erreurs lisibles', () => {
    const { id } = projets.creer({ nom: 'Episode', duree: 10, elements: [texte('a')] });
    expect(() => projets.ajouterElement(id, texte('a'))).toThrow('existe déjà');
    expect(() => projets.modifierElement(id, 'zzz', {})).toThrow('introuvable');
    expect(() => projets.modifierElement(id, 'a', { debut: 50 })).toThrow('après la fin');
    expect(() => projets.lire('inconnu')).toThrow('introuvable');
  });

  it('refuse les identifiants qui sortiraient du dossier', () => {
    expect(() => projets.lire('../secret')).toThrow('invalide');
  });

  it('signale les médias manquants', () => {
    fs.mkdirSync(path.join(donnees, 'medias/images'), { recursive: true });
    fs.writeFileSync(path.join(donnees, 'medias/images/la.png'), 'x');
    const p = schemaProjet.parse({
      nom: 'M', duree: 5,
      elements: [
        { id: 'a', type: 'image', fichier: 'medias/images/la.png', debut: 0, duree: 1 },
        { id: 'b', type: 'image', fichier: 'medias/images/absente.png', debut: 0, duree: 1 },
        { id: 'c', type: 'image', fichier: '../../etc/passwd', debut: 0, duree: 1 },
      ],
    });
    expect(projets.mediasManquants(p)).toEqual(['medias/images/absente.png', '../../etc/passwd']);
  });
});
