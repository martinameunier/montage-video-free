// Tests du choix de l'encodeur et des arguments FFmpeg (sans lancer FFmpeg).
import { describe, expect, it } from 'vitest';
import { argumentsFfmpeg, choisirEncodeur, filtreAudio, libelleEncodeur } from '../serveur/encodage.ts';

const ok = (texte = '') => ({ code: 0, texte });
const echec = (texte = '') => ({ code: 1, texte });

describe('choisirEncodeur', () => {
  it('prend NVENC quand l’essai réussit', () => {
    const etat = choisirEncodeur('auto', ok('NVIDIA GeForce RTX 5070 Ti, 581.42'), ok());
    expect(etat.encodeur).toBe('nvenc');
    expect(etat.carte).toBe('NVIDIA GeForce RTX 5070 Ti, 581.42');
  });

  it('bascule sur le processeur si la carte est vue mais NVENC refuse', () => {
    const etat = choisirEncodeur('auto', ok('RTX 5070 Ti'), echec('ligne 1\nCannot load libnvidia-encode.so.1'));
    expect(etat.encodeur).toBe('cpu');
    expect(etat.detail).toContain('libnvidia-encode');
  });

  it('explique l’absence de carte', () => {
    const etat = choisirEncodeur('auto', echec('nvidia-smi: not found'), echec());
    expect(etat).toEqual(expect.objectContaining({ encodeur: 'cpu', carte: null }));
    expect(etat.detail).toContain('Aucune carte');
  });

  it('respecte ENCODEUR=cpu même si NVENC marcherait', () => {
    expect(choisirEncodeur('cpu', ok('RTX'), ok()).encodeur).toBe('cpu');
    expect(choisirEncodeur('cpu', echec(), null, ok()).encodeur).toBe('cpu');
  });

  it('prend VideoToolbox sur Mac quand l’essai réussit, sinon le processeur avec la raison', () => {
    expect(choisirEncodeur('auto', echec(), null, ok())).toEqual(expect.objectContaining({ encodeur: 'videotoolbox', libelle: 'puce Apple (VideoToolbox)' }));
    const refus = choisirEncodeur('auto', echec(), null, echec('Error while opening encoder'));
    expect(refus.encodeur).toBe('cpu');
    expect(refus.detail).toContain('Error while opening encoder');
  });
});

describe('argumentsFfmpeg', () => {
  const base = { dossierImages: '/tmp/i', motif: 'image-%05d.jpeg', sortie: '/tmp/s.mp4', fps: 30 };

  it('utilise h264_videotoolbox sur Mac', () => {
    expect(argumentsFfmpeg({ ...base, encodeur: 'videotoolbox' })).toContain('h264_videotoolbox');
  });

  it('utilise h264_nvenc avec la carte graphique', () => {
    const args = argumentsFfmpeg({ ...base, encodeur: 'nvenc' });
    expect(args).toContain('h264_nvenc');
    expect(args).not.toContain('libx264');
  });

  it('utilise libx264 avec le processeur, en 30 i/s et yuv420p', () => {
    const args = argumentsFfmpeg({ ...base, encodeur: 'cpu' });
    expect(args).toContain('libx264');
    expect(args.join(' ')).toContain('-framerate 30 -i /tmp/i/image-%05d.jpeg');
    expect(args.join(' ')).toContain('-pix_fmt yuv420p');
    expect(args.at(-1)).toBe('/tmp/s.mp4');
  });

  it('ajoute un silence sans musique, et la musique sinon', () => {
    expect(argumentsFfmpeg({ ...base, encodeur: 'cpu' })).toContain('anullsrc=r=48000:cl=stereo');
    const avec = argumentsFfmpeg({ ...base, encodeur: 'cpu', audio: '/m/theme.mp3' });
    expect(avec).toContain('/m/theme.mp3');
    expect(avec).not.toContain('anullsrc=r=48000:cl=stereo');
  });

  it('règle la musique : début dans le fichier, volume, fondus et durée exacte', () => {
    const args = argumentsFfmpeg({
      ...base, encodeur: 'cpu', duree: 15,
      audio: { fichier: '/m/theme.mp3', volume: 0.5, debutDansFichier: 12, fonduEntree: 1, fonduSortie: 2 },
    }).join(' ');
    expect(args).toContain('-ss 12 -i /m/theme.mp3');
    expect(args).toContain("-af volume='0.5*min(1,t/1)*max(0,min(1,(15-t)/2))':eval=frame,apad");
    expect(args).toContain('-t 15');
    expect(args).not.toContain('-shortest');
  });
});

describe('filtreAudio', () => {
  it('ajoute toujours du silence à la fin, pour une musique plus courte que la vidéo', () => {
    expect(filtreAudio({ fichier: 'x' }, 10)).toBe('apad');
  });
  it('limite le fondu de sortie à la durée de la vidéo', () => {
    expect(filtreAudio({ fichier: 'x', fonduSortie: 5 }, 3)).toBe("volume='max(0,min(1,(3-t)/3))':eval=frame,apad");
    expect(filtreAudio({ fichier: 'x', volume: 0.5 }, 3)).toBe("volume='0.5',apad");
  });
});

it('donne des libellés lisibles', () => {
  expect(libelleEncodeur('nvenc')).toBe('carte graphique (NVENC)');
  expect(libelleEncodeur('cpu')).toBe('processeur');
  expect(libelleEncodeur('videotoolbox')).toBe('puce Apple (VideoToolbox)');
});
