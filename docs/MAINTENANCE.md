# Maintenance

Guide pratique pour modifier le logiciel ou le réparer.

## Travailler sur le code

Tout le code est dans le dossier `code/` : **les commandes `npm` se lancent depuis ce dossier**
(`cd code`). Prérequis : Node.js 22.18 ou plus récent (ou celui de `code/installation/node`
après une installation : ajoute `code/installation/node/bin`, ou `code\installation\node` sous
Windows, au PATH).
FFmpeg vient avec Remotion.

```bash
npm install          # dépendances + copie des polices
npm run preparer     # prépare le moteur Remotion
npm run demarrer     # http://localhost:3000, dossier de travail code/donnees
npm run editeur:surveiller  # (dans un 2e terminal) reconstruit l'éditeur à chaque modification
npm run verifier     # types + tests, à lancer avant chaque commit
```

Réglages possibles (variables d'environnement) :

| Variable | Valeur par défaut | Rôle |
| --- | --- | --- |
| `PORT` | 3000 | Port de la page web et du MCP |
| `DONNEES` ou `MONTAGE_DOSSIER` | `code/donnees` | Dossier de travail |
| `MONTAGE_EXPORTS` | `exports` à la racine du logiciel (`DONNEES/exports` dans Docker) | Dossier des vidéos exportées (`serveur/dossiers.ts`) |
| `HOTE` | `127.0.0.1` | Adresse d'écoute (`0.0.0.0` seulement dans le conteneur Docker) |
| `OUVRIR_NAVIGATEUR` | (vide) | `1` : ouvre la page au démarrage (lanceurs) |
| `ENCODEUR` | `auto` | `cpu` pour ne jamais utiliser l'encodeur matériel (NVENC, VideoToolbox) |
| `CONCURRENCE` | Images calculées en même temps pendant un export (vide = automatique ; 3 conseillé sur un Mac 16 Go) |
| `FFMPEG` | celui de Remotion | Chemin d'un autre FFmpeg |
| `NAVIGATEUR` | (vide) | Chemin d'un navigateur Chrome à utiliser à la place de celui de Remotion |

## Modifier l'éditeur visuel

Le code est dans `interface/editeur/` (voir `docs/ARCHITECTURE.md`, « L'éditeur visuel »).
Lance `npm run editeur:surveiller` puis recharge la page après chaque modification.

- Un calcul (position, durée, aimantation…) va dans `interface/editeur/logique/`, avec ses
  tests dans `tests/editeur-logique.test.ts`. Les composants React ne font qu'afficher et
  appeler ces fonctions.
- Un nouveau réglage d'élément ou d'effet n'a pas besoin de code dans l'éditeur : il suffit de
  l'ajouter au schéma zod, avec une valeur par défaut et une description (affichée en info-bulle).
  Pour un libellé plus joli, complète `LIBELLES` dans `logique/formulaire.ts`.
- Tout le style est dans `interface/style.css` (règles préfixées par `.page-editeur` ou
  `.page-accueil`). Un composant = un fichier, une mission (règle 14 d'AGENTS.md).

## Ajouter un effet

1. Copie le dossier d'un effet proche dans `remotion/effets/<nouvel-identifiant>/`
   (identifiant en minuscules avec tirets, par exemple `pluie-de-cendres`).
2. Dans `fiche.ts` : change `id` (identique au nom du dossier), `nom`, `description`, la
   `famille` et les réglages. Donne une valeur par défaut à **chaque** réglage et une
   description courte avec `.describe(...)` : c'est ce que Claude lit pour s'en servir.
3. Dans `dessin.tsx` : écris l'effet. Il doit marcher dans tous les formats : positions en
   pourcentage (un centre = `x / 100 * largeur`), tailles en points, et jamais de 1080 ou 1920
   écrit en dur (utilise `largeur` et `hauteur`, reçus en propriétés). Pour du hasard, utilise `aleatoire(graine)` de
   `outils.ts`, jamais `Math.random()`. Pour une transition, `couverture(p)` donne la part
   d'écran couverte (0 → 1 → 0).
4. `npm run effets` (met à jour les registres), puis `npm run verifier` : les tests
   vérifient automatiquement le nouvel effet.
5. Pour le voir : `npm run preparer`, puis `npm run planche -- donnees/planche <identifiant>`
   (ajoute `--format=paysage` pour le voir en 16:9),
   ou `npm run studio` en mettant l'effet dans `remotion/projet/exemple.ts`.

## Ajouter une police

1. Vérifie qu'elle existe sur [Fontsource](https://fontsource.org) et que sa licence est OFL ou Apache 2.0.
2. `npm install @fontsource/<id>`
3. Ajoute une entrée dans `polices/catalogue.json` (id, nom, catégorie, licence, graisses, styles).
4. `npm run polices`, puis `npm run verifier` (un test vérifie la cohérence avec package.json).

## Ajouter un outil MCP

1. Écris la fonction dans le module du serveur concerné (testable sans MCP).
2. Déclare l'outil dans `serveur/mcp.ts` avec `registerTool` : un nom en français avec des
   tirets bas, une description claire (Claude la lit pour savoir quand l'utiliser) et un
   schéma `zod` décrivant chaque paramètre.
3. Ajoute un test dans `tests/mcp.test.ts` et mets à jour le tableau des outils dans `README.md`.

## Ajouter une composition (un nouveau type de vidéo)

1. Crée `remotion/compositions/MaComposition.tsx` (voir `VideoTest.tsx` comme modèle).
2. Déclare-la dans `remotion/Racine.tsx` avec son identifiant, sa durée et `{...FORMAT}`.
3. Mets-la au point avec `npm run studio`.

## Publier une nouvelle version

La version publique est une copie sans historique : voir [PUBLICATION.md](PUBLICATION.md)
(`npm run copie-publique`).

## Dépannage

Les problèmes courants (Docker, carte graphique, ports, Mac, Ubuntu, projets abîmés) sont
traités dans [INSTALLATION.md](INSTALLATION.md#dépannage).
