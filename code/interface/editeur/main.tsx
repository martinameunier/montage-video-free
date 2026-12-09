/** Point d'entrée de l'éditeur : affiche l'application dans la page editeur.html. */
import React from 'react';
import { createRoot } from 'react-dom/client';
import { App } from './App.tsx';

createRoot(document.getElementById('racine')!).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>,
);
