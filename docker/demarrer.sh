#!/usr/bin/env bash
# Lance le logiciel de montage sous Linux (Ubuntu, Debian…) ou macOS, et ouvre http://localhost:3000.
# Équivalent de Demarrer.bat pour Windows. Utilisation : ./demarrer.sh  (ou : bash demarrer.sh)
# Sur Mac, on peut aussi double-cliquer sur Demarrer.command.
set -u
# Version Docker (facultative). On travaille depuis le dossier du logiciel, parent de « docker ».
cd "$(dirname "$0")/.."
mac=false
[ "$(uname -s)" = "Darwin" ] && mac=true

echo
echo " === Logiciel de montage ==="
echo

# 1. Dossier de travail et identité de l'utilisateur, notés dans le fichier .env.
#    UID_HOTE / GID_HOTE : le logiciel écrit tes fichiers avec TON identité (et non « root »),
#    pour que tu puisses les modifier ou les supprimer normalement.
#    Sur Mac, Docker Desktop attribue déjà les fichiers à ton compte : inutile.
if [ ! -f .env ]; then
  documents="$(xdg-user-dir DOCUMENTS 2>/dev/null || true)"
  [ -n "$documents" ] && [ "$documents" != "$HOME" ] || documents="$HOME/Documents"
  {
    echo "MONTAGE_DOSSIER=$documents/Montage"
    if $mac; then
      # Ménage la mémoire d'un portable : 3 images calculées en même temps pendant un export.
      echo "CONCURRENCE=3"
    else
      echo "UID_HOTE=$(id -u)"
      echo "GID_HOTE=$(id -g)"
    fi
  } > .env
  echo " Dossier de travail : $documents/Montage (modifiable dans le fichier .env)"
fi
if ! $mac; then
  grep -q '^UID_HOTE=' .env || echo "UID_HOTE=$(id -u)" >> .env
  grep -q '^GID_HOTE=' .env || echo "GID_HOTE=$(id -g)" >> .env
fi
dossier="$(grep '^MONTAGE_DOSSIER=' .env | head -1 | cut -d= -f2-)"
# Le dossier est créé ici, avec tes droits, avant que Docker ne le crée (il le ferait en root).
[ -n "$dossier" ] && mkdir -p "$dossier"

# 2. Docker doit être installé, démarré et utilisable sans sudo.
if ! command -v docker >/dev/null 2>&1; then
  if $mac; then
    echo " Docker Desktop n'est pas installé (ou pas encore lancé une première fois)."
    echo " Voir docs/INSTALLATION.md, annexe Docker."
  else
    echo " Docker n'est pas installé. Voir docs/INSTALLATION.md, annexe Docker."
  fi
  exit 1
fi
# Sur Mac, on lance Docker Desktop s'il ne tourne pas, puis on attend qu'il soit prêt (3 min au plus).
if $mac && ! docker info >/dev/null 2>&1; then
  echo " Lancement de Docker Desktop..."
  open -a Docker
  for _ in $(seq 1 60); do docker info >/dev/null 2>&1 && break; sleep 3; done
fi
if ! sortie="$(docker info 2>&1)"; then
  if echo "$sortie" | grep -qi "permission denied"; then
    echo " Ton compte n'a pas le droit d'utiliser Docker. Tape une seule fois :"
    echo "   sudo usermod -aG docker \$USER"
    echo " puis ferme ta session et reconnecte-toi."
  else
    echo " Docker ne répond pas. Démarre-le avec : sudo systemctl start docker"
    echo " (ou lance Docker Desktop si tu l'utilises), puis relance ce script."
  fi
  exit 1
fi
if ! docker compose version >/dev/null 2>&1; then
  echo " Il manque « docker compose ». Installe le paquet docker-compose-plugin (voir docs/INSTALLATION.md)."
  exit 1
fi

# 3. Carte NVIDIA : utilisée si le pilote ET le NVIDIA Container Toolkit sont installés.
fichiers=(--project-directory . -f docker/docker-compose.yml)
if command -v nvidia-smi >/dev/null 2>&1 && nvidia-smi >/dev/null 2>&1; then
  if echo "$sortie" | grep -qi nvidia || [ -e /etc/cdi/nvidia.yaml ] || [ -e /var/run/cdi/nvidia.yaml ]; then
    fichiers+=(-f docker/docker-compose.gpu.yml)
    echo " Carte NVIDIA détectée : elle sera utilisée pour l'encodage."
  else
    echo " Carte NVIDIA détectée, mais le NVIDIA Container Toolkit n'est pas installé :"
    echo " export par le processeur. Voir docs/INSTALLATION.md, annexe Docker."
  fi
fi

echo " Construction et démarrage (la première fois peut prendre plusieurs minutes)..."
if ! docker compose "${fichiers[@]}" up -d --build; then
  if [ "${#fichiers[@]}" -gt 4 ]; then
    echo " Échec avec la carte graphique, nouvel essai sans elle..."
    docker compose --project-directory . -f docker/docker-compose.yml up -d --build || {
      echo " Le démarrage a échoué. Copie le message ci-dessus et envoie-le à Claude."
      exit 1
    }
  else
    echo " Le démarrage a échoué. Copie le message ci-dessus et envoie-le à Claude."
    exit 1
  fi
fi

# 4. Attente que le logiciel réponde, puis ouverture du navigateur.
port="$(grep '^PORT=' .env 2>/dev/null | cut -d= -f2)"
adresse="http://localhost:${port:-3000}"
repond() {
  if command -v curl >/dev/null 2>&1; then curl -fs -o /dev/null "$adresse/api/etat"
  elif command -v wget >/dev/null 2>&1; then wget -q -O /dev/null "$adresse/api/etat"
  else (exec 3<>"/dev/tcp/127.0.0.1/${port:-3000}") 2>/dev/null
  fi
}
for _ in $(seq 1 60); do
  if repond; then
    echo " Prêt : $adresse"
    if $mac; then open "$adresse"
    elif command -v xdg-open >/dev/null 2>&1; then xdg-open "$adresse" >/dev/null 2>&1 &
    fi
    exit 0
  fi
  sleep 2
done
echo " Le logiciel ne répond pas. Voir les messages avec : docker compose -f docker/docker-compose.yml logs"
exit 1
