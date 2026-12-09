/**
 * Serveur MCP : permet à Claude de piloter le logiciel (adresse http://localhost:3000/mcp).
 *
 * Chaque outil appelle les mêmes fonctions que l'interface : rien n'est dupliqué.
 * Chaque étape du plan ajoute ses outils ici (projets, textes, effets, modèles, aperçu…).
 */
import fs from 'node:fs';
import type { Express, Request, Response } from 'express';
import { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js';
import { StreamableHTTPServerTransport } from '@modelcontextprotocol/sdk/server/streamableHttp.js';
import type { CallToolResult } from '@modelcontextprotocol/sdk/types.js';
import { z } from 'zod';
import { libelleEncodeur } from './encodage.ts';
import { attendreFin, type Travail } from './export.ts';
import { TAILLE_MAX, nettoyerNom, type Medias, type TypeMedia } from './medias.ts';
import type { Projets } from './projets.ts';
import { decrireEffet, listerFiches, trouverFiche } from '../remotion/effets/registre.ts';
import { LIBELLES_FAMILLES } from '../remotion/effets/types.ts';
import { schemaElement, schemaFond, schemaMusique, type ProjetSaisi } from '../remotion/projet/schema.ts';
import { MODELES_FORMAT, schemaFormat, type Format } from '../remotion/projet/format.ts';
import { problemesEnTexte, verifierProjet } from '../remotion/projet/verifier.ts';

/** Ce dont les outils ont besoin, fourni par serveur/index.ts. */
export type ContexteMcp = {
  version: string;
  etat: () => Promise<unknown>;
  exporterTest: () => Travail;
  medias: Medias;
  fichierPolices: string;
  projets: Projets;
  /** Lance l'export d'un projet enregistré. */
  exporterProjet: (id: string) => Travail;
  /** Calcule une image d'un projet (enregistré ou fourni tel quel) et la renvoie en PNG. */
  apercu: (projet: ProjetSaisi, seconde: number, echelle?: number) => Promise<Buffer>;
  /** Projet de démonstration d'un effet (pour en voir l'aperçu). */
  demonstration: (idEffet: string, duree?: number, format?: Partial<Format>) => ProjetSaisi | null;
  /**
   * Prépare la vidéo d'aperçu d'un effet (calculée une fois puis gardée) et renvoie l'adresse
   * où la regarder dans le navigateur.
   */
  videoEffet: (idEffet: string, format: keyof typeof MODELES_FORMAT) => Promise<string>;
};

type PoliceCatalogue = { nom: string; categorie: string; licence: string; fichiers: { graisse: number; style: string }[] };

/** Réponse texte d'un outil (un objet est mis en forme en JSON lisible). */
const texte = (objet: unknown): CallToolResult => ({
  content: [{ type: 'text', text: typeof objet === 'string' ? objet : JSON.stringify(objet, null, 2) }],
});

/** Réponse d'erreur d'un outil : Claude voit le message et peut corriger sa demande. */
const erreur = (message: string): CallToolResult => ({ ...texte(message), isError: true });

/** Réponse image d'un outil (PNG), avec une courte légende. */
const image = (png: Buffer, legende: string): CallToolResult => ({
  content: [
    { type: 'image', data: png.toString('base64'), mimeType: 'image/png' },
    { type: 'text', text: legende },
  ],
});

/** Exécute une action et transforme une erreur en réponse lisible pour Claude. */
const essayer = async (action: () => Promise<CallToolResult> | CallToolResult): Promise<CallToolResult> => {
  try {
    return await action();
  } catch (e) {
    return erreur((e as Error).message);
  }
};

/** Description du format de projet, renvoyée par l'outil aide_format_projet. */
export const AIDE_FORMAT = `Un projet est un fichier JSON : { nom, serie?, duree (secondes), format, fond, musique?, elements[] }.

FORMAT : { modele, imagesParSeconde, largeur?, hauteur? }. Modèles : ${Object.entries(MODELES_FORMAT)
  .map(([id, m]) => `"${id}" = ${m.largeur} × ${m.hauteur}, ${m.libelle}`)
  .join(' ; ')}. Sur mesure : donner largeur ET hauteur (nombres pairs). 30 images/s par défaut.

UNITÉS, pour que tout s'adapte au format :
- x et y sont en POURCENTAGE : x de 0 (gauche) à 100 (droite), y de 0 (haut) à 100 (bas) ; (50, 50) = centre.
- Les tailles (texte, largeur d'image, épaisseurs, distances) sont en POINTS : le petit côté de la vidéo mesure toujours 1080 points.
  Un texte de 80 points a donc la même taille relative en vertical, en paysage ou en carré.
- largeurMax d'un texte est en % de la largeur de la vidéo.
- Image ou vidéo en plein écran, quel que soit le format : "pleinEcran": true (avec "ajustement": "couvrir" ou "contenir").
Zone sûre conseillée pour le texte : en vertical, x de 10 à 90 et y de 13 à 78 (les boutons des réseaux cachent le bas et la droite) ; dans les autres formats, 5 à 95 %.

Chaque élément : { id, type, debut, duree, piste, x, y, echelle, rotation, opacite, entree?, sortie?, mouvements[], filtres[] }.
- type "texte" : texte (chaîne ou liste de morceaux { texte, couleur }), police, taille, graisse, italique, couleur, alignement, contour, ombre, fond (bandeau).
- type "image" : fichier ("medias/images/…"), largeur, hauteur, ajustement, arrondi, pixelArt.
- type "video" : fichier ("medias/videos/…"), debutDansFichier, vitesse.
- type "effet" : effet (identifiant d'un effet calque ou caméra), reglages.
La piste règle l'ordre d'affichage : plus elle est grande, plus l'élément est devant.
entree / sortie : { effet, duree, reglages } avec un effet d'animation ; mouvements : [{ effet, reglages }] ; filtres : [{ effet, reglages }].
Fond : { type: "couleur", couleur } | { type: "degrade", couleurs[], forme } | { type: "image", fichier, flou, assombrir }.
Musique : { fichier ("medias/musiques/…"), volume, debutDansFichier, fonduEntree, fonduSortie }.
Utilise lister_effets pour connaître les effets et leurs réglages, lister_polices pour les polices, lister_medias pour les fichiers.`;

/** Crée le serveur MCP et déclare ses outils. */
export const creerServeurMcp = (ctx: ContexteMcp): McpServer => {
  const serveur = new McpServer({ name: 'montage-video', version: ctx.version });

  serveur.registerTool(
    'etat_systeme',
    {
      title: 'État du logiciel de montage',
      description: "Donne la version, l'encodeur utilisé (carte graphique NVENC ou processeur) et l'état du dossier de travail.",
      inputSchema: {},
    },
    async () => texte(await ctx.etat()),
  );

  serveur.registerTool(
    'lister_polices',
    {
      title: 'Lister les polices libres',
      description:
        'Liste les polices libres installées, par catégorie (accroche, narration, titre, manga, pixel, machine, manuscrit, interface), avec leurs graisses et styles.',
      inputSchema: { categorie: z.string().optional().describe('Filtrer sur une catégorie, par exemple « accroche ».') },
    },
    async ({ categorie }) => {
      const { categories, polices } = JSON.parse(fs.readFileSync(ctx.fichierPolices, 'utf8')) as {
        categories: Record<string, string>;
        polices: PoliceCatalogue[];
      };
      const liste = polices
        .filter((p) => !categorie || p.categorie === categorie)
        .map((p) => ({ nom: p.nom, categorie: p.categorie, licence: p.licence, variantes: p.fichiers.map((f) => `${f.graisse} ${f.style}`) }));
      return texte({ categories, polices: liste });
    },
  );

  serveur.registerTool(
    'exporter_video_test',
    {
      title: 'Exporter la vidéo de test',
      description: "Exporte la vidéo de test de 5 s (1080 × 1920) dans le dossier exports et attend la fin. Sert à vérifier que le moteur et l'encodage fonctionnent.",
      inputSchema: {},
    },
    async () => {
      const travail = await attendreFin(ctx.exporterTest());
      if (travail.etat === 'erreur') return erreur(`Échec de l'export : ${travail.erreur}`);
      return texte({
        fichier: `exports/${travail.fichier}`,
        encodeur: travail.encodeur ? libelleEncodeur(travail.encodeur) : null,
        duree_secondes: travail.duree,
      });
    },
  );

  serveur.registerTool(
    'importer_media',
    {
      title: 'Importer une photo, une musique ou une vidéo',
      description:
        "Ajoute un fichier à la bibliothèque (dossier medias). Donne soit une adresse web (url), soit le contenu encodé en base64 (contenu_base64) avec un nom. Le type (images, musiques, videos) est déduit de l'extension. Formats : png, jpg, webp, gif, mp3, wav, ogg, m4a, aac, flac, mp4, mov, webm, mkv.",
      inputSchema: {
        url: z.string().url().optional().describe('Adresse web du fichier à télécharger.'),
        contenu_base64: z.string().optional().describe('Contenu du fichier encodé en base64.'),
        nom: z.string().optional().describe('Nom du fichier avec son extension, par exemple « portrait.png ». Obligatoire avec contenu_base64.'),
      },
    },
    async ({ url, contenu_base64, nom }) => {
      try {
        let contenu: Buffer;
        let nomFinal = nom;
        if (url) {
          const r = await fetch(url);
          if (!r.ok) throw new Error(`Téléchargement impossible (code ${r.status}).`);
          if (Number(r.headers.get('content-length') || 0) > TAILLE_MAX) throw new Error('Fichier trop gros (1 Go au plus).');
          contenu = Buffer.from(await r.arrayBuffer());
          nomFinal ??= nettoyerNom(decodeURIComponent(new URL(url).pathname.split('/').pop() || ''));
        } else if (contenu_base64) {
          if (!nom) throw new Error('Donne un nom de fichier avec son extension.');
          contenu = Buffer.from(contenu_base64, 'base64');
        } else {
          throw new Error('Donne une url ou un contenu_base64.');
        }
        return texte(ctx.medias.enregistrer(nomFinal, contenu));
      } catch (e) {
        return erreur(`Import impossible : ${(e as Error).message}`);
      }
    },
  );

  serveur.registerTool(
    'lister_medias',
    {
      title: 'Lister la bibliothèque de médias',
      description: 'Liste les photos, musiques et vidéos importées, des plus récentes aux plus anciennes.',
      inputSchema: { type: z.enum(['images', 'musiques', 'videos']).optional().describe('Filtrer sur un type.') },
    },
    async ({ type }) => texte(ctx.medias.lister(type as TypeMedia | undefined)),
  );

  // ───────────── Effets ─────────────

  serveur.registerTool(
    'lister_effets',
    {
      title: 'Lister les effets',
      description:
        "Liste les effets disponibles (animations d'entrée et de sortie, mouvements, texte, filtres, superpositions, éléments graphiques, transitions, caméra). Sans « details », renvoie un résumé ; avec « details », les réglages complets (JSON Schema) de chaque effet listé.",
      inputSchema: {
        famille: z.enum(Object.keys(LIBELLES_FAMILLES) as [string, ...string[]]).optional().describe('Filtrer sur une famille.'),
        recherche: z.string().optional().describe('Mot à chercher dans le nom, la description ou les mots-clés (ex. « manga »).'),
        details: z.boolean().optional().describe('Inclure les réglages complets de chaque effet.'),
      },
    },
    async ({ famille, recherche, details }) => {
      const mot = recherche?.toLowerCase();
      const fiches = listerFiches(famille).filter(
        (f) => !mot || [f.id, f.nom, f.description, ...(f.motsCles ?? [])].some((t) => t.toLowerCase().includes(mot)),
      );
      return texte({
        familles: LIBELLES_FAMILLES,
        nombre: fiches.length,
        effets: fiches.map((f) => (details ? decrireEffet(f) : { id: f.id, nom: f.nom, famille: f.famille, genre: f.genre, description: f.description })),
      });
    },
  );

  serveur.registerTool(
    'decrire_effet',
    {
      title: "Décrire un effet",
      description: "Donne tout sur un effet : où l'utiliser (genre, usages) et ses réglages avec leurs valeurs par défaut.",
      inputSchema: { effet: z.string().describe('Identifiant, par exemple « pop » ou « transition-iris ».') },
    },
    async ({ effet }) => {
      const fiche = trouverFiche(effet);
      return fiche ? texte(decrireEffet(fiche)) : erreur(`Effet inconnu : « ${effet} ». Utilise lister_effets.`);
    },
  );

  serveur.registerTool(
    'apercu_effet',
    {
      title: "Voir un effet",
      description: "Renvoie une image d'un effet appliqué à un texte et une image de démonstration, au moment choisi (0 = début, 1 = fin).",
      inputSchema: {
        effet: z.string(),
        moment: z.number().min(0).max(1).optional().describe("Avancement dans l'effet, de 0 à 1 (0,5 par défaut)."),
        format: z.enum(Object.keys(MODELES_FORMAT) as [keyof typeof MODELES_FORMAT]).optional().describe('Format de la démonstration (vertical par défaut).'),
      },
    },
    async ({ effet, moment, format }) =>
      essayer(async () => {
        const projet = ctx.demonstration(effet, undefined, format ? { modele: format } : undefined);
        if (!projet) return erreur(`Effet inconnu : « ${effet} ».`);
        const png = await ctx.apercu(projet, projet.duree * (moment ?? 0.5), 0.4);
        return image(png, `Effet « ${effet} » à ${Math.round((moment ?? 0.5) * 100)} %.`);
      }),
  );

  serveur.registerTool(
    'video_effet',
    {
      title: "Vidéo d'un effet",
      description:
        "Prépare une vidéo de quelques secondes qui montre l'effet en mouvement (le nom de l'effet sur un texte et une image de démonstration) et renvoie l'adresse où la regarder. Le premier calcul prend quelques secondes, ensuite la vidéo est gardée. C'est la même vidéo que celle de la bibliothèque d'effets de l'éditeur.",
      inputSchema: {
        effet: z.string(),
        format: z.enum(Object.keys(MODELES_FORMAT) as [keyof typeof MODELES_FORMAT]).optional().describe('Format de la démonstration (vertical par défaut).'),
      },
    },
    async ({ effet, format }) =>
      essayer(async () => {
        if (!trouverFiche(effet)) return erreur(`Effet inconnu : « ${effet} ».`);
        return texte(`Vidéo de l'effet « ${effet} » prête : ${await ctx.videoEffet(effet, format ?? 'vertical')}`);
      }),
  );

  // ───────────── Projets ─────────────

  serveur.registerTool(
    'aide_format_projet',
    {
      title: 'Format des projets',
      description: "Explique le format d'un projet de vidéo (éléments, coordonnées, pistes, effets). À lire avant de créer un projet.",
      inputSchema: {},
    },
    async () => texte(AIDE_FORMAT),
  );

  serveur.registerTool(
    'lister_projets',
    {
      title: 'Lister les projets',
      description: 'Liste les projets de vidéo enregistrés, du plus récemment modifié au plus ancien.',
      inputSchema: {},
    },
    async () => texte(ctx.projets.lister()),
  );

  serveur.registerTool(
    'lire_projet',
    {
      title: 'Lire un projet',
      description: 'Renvoie le contenu complet (JSON) d’un projet.',
      inputSchema: { projet: z.string().describe('Identifiant du projet (voir lister_projets).') },
    },
    async ({ projet }) => essayer(() => texte(ctx.projets.lire(projet))),
  );

  serveur.registerTool(
    'creer_projet',
    {
      title: 'Créer un projet',
      description:
        "Crée un nouveau projet de vidéo. Donne au moins un nom et une durée ; les éléments peuvent être ajoutés tout de suite ou plus tard avec ajouter_element. Le projet est vérifié avant d'être enregistré. Voir aide_format_projet.",
      inputSchema: {
        nom: z.string().min(1),
        duree: z.number().positive().max(600).describe('Durée de la vidéo en secondes (15 pour un short).'),
        serie: z.string().optional(),
        format: schemaFormat.optional().describe('Format de la vidéo ; vertical 1080 × 1920 par défaut.'),
        fond: schemaFond.optional(),
        musique: schemaMusique.optional(),
        elements: z.array(z.record(z.string(), z.unknown())).optional().describe('Éléments (voir aide_format_projet).'),
      },
    },
    async (donnees) =>
      essayer(() => {
        const { id, projet } = ctx.projets.creer(donnees as ProjetSaisi);
        return texte({ id, message: `Projet « ${projet.nom} » créé.`, elements: projet.elements?.length ?? 0 });
      }),
  );

  serveur.registerTool(
    'remplacer_projet',
    {
      title: 'Remplacer un projet',
      description: "Remplace tout le contenu d'un projet par le JSON donné (l'ancienne version est sauvegardée). Pratique pour de grosses modifications.",
      inputSchema: { projet: z.string(), contenu: z.record(z.string(), z.unknown()).describe('Projet complet.') },
    },
    async ({ projet, contenu }) =>
      essayer(() => {
        ctx.projets.enregistrer(projet, contenu as ProjetSaisi);
        return texte(`Projet « ${projet} » enregistré.`);
      }),
  );

  serveur.registerTool(
    'modifier_projet',
    {
      title: 'Modifier les réglages du projet',
      description:
        'Change le nom, la série, la durée, le format, le fond ou la musique d’un projet. « musique: null » retire la musique. Changer de format garde la mise en page : les positions sont en % et les tailles s’adaptent.',
      inputSchema: {
        projet: z.string(),
        nom: z.string().min(1).optional(),
        serie: z.string().optional(),
        duree: z.number().positive().max(600).optional(),
        format: schemaFormat.optional(),
        fond: schemaFond.optional(),
        musique: schemaMusique.nullable().optional(),
      },
    },
    async ({ projet, musique, ...changements }) =>
      essayer(() => {
        ctx.projets.modifier(projet, (p) => {
          const suivant: ProjetSaisi = { ...p, ...Object.fromEntries(Object.entries(changements).filter(([, v]) => v !== undefined)) };
          if (musique === null) delete suivant.musique;
          else if (musique) suivant.musique = musique;
          return suivant;
        });
        return texte(`Projet « ${projet} » modifié.`);
      }),
  );

  serveur.registerTool(
    'ajouter_element',
    {
      title: 'Ajouter un élément',
      description:
        "Ajoute un élément (texte, image, vidéo ou effet) à un projet. Exemple : { id: 'titre', type: 'texte', texte: 'POV', debut: 0, duree: 3, y: 500, entree: { effet: 'pop' } }.",
      inputSchema: { projet: z.string(), element: z.record(z.string(), z.unknown()).describe('Élément (voir aide_format_projet).') },
    },
    async ({ projet, element }) =>
      essayer(() => {
        const forme = schemaElement.safeParse(element);
        if (!forme.success) {
          return erreur(`Élément invalide :\n${problemesEnTexte(forme.error.issues.map((i) => ({ chemin: i.path.join('.') || '(élément)', message: i.message })))}`);
        }
        ctx.projets.ajouterElement(projet, element as never);
        return texte(`Élément « ${String(element.id)} » ajouté.`);
      }),
  );

  serveur.registerTool(
    'modifier_element',
    {
      title: 'Modifier un élément',
      description: "Change certains champs d'un élément ; les champs non donnés restent inchangés. Exemple : { texte: 'Nouveau texte', couleur: '#E8B64C' }.",
      inputSchema: {
        projet: z.string(),
        element: z.string().describe("Identifiant de l'élément."),
        changements: z.record(z.string(), z.unknown()),
      },
    },
    async ({ projet, element, changements }) =>
      essayer(() => {
        ctx.projets.modifierElement(projet, element, changements);
        return texte(`Élément « ${element} » modifié.`);
      }),
  );

  serveur.registerTool(
    'supprimer_element',
    {
      title: 'Supprimer un élément',
      description: "Retire un élément d'un projet (l'ancienne version du projet est sauvegardée).",
      inputSchema: { projet: z.string(), element: z.string() },
    },
    async ({ projet, element }) =>
      essayer(() => {
        ctx.projets.supprimerElement(projet, element);
        return texte(`Élément « ${element} » supprimé.`);
      }),
  );

  serveur.registerTool(
    'verifier_projet',
    {
      title: 'Vérifier un projet',
      description: 'Vérifie un projet enregistré : format, effets et médias manquants.',
      inputSchema: { projet: z.string() },
    },
    async ({ projet }) =>
      essayer(() => {
        const r = verifierProjet(ctx.projets.lire(projet));
        if (!r.ok) return erreur(problemesEnTexte(r.problemes));
        const manquants = ctx.projets.mediasManquants(r.projet);
        return manquants.length ? erreur(`Médias introuvables : ${manquants.join(', ')}`) : texte('Projet valide, tous les médias sont présents.');
      }),
  );

  serveur.registerTool(
    'apercu_image',
    {
      title: "Voir une image du projet",
      description: "Renvoie l'image de la vidéo à une seconde donnée (en réduction), pour vérifier la mise en page avant d'exporter.",
      inputSchema: {
        projet: z.string(),
        seconde: z.number().min(0).describe('Moment à montrer, en secondes.'),
        grand: z.boolean().optional().describe('Image à 50 % de la taille réelle au lieu de 40 %.'),
      },
    },
    async ({ projet, seconde, grand }) =>
      essayer(async () => {
        const png = await ctx.apercu(ctx.projets.lire(projet), seconde, grand ? 0.5 : 0.4);
        return image(png, `Projet « ${projet} » à ${seconde} s.`);
      }),
  );

  serveur.registerTool(
    'exporter_projet',
    {
      title: 'Exporter un projet en MP4',
      description: "Exporte la vidéo (dans son format, avec sa musique) dans le dossier exports et attend la fin. Compter environ une à deux minutes pour 15 s.",
      inputSchema: { projet: z.string() },
    },
    async ({ projet }) =>
      essayer(async () => {
        const travail = await attendreFin(ctx.exporterProjet(projet));
        if (travail.etat === 'erreur') return erreur(`Échec de l'export : ${travail.erreur}`);
        return texte({
          fichier: `exports/${travail.fichier}`,
          encodeur: travail.encodeur ? libelleEncodeur(travail.encodeur) : null,
          duree_secondes: travail.duree,
        });
      }),
  );

  return serveur;
};

/** Vrai si l'en-tête Origin est absent ou désigne ce PC (protection contre le « DNS rebinding »). */
export const origineAutorisee = (origine: string | undefined): boolean =>
  !origine || /^https?:\/\/(localhost|127\.0\.0\.1)(:\d+)?$/.test(origine);

/** Branche le serveur MCP sur l'application, en mode sans session (une requête = un échange). */
export const brancherMcp = (app: Express, ctx: ContexteMcp): void => {
  app.post('/mcp', async (req: Request, res: Response) => {
    if (!origineAutorisee(req.headers.origin)) {
      res.status(403).json({ erreur: 'Origine refusée.' });
      return;
    }
    const serveur = creerServeurMcp(ctx);
    const transport = new StreamableHTTPServerTransport({ sessionIdGenerator: undefined });
    res.on('close', () => {
      void transport.close();
      void serveur.close();
    });
    try {
      await serveur.connect(transport);
      await transport.handleRequest(req, res, req.body);
    } catch (e) {
      console.error('Erreur MCP :', e);
      if (!res.headersSent) res.status(500).json({ jsonrpc: '2.0', error: { code: -32603, message: 'Erreur interne' }, id: null });
    }
  });
  const nonPermis = (_req: Request, res: Response) => {
    res.status(405).json({ jsonrpc: '2.0', error: { code: -32000, message: 'Méthode non permise.' }, id: null });
  };
  app.get('/mcp', nonPermis);
  app.delete('/mcp', nonPermis);
};
