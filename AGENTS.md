# Règles pour les agents (Claude, Codex, Copilot…)

Ce fichier dit à tout modèle d'IA qui travaille sur ce dépôt comment s'y prendre.
Lis-le en entier avant de modifier quoi que ce soit, puis lis `docs/ARCHITECTURE.md`.
Tout le code est dans `code/` : les chemins de code ci-dessous y sont relatifs, et les commandes
`npm` se lancent depuis ce dossier.

## Le projet en deux phrases

Un logiciel de montage vidéo simple, généraliste et évolutif pour les vidéos des réseaux sociaux
et du web, dans tous les formats (vertical, paysage, carré, portrait, sur mesure), utilisable pour
n'importe quel projet. Il est publié gratuitement sous licence MIT, sans assistance garantie.
Il s'installe sans Docker (Node.js portable dans le dossier du logiciel, Docker restant en
option dans `docker/`), s'ouvre dans le navigateur (http://localhost:3000) et se pilote
aussi par Claude grâce à un serveur MCP (http://localhost:3000/mcp).

## Règles non négociables

1. **Langue : français partout.** Noms de variables et de fonctions, commentaires, messages
   d'erreur, interface, documentation, messages de commit. Seuls les mots imposés par les
   bibliothèques restent en anglais (`useCurrentFrame`, `express`…).
2. **Un seul langage : TypeScript.** Serveur, moteur Remotion, scripts et tests. Le serveur
   tourne directement avec Node (suppression des types, Node 22.18 ou plus) : importe les
   fichiers locaux avec leur extension `.ts` et n'utilise que la syntaxe « effaçable »
   (pas d'`enum`, pas de `namespace`, pas de propriétés de paramètres dans les constructeurs).
3. **Code écrit pour être lu par un humain.** Son auteur, ou n'importe qui, doit pouvoir le maintenir seul.
   - Chaque fichier commence par un commentaire qui explique son rôle.
   - Chaque fonction exportée a un commentaire `/** … */` qui dit ce qu'elle fait.
   - Des noms parlants plutôt que des abréviations ; des fonctions courtes.
   - Commente le « pourquoi » quand il n'est pas évident, pas le « comment ».
   - Pas d'astuce obscure : la solution la plus simple qui marche.
4. **Tests unitaires obligatoires.** Toute nouvelle fonction de logique (calcul, validation,
   transformation) a ses tests dans `tests/` (Vitest). Sépare la logique pure des effets de
   bord (fichiers, réseau, FFmpeg) pour pouvoir la tester. Avant de proposer un changement :
   `npm run verifier` (vérification des types + tests) doit passer.
5. **Une seule source de vérité.** L'interface et le MCP appellent les mêmes fonctions du
   serveur. Toute nouvelle fonction utile dans l'interface reçoit aussi son outil MCP,
   et inversement.
6. **Documentation à jour dans le même changement.** Si tu ajoutes ou modifies une fonction
   visible, un réglage, un effet, un outil MCP ou une étape d'installation, mets à jour
   `README.md`, `Notice.html`, `docs/INSTALLATION.md`, `docs/ARCHITECTURE.md` ou
   `docs/MAINTENANCE.md` selon le cas. Une nouvelle bibliothèque va aussi dans `docs/LICENCES-TIERS.md`.
7. **Les fichiers de l'utilisateur sont sacrés.** Le dossier de travail (`MONTAGE_DOSSIER`, `/donnees` dans Docker) contient
   ses projets et médias : ne jamais écraser ni supprimer un fichier sans demande explicite.
   Un import ne remplace jamais un fichier existant (`photo (2).png`).
8. **Licences.** Le code est sous licence MIT. N'ajoute que des polices, images, sons ou
   bibliothèques sous licence libre compatible avec un usage commercial (OFL, Apache 2.0, MIT,
   BSD, CC0), et note-les dans `docs/LICENCES-TIERS.md`. Aucune donnée personnelle (nom,
   adresse, chemin d'un ordinateur, identifiant) dans le code, les tests ou la documentation.
9. **Sécurité.** Le logiciel n'écoute que sur ce PC (127.0.0.1). Ne l'expose pas sur internet
   sans authentification. Les noms de fichiers reçus sont toujours nettoyés (`nettoyerNom`).

10. **Effets.** Un effet = un dossier `remotion/effets/<id>/` avec `fiche.ts` (sans JSX) et
    `dessin.tsx`. Chaque réglage a une valeur par défaut et une description. Jamais de
    `Math.random()` (utilise `aleatoire(graine)`). Ne modifie pas les registres à la main :
    `npm run effets`. Voir `docs/MAINTENANCE.md`.
11. **Projets.** Toute écriture d'un projet passe par `serveur/projets.ts`, qui le vérifie et
    sauvegarde la version précédente. Ne jamais écrire un fichier de `projets/` autrement.
12. **Généraliste.** Aucun contenu propre à un projet (noms de personnages, titres d'œuvres,
    liens) dans le code, les effets, les valeurs par défaut ou les exemples : textes neutres
    uniquement. Le contenu d'une vidéo vit dans son projet, pas dans le logiciel.

13. **Tous les formats.** Jamais de pixels en dur : positions en % de la scène, tailles en
    points (petit côté = 1080), dimensions lues dans `largeur` / `hauteur`. Un effet ou un
    élément doit rester juste en vertical comme en paysage (les tests le vérifient).

14. **Fichiers courts, une mission chacun.** Un fichier remplit une seule mission (un panneau,
    un calcul, un crochet React…) et reste aussi concis que possible tout en se lisant facilement.
    Quand un fichier fait deux choses, découpe-le. Tout le style des pages est dans
    `interface/style.css` (jamais de `<style>` dans le HTML) ; le JavaScript d'une page est
    dans son propre fichier (`interface/accueil.js`), pas dans le HTML.

## Où se trouve quoi

| Dossier | Contenu |
| --- | --- |
| `serveur/` | Serveur Express : API de l'interface, médias, export, serveur MCP |
| `remotion/projet/` | Format de projet (`schema.ts`), vérification, composition « Projet » qui joue un projet |
| `remotion/effets/` | Un dossier par effet (`fiche.ts` + `dessin.tsx`) ; registres générés par `npm run effets` |
| `remotion/` | Moteur d'animation : compositions (vidéos), polices |
| `interface/` | Page d'accueil (`index.html` + `accueil.js`, sans framework), éditeur visuel (`editeur.html` + `editeur/`, React en TypeScript, construit par esbuild dans `build/editeur`) et `style.css`, le style de toutes les pages (notice comprise) |
| `polices/catalogue.json` | Liste des polices libres ; les fichiers viennent des paquets `@fontsource` |
| `scripts/` | Scripts lancés à l'installation (copie des polices) et à la construction (préparation du moteur) |
| `tests/` | Tests unitaires Vitest |
| `../docs/` | Installation (`INSTALLATION.md`), architecture, maintenance, licences des composants, publication |
| `installation/` | Scripts d'installation, de démarrage et de mise à jour sans Docker : `installer.sh`, `demarrer.sh`, `mettre-a-jour.sh` (Linux, Mac), `installer.ps1` (Windows), `version-node.txt` ; Node portable dans `installation/node` (ignoré par git) |
| `../Windows/`, `../Mac/`, `../Linux/` | Lanceurs, un dossier par système (`.bat`, `.command`, `.sh`), sans logique : ils appellent `installation/`. Les garder équivalents |
| `../Notice.html` | Notice d'utilisation en HTML (style dans `interface/style.css`, classe `page-notice`) : à mettre à jour quand une fonction visible change |
| `../docker/` | Installation facultative avec Docker : Dockerfile (constructible en amd64 ET arm64), `docker-compose*.yml` et ses propres lanceurs |

## Commandes utiles

```bash
npm install          # dépendances + copie des polices dans public/polices
npm run verifier     # types + tests : à lancer avant chaque commit
npm test             # tests seuls
npm run preparer     # prépare le moteur Remotion (build/moteur) et l'éditeur (build/editeur)
npm run editeur:surveiller  # reconstruit l'éditeur visuel à chaque modification
npm run demarrer     # lance le serveur sur http://localhost:3000
npm run studio       # ouvre Remotion Studio pour mettre au point une composition
npm run effets       # régénère les registres après l'ajout ou le renommage d'un effet
npm run planche      # une image de chaque effet dans donnees/planche-effets (contrôle visuel)
npm run copie-publique -- <dossier>  # copie propre, sans historique, pour publier (docs/PUBLICATION.md)
```

## Façon de travailler

- Suis le plan par étapes décrit dans `docs/ARCHITECTURE.md` (section « Feuille de route »).
- Un changement = une branche + une demande de fusion, avec une description en français.
- Messages de commit en français, au présent : « Ajoute l'effet tampon ».
- En cas de doute sur un besoin, choisis l'option la plus simple et dis-le dans
  la demande de fusion.
