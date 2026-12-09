# Publier le logiciel

Le logiciel est partagé gratuitement, sous [licence MIT](../LICENSE), **sans assistance
garantie**. Cette page explique comment le rendre public sans y laisser de données
personnelles.

## Pourquoi une copie propre

L'historique Git de ce dépôt privé contient, pour chaque modification, le nom et l'adresse
e-mail de son auteur, ainsi que des liens vers des sessions de travail privées. Rendre ce dépôt
public publierait tout cela. On publie donc une **copie sans historique**, dans un **nouveau
dépôt**.

## Étapes

1. **Fusionner** toutes les demandes de fusion en cours, puis récupérer la dernière version
   (`git pull`).
2. **Fabriquer la copie** (rien n'est publié à cette étape) :

   ```bash
   cd code
   npm run copie-publique -- ../../Montage-public --adresse=https://github.com/<compte>/<nouveau-depot>
   ```

   Le script copie uniquement les fichiers suivis par Git (jamais `.env`, ni le dossier de
   travail, ni `node_modules`), remplace l'adresse du dépôt privé par celle du dépôt public,
   puis signale tout passage qui ressemble à une donnée personnelle (adresse e-mail, lien privé,
   chemin d'un dossier personnel, nom d'ordinateur, jeton secret). Corrige chaque alerte dans
   le dépôt privé, puis recommence avec un dossier vide.
3. **Protéger ton adresse e-mail** sur GitHub : *Settings > Emails*, coche **Keep my email
   addresses private**, et note l'adresse `…@users.noreply.github.com` affichée. Dans la copie :

   ```bash
   cd ../Montage-public
   git init -b main
   git config user.name "Ton nom public"
   git config user.email "<ton identifiant>@users.noreply.github.com"
   git add -A
   git commit -m "Première version publique"
   ```

4. **Créer le dépôt public** sur GitHub (*New repository*, **Public**, sans README ni licence :
   ils sont déjà dans la copie), puis :

   ```bash
   git remote add origin https://github.com/<compte>/<nouveau-depot>.git
   git push -u origin main
   ```

5. **Régler le dépôt public** (page du dépôt, *Settings*) : dans *General > Features*, décoche
   **Issues** et **Discussions** si tu ne veux recevoir aucune demande ; ajoute une description
   courte, par exemple « Logiciel de montage vidéo local, piloté par Claude (MCP). Partage
   gratuit, sans assistance. »
6. **Vérifier** depuis un autre ordinateur ou une session privée du navigateur : la page
   affiche le README, et [INSTALLATION.md](INSTALLATION.md) suffit pour installer le logiciel.

## Mettre à jour la version publique

Le dépôt privé reste l'endroit où l'on travaille. Pour publier une nouvelle version : refais
l'étape 2 dans un dossier vide, remplace le contenu de la copie publique par ce dossier (en
gardant son dossier `.git`), puis `git add -A`, `git commit -m "Version du …"` et `git push`.

## Ce qu'il ne faut jamais publier

- le fichier `.env` et le dossier de travail (`Documents/Montage`) : chemins, projets, médias ;
- les dossiers `code/installation/node`, `code/node_modules` ou une image Docker construite : ils contiennent
  des composants tiers (Node.js, Remotion et son FFmpeg) que chacun doit télécharger lui-même
  (voir [LICENCES-TIERS.md](LICENCES-TIERS.md)) ;
- des médias (images, musiques) sans en avoir les droits de diffusion.
