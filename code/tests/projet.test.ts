// Tests du format de projet, de sa vérification et des projets d'exemple et de démonstration.
import { describe, expect, it } from 'vitest';
import { listerFiches } from '../remotion/effets/registre.ts';
import { projetDemonstration } from '../remotion/projet/demonstration.ts';
import { PROJET_EXEMPLE } from '../remotion/projet/exemple.ts';
import { dureeEnImages, schemaProjet, secondesEnImages, validerProjet } from '../remotion/projet/schema.ts';
import { mediasUtilises, problemesEnTexte, verifierProjet } from '../remotion/projet/verifier.ts';
import { metadonneesProjet, urlMediaDepuis } from '../remotion/projet/Projet.tsx';
import { MODELES_FORMAT, dimensionsFormat, schemaFormat, zoneSure } from '../remotion/projet/format.ts';
import { projetPourFormat } from '../remotion/projet/schema.ts';

const minimal = { nom: 'Essai', duree: 15 };

describe('format de projet', () => {
  it('complète un projet minimal avec les valeurs par défaut', () => {
    const p = schemaProjet.parse({ ...minimal, elements: [{ id: 't', type: 'texte', texte: 'Bonjour', debut: 0, duree: 2 }] });
    expect(p.version).toBe(1);
    expect(p.fond.type).toBe('couleur');
    const t = p.elements[0];
    expect(p.format).toEqual({ modele: 'vertical', imagesParSeconde: 30 });
    expect(t).toMatchObject({ x: 50, y: 50, piste: 0, echelle: 1, opacite: 1, police: 'Montserrat', mouvements: [], filtres: [] });
  });

  it('convertit les secondes en images à 30 i/s', () => {
    expect(secondesEnImages(1)).toBe(30);
    expect(secondesEnImages(0.5)).toBe(15);
    expect(dureeEnImages({ duree: 15 })).toBe(450);
    expect(dureeEnImages({ duree: 0.001 })).toBe(1);
  });

  it('signale les erreurs de forme avec leur emplacement', () => {
    const r = validerProjet({ nom: '', duree: -1 });
    expect(r.ok).toBe(false);
    if (!r.ok) expect(r.problemes.map((p) => p.chemin)).toEqual(expect.arrayContaining(['nom', 'duree']));
  });

  it('refuse les identifiants en double et les éléments qui commencent après la fin', () => {
    const r = validerProjet({
      ...minimal,
      elements: [
        { id: 'a', type: 'texte', texte: 'x', debut: 0, duree: 1 },
        { id: 'a', type: 'texte', texte: 'y', debut: 20, duree: 1 },
      ],
    });
    expect(r.ok).toBe(false);
    if (!r.ok) {
      const texte = problemesEnTexte(r.problemes);
      expect(texte).toContain('Identifiant en double');
      expect(texte).toContain('après la fin');
    }
  });
});

describe('verifierProjet', () => {
  it('vérifie aussi les effets utilisés', () => {
    const r = verifierProjet({
      ...minimal,
      elements: [
        { id: 'a', type: 'texte', texte: 'x', debut: 0, duree: 1, entree: { effet: 'lueur' } },
        { id: 'b', type: 'image', fichier: 'medias/images/x.png', debut: 0, duree: 1, filtres: [{ effet: 'pop' }] },
        { id: 'c', type: 'effet', effet: 'inconnu', debut: 0, duree: 1 },
      ],
    });
    expect(r.ok).toBe(false);
    if (!r.ok) expect(r.problemes.map((p) => p.chemin)).toEqual(['elements.0.entree', 'elements.1.filtres.0', 'elements.2.effet']);
  });

  it('accepte le projet d’exemple', () => {
    expect(verifierProjet(PROJET_EXEMPLE).ok).toBe(true);
  });

  it('fabrique un projet de démonstration valide pour chaque effet, dans chaque format', () => {
    for (const fiche of listerFiches()) for (const modele of [undefined, 'paysage', 'carre'] as const) {
      const projet = projetDemonstration(fiche.id, undefined, modele ? { modele } : undefined);
      const r = verifierProjet(projet);
      expect(r.ok, `${fiche.id} : ${r.ok ? '' : problemesEnTexte(r.problemes)}`).toBe(true);
    }
    expect(projetDemonstration('inconnu')).toBeNull();
  });
});

it('liste les médias utilisés, sans les adresses web ni les doublons', () => {
  const p = schemaProjet.parse({
    ...minimal,
    fond: { type: 'image', fichier: 'medias/images/fond.png' },
    musique: { fichier: 'medias/musiques/theme.mp3' },
    elements: [
      { id: 'a', type: 'image', fichier: 'medias/images/fond.png', debut: 0, duree: 1 },
      { id: 'b', type: 'image', fichier: 'https://exemple.org/x.png', debut: 0, duree: 1 },
      { id: 'c', type: 'video', fichier: 'medias/videos/v.mp4', debut: 0, duree: 1 },
    ],
  });
  expect(mediasUtilises(p)).toEqual(['medias/images/fond.png', 'medias/musiques/theme.mp3', 'medias/videos/v.mp4']);
});

it('construit les adresses des médias en encodant les noms', () => {
  const url = urlMediaDepuis('http://localhost:3000');
  expect(url('medias/images/photo (2).png')).toBe('http://localhost:3000/medias/images/photo%20(2).png');
  expect(url('https://exemple.org/a.png')).toBe('https://exemple.org/a.png');
});

describe('formats', () => {
  it('connaît les formats courants', () => {
    expect(dimensionsFormat({ modele: 'vertical' })).toMatchObject({ largeur: 1080, hauteur: 1920, echelle: 1, largeurScene: 1080, hauteurScene: 1920 });
    expect(dimensionsFormat({ modele: 'paysage' })).toMatchObject({ largeur: 1920, hauteur: 1080, echelle: 1 });
    expect(dimensionsFormat({ modele: 'carre' })).toMatchObject({ largeur: 1080, hauteur: 1080 });
    expect(dimensionsFormat({ modele: 'portrait' })).toMatchObject({ largeur: 1080, hauteur: 1350 });
    expect(Object.keys(MODELES_FORMAT)).toEqual(['vertical', 'paysage', 'carre', 'portrait']);
  });

  it('garde 1080 points sur le petit côté, même en 4K', () => {
    const d = dimensionsFormat({ largeur: 3840, hauteur: 2160, imagesParSeconde: 60 });
    expect(d).toMatchObject({ echelle: 2, largeurScene: 1920, hauteurScene: 1080, fps: 60 });
  });

  it('refuse un format sur mesure incomplet ou impair', () => {
    expect(schemaFormat.safeParse({ largeur: 1000 }).success).toBe(false);
    expect(schemaFormat.safeParse({ largeur: 1001, hauteur: 1000 }).success).toBe(false);
    expect(schemaFormat.safeParse({ largeur: 1280, hauteur: 720 }).success).toBe(true);
  });

  it('donne une zone sûre plus large en vertical', () => {
    expect(zoneSure({ modele: 'vertical' }).bas).toBeLessThan(zoneSure({ modele: 'paysage' }).bas);
  });

  it('calcule la taille et la durée de la composition selon le format', async () => {
    const m = await metadonneesProjet({
      props: { projet: { nom: 'P', duree: 2, format: { modele: 'paysage', imagesParSeconde: 25 } }, baseMedias: '' },
      defaultProps: { projet: { nom: 'P', duree: 2 }, baseMedias: '' },
      abortSignal: new AbortController().signal,
      compositionId: 'Projet',
      isRendering: false,
    });
    expect(m).toMatchObject({ width: 1920, height: 1080, fps: 25, durationInFrames: 50 });
  });
});

describe('ajustements par format', () => {
  const projet = (modele: 'vertical' | 'paysage') =>
    schemaProjet.parse({
      nom: 'P', duree: 5, format: { modele },
      elements: [{ id: 't', type: 'texte', texte: 'Titre', debut: 0, duree: 1, y: 25, parFormat: { paysage: { y: 15, taille: 60 } } }],
    });

  it('applique les ajustements du format actuel seulement', () => {
    expect(projetPourFormat(projet('vertical')).elements[0]).toMatchObject({ y: 25, taille: 80 });
    expect(projetPourFormat(projet('paysage')).elements[0]).toMatchObject({ y: 15, taille: 60 });
  });

  it('signale un ajustement invalide ou un format inconnu', () => {
    const r = validerProjet({
      nom: 'P', duree: 5,
      elements: [{ id: 't', type: 'texte', texte: 'x', debut: 0, duree: 1, parFormat: { paysage: { taille: -3 }, cinema: { y: 2 } } }],
    });
    expect(r.ok).toBe(false);
    if (!r.ok) {
      const texte = problemesEnTexte(r.problemes);
      expect(texte).toContain('parFormat.paysage.taille');
      expect(texte).toContain('Format inconnu');
    }
  });

  it('le projet d’exemple est valide dans chaque format', () => {
    for (const modele of Object.keys(MODELES_FORMAT)) {
      expect(verifierProjet({ ...PROJET_EXEMPLE, format: { modele } }).ok, modele).toBe(true);
    }
  });
});
