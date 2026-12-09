// Tests du choix du FFmpeg fourni par Remotion selon le système.
import fs from 'node:fs';
import { describe, expect, it } from 'vitest';
import { environnementFfmpeg, FFMPEG, paquetsCompositeur } from '../serveur/ffmpeg.ts';

describe('FFmpeg de Remotion', () => {
  it('nomme le bon paquet pour chaque système', () => {
    expect(paquetsCompositeur('win32', 'x64')).toEqual(['@remotion/compositor-win32-x64-msvc']);
    expect(paquetsCompositeur('darwin', 'arm64')).toEqual(['@remotion/compositor-darwin-arm64']);
    expect(paquetsCompositeur('linux', 'arm64')).toEqual(['@remotion/compositor-linux-arm64-gnu', '@remotion/compositor-linux-arm64-musl']);
  });

  it('trouve le FFmpeg installé avec Remotion', () => {
    expect(FFMPEG).toContain('compositor');
    expect(fs.existsSync(FFMPEG)).toBe(true);
  });

  it('sur Mac, indique à FFmpeg où trouver ses bibliothèques', () => {
    const env = { PATH: '/usr/bin' };
    expect(environnementFfmpeg('/logiciel/compositeur/ffmpeg', 'darwin', env)).toEqual({ PATH: '/usr/bin', DYLD_LIBRARY_PATH: '/logiciel/compositeur' });
    expect(environnementFfmpeg('/a/ffmpeg', 'darwin', { DYLD_LIBRARY_PATH: '/b' }).DYLD_LIBRARY_PATH).toBe('/a:/b');
    expect(environnementFfmpeg('/a/ffmpeg', 'linux', env)).toBe(env);
    expect(environnementFfmpeg('ffmpeg', 'darwin', env)).toBe(env);
  });
});
