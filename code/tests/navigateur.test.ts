// Tests de la commande d'ouverture du navigateur selon le système.
import { expect, it } from 'vitest';
import { commandeOuverture } from '../serveur/navigateur.ts';

it('ouvre le navigateur avec la commande de chaque système', () => {
  expect(commandeOuverture('win32', 'http://localhost:3000')).toEqual(['explorer.exe', ['http://localhost:3000']]);
  expect(commandeOuverture('darwin', 'http://localhost:3000')).toEqual(['open', ['http://localhost:3000']]);
  expect(commandeOuverture('linux', 'http://localhost:3000')).toEqual(['xdg-open', ['http://localhost:3000']]);
});
