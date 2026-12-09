// Vérifie que le catalogue des polices est cohérent avec package.json.
import fs from 'node:fs';
import { expect, it } from 'vitest';

const catalogue = JSON.parse(fs.readFileSync('polices/catalogue.json', 'utf8'));
const paquet = JSON.parse(fs.readFileSync('package.json', 'utf8'));

it('chaque police du catalogue a son paquet @fontsource dans package.json', () => {
  for (const p of catalogue.polices) expect(paquet.dependencies).toHaveProperty(`@fontsource/${p.id}`);
});

it('chaque police a une licence libre et une catégorie connue', () => {
  for (const p of catalogue.polices) {
    expect(['OFL-1.1', 'Apache-2.0']).toContain(p.licence);
    expect(Object.keys(catalogue.categories)).toContain(p.categorie);
  }
});
