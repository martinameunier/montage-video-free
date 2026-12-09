// Tests des vidéos d'aperçu des effets : cache, empreinte du moteur, une seule vidéo calculée à
// la fois, jamais deux fois la même. Le calcul Remotion est remplacé par un faux (dossiers temporaires).
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { beforeEach, describe, expect, it } from 'vitest';
import { creerVideosEffets, empreinteMoteur, estPerimee, nomVideo } from '../serveur/videos-effets.ts';
import { dureeVideoDemonstration, projetDemonstration } from '../remotion/projet/demonstration.ts';
import { listerFiches } from '../remotion/effets/registre.ts';
import { verifierProjet } from '../remotion/projet/verifier.ts';

let moteur: string;
let cache: string;
let calculs: { projet: { nom: string; duree: number; format?: { modele: string } }; sortie: string }[];
let enCours: number;
let maxSimultanes: number;

const fauxCalcul = async (projet: unknown, sortie: string) => {
  enCours++;
  maxSimultanes = Math.max(maxSimultanes, enCours);
  calculs.push({ projet: projet as never, sortie });
  await new Promise((r) => setTimeout(r, 5));
  fs.writeFileSync(sortie, 'faux-mp4');
  enCours--;
};

const creer = () => creerVideosEffets({ moteur, dossier: cache, baseMedias: 'http://localhost/', calculer: fauxCalcul });

beforeEach(() => {
  const racine = fs.mkdtempSync(path.join(os.tmpdir(), 'videos-effets-'));
  moteur = path.join(racine, 'moteur');
  cache = path.join(racine, 'cache');
  fs.mkdirSync(moteur);
  fs.writeFileSync(path.join(moteur, 'bundle.js'), 'version 1');
  calculs = [];
  enCours = 0;
  maxSimultanes = 0;
});

describe('vidéos d’aperçu des effets', () => {
  it('l’empreinte change quand le moteur change', () => {
    const avant = empreinteMoteur(moteur);
    expect(empreinteMoteur(moteur)).toBe(avant);
    fs.writeFileSync(path.join(moteur, 'bundle.js'), 'version 2');
    expect(empreinteMoteur(moteur)).not.toBe(avant);
  });

  it('nomme les fichiers et reconnaît les périmés', () => {
    expect(nomVideo('neige', 'paysage', 'abc')).toBe('neige--paysage--abc.mp4');
    expect(estPerimee('neige--paysage--abc.mp4', 'abc')).toBe(false);
    expect(estPerimee('neige--paysage--old.mp4', 'abc')).toBe(true);
    expect(estPerimee('neige--paysage--abc.mp4.partiel.mp4', 'abc')).toBe(true);
    expect(estPerimee('notes.txt', 'abc')).toBe(false);
  });

  it('calcule une fois, puis sert la vidéo gardée', async () => {
    const videos = creer();
    expect(videos.prete('neige', 'vertical')).toBeNull();
    const chemin = await videos.obtenir('neige');
    expect(fs.readFileSync(chemin, 'utf8')).toBe('faux-mp4');
    expect(videos.prete('neige', 'vertical')).toBe(chemin);
    await videos.obtenir('neige');
    expect(calculs).toHaveLength(1);
    expect(calculs[0].projet.nom).toContain('Neige');
    expect(calculs[0].projet.format?.modele).toBe('vertical');
    // Aucun fichier temporaire ne reste.
    expect(fs.readdirSync(cache)).toEqual([path.basename(chemin)]);
  });

  it('ne calcule jamais deux fois la même vidéo et une seule à la fois', async () => {
    const videos = creer();
    await Promise.all([videos.obtenir('neige'), videos.obtenir('neige'), videos.obtenir('pop', 'paysage'), videos.obtenir('lueur')]);
    expect(calculs).toHaveLength(3);
    expect(maxSimultanes).toBe(1);
  });

  it('recalcule après un changement du moteur et efface les anciennes vidéos', async () => {
    const ancienne = await creer().obtenir('neige');
    fs.writeFileSync(path.join(moteur, 'bundle.js'), 'version 2');
    const videos = creer();
    expect(fs.existsSync(ancienne)).toBe(false);
    const nouvelle = await videos.obtenir('neige');
    expect(nouvelle).not.toBe(ancienne);
    expect(calculs).toHaveLength(2);
  });

  it('refuse un effet inconnu et survit à un calcul raté', async () => {
    await expect(creer().obtenir('inconnu')).rejects.toThrow('Effet inconnu');
    let essais = 0;
    const videos = creerVideosEffets({
      moteur, dossier: cache, baseMedias: '',
      calculer: async (_p, sortie) => {
        essais++;
        fs.writeFileSync(sortie, 'à moitié');
        if (essais === 1) throw new Error('panne');
      },
    });
    await expect(videos.obtenir('neige')).rejects.toThrow('panne');
    expect(videos.prete('neige', 'vertical')).toBeNull(); // pas de vidéo à moitié calculée
    expect(fs.readdirSync(cache)).toEqual([]);
    await expect(videos.obtenir('neige')).resolves.toContain('neige--vertical');
  });

  it('chaque effet a une démonstration valide de quelques secondes', () => {
    for (const f of listerFiches()) {
      const d = dureeVideoDemonstration(f.id);
      expect(d, f.id).toBeGreaterThanOrEqual(3);
      expect(d, f.id).toBeLessThanOrEqual(6);
      const projet = projetDemonstration(f.id, d);
      expect(verifierProjet(projet).ok, f.id).toBe(true);
      // L'animation garde sa vitesse conseillée au lieu de s'étirer sur toute la vidéo.
      const anim = projet?.elements?.[0].entree ?? projet?.elements?.[0].sortie;
      if (anim && f.dureeConseillee) expect(anim.duree, f.id).toBeLessThanOrEqual(f.dureeConseillee);
    }
  });
});
