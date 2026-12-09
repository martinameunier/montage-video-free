/**
 * Crochet React des raccourcis clavier de l'éditeur. Ils sont ignorés pendant une saisie dans
 * un champ (sinon Suppr effacerait l'élément au lieu d'une lettre).
 */
import { useEffect, useRef } from 'react';

export type ActionsClavier = {
  annuler: () => void;
  retablir: () => void;
  dupliquer: () => void;
  supprimer: () => void;
  lectureOuPause: () => void;
  visionner: () => void;
  deselectionner: () => void;
};

/** Action correspondant à une touche, ou null. Ctrl et Cmd (Mac) sont équivalents. */
export const actionDeTouche = (e: Pick<KeyboardEvent, 'key' | 'ctrlKey' | 'metaKey' | 'shiftKey'>): keyof ActionsClavier | null => {
  const ctrl = e.ctrlKey || e.metaKey;
  const touche = e.key.toLowerCase();
  if (ctrl && touche === 'z') return e.shiftKey ? 'retablir' : 'annuler';
  if (ctrl && touche === 'y') return 'retablir';
  if (ctrl && touche === 'd') return 'dupliquer';
  if (ctrl) return null;
  if (e.key === 'Delete' || e.key === 'Backspace') return 'supprimer';
  if (e.key === ' ') return 'lectureOuPause';
  if (e.key === 'Escape') return 'deselectionner';
  if (touche === 'v') return 'visionner';
  return null;
};

export const useRaccourcis = (actions: ActionsClavier) => {
  // Les actions changent à chaque affichage : on garde toujours la dernière version.
  const dernieres = useRef(actions);
  dernieres.current = actions;
  useEffect(() => {
    const ecouter = (e: KeyboardEvent) => {
      if ((e.target as HTMLElement).closest('input, textarea, select, [contenteditable]')) return;
      const action = actionDeTouche(e);
      if (!action) return;
      e.preventDefault();
      dernieres.current[action]();
    };
    window.addEventListener('keydown', ecouter);
    return () => window.removeEventListener('keydown', ecouter);
  }, []);
};
