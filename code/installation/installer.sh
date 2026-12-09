#!/usr/bin/env bash
# Installe le logiciel de montage SANS Docker, sous Linux (Ubuntu, Debian…) et sur Mac.
# Lancé par Linux/installer.sh ou Mac/Installer.command. Aucun droit administrateur.
# Il travaille dans le dossier « code » ; le fichier de réglages .env est à la racine du logiciel.
#
# 1. Node.js : celui de l'ordinateur s'il est assez récent, sinon une copie téléchargée sur
#    nodejs.org (version de version-node.txt, empreinte vérifiée) dans installation/node.
# 2. Les bibliothèques du logiciel (npm), dont Remotion et son FFmpeg.
# 3. Le navigateur sans écran qui calcule les images.
# 4. La préparation du moteur et de l'éditeur.
# 5. Le dossier de travail (Documents/Montage), noté dans le fichier .env.
set -euo pipefail
cd "$(dirname "$0")/.."
racine="$(pwd)"
reglages="$(dirname "$racine")/.env"
version="$(tr -d '[:space:]' < installation/version-node.txt)"
mac=false
[ "$(uname -s)" = "Darwin" ] && mac=true

etape() { echo; echo " ▶ $1"; }
echec() { echo; echo " ✖ $1"; exit 1; }

echo
echo " === Installation du logiciel de montage ==="

# ───── 1. Node.js ─────
# Vrai si « node » existe et vaut au moins 22.18 (lecture directe des fichiers TypeScript).
node_suffisant() {
  "$1" -e 'const [a,b]=process.versions.node.split(".").map(Number);process.exit(a>22||(a===22&&b>=18)?0:1)' 2>/dev/null
}
etape "Node.js"
if [ -x installation/node/bin/node ] && node_suffisant installation/node/bin/node; then
  echo "   Déjà installé dans le dossier du logiciel."
elif command -v node >/dev/null 2>&1 && node_suffisant node; then
  echo "   Node.js $(node --version) de l'ordinateur sera utilisé."
else
  command -v curl >/dev/null 2>&1 || echec "Il manque curl. Sous Ubuntu : sudo apt install curl"
  case "$(uname -m)" in
    x86_64 | amd64) processeur=x64 ;;
    arm64 | aarch64) processeur=arm64 ;;
    *) echec "Processeur non pris en charge : $(uname -m)." ;;
  esac
  systeme=linux
  $mac && systeme=darwin
  archive="node-v$version-$systeme-$processeur.tar.gz"
  echo "   Téléchargement de Node.js $version depuis nodejs.org..."
  temporaire="$(mktemp -d)"
  trap 'rm -rf "$temporaire"' EXIT
  curl -fsSL "https://nodejs.org/dist/v$version/$archive" -o "$temporaire/$archive" || echec "Téléchargement impossible : vérifie la connexion internet."
  curl -fsSL "https://nodejs.org/dist/v$version/SHASUMS256.txt" -o "$temporaire/SHASUMS256.txt"
  attendue="$(grep " $archive\$" "$temporaire/SHASUMS256.txt" | cut -d' ' -f1)"
  if command -v sha256sum >/dev/null 2>&1; then obtenue="$(sha256sum "$temporaire/$archive" | cut -d' ' -f1)"
  else obtenue="$(shasum -a 256 "$temporaire/$archive" | cut -d' ' -f1)"; fi
  [ -n "$attendue" ] && [ "$attendue" = "$obtenue" ] || echec "Le fichier téléchargé est abîmé (empreinte différente). Relance l'installation."
  rm -rf installation/node
  mkdir -p installation/node
  tar -xzf "$temporaire/$archive" -C installation/node --strip-components=1
  echo "   Node.js $version installé dans installation/node (rien n'est modifié ailleurs)."
fi
[ -x installation/node/bin/node ] && export PATH="$racine/installation/node/bin:$PATH"

# ───── 2 à 4. Bibliothèques, navigateur de calcul, préparation ─────
etape "Bibliothèques du logiciel (quelques minutes la première fois)"
npm ci --no-audit --no-fund
etape "Navigateur de calcul des images"
# NAVIGATEUR : chemin d'un Chrome déjà installé, à utiliser à la place (réseau qui bloque le téléchargement).
if [ -n "${NAVIGATEUR:-}" ]; then echo "   Celui de NAVIGATEUR sera utilisé : $NAVIGATEUR"
else npx --no-install remotion browser ensure; fi
etape "Préparation du moteur et de l'éditeur"
npm run preparer

# ───── 5. Dossier de travail ─────
etape "Dossier de travail"
if [ ! -f "$reglages" ]; then
  documents="$(xdg-user-dir DOCUMENTS 2>/dev/null || true)"
  [ -n "$documents" ] && [ "$documents" != "$HOME" ] || documents="$HOME/Documents"
  {
    echo "MONTAGE_DOSSIER=$documents/Montage"
    # Sur un Mac portable, 3 images calculées en même temps ménagent la mémoire.
    if $mac; then echo "CONCURRENCE=3"; fi
    # Le Chrome indiqué à l'installation sert aussi à chaque export.
    if [ -n "${NAVIGATEUR:-}" ]; then echo "NAVIGATEUR=$NAVIGATEUR"; fi
  } > "$reglages"
fi
dossier="$(grep '^MONTAGE_DOSSIER=' "$reglages" | head -1 | cut -d= -f2-)"
mkdir -p "$dossier"
echo "   $dossier (modifiable dans le fichier .env)"

echo
echo " ✔ Installation terminée."
if $mac; then echo "   Pour lancer le logiciel : double-clic sur Mac/Demarrer.command"
else echo "   Pour lancer le logiciel : ./Linux/demarrer.sh"; fi
