// Tests du serveur MCP avec un vrai client MCP, branché en mémoire (sans réseau).
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { beforeEach, describe, expect, it } from 'vitest';
import { Client } from '@modelcontextprotocol/sdk/client/index.js';
import { InMemoryTransport } from '@modelcontextprotocol/sdk/inMemory.js';
import { creerServeurMcp, origineAutorisee } from '../serveur/mcp.ts';
import { creerMedias } from '../serveur/medias.ts';
import { creerProjets } from '../serveur/projets.ts';
import { projetDemonstration } from '../remotion/projet/demonstration.ts';
import type { ProjetSaisi } from '../remotion/projet/schema.ts';

const texteDe = (r: Awaited<ReturnType<Client['callTool']>>) => (r.content as { text: string }[])[0].text;

describe('serveur MCP', () => {
  let client: Client;
  let dossier: string;
  /** Aperçus demandés (le vrai moteur de rendu n'est pas lancé dans les tests). */
  let apercus: { projet: ProjetSaisi; seconde: number }[];

  beforeEach(async () => {
    dossier = fs.mkdtempSync(path.join(os.tmpdir(), 'mcp-'));
    const fichierPolices = path.join(dossier, 'polices.json');
    fs.writeFileSync(fichierPolices, JSON.stringify({
      categories: { pixel: 'Pixel' },
      polices: [{ nom: 'VT323', categorie: 'pixel', licence: 'OFL-1.1', fichiers: [{ graisse: 400, style: 'normal' }] }],
    }));
    const serveur = creerServeurMcp({
      version: '0.0.0-test',
      etat: async () => ({ version: '0.0.0-test' }),
      exporterTest: () => { throw new Error('non utilisé'); },
      medias: creerMedias(path.join(dossier, 'medias')),
      fichierPolices,
      projets: creerProjets(path.join(dossier, 'projets'), dossier),
      exporterProjet: () => { throw new Error('non utilisé'); },
      apercu: async (projet, seconde) => {
        apercus.push({ projet, seconde });
        return Buffer.from('faux-png');
      },
      demonstration: projetDemonstration,
      videoEffet: async (id, format) => `http://localhost/api/effets/${id}/video?format=${format}`,
    });
    apercus = [];
    const [cote1, cote2] = InMemoryTransport.createLinkedPair();
    client = new Client({ name: 'test', version: '1' });
    await Promise.all([serveur.connect(cote1), client.connect(cote2)]);
  });

  it('déclare ses outils', async () => {
    const noms = (await client.listTools()).tools.map((t) => t.name).sort();
    expect(noms).toEqual([
      'aide_format_projet', 'ajouter_element', 'apercu_effet', 'apercu_image', 'creer_projet', 'decrire_effet',
      'etat_systeme', 'exporter_projet', 'exporter_video_test', 'importer_media', 'lire_projet', 'lister_effets',
      'lister_medias', 'lister_polices', 'lister_projets', 'modifier_element', 'modifier_projet', 'remplacer_projet',
      'supprimer_element', 'verifier_projet', 'video_effet',
    ]);
  });

  const appel = (name: string, args: Record<string, unknown> = {}) => client.callTool({ name, arguments: args });

  it('liste et décrit les effets', async () => {
    const transitions = JSON.parse(texteDe(await appel('lister_effets', { famille: 'transition' })));
    expect(transitions.effets.map((e: { id: string }) => e.id)).toContain('transition-iris');
    const manga = JSON.parse(texteDe(await appel('lister_effets', { recherche: 'manga' })));
    expect(manga.nombre).toBeGreaterThan(2);
    const pop = JSON.parse(texteDe(await appel('decrire_effet', { effet: 'pop' })));
    expect(pop.reglages.properties).toHaveProperty('rebond');
    expect((await appel('decrire_effet', { effet: 'rien' })).isError).toBe(true);
  });

  it('crée un projet, le modifie élément par élément et le relit', async () => {
    const cree = JSON.parse(texteDe(await appel('creer_projet', { nom: 'POV test', duree: 15 })));
    expect(cree.id).toBe('pov-test');
    await appel('ajouter_element', { projet: 'pov-test', element: { id: 'titre', type: 'texte', texte: 'POV', debut: 0, duree: 3, entree: { effet: 'pop' } } });
    await appel('modifier_element', { projet: 'pov-test', element: 'titre', changements: { couleur: '#E8B64C' } });
    await appel('modifier_projet', { projet: 'pov-test', fond: { type: 'couleur', couleur: '#000000' } });
    const projet = JSON.parse(texteDe(await appel('lire_projet', { projet: 'pov-test' })));
    expect(projet.elements[0]).toMatchObject({ id: 'titre', couleur: '#E8B64C' });
    expect(projet.fond.couleur).toBe('#000000');
    expect(texteDe(await appel('verifier_projet', { projet: 'pov-test' }))).toContain('valide');
    await appel('supprimer_element', { projet: 'pov-test', element: 'titre' });
    expect(JSON.parse(texteDe(await appel('lister_projets')))[0].elements).toBe(0);
  });

  it('crée un projet en paysage puis change de format', async () => {
    await appel('creer_projet', { nom: 'Large', duree: 5, format: { modele: 'paysage' } });
    expect(JSON.parse(texteDe(await appel('lire_projet', { projet: 'large' }))).format.modele).toBe('paysage');
    await appel('modifier_projet', { projet: 'large', format: { modele: 'carre' } });
    expect(JSON.parse(texteDe(await appel('lire_projet', { projet: 'large' }))).format.modele).toBe('carre');
    expect(texteDe(await appel('aide_format_projet'))).toContain('POURCENTAGE');
  });

  it('explique pourquoi un élément est refusé', async () => {
    await appel('creer_projet', { nom: 'P', duree: 5 });
    const r = await appel('ajouter_element', { projet: 'p', element: { id: 'x', type: 'texte', texte: 'x', debut: 0, duree: 1, entree: { effet: 'lueur' } } });
    expect(r.isError).toBe(true);
    expect(texteDe(r)).toContain('genre filtre');
    const r2 = await appel('ajouter_element', { projet: 'p', element: { id: 'x', type: 'forme' } });
    expect(texteDe(r2)).toContain('Élément invalide');
  });

  it('renvoie des images d’aperçu', async () => {
    await appel('creer_projet', { nom: 'P', duree: 5 });
    const r = await appel('apercu_image', { projet: 'p', seconde: 2 });
    expect((r.content as { type: string }[])[0].type).toBe('image');
    expect(apercus[0].seconde).toBe(2);
    const e = await appel('apercu_effet', { effet: 'neige', moment: 0.5, format: 'paysage' });
    expect((e.content as { type: string }[])[0].type).toBe('image');
    expect(apercus[1].projet.nom).toContain('Neige');
    expect(apercus[1].projet.format?.modele).toBe('paysage');
  });

  it('donne l’adresse de la vidéo d’un effet', async () => {
    expect(texteDe(await appel('video_effet', { effet: 'neige' }))).toContain('/api/effets/neige/video?format=vertical');
    expect(texteDe(await appel('video_effet', { effet: 'neige', format: 'carre' }))).toContain('format=carre');
    expect(texteDe(await appel('video_effet', { effet: 'inconnu' }))).toContain('Effet inconnu');
  });

  it('importe un fichier envoyé en base64 puis le liste', async () => {
    const r = await client.callTool({ name: 'importer_media', arguments: { nom: 'portrait.png', contenu_base64: Buffer.from('png').toString('base64') } });
    expect(JSON.parse(texteDe(r)).chemin).toBe('medias/images/portrait.png');
    const liste = JSON.parse(texteDe(await client.callTool({ name: 'lister_medias', arguments: { type: 'images' } })));
    expect(liste.map((m: { nom: string }) => m.nom)).toEqual(['portrait.png']);
  });

  it('renvoie une erreur lisible pour un import incomplet', async () => {
    const r = await client.callTool({ name: 'importer_media', arguments: { contenu_base64: 'eA==' } });
    expect(r.isError).toBe(true);
    expect(texteDe(r)).toContain('nom de fichier');
  });

  it('liste les polices', async () => {
    const r = JSON.parse(texteDe(await client.callTool({ name: 'lister_polices', arguments: { categorie: 'pixel' } })));
    expect(r.polices[0]).toEqual({ nom: 'VT323', categorie: 'pixel', licence: 'OFL-1.1', variantes: ['400 normal'] });
  });
});

describe('origineAutorisee', () => {
  it('accepte les appels locaux et sans origine', () => {
    expect(origineAutorisee(undefined)).toBe(true);
    expect(origineAutorisee('http://localhost:3000')).toBe(true);
    expect(origineAutorisee('http://127.0.0.1:5173')).toBe(true);
  });
  it('refuse les pages web étrangères', () => {
    expect(origineAutorisee('https://site-malveillant.example')).toBe(false);
    expect(origineAutorisee('http://localhost.example.com')).toBe(false);
  });
});
