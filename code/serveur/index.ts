// Serveur de l'application : sert l'interface, gère les projets et les médias, lance les aperçus et les exports.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import express from 'express';
import { detecterEncodeur } from './encodage.ts';
import { calculerApercu, lancerExport, lireTravail } from './export.ts';
import { brancherMcp } from './mcp.ts';
import { ouvrirNavigateur } from './navigateur.ts';
import { creerVideosEffets } from './videos-effets.ts';
import { creerMedias, TAILLE_MAX, type TypeMedia } from './medias.ts';
import { ErreurProjet, creerProjets } from './projets.ts';
import { creerAnnonces } from './annonces.ts';
import { dossierExports, dossierTravail } from './dossiers.ts';
import { decrireEffet, listerFiches } from '../remotion/effets/registre.ts';
import { projetDemonstration } from '../remotion/projet/demonstration.ts';
import { MODELES_FORMAT, type ModeleFormat } from '../remotion/projet/format.ts';
import type { ProjetSaisi } from '../remotion/projet/schema.ts';
import { problemesEnTexte, verifierProjet } from '../remotion/projet/verifier.ts';

const racine = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const PORT = Number(process.env.PORT || 3000);
// Adresse d'écoute : seulement cet ordinateur. Docker la règle à 0.0.0.0 À L'INTÉRIEUR du
// conteneur, dont le port n'est lui-même ouvert que sur 127.0.0.1 (docker-compose.yml).
const HOTE = process.env.HOTE || '127.0.0.1';
// Dossier de travail (projets, médias) et dossier des exports : voir dossiers.ts.
const DONNEES = dossierTravail(process.env, racine);
const EXPORTS = dossierExports(process.env, racine);
const MOTEUR = path.join(racine, 'build/moteur');
const SOUS_DOSSIERS = ['projets', 'medias', 'effets-perso'];
const version = JSON.parse(fs.readFileSync(path.join(racine, 'package.json'), 'utf8')).version;

for (const d of SOUS_DOSSIERS) fs.mkdirSync(path.join(DONNEES, d), { recursive: true });
fs.mkdirSync(EXPORTS, { recursive: true });

if (!fs.existsSync(path.join(MOTEUR, 'index.html'))) {
  console.error('Le moteur n\'est pas préparé. Lance l\'installation (Windows/Installer.bat, Linux/installer.sh ou Mac/Installer.command), ou « npm run preparer ».');
  process.exit(1);
}

process.on('unhandledRejection', (e) => console.error('Erreur non gérée :', e));

const app = express();
app.use(express.json({ limit: '20mb' }));
app.use(express.static(path.join(racine, 'interface')));
// La notice d'utilisation est à la racine du logiciel (parent de « code ») ; elle charge le style
// par un chemin relatif, prévu pour s'ouvrir aussi directement depuis le dossier.
app.get('/notice.html', (_req, res) => res.sendFile(path.join(racine, '..', 'Notice.html')));
app.get('/code/interface/style.css', (_req, res) => res.sendFile(path.join(racine, 'interface', 'style.css')));
// L'éditeur visuel, construit par « npm run editeur » (voir scripts/construire-editeur.ts).
app.use('/editeur-js', express.static(path.join(racine, 'build/editeur')));
app.use('/polices', express.static(path.join(racine, 'public/polices')));
app.use('/exports', express.static(EXPORTS));
app.use('/medias', express.static(path.join(DONNEES, 'medias')));

/** Changements annoncés à l'éditeur ouvert (projet modifié par Claude, média importé…). */
const annonces = creerAnnonces();
const medias = creerMedias(path.join(DONNEES, 'medias'), () => annonces.publier({ type: 'medias' }));
const projets = creerProjets(path.join(DONNEES, 'projets'), DONNEES, (id, auteur) => annonces.publier({ type: 'projet', id, auteur }));

/** Adresse à laquelle le moteur de rendu (dans le même conteneur) va chercher les médias. */
const BASE_MEDIAS = `http://localhost:${PORT}/`;

/** Vidéos d'aperçu des effets, gardées dans le dossier de travail (voir videos-effets.ts). */
const videosEffets = creerVideosEffets({ moteur: MOTEUR, dossier: path.join(DONNEES, '.cache', 'videos-effets'), baseMedias: BASE_MEDIAS });

/** Format demandé dans l'adresse (vertical si absent ou inconnu). */
const lireModele = (valeur: unknown): ModeleFormat => (typeof valeur === 'string' && valeur in MODELES_FORMAT ? (valeur as ModeleFormat) : 'vertical');

/** Vérifie un projet et lève une erreur lisible s'il est invalide. */
const projetValide = (projet: ProjetSaisi) => {
  const r = verifierProjet(projet);
  if (!r.ok) throw new ErreurProjet(`Projet invalide :\n${problemesEnTexte(r.problemes)}`);
  return r.projet;
};

/** Image d'un projet à une seconde donnée, en PNG. */
const apercu = (projet: ProjetSaisi, seconde: number, echelle = 0.5) => {
  projetValide(projet);
  return calculerApercu({ moteur: MOTEUR, composition: 'Projet', inputProps: { projet, baseMedias: BASE_MEDIAS }, seconde, echelle });
};

/** Lance l'export d'un projet enregistré (musique ajoutée par FFmpeg). */
const exporterProjet = (id: string) => {
  const projet = projets.lire(id);
  const complet = projetValide(projet);
  const manquants = projets.mediasManquants(complet);
  if (manquants.length) throw new ErreurProjet(`Médias introuvables : ${manquants.join(', ')}`);
  const m = complet.musique;
  return lancerExport({
    moteur: MOTEUR,
    dossierExports: EXPORTS,
    composition: 'Projet',
    inputProps: { projet, baseMedias: BASE_MEDIAS },
    nomFichier: id,
    musique: m
      ? { fichier: path.join(DONNEES, m.fichier), volume: m.volume, debutDansFichier: m.debutDansFichier, fonduEntree: m.fonduEntree, fonduSortie: m.fonduSortie }
      : null,
  });
};

/** Envoie une erreur : 400 si c'est une erreur de saisie (message lisible), 500 sinon. */
const repondreErreur = (res: express.Response, e: unknown) => {
  const lisible = e instanceof ErreurProjet;
  if (!lisible) console.error(e);
  res.status(lisible ? 400 : 500).json({ erreur: (e as Error).message });
};

// Import d'un fichier depuis l'interface : le corps de la requête est le fichier lui-même.
app.put('/api/medias', express.raw({ type: () => true, limit: TAILLE_MAX }), (req, res) => {
  try {
    res.status(201).json(medias.enregistrer(req.query.nom, req.body));
  } catch (e) {
    res.status(400).json({ erreur: (e as Error).message });
  }
});

app.get('/api/medias', (req, res) => res.json(medias.lister(req.query.type as TypeMedia | undefined)));

const etat = async () => {
  const gpu = await detecterEncodeur();
  let ecriture = false;
  try {
    const essai = path.join(DONNEES, 'projets', '.essai-ecriture');
    fs.writeFileSync(essai, 'ok');
    fs.rmSync(essai);
    ecriture = true;
  } catch {}
  return { version, gpu, dossier: { chemin: DONNEES, sousDossiers: SOUS_DOSSIERS, ecriture }, exports: EXPORTS };
};

const exporterTest = () =>
  lancerExport({
    moteur: MOTEUR,
    dossierExports: EXPORTS,
    composition: 'VideoTest',
    nomFichier: 'video-test',
  });

app.get('/api/etat', async (_req, res) => res.json(await etat()));

app.post('/api/export/test', (_req, res) => res.status(202).json(exporterTest()));

// ───── Effets ─────
app.get('/api/effets', (req, res) => res.json(listerFiches(req.query.famille as string | undefined).map(decrireEffet)));

app.get('/api/effets/:id/apercu', async (req, res) => {
  try {
    const modele = req.query.format as string | undefined;
    const projet = projetDemonstration(String(req.params.id), undefined, modele ? { modele: modele as 'vertical' } : undefined);
    if (!projet) return res.status(404).json({ erreur: 'Effet inconnu.' });
    const png = await apercu(projet, projet.duree * Number(req.query.moment ?? 0.5), 0.4);
    res.type('png').send(png);
  } catch (e) {
    repondreErreur(res, e);
  }
});

// Vidéo de quelques secondes qui montre l'effet ; calculée la première fois, puis gardée.
// « ?pret=1 » répond seulement si elle est déjà prête (204 sinon), sans lancer de calcul.
app.get('/api/effets/:id/video', async (req, res) => {
  const id = String(req.params.id);
  const modele = lireModele(req.query.format);
  try {
    if (req.query.pret === '1') {
      const chemin = videosEffets.prete(id, modele);
      return chemin ? res.sendFile(chemin, { dotfiles: 'allow' }) : res.status(204).end();
    }
    // dotfiles : le cache est dans un dossier « .cache », qu'Express refuse de servir par défaut.
    res.sendFile(await videosEffets.obtenir(id, modele), { maxAge: '1h', dotfiles: 'allow' });
  } catch (e) {
    res.status(/inconnu/.test((e as Error).message) ? 404 : 500).json({ erreur: (e as Error).message });
  }
});

// ───── Annonces des changements (flux « server-sent events ») ─────
app.get('/api/evenements', (req, res) => {
  res.writeHead(200, { 'Content-Type': 'text/event-stream', 'Cache-Control': 'no-cache', Connection: 'keep-alive' });
  res.write(': ouvert\n\n');
  const desabonner = annonces.abonner((a) => res.write(`data: ${JSON.stringify(a)}\n\n`));
  // Une ligne vide de temps en temps garde la connexion ouverte.
  const entretien = setInterval(() => res.write(': ...\n\n'), 25_000);
  req.on('close', () => {
    clearInterval(entretien);
    desabonner();
  });
});

// ───── Projets ─────
app.get('/api/projets', (_req, res) => res.json(projets.lister()));

app.post('/api/projets', (req, res) => {
  try {
    res.status(201).json(projets.creer(req.body));
  } catch (e) {
    repondreErreur(res, e);
  }
});

app.get('/api/projets/:id', (req, res) => {
  try {
    res.json(projets.lire(String(req.params.id)));
  } catch (e) {
    repondreErreur(res, e);
  }
});

// « ?auto=1 » : enregistrement automatique de l'éditeur (sauvegardes espacées).
// « ?auteur= » : onglet de l'éditeur qui enregistre (il ignore alors sa propre annonce).
app.put('/api/projets/:id', (req, res) => {
  try {
    const auteur = typeof req.query.auteur === 'string' ? req.query.auteur : undefined;
    res.json(projets.enregistrer(String(req.params.id), req.body, { automatique: req.query.auto === '1', auteur }));
  } catch (e) {
    repondreErreur(res, e);
  }
});

// Aperçu d'une image : GET pour un projet enregistré, POST pour un projet non encore enregistré.
app.get('/api/projets/:id/apercu', async (req, res) => {
  try {
    res.type('png').send(await apercu(projets.lire(String(req.params.id)), Number(req.query.seconde ?? 0)));
  } catch (e) {
    repondreErreur(res, e);
  }
});

app.post('/api/apercu', async (req, res) => {
  try {
    res.type('png').send(await apercu(req.body.projet, Number(req.body.seconde ?? 0)));
  } catch (e) {
    repondreErreur(res, e);
  }
});

app.post('/api/projets/:id/export', (req, res) => {
  try {
    res.status(202).json(exporterProjet(String(req.params.id)));
  } catch (e) {
    repondreErreur(res, e);
  }
});

app.get('/api/export/:id', (req, res) => {
  const travail = lireTravail(String(req.params.id));
  if (!travail) return res.status(404).json({ erreur: 'Export inconnu.' });
  res.json(travail);
});

brancherMcp(app, {
  version,
  etat,
  exporterTest,
  medias,
  fichierPolices: path.join(racine, 'public/polices/polices.json'),
  projets,
  exporterProjet,
  apercu,
  demonstration: projetDemonstration,
  videoEffet: async (id, modele) => {
    await videosEffets.obtenir(id, modele);
    return `http://localhost:${PORT}/api/effets/${encodeURIComponent(id)}/video?format=${modele}`;
  },
});

app.listen(PORT, HOTE, async () => {
  console.log(`Logiciel de montage ${version} prêt : http://localhost:${PORT}`);
  console.log(`Serveur MCP pour Claude : http://localhost:${PORT}/mcp`);
  console.log('Laisse cette fenêtre ouverte pendant que tu travailles ; ferme-la (ou Ctrl + C) pour arrêter.');
  if (process.env.OUVRIR_NAVIGATEUR === '1') ouvrirNavigateur(`http://localhost:${PORT}`);
  const gpu = await detecterEncodeur();
  console.log(`Encodage : ${gpu.encodeur} (${gpu.detail})`);
});
