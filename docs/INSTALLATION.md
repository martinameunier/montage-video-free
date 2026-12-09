# Installation et mise en route

Ce guide explique tout ce qu'il faut pour faire fonctionner le logiciel, sur un ordinateur où rien
n'est encore installé. Il suffit de le suivre dans l'ordre pour ton système : Windows, Ubuntu (ou
une autre distribution Linux) ou Mac.

> Le logiciel est **fourni tel quel, sans garantie ni assistance**. Ce guide et la section
> [Dépannage](#dépannage) couvrent les problèmes courants.

## Sommaire

1. [Ce qu'il faut](#1-ce-quil-faut)
2. [Récupérer le logiciel](#2-récupérer-le-logiciel)
3. [Installer](#3-installer)
4. [Windows](#4-windows)
5. [Ubuntu et Linux](#5-ubuntu-et-linux)
6. [Mac (Apple Silicon)](#6-mac-apple-silicon)
7. [Premier lancement](#7-premier-lancement)
8. [Le dossier de travail](#8-le-dossier-de-travail)
9. [Réglages (fichier .env)](#9-réglages-fichier-env)
10. [Mettre à jour, arrêter, désinstaller](#10-mettre-à-jour-arrêter-désinstaller)
11. [Brancher Claude (MCP)](#11-brancher-claude-mcp)
12. [Dépannage](#dépannage)
13. [Annexe : installation avec Docker](#annexe--installation-avec-docker)
14. [Licences à connaître avant d'utiliser le logiciel](#licences-à-connaître-avant-dutiliser-le-logiciel)

## 1. Ce qu'il faut

Rien à installer à la main : le script d'installation récupère tout ce qui manque (Node.js, le
moteur d'animation, le navigateur de calcul des images, FFmpeg, les polices) **dans le dossier du
logiciel**, sans droits administrateur et sans rien modifier ailleurs sur l'ordinateur.

| | Minimum | Conseillé |
| --- | --- | --- |
| Système | Windows 10 (22H2) ou 11 en 64 bits ; Ubuntu 22.04 ou plus récent ; macOS 14 ou plus récent sur puce Apple (M1 à M4) | |
| Processeur | 4 cœurs | 8 cœurs ou plus |
| Mémoire | 8 Go | 16 Go |
| Disque | 2 Go libres (logiciel) + la place de tes médias et vidéos | SSD |
| Carte graphique | Aucune obligatoire | NVIDIA (série GTX 16, RTX ou plus récente) : exports plus rapides |
| Internet | Pour l'installation et les mises à jour (environ 700 Mo à télécharger la première fois) | Le logiciel fonctionne ensuite hors ligne |
| Navigateur | Chrome, Edge, Firefox ou Safari récent | Chrome ou Edge |

Le logiciel n'écoute que sur ton ordinateur (`127.0.0.1`) : personne d'autre ne peut l'ouvrir
depuis le réseau.

## 2. Récupérer le logiciel

Deux façons, au choix :

- **Sans rien installer** : sur la page GitHub du projet, bouton **Code**, puis **Download ZIP**.
  Décompresse le dossier où tu veux (par exemple dans `Documents`). Les mises à jour se font alors
  en téléchargeant de nouveau le ZIP.
- **Avec Git** (mises à jour en un clic) : installe [Git](https://git-scm.com/downloads), puis
  dans un terminal :

  ```bash
  git clone https://github.com/martinameunier/montage-video-free.git
  ```

Évite un dossier synchronisé en permanence (OneDrive, iCloud Drive, Dropbox) pour le logiciel
lui-même : il contient des milliers de petits fichiers. Ton dossier de travail, lui, peut être
synchronisé.

## 3. Installer

Lance **une fois** le fichier d'installation de ton système (détails dans les sections suivantes) :

| Système | Installer | Démarrer | Mettre à jour |
| --- | --- | --- | --- |
| Windows | `Windows/Installer.bat` | `Windows/Demarrer.bat` | `Windows/Mettre-a-jour.bat` |
| Linux | `Linux/installer.sh` | `Linux/demarrer.sh` | `Linux/mettre-a-jour.sh` |
| Mac | `Mac/Installer.command` | `Mac/Demarrer.command` | `Mac/Mettre-a-jour.command` |

Le dossier du logiciel contient :

| Dossier ou fichier | Contenu |
| --- | --- |
| `Windows/`, `Mac/`, `Linux/` | Les fichiers à lancer, un dossier par système |
| `Notice.html` | La notice d'utilisation (double-clic pour l'ouvrir dans le navigateur) |
| `code/` | Le code source du logiciel ; l'installation y range aussi Node.js et les bibliothèques |
| `docs/` | Ce guide et la documentation technique |
| `docker/` | L'installation facultative avec Docker |
| `exports/` | Tes vidéos exportées (créé au premier démarrage) |
| `.env` | Tes réglages, créé à l'installation |

L'installation, qui prend **quelques minutes** la première fois :

1. **Node.js** : utilise celui de l'ordinateur s'il est assez récent (22.18 ou plus). Sinon, elle
   télécharge la version indiquée dans `code/installation/version-node.txt` depuis
   [nodejs.org](https://nodejs.org/), vérifie son empreinte, et la range dans
   `code/installation/node`. Node.js n'est pas installé dans le système.
2. **Les bibliothèques du logiciel** (`npm ci`), dont Remotion et son FFmpeg.
3. **Le navigateur de calcul** (Chrome Headless Shell), téléchargé par Remotion.
4. **La préparation** du moteur, des polices et de l'éditeur.
5. **Le dossier de travail** `Documents/Montage`, noté dans le fichier `.env`.

Si tu oublies d'installer, le script de démarrage lance l'installation tout seul.

## 4. Windows

1. Dans le dossier `Windows`, double-clic sur **`Installer.bat`**. Si Windows affiche « Windows a protégé votre
   ordinateur » : **Informations complémentaires**, puis **Exécuter quand même**.
2. Une fois « Installation terminée » affiché, double-clic sur **`Demarrer.bat`**.

**Carte graphique NVIDIA (facultatif)** : installe le dernier pilote **Game Ready** ou **Studio**
depuis l'application NVIDIA ou [nvidia.com/drivers](https://www.nvidia.com/drivers). Les cartes
RTX série 50 demandent un pilote 570 ou plus récent. Rien d'autre à faire : le logiciel détecte
la carte et encode avec NVENC. Sans elle, l'export passe par le processeur.

## 5. Ubuntu et Linux

Les commandes sont données pour Ubuntu ; elles s'adaptent facilement à Debian, Linux Mint ou
Pop!_OS. Dans un terminal, depuis le dossier du logiciel :

```bash
chmod +x Linux/*.sh code/installation/*.sh   # une seule fois, utile après un téléchargement en ZIP
./Linux/installer.sh
./Linux/demarrer.sh
```

`./Linux/installer-raccourci.sh` (facultatif) ajoute « Logiciel de montage » au menu des applications.

**Bibliothèques du navigateur de calcul** : une installation de bureau d'Ubuntu les a déjà. Sur
une installation minimale, si l'export échoue en parlant d'une bibliothèque `.so` manquante :

```bash
sudo apt install libnss3 libgbm1 libasound2t64   # libasound2 avant Ubuntu 24.04
```

**Carte graphique NVIDIA (facultatif)** : installe le pilote propriétaire puis redémarre
(`sudo ubuntu-drivers install`). La commande `nvidia-smi` doit afficher ta carte. Les RTX
série 50 demandent un pilote 570 ou plus récent. Le logiciel encode alors avec NVENC.

## 6. Mac (Apple Silicon)

1. Dans le dossier `Mac`, double-clic sur **`Installer.command`**. La première fois, macOS peut refuser d'ouvrir un
   fichier téléchargé : clic droit sur le fichier, **Ouvrir**, puis **Ouvrir** de nouveau. Si le
   double-clic ne fait rien (fréquent après un ZIP), ouvre le Terminal dans le dossier du
   logiciel et tape `bash Mac/Installer.command`.
2. Ensuite, double-clic sur **`Mac/Demarrer.command`** (ou `bash Mac/Demarrer.command`).

Les Mac à processeur Intel ne sont pas testés. Le logiciel essaie l'encodeur matériel du Mac
(VideoToolbox) et, s'il n'est pas disponible, encode par le processeur : compte alors une à
quelques minutes pour une vidéo de 15 à 60 secondes. L'installation règle `CONCURRENCE=3` dans
`.env` pour ménager la mémoire (voir [Réglages](#9-réglages-fichier-env)).

## 7. Premier lancement

1. Le script de démarrage ouvre une fenêtre (un terminal) : **laisse-la ouverte** pendant que tu
   travailles. La fermer arrête le logiciel.
2. Le navigateur s'ouvre sur **http://localhost:3000**. Si la page ne répond pas encore, attends
   quelques secondes et recharge-la.
3. La section **État du système** doit afficher « Moteur d'animation : prêt » et
   « Dossier de travail : accessible ». La ligne « Encodage vidéo » indique l'encodeur utilisé
   (carte NVIDIA, puce du Mac ou processeur).
4. Clique sur **Exporter la vidéo de test** : une vidéo de 5 secondes apparaît dans ton dossier
   `exports`, à la racine du logiciel. Si elle se lit, tout fonctionne.
5. Clique sur **Ouvrir l'éditeur** et crée ton premier projet. Le mode d'emploi est dans le
   [README](../README.md#léditeur-visuel).

## 8. Le dossier de travail

L'installation crée `Documents/Montage` (`Documents\Montage` sous Windows) et le note dans le
fichier `.env` à la racine du dossier du logiciel. Tes projets et tes médias y sont rangés ;
les **vidéos exportées**, elles, vont dans le dossier `exports` du logiciel (à côté de
`Windows`, `Mac` et `Linux`) :

| Sous-dossier | Contenu |
| --- | --- |
| `medias/images`, `medias/musiques`, `medias/videos` | Tes fichiers importés, rangés automatiquement |
| `projets` | Tes projets (un fichier `.json` lisible par projet) et leurs anciennes versions (`projets/.sauvegardes`) |
| `effets-perso` | Réservé aux effets ajoutés plus tard |
| `.cache` | Fichiers recalculables (vidéos d'aperçu des effets) : peut être supprimé sans rien perdre |

Pour **sauvegarder** ton travail ou le **retrouver sur un autre ordinateur**, il suffit de copier
ce dossier (ou de le synchroniser) : les chemins des médias sont relatifs, ils restent valables.

## 9. Réglages (fichier .env)

Le fichier `.env` se trouve à la racine du dossier du logiciel (à côté de `Notice.html`). Il est créé à l'installation ;
modifie-le avec un éditeur de texte, puis relance le logiciel.

| Ligne | Valeur par défaut | Rôle |
| --- | --- | --- |
| `MONTAGE_DOSSIER=` | `Documents/Montage` | Dossier de travail (projets, médias) |
| `MONTAGE_EXPORTS=` | `exports` dans le dossier du logiciel | Dossier des vidéos exportées |
| `PORT=` | `3000` | Port de la page (si 3000 est déjà pris : `PORT=3010`, puis ouvre http://localhost:3010) |
| `ENCODEUR=` | `auto` | `cpu` pour ne jamais utiliser l'encodeur matériel |
| `CONCURRENCE=` | automatique (3 sur Mac) | Images calculées en même temps pendant un export : plus bas = moins de mémoire, plus lent |

Deux lignes facultatives pour des cas particuliers : `NAVIGATEUR=` (chemin d'un Chrome déjà
présent, si ton réseau bloque le téléchargement du navigateur de calcul ; notée toute seule si
tu la donnes à l'installation) et `FFMPEG=` (chemin d'un autre FFmpeg que celui fourni).

## 10. Mettre à jour, arrêter, désinstaller

- **Mettre à jour** : `Windows/Mettre-a-jour.bat`, `Linux/mettre-a-jour.sh` ou
  `Mac/Mettre-a-jour.command`. Avec Git, la dernière version est récupérée puis installée.
  Sans Git, télécharge le nouveau ZIP, remplace le dossier du logiciel **en gardant ton fichier
  `.env` et ton dossier `exports`**, puis lance `Installer`. Ton dossier de travail n'est jamais touché.
- **Arrêter** : ferme la fenêtre du logiciel (ou Ctrl + C dedans).
- **Désinstaller** : **mets d'abord tes vidéos du dossier `exports` à l'abri**, puis supprime
  le dossier du logiciel. Node.js et le navigateur de calcul sont
  dedans ; il n'y a rien d'autre à enlever, sauf le cache du navigateur de calcul s'il a été
  rangé ailleurs par Remotion. Ton dossier de travail (`Documents/Montage`) reste en place :
  supprime-le toi-même si tu n'en as plus besoin.

## 11. Brancher Claude (MCP)

Le logiciel peut être piloté par Claude, l'assistant d'Anthropic, grâce à son serveur MCP
(`http://localhost:3000/mcp`). C'est facultatif. Le logiciel doit être lancé.

- **Claude Code** :

  ```bash
  claude mcp add --transport http montage-video http://localhost:3000/mcp
  ```

- **Claude Desktop** (Windows et Mac) : *Réglages > Développeur > Modifier la configuration*,
  ajoute le bloc ci-dessous, puis redémarre Claude Desktop. Cela demande
  [Node.js](https://nodejs.org/) installé dans le système (version LTS).

  ```json
  {
    "mcpServers": {
      "montage-video": { "command": "npx", "args": ["-y", "mcp-remote", "http://localhost:3000/mcp"] }
    }
  }
  ```

La liste des outils est dans le [README](../README.md#laisser-claude-piloter-le-logiciel-mcp).

## Dépannage

| Problème | Que faire |
| --- | --- |
| Windows : la fenêtre se ferme tout de suite | Ouvre PowerShell dans le dossier et lance `powershell -ExecutionPolicy Bypass -File code\installation\installer.ps1` pour lire le message d'erreur. |
| Windows : « Windows a protégé votre ordinateur » | **Informations complémentaires**, puis **Exécuter quand même**. |
| Mac : « impossible d'ouvrir Installer.command » | Clic droit > Ouvrir la première fois, ou `bash Mac/Installer.command` dans le Terminal. |
| Linux : « Permission non accordée » en lançant un script | `chmod +x Linux/*.sh code/installation/*.sh`, ou lance-le avec `bash Linux/installer.sh`. |
| L'installation échoue en téléchargeant | Vérifie la connexion internet (un proxy ou un pare-feu d'entreprise peut bloquer), puis relance. Si seul le navigateur de calcul ne passe pas, indique un Chrome déjà installé : `NAVIGATEUR=/chemin/vers/chrome ./Linux/installer.sh`. |
| « Le fichier téléchargé est abîmé » | Relance l'installation : le téléchargement de Node.js a été interrompu. |
| « EADDRINUSE » ou la page ne s'ouvre pas | Le port 3000 est pris (souvent par le logiciel déjà ouvert dans une autre fenêtre) : ferme l'autre fenêtre, ou ajoute `PORT=3010` au fichier `.env`. |
| « Encodage vidéo : processeur » alors qu'une carte NVIDIA est présente | Lis la ligne d'explication sous l'état. Mets à jour le pilote NVIDIA puis relance. Le logiciel fonctionne quand même. |
| L'export échoue avec l'encodeur matériel | Le logiciel réessaie tout seul par le processeur. Pour toujours s'en passer : `ENCODEUR=cpu` dans `.env`. |
| L'export est très lent ou l'ordinateur rame | Baisse `CONCURRENCE` dans `.env` (2). |
| Linux : l'export échoue avec une bibliothèque `.so` manquante | Voir [Ubuntu et Linux](#5-ubuntu-et-linux) : `sudo apt install libnss3 libgbm1 libasound2t64`. |
| La vidéo d'un effet ne s'affiche pas | Attends quelques secondes (premier calcul). Sinon, supprime le dossier `.cache` du dossier de travail et recharge la page. |
| Un projet est cassé après une modification | Les anciennes versions sont dans `projets/.sauvegardes` : copie la bonne à la place de `projets/<nom>.json`. |
| Repartir de zéro (sans toucher à ton dossier de travail) | Supprime les dossiers `code/node_modules` et `code/installation/node`, puis relance `Installer`. |

## Annexe : installation avec Docker

Pour qui préfère isoler le logiciel dans un conteneur, le dossier `docker/` contient une
installation équivalente : `docker/Demarrer.bat`, `docker/demarrer.sh`, `docker/Demarrer.command`
(et leurs équivalents `Arreter` et `Mettre-a-jour`). Il faut alors
[Docker Desktop](https://www.docker.com/products/docker-desktop/) (Windows, Mac) ou Docker Engine
(Linux). Différences avec l'installation normale :

- Le premier lancement construit l'image (5 à 15 minutes, environ 2 Go).
- Le logiciel redémarre tout seul avec Docker tant qu'il n'est pas arrêté par `Arreter`.
- Carte NVIDIA : sous Windows, Docker Desktop la transmet par WSL 2 ; sous Linux, il faut le
  [NVIDIA Container Toolkit](https://docs.nvidia.com/datacenter/cloud-native/container-toolkit/latest/install-guide.html).
  Sur Mac, Docker n'a pas accès à la puce graphique : l'export passe par le processeur.
- Voir les messages : `docker compose --project-directory . -f docker/docker-compose.yml logs -f`.
- Désinstaller : la même commande avec `down --rmi all` au lieu de `logs -f`.

## Licences à connaître avant d'utiliser le logiciel

- **Remotion**, le moteur d'animation, n'est pas sous licence libre : il est **gratuit pour les
  particuliers, les associations et les entreprises de 3 personnes au plus**. Au-delà, une
  licence entreprise est obligatoire : voir [remotion.dev/license](https://www.remotion.dev/license).
- **Node.js** est sous licence MIT ; l'installation le télécharge depuis nodejs.org.
- Le détail des licences de tous les composants est dans [LICENCES-TIERS.md](LICENCES-TIERS.md).
