# Version Docker (facultative) du logiciel de montage : moteur, navigateur sans écran et FFmpeg
# (fourni par Remotion, avec NVENC). Se construit sur PC (amd64) comme sur Mac Apple Silicon (arm64).
# Construite à partir du dossier « code » : voir docker/docker-compose.yml.
FROM node:22-bookworm-slim

ENV DEBIAN_FRONTEND=noninteractive

# Bibliothèques nécessaires au navigateur sans écran utilisé par le moteur d'animation.
RUN apt-get update && apt-get install -y --no-install-recommends \
      ca-certificates \
      libnss3 libdbus-1-3 libatk1.0-0 libgbm-dev libasound2 libxrandr2 libxkbcommon-dev \
      libxfixes3 libxcomposite1 libxdamage1 libatk-bridge2.0-0 libpango-1.0-0 libcairo2 libcups2 \
    && rm -rf /var/lib/apt/lists/*

WORKDIR /app

# Dépendances et polices libres (copiées dans public/polices à l'installation).
COPY package.json package-lock.json ./
COPY polices ./polices
COPY scripts ./scripts
RUN npm ci --no-audit --no-fund

# Navigateur sans écran du moteur, téléchargé une fois pour toutes (version Linux x64 ou arm64).
RUN npx remotion browser ensure

# Code de l'application, puis préparation du moteur.
COPY remotion ./remotion
COPY serveur ./serveur
COPY interface ./interface
RUN npm run preparer

ENV PORT=3000 \
    HOTE=0.0.0.0 \
    DONNEES=/donnees \
    NVIDIA_VISIBLE_DEVICES=all \
    NVIDIA_DRIVER_CAPABILITIES=compute,video,utility

EXPOSE 3000
CMD ["node", "serveur/index.ts"]
