/**
 * Crochet React qui écoute les annonces du serveur (GET /api/evenements) : quand Claude (par le
 * MCP) ou une autre fenêtre modifie le projet ouvert ou importe un média, l'éditeur se met à
 * jour tout seul. Le navigateur se reconnecte de lui-même si le serveur redémarre.
 */
import { useEffect, useRef } from 'react';
import type { Annonce } from '../../../serveur/annonces.ts';
import { AUTEUR } from '../api.ts';
import { aRecharger } from '../logique/annonces.ts';

type Reactions = { projet: () => void; medias: () => void };

export const useSuiviServeur = (id: string, reactions: Reactions) => {
  // Les réactions changent à chaque affichage : on garde les dernières sans rouvrir le flux.
  const actuelles = useRef(reactions);
  actuelles.current = reactions;

  useEffect(() => {
    const flux = new EventSource('/api/evenements');
    flux.onmessage = (message) => {
      const quoi = aRecharger(JSON.parse(message.data) as Annonce, id, AUTEUR);
      if (quoi) actuelles.current[quoi]();
    };
    return () => flux.close();
  }, [id]);
};
