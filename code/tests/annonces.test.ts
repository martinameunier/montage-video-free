// Tests des annonces de changements (serveur) et de leur tri par l'éditeur.
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { describe, expect, it } from 'vitest';
import { creerAnnonces, type Annonce } from '../serveur/annonces.ts';
import { creerMedias } from '../serveur/medias.ts';
import { creerProjets } from '../serveur/projets.ts';
import { aRecharger } from '../interface/editeur/logique/annonces.ts';

describe('annonces', () => {
  it('prévient les abonnés, puis plus après désabonnement', () => {
    const annonces = creerAnnonces();
    const recues: Annonce[] = [];
    const desabonner = annonces.abonner((a) => recues.push(a));
    annonces.publier({ type: 'medias' });
    desabonner();
    annonces.publier({ type: 'medias' });
    expect(recues).toEqual([{ type: 'medias' }]);
    expect(annonces.nombreAbonnes()).toBe(0);
  });

  it("un abonné en erreur n'empêche pas les autres d'être prévenus", () => {
    const annonces = creerAnnonces();
    let recu = false;
    annonces.abonner(() => {
      throw new Error('connexion fermée');
    });
    annonces.abonner(() => (recu = true));
    const console_ = console.error;
    console.error = () => {};
    annonces.publier({ type: 'medias' });
    console.error = console_;
    expect(recu).toBe(true);
  });

  it("les projets signalent chaque enregistrement avec son auteur", () => {
    const donnees = fs.mkdtempSync(path.join(os.tmpdir(), 'annonces-'));
    const signaux: [string, string | null][] = [];
    const projets = creerProjets(path.join(donnees, 'projets'), donnees, (id, auteur) => signaux.push([id, auteur]));
    const { id, projet } = projets.creer({ nom: 'Essai', duree: 5 });
    projets.enregistrer(id, { ...projet, duree: 6 }, { auteur: 'onglet-1' });
    projets.modifier(id, (p) => ({ ...p, duree: 7 })); // comme le MCP
    expect(signaux).toEqual([[id, 'onglet-1'], [id, null]]);
  });

  it('les médias signalent chaque import', () => {
    let imports = 0;
    const medias = creerMedias(fs.mkdtempSync(path.join(os.tmpdir(), 'medias-')), () => imports++);
    medias.enregistrer('photo.png', Buffer.from('png'));
    expect(imports).toBe(1);
  });

  it("l'éditeur ne recharge que ce qui vient d'ailleurs et le concerne", () => {
    expect(aRecharger({ type: 'projet', id: 'a', auteur: null }, 'a', 'moi')).toBe('projet');
    expect(aRecharger({ type: 'projet', id: 'a', auteur: 'autre' }, 'a', 'moi')).toBe('projet');
    expect(aRecharger({ type: 'projet', id: 'a', auteur: 'moi' }, 'a', 'moi')).toBeNull();
    expect(aRecharger({ type: 'projet', id: 'b', auteur: null }, 'a', 'moi')).toBeNull();
    expect(aRecharger({ type: 'medias' }, 'a', 'moi')).toBe('medias');
  });
});
