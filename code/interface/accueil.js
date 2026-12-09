// Page d'accueil : état du système, vidéo de test, bibliothèque de médias et polices installées.
const $ = (id) => document.getElementById(id);

const ENCODEURS = { nvenc: 'la carte graphique (NVENC)', videotoolbox: 'la puce Apple (VideoToolbox)', cpu: 'le processeur' };

const ligne = (titre, valeur, classe = '') => `<div class="ligne"><span>${titre}</span><b class="${classe}">${valeur}</b></div>`;

async function chargerEtat() {
  const r = await fetch('/api/etat');
  const e = await r.json();
  $('version').textContent = `version ${e.version}`;
  const materiel = e.gpu.encodeur !== 'cpu';
  $('etat').innerHTML =
    ligne('Moteur d\'animation', 'prêt', 'ok') +
    ligne('Encodage vidéo', e.gpu.libelle, materiel ? 'ok' : 'alerte') +
    ligne('Dossier de travail', e.dossier.ecriture ? 'accessible' : 'pas d\'écriture possible', e.dossier.ecriture ? 'ok' : 'erreur') +
    `<div class="detail">${e.gpu.detail}</div>` +
    `<div class="detail">Vidéos exportées dans : <b>${e.exports}</b></div>`;
}

async function exporter() {
  $('exporter').disabled = true;
  $('resultat').innerHTML = '';
  $('progression').style.width = '0';
  const r = await fetch('/api/export/test', { method: 'POST' });
  const { id } = await r.json();
  const suivre = async () => {
    const t = await (await fetch(`/api/export/${id}`)).json();
    $('progression').style.width = `${t.progression}%`;
    $('suivi').textContent = `${t.etape} · ${t.progression} %`;
    if (t.etat === 'en cours') return setTimeout(suivre, 500);
    $('exporter').disabled = false;
    if (t.etat === 'erreur') {
      $('suivi').innerHTML = `<span class="erreur">Erreur : ${t.erreur}</span>`;
      return;
    }
    $('suivi').innerHTML = `<span class="ok">Terminé en ${t.duree} s, encodé par ${ENCODEURS[t.encodeur] ?? t.encodeur}.</span> Fichier : exports/${t.fichier}`;
    $('resultat').innerHTML = `<video src="/exports/${encodeURIComponent(t.fichier)}" controls autoplay muted></video>`;
  };
  suivre();
}

async function chargerPolices() {
  const { categories, polices } = await (await fetch('/polices/polices.json')).json();
  let html = '';
  for (const [cle, titre] of Object.entries(categories)) {
    const liste = polices.filter((p) => p.categorie === cle);
    if (!liste.length) continue;
    html += `<div class="categorie"><h3>${titre}</h3><div class="polices">`;
    for (const p of liste) {
      const gras = Math.max(...p.fichiers.map((f) => f.graisse));
      const italique = p.fichiers.some((f) => f.style === 'italic');
      const variantes = p.fichiers.length;
      html += `<div class="police"><div class="apercu" style="font-family:'${p.nom}';font-weight:${cle === 'accroche' ? gras : 400};font-style:${italique && cle !== 'interface' ? 'italic' : 'normal'}">Portez ce vieux whisky au juge blond</div><div class="nom">${p.nom} · ${variantes} variante${variantes > 1 ? 's' : ''} · ${p.licence}</div></div>`;
    }
    html += '</div></div>';
  }
  $('polices').innerHTML = html;
}

let typeAffiche = 'images';
const echapper = (t) => t.replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

async function chargerMedias() {
  const liste = await (await fetch(`/api/medias?type=${typeAffiche}`)).json();
  if (!liste.length) {
    $('medias').innerHTML = '<div class="detail">Aucun fichier pour l\'instant.</div>';
    return;
  }
  $('medias').innerHTML = liste.map((m) => {
    const url = '/' + m.chemin.split('/').map(encodeURIComponent).join('/');
    const nom = echapper(m.nom);
    if (m.type === 'images') return `<div class="media"><img src="${url}" alt="${nom}" loading="lazy"><div class="nom">${nom}</div></div>`;
    if (m.type === 'videos') return `<div class="media"><video src="${url}" preload="metadata" controls muted></video><div class="nom">${nom}</div></div>`;
    return `<div class="media musique"><div class="nom">${nom}</div><audio src="${url}" controls preload="none"></audio></div>`;
  }).join('');
}

async function envoyer(fichiers) {
  for (const f of fichiers) {
    const ligne = document.createElement('div');
    ligne.textContent = `Envoi de ${f.name}…`;
    $('envois').prepend(ligne);
    try {
      const r = await fetch(`/api/medias?nom=${encodeURIComponent(f.name)}`, { method: 'PUT', body: f });
      const rep = await r.json();
      if (!r.ok) throw new Error(rep.erreur);
      ligne.innerHTML = `<span class="ok">Ajouté :</span> ${echapper(rep.chemin)}`;
      typeAffiche = rep.type;
    } catch (e) {
      ligne.innerHTML = `<span class="erreur">${echapper(f.name)} : ${echapper(e.message)}</span>`;
    }
  }
  document.querySelectorAll('#onglets button').forEach((b) => b.classList.toggle('actif', b.dataset.type === typeAffiche));
  chargerMedias();
}

$('depot').addEventListener('click', () => $('fichiers').click());
$('fichiers').addEventListener('change', (e) => { envoyer([...e.target.files]); e.target.value = ''; });
$('depot').addEventListener('dragover', (e) => { e.preventDefault(); $('depot').classList.add('survol'); });
$('depot').addEventListener('dragleave', () => $('depot').classList.remove('survol'));
$('depot').addEventListener('drop', (e) => { e.preventDefault(); $('depot').classList.remove('survol'); envoyer([...e.dataTransfer.files]); });
document.querySelectorAll('#onglets button').forEach((b) => b.addEventListener('click', () => {
  typeAffiche = b.dataset.type;
  document.querySelectorAll('#onglets button').forEach((x) => x.classList.toggle('actif', x === b));
  chargerMedias();
}));

$('exporter').addEventListener('click', exporter);
chargerEtat();
chargerMedias();
chargerPolices();
