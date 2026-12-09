# Licences des composants

Le code de ce logiciel est sous [licence MIT](../LICENSE). Il s'appuie sur des composants écrits
par d'autres, chacun sous sa propre licence. Ce dépôt ne contient **que le code source** : les
composants ci-dessous sont téléchargés depuis leurs sources officielles, sur l'ordinateur de
chaque utilisateur, quand il installe le logiciel (`Installer`, `npm ci`, ou construction de
l'image Docker facultative). Ils ne sont pas redistribués avec le logiciel.

## À lire avant d'utiliser le logiciel

| Composant | Licence | Ce qu'elle implique |
| --- | --- | --- |
| [Remotion](https://www.remotion.dev/) (`remotion`, `@remotion/player`, `@remotion/renderer`, `@remotion/bundler`, `@remotion/cli`) | [Remotion License](https://www.remotion.dev/license) | **Gratuit** pour les particuliers, les associations à but non lucratif et les entreprises de **3 personnes au plus**. Au-delà, une licence entreprise payante est obligatoire, à acheter auprès de Remotion. Ce n'est pas une licence libre. L'éditeur déclare `acknowledgeRemotionLicense`, ce qui masque seulement le rappel affiché dans la console du navigateur : chaque utilisateur reste responsable de respecter cette licence. |
| [Node.js](https://nodejs.org/) (téléchargé depuis nodejs.org par le script d'installation s'il manque, rangé dans `code/installation/node`) | [MIT](https://github.com/nodejs/node/blob/main/LICENSE) (et licences de ses composants, listées dans ce même fichier) | Aucune contrainte pour l'utilisation. Le script télécharge la version officielle et vérifie son empreinte ; rien n'est redistribué par ce dépôt. |
| [FFmpeg](https://ffmpeg.org/) (version préparée par Remotion, fournie par le paquet `@remotion/compositor-*` de ton système) | Remotion License pour le paquet ; FFmpeg compilé par Remotion (GPL, avec libx264 et libfdk_aac) | Utilisé comme programme séparé pour assembler les vidéos. Il est installé par `npm` depuis le registre officiel, comme le reste de Remotion. Ne redistribue pas `node_modules` ni une image Docker construite : chacun télécharge ces composants lui-même. |
| [Docker Desktop](https://www.docker.com/products/docker-desktop/) (Windows, Mac), seulement pour l'installation Docker facultative | [Conditions Docker](https://www.docker.com/pricing/faq/) | Gratuit pour un usage personnel, l'enseignement, les projets libres et les entreprises de moins de 250 personnes et 10 millions de dollars de chiffre d'affaires. Docker Engine (Linux) est sous Apache 2.0. |
| Chrome Headless Shell (téléchargé par Remotion pour calculer les images) | Licences de Chromium (BSD et autres) | Aucune contrainte pour l'utilisation. |

## Bibliothèques JavaScript

| Composant | Licence |
| --- | --- |
| React, React DOM | MIT |
| Express | MIT |
| zod | MIT |
| SDK Model Context Protocol (`@modelcontextprotocol/sdk`) | MIT |
| `@remotion/fonts` | MIT |
| esbuild, Vitest, types `@types/*` | MIT |
| TypeScript | Apache 2.0 |

Les dépendances indirectes (environ 500 paquets) sont sous licences permissives : MIT, ISC,
BSD, Apache 2.0, MPL 2.0, 0BSD, Unlicense, BlueOak, Python-2.0, CC-BY-4.0. La liste exacte, avec
la licence de chacune, est dans `package-lock.json` (champ `license`).

## Polices

Les 28 familles de polices viennent des paquets [Fontsource](https://fontsource.org/) et sont
copiées dans `public/polices` à l'installation, avec le fichier de licence de chacune. Toutes
sont utilisables dans des vidéos, y compris commerciales.

- **SIL Open Font License 1.1** : Montserrat, Poppins, Anton, Bebas Neue, Oswald, Archivo Black,
  Lora, Playfair Display, EB Garamond, Cormorant Garamond, IM Fell English, Cinzel,
  Cinzel Decorative, MedievalSharp, Uncial Antiqua, Bangers, Bungee, Press Start 2P, VT323,
  Silkscreen, Pixelify Sans, Courier Prime, Caveat, Patrick Hand, Inter.
- **Apache 2.0** : Luckiest Guy, Permanent Marker, Special Elite.

## Images et sons

Le logiciel n'embarque aucune image, aucun son et aucune musique. L'image de démonstration des
effets (un blason) est dessinée par le code lui-même. Les médias utilisés dans une vidéo sont
ceux que l'utilisateur importe : il est responsable d'en avoir les droits.
