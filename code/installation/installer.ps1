# Installe le logiciel de montage SANS Docker, sous Windows. Lancé par Windows\Installer.bat.
# Il travaille dans le dossier « code » ; le fichier de réglages .env est à la racine du logiciel.
# Aucun droit administrateur : tout reste dans le dossier du logiciel.
#
# 1. Node.js : celui de l'ordinateur s'il est assez récent, sinon une copie téléchargée sur
#    nodejs.org (version de version-node.txt, empreinte vérifiée) dans installation\node.
# 2. Les bibliothèques du logiciel (npm), dont Remotion et son FFmpeg.
# 3. Le navigateur sans écran qui calcule les images.
# 4. La préparation du moteur et de l'éditeur.
# 5. Le dossier de travail (Documents\Montage), noté dans le fichier .env.
$ErrorActionPreference = 'Stop'
$ProgressPreference = 'SilentlyContinue'   # sinon les téléchargements sont très lents
$racine = Split-Path -Parent $PSScriptRoot
Set-Location $racine
$reglages = Join-Path (Split-Path -Parent $racine) '.env'
$version = (Get-Content "$PSScriptRoot\version-node.txt" -Raw).Trim()
$dossierNode = Join-Path $PSScriptRoot 'node'

function Etape($texte) { Write-Host ''; Write-Host " > $texte" -ForegroundColor Yellow }
function Echec($texte) { Write-Host ''; Write-Host " X $texte" -ForegroundColor Red; exit 1 }

# Vrai si ce programme node existe et vaut au moins 22.18 (lecture directe des fichiers TypeScript).
function NodeSuffisant($node) {
  try {
    & $node -e 'const [a,b]=process.versions.node.split(".").map(Number);process.exit(a>22||(a===22&&b>=18)?0:1)' 2>$null
    return $LASTEXITCODE -eq 0
  } catch { return $false }
}

Write-Host ''
Write-Host ' === Installation du logiciel de montage ===' -ForegroundColor Cyan

# ───── 1. Node.js ─────
Etape 'Node.js'
if ((Test-Path "$dossierNode\node.exe") -and (NodeSuffisant "$dossierNode\node.exe")) {
  Write-Host '   Déjà installé dans le dossier du logiciel.'
} elseif ((Get-Command node -ErrorAction SilentlyContinue) -and (NodeSuffisant 'node')) {
  Write-Host "   Node.js $(node --version) de l'ordinateur sera utilisé."
} else {
  $processeur = if ($env:PROCESSOR_ARCHITECTURE -eq 'ARM64') { 'arm64' } else { 'x64' }
  $nom = "node-v$version-win-$processeur"
  $temporaire = Join-Path ([IO.Path]::GetTempPath()) ([Guid]::NewGuid())
  New-Item -ItemType Directory $temporaire | Out-Null
  try {
    Write-Host "   Téléchargement de Node.js $version depuis nodejs.org..."
    Invoke-WebRequest "https://nodejs.org/dist/v$version/$nom.zip" -OutFile "$temporaire\$nom.zip" -UseBasicParsing
    Invoke-WebRequest "https://nodejs.org/dist/v$version/SHASUMS256.txt" -OutFile "$temporaire\SHASUMS256.txt" -UseBasicParsing
    $attendue = ((Get-Content "$temporaire\SHASUMS256.txt") | Where-Object { $_ -match " $nom\.zip$" }) -replace ' .*$', ''
    $obtenue = (Get-FileHash "$temporaire\$nom.zip" -Algorithm SHA256).Hash.ToLower()
    if (-not $attendue -or $attendue -ne $obtenue) { Echec "Le fichier téléchargé est abîmé (empreinte différente). Relance l'installation." }
    Expand-Archive "$temporaire\$nom.zip" -DestinationPath $temporaire
    if (Test-Path $dossierNode) { Remove-Item $dossierNode -Recurse -Force }
    Move-Item "$temporaire\$nom" $dossierNode
  } catch {
    Echec "Téléchargement de Node.js impossible : vérifie la connexion internet. ($($_.Exception.Message))"
  } finally {
    Remove-Item $temporaire -Recurse -Force -ErrorAction SilentlyContinue
  }
  Write-Host "   Node.js $version installé dans installation\node (rien n'est modifié ailleurs)."
}
if (Test-Path "$dossierNode\node.exe") { $env:Path = "$dossierNode;$env:Path" }

# ───── 2 à 4. Bibliothèques, navigateur de calcul, préparation ─────
Etape 'Bibliothèques du logiciel (quelques minutes la première fois)'
npm ci --no-audit --no-fund
if ($LASTEXITCODE -ne 0) { Echec 'Installation des bibliothèques impossible (voir le message ci-dessus).' }
Etape 'Navigateur de calcul des images'
# NAVIGATEUR : chemin d'un Chrome déjà installé, à utiliser à la place (réseau qui bloque le téléchargement).
if ($env:NAVIGATEUR) { Write-Host "   Celui de NAVIGATEUR sera utilisé : $env:NAVIGATEUR" } else {
  npx --no-install remotion browser ensure
  if ($LASTEXITCODE -ne 0) { Echec 'Téléchargement du navigateur de calcul impossible.' }
}
Etape "Préparation du moteur et de l'éditeur"
npm run preparer
if ($LASTEXITCODE -ne 0) { Echec 'Préparation impossible (voir le message ci-dessus).' }

# ───── 5. Dossier de travail ─────
Etape 'Dossier de travail'
if (-not (Test-Path $reglages)) {
  $documents = [Environment]::GetFolderPath('MyDocuments')
  # Sans BOM : Node lit le fichier .env tel quel.
  $contenu = "MONTAGE_DOSSIER=$documents\Montage`r`n"
  # Le Chrome indiqué à l'installation sert aussi à chaque export.
  if ($env:NAVIGATEUR) { $contenu += "NAVIGATEUR=$env:NAVIGATEUR`r`n" }
  [IO.File]::WriteAllText($reglages, $contenu)
}
$dossier = ((Get-Content $reglages) | Where-Object { $_ -match '^MONTAGE_DOSSIER=' } | Select-Object -First 1) -replace '^MONTAGE_DOSSIER=', ''
New-Item -ItemType Directory -Force $dossier | Out-Null
Write-Host "   $dossier (modifiable dans le fichier .env)"

Write-Host ''
Write-Host ' Installation terminée. Pour lancer le logiciel : double-clic sur Windows\Demarrer.bat' -ForegroundColor Green
