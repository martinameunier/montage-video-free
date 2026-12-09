// Tests de la logique pure de l'éditeur visuel : historique, temps, modifications du projet,
// formulaires générés et choix d'effets.
import { describe, expect, it } from 'vitest';
import { z } from 'zod';
import { actionDeTouche } from '../interface/editeur/crochets/raccourcis.ts';
import { reprendreApresSaut } from '../interface/editeur/logique/visionnage.ts';
import { champsReglages, effetsParFamille, effetsPour } from '../interface/editeur/logique/effets.ts';
import { avecValeur, champDepuisSchema, champsDepuisSchema, libelleDepuisCle, lireNombre, valeurAEnregistrer, valeurAffichee, type SchemaJson } from '../interface/editeur/logique/formulaire.ts';
import { annuler, creerHistorique, ETAPES_MAX, peutAnnuler, peutRetablir, remplacer, retablir, valider } from '../interface/editeur/logique/historique.ts';
import {
  ajouterElement,
  changerDuree,
  deplacerElement,
  dupliquerElement,
  elementsActifs,
  identifiantLibre,
  modifierElement,
  modifierSelonFormat,
  nomCourt,
  nouvelElement,
  pisteMax,
  redimensionnerElement,
  reperesAimantation,
  supprimerElement,
  trouverElement,
  valeursDansFormat,
  type ElementSaisi,
} from '../interface/editeur/logique/projet.ts';
import { aimanter, arrondir, borner, enPixels, enSecondes, formaterTemps, pasGraduation } from '../interface/editeur/logique/temps.ts';
import { trouverFiche } from '../remotion/effets/registre.ts';
import { schemaElementTexte, schemaProjet, type ProjetSaisi } from '../remotion/projet/schema.ts';
import { verifierProjet } from '../remotion/projet/verifier.ts';

const texte = (id: string, debut = 0, duree = 2, piste = 0): ElementSaisi => ({ id, type: 'texte', texte: 'Bonjour', debut, duree, piste });
const projet = (elements: ElementSaisi[] = [], duree = 10): ProjetSaisi => ({ nom: 'Essai', duree, elements });

describe('historique', () => {
  it('annule et rétablit dans l’ordre', () => {
    let h = creerHistorique(1);
    h = valider(h, 2);
    h = valider(h, 3);
    expect(peutRetablir(h)).toBe(false);
    h = annuler(h);
    expect(h.present).toBe(2);
    h = annuler(h);
    expect(h.present).toBe(1);
    expect(peutAnnuler(h)).toBe(false);
    expect(annuler(h)).toBe(h);
    h = retablir(h);
    expect(h.present).toBe(2);
    // Un nouveau changement efface ce qui avait été annulé.
    h = valider(h, 9);
    expect(peutRetablir(h)).toBe(false);
    expect(h.passe).toEqual([1, 2]);
  });

  it('un glissement ne crée qu’une seule étape', () => {
    let h = creerHistorique('départ');
    h = remplacer(h, 'a');
    h = remplacer(h, 'b');
    h = valider(h, h.present, 'départ');
    expect(h.passe).toEqual(['départ']);
    expect(annuler(h).present).toBe('départ');
  });

  it('ne crée pas d’étape si rien ne change et limite la mémoire', () => {
    const h = creerHistorique(0);
    expect(valider(h, 0).passe).toEqual([]);
    let long = creerHistorique(0);
    for (let i = 1; i <= ETAPES_MAX + 20; i++) long = valider(long, i);
    expect(long.passe).toHaveLength(ETAPES_MAX);
  });
});

describe('temps', () => {
  it('convertit, arrondit, borne', () => {
    expect(enPixels(2, 50)).toBe(100);
    expect(enSecondes(100, 50)).toBe(2);
    expect(arrondir(1.26)).toBeCloseTo(1.3);
    expect(borner(12, 0, 10)).toBe(10);
  });

  it('aimante vers le repère le plus proche dans le seuil', () => {
    expect(aimanter(2.04, [0, 2, 2.1], 0.1)).toBe(2);
    expect(aimanter(2.5, [0, 2], 0.1)).toBe(2.5);
  });

  it('formate le temps et choisit des graduations lisibles', () => {
    expect(formaterTemps(75.3)).toBe('1:15.3');
    expect(formaterTemps(4)).toBe('0:04.0');
    expect(pasGraduation(200)).toBe(0.5);
    expect(pasGraduation(20)).toBe(5);
    expect(pasGraduation(0.1)).toBe(60);
  });
});

describe('modifications du projet', () => {
  it('fabrique des identifiants libres', () => {
    const p = projet([texte('texte'), texte('texte-2')]);
    expect(identifiantLibre(p, 'texte')).toBe('texte-3');
    expect(identifiantLibre(p, 'Été à Paris !')).toBe('ete-a-paris');
    expect(identifiantLibre(p, '***')).toBe('element');
  });

  it('pose un nouvel élément valide sur une nouvelle piste, sans dépasser la fin', () => {
    const p = projet([texte('a', 0, 2, 3)], 5);
    expect(pisteMax(p)).toBe(3);
    const t = nouvelElement(p, { type: 'texte' }, 4);
    expect(t).toMatchObject({ type: 'texte', debut: 4, duree: 1, piste: 4 });
    const image = nouvelElement(p, { type: 'image', fichier: 'medias/images/Ma photo.png' }, 0);
    expect(image.id).toBe('ma-photo');
    const effet = nouvelElement(p, { type: 'effet', effet: 'neige' }, 0);
    expect(effet.duree).toBe(Math.min(trouverFiche('neige')?.dureeConseillee ?? 3, 5));
    const final = [t, image, effet].reduce(ajouterElement, p);
    expect(verifierProjet(final).ok).toBe(true);
  });

  it('modifie, supprime et duplique', () => {
    let p = projet([texte('a', 1, 2)]);
    p = modifierElement(p, 'a', { couleur: '#FF0000', piste: undefined });
    expect(trouverElement(p, 'a')).toMatchObject({ couleur: '#FF0000' });
    expect(trouverElement(p, 'a')).not.toHaveProperty('piste');
    const copie = dupliquerElement(p, 'a')!;
    expect(copie.id).toBe('a-2');
    expect(trouverElement(copie.projet, 'a-2')).toMatchObject({ debut: 3, duree: 2, couleur: '#FF0000' });
    expect(dupliquerElement(p, 'zzz')).toBeNull();
    expect(supprimerElement(copie.projet, 'a').elements?.map((e) => e.id)).toEqual(['a-2']);
  });

  it('ne modifie jamais le projet d’origine (indispensable pour annuler)', () => {
    const p = projet([texte('a')]);
    const copie = structuredClone(p);
    deplacerElement(p, 'a', 3, 2);
    modifierElement(p, 'a', { texte: 'x' });
    changerDuree(p, 1);
    expect(p).toEqual(copie);
  });

  it('déplace sans sortir de la vidéo', () => {
    const p = projet([texte('a', 0, 4)], 10);
    expect(trouverElement(deplacerElement(p, 'a', 8), 'a')).toMatchObject({ debut: 6 });
    expect(trouverElement(deplacerElement(p, 'a', -3, 2.4), 'a')).toMatchObject({ debut: 0, piste: 2 });
  });

  it('redimensionne par les bords avec une durée minimale', () => {
    const p = projet([texte('a', 2, 4)], 10);
    expect(trouverElement(redimensionnerElement(p, 'a', 'fin', 20), 'a')).toMatchObject({ debut: 2, duree: 8 });
    expect(trouverElement(redimensionnerElement(p, 'a', 'fin', 1), 'a')).toMatchObject({ duree: 0.1 });
    expect(trouverElement(redimensionnerElement(p, 'a', 'debut', 1), 'a')).toMatchObject({ debut: 1, duree: 5 });
    expect(trouverElement(redimensionnerElement(p, 'a', 'debut', 9), 'a')).toMatchObject({ debut: 5.9, duree: 0.1 });
  });

  it('donne les repères d’aimantation et les éléments visibles', () => {
    const p = projet([texte('a', 0, 2), texte('b', 3, 2)]);
    expect(reperesAimantation(p, 'a')).toEqual([0, 10, 3, 5]);
    expect(elementsActifs(p, 3.5).map((e) => e.id)).toEqual(['b']);
    expect(elementsActifs(p, 2)).toEqual([]);
  });

  it('raccourcit les éléments quand la durée diminue, sans les supprimer', () => {
    const p = changerDuree(projet([texte('a', 2, 6), texte('b', 9, 1)]), 5);
    expect(p.duree).toBe(5);
    expect(p.elements?.map((e) => [e.debut, e.duree])).toEqual([
      [2, 3],
      [4.9, 0.1],
    ]);
    expect(verifierProjet(p).ok).toBe(true);
  });

  it('nomme les éléments pour la timeline', () => {
    expect(nomCourt(texte('a'))).toBe('Bonjour');
    expect(nomCourt({ ...texte('a'), texte: [{ texte: 'Deux ' }, { texte: 'couleurs' }] })).toBe('Deux couleurs');
    expect(nomCourt({ ...texte('a'), nom: 'Titre' })).toBe('Titre');
    expect(nomCourt({ id: 'i', type: 'image', fichier: 'medias/images/chat.png', debut: 0, duree: 1 })).toBe('chat');
    expect(nomCourt({ id: 'n', type: 'effet', effet: 'neige', debut: 0, duree: 1 })).toBe(trouverFiche('neige')?.nom);
  });
});

describe('ajustements par format', () => {
  const avecAjustement: ElementSaisi = { ...texte('a'), y: 30, parFormat: { paysage: { y: 15 } } };

  it('montre les valeurs du format', () => {
    expect(valeursDansFormat(avecAjustement, 'paysage').y).toBe(15);
    expect(valeursDansFormat(avecAjustement, 'vertical').y).toBe(30);
  });

  it('un changement commun vaut pour tous les formats, sauf un champ déjà ajusté', () => {
    const p = modifierSelonFormat(projet([avecAjustement]), 'a', 'paysage', { x: 20, y: 40 }, false);
    expect(trouverElement(p, 'a')).toMatchObject({ x: 20, y: 30, parFormat: { paysage: { y: 40 } } });
  });

  it('« seulement pour ce format » range le changement dans parFormat', () => {
    const p = modifierSelonFormat(projet([texte('a')]), 'a', 'carre', { taille: 60 }, true);
    expect(trouverElement(p, 'a')).toMatchObject({ parFormat: { carre: { taille: 60 } } });
    expect(trouverElement(p, 'a')).not.toHaveProperty('taille');
    expect(verifierProjet(p).ok).toBe(true);
  });

  it('retirer le dernier ajustement retire parFormat', () => {
    const p = modifierSelonFormat(projet([avecAjustement]), 'a', 'paysage', { y: undefined }, false);
    expect(trouverElement(p, 'a')).not.toHaveProperty('parFormat');
  });
});

describe('formulaires générés', () => {
  const schemaTexte = z.toJSONSchema(schemaElementTexte, { io: 'input', unrepresentable: 'any' }) as SchemaJson;

  it('reconnaît chaque genre de champ du texte', () => {
    const champs = Object.fromEntries(champsDepuisSchema(schemaTexte, ['id']).map((c) => [c.cle, c]));
    expect(champs.id).toBeUndefined();
    expect(champs.type).toBeUndefined(); // constante : pas de champ
    expect(champs.texte.genre).toBe('morceaux');
    expect(champs.couleur).toMatchObject({ genre: 'couleur', defaut: '#FFFFFF' });
    expect(champs.alignement).toMatchObject({ genre: 'choix', options: ['gauche', 'centre', 'droite'] });
    expect(champs.italique.genre).toBe('case');
    expect(champs.graisse).toMatchObject({ genre: 'nombre', min: 100, max: 900, pas: 1 });
    expect(champs.opacite).toMatchObject({ genre: 'nombre', min: 0, max: 1, pas: 0.01 });
    expect(champs.contour).toMatchObject({ genre: 'objet', facultatif: true });
    expect(champs.contour.champs?.map((c) => c.cle)).toEqual(['couleur', 'epaisseur']);
    expect(champs.parFormat).toBeUndefined(); // dictionnaire libre : édité autrement
    expect(champs.mouvements.genre).toBe('liste-objets');
  });

  it('fabrique un formulaire pour chacun des effets', () => {
    for (const f of effetsParFamille().flatMap((g) => g.effets)) {
      const s = z.toJSONSchema(f.reglages, { io: 'input', unrepresentable: 'any' }) as SchemaJson;
      expect(champsDepuisSchema(s).length, f.id).toBe(Object.keys(s.properties ?? {}).length);
    }
  });

  it('libellés, valeurs affichées et valeurs enregistrées', () => {
    expect(libelleDepuisCle('largeurMax')).toBe('Largeur max. (%)');
    expect(libelleDepuisCle('nombreDeFlocons')).toBe('Nombre de flocons');
    const champ = champDepuisSchema('taille', { type: 'number', default: 80 }, false)!;
    expect(valeurAffichee(champ, {})).toBe(80);
    expect(valeurAffichee(champ, { taille: 50 })).toBe(50);
    expect(valeurAEnregistrer(champ, 80)).toBeUndefined();
    expect(valeurAEnregistrer(champ, 81)).toBe(81);
  });

  it('lit les nombres à la française et les borne', () => {
    expect(lireNombre('1,5', {})).toBe(1.5);
    expect(lireNombre(' 12 ', { max: 10 })).toBe(10);
    expect(lireNombre('-3', { min: 0 })).toBe(0);
    expect(lireNombre('', {})).toBeNull();
    expect(lireNombre('abc', {})).toBeNull();
  });
});

describe('choix des effets', () => {
  it('ne propose que des effets valides à chaque emplacement', () => {
    const entrees = effetsPour('entree', 'image');
    expect(entrees.length).toBeGreaterThan(5);
    expect(entrees.some((f) => f.texteSeulement)).toBe(false);
    expect(effetsPour('entree', 'texte').length).toBeGreaterThan(entrees.length);
    for (const f of effetsPour('filtres', 'texte')) expect(f.genre).toBe('filtre');
    // Chaque effet proposé passe la vérification d'un vrai projet.
    for (const f of effetsPour('mouvements', 'texte')) {
      const p = { ...projet([{ ...texte('a'), mouvements: [{ effet: f.id }] }]) };
      expect(verifierProjet(p).ok, f.id).toBe(true);
    }
  });

  it('cherche les effets à poser par nom, description ou mot-clé', () => {
    const tout = effetsParFamille();
    expect(tout.map((g) => g.famille)).toEqual(['superposition', 'element', 'transition', 'camera']);
    const neige = effetsParFamille('NEIGE').flatMap((g) => g.effets.map((f) => f.id));
    expect(neige).toContain('neige');
    expect(effetsParFamille('zzzzzz')).toEqual([]);
  });

  it('le projet par défaut reste valide après schemaProjet', () => {
    expect(schemaProjet.safeParse(projet()).success).toBe(true);
  });
});

describe('petits outils de l’éditeur', () => {
  it('range une valeur sans toucher à l’original', () => {
    const avant = { a: 1, b: 2 };
    expect(avecValeur(avant, 'a', 5)).toEqual({ a: 5, b: 2 });
    expect(avecValeur(avant, 'b', undefined)).toEqual({ a: 1 });
    expect(avant).toEqual({ a: 1, b: 2 });
  });

  it('garde en mémoire les formulaires des effets', () => {
    expect(champsReglages('neige')).toBe(champsReglages('neige'));
    expect(champsReglages('neige').length).toBeGreaterThan(0);
    expect(champsReglages('inconnu')).toEqual([]);
  });

  it('associe les touches aux actions (Ctrl ou Cmd)', () => {
    const t = (key: string, o: { ctrlKey?: boolean; metaKey?: boolean; shiftKey?: boolean } = {}) =>
      actionDeTouche({ key, ctrlKey: false, metaKey: false, shiftKey: false, ...o });
    expect(t('z', { ctrlKey: true })).toBe('annuler');
    expect(t('Z', { metaKey: true, shiftKey: true })).toBe('retablir');
    expect(t('y', { ctrlKey: true })).toBe('retablir');
    expect(t('d', { metaKey: true })).toBe('dupliquer');
    expect(t('Delete')).toBe('supprimer');
    expect(t('Backspace')).toBe('supprimer');
    expect(t(' ')).toBe('lectureOuPause');
    expect(t('Escape')).toBe('deselectionner');
    expect(t('v')).toBe('visionner');
    expect(t('V')).toBe('visionner');
    expect(t('a')).toBeNull();
    expect(t('s', { ctrlKey: true })).toBeNull();
  });
});

describe('visionnage continu', () => {
  it('reprend la lecture si la pause vient d’un saut pendant la lecture', () => {
    expect(reprendreApresSaut({ lisaitAvantPause: true, instantPause: 1000, instantSaut: 1050 })).toBe(true);
    expect(reprendreApresSaut({ lisaitAvantPause: true, instantPause: 1300, instantSaut: 1000 })).toBe(true);
  });
  it('respecte une vraie pause', () => {
    expect(reprendreApresSaut({ lisaitAvantPause: false, instantPause: 1000, instantSaut: 1050 })).toBe(false);
    expect(reprendreApresSaut({ lisaitAvantPause: true, instantPause: 1000, instantSaut: null })).toBe(false);
    expect(reprendreApresSaut({ lisaitAvantPause: true, instantPause: 1000, instantSaut: 5000 })).toBe(false);
  });
});
