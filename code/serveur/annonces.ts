/**
 * Annonces des changements faits par le serveur (projet enregistré, média importé), pour que
 * l'éditeur ouvert dans le navigateur se mette à jour tout seul, par exemple quand Claude
 * modifie le projet par le MCP. Le navigateur les reçoit par GET /api/evenements.
 */

/**
 * Un changement. `auteur` : identifiant de l'onglet de l'éditeur qui a enregistré le projet
 * (null pour le MCP ou un autre outil), pour qu'un onglet ignore ses propres enregistrements.
 */
export type Annonce = { type: 'projet'; id: string; auteur: string | null } | { type: 'medias' };

/** Crée un tableau d'annonces : on y publie un changement, les abonnés le reçoivent. */
export const creerAnnonces = () => {
  const abonnes = new Set<(annonce: Annonce) => void>();

  /** Prévient tous les abonnés. Un abonné en erreur n'empêche pas les autres d'être prévenus. */
  const publier = (annonce: Annonce) => {
    for (const abonne of abonnes) {
      try {
        abonne(annonce);
      } catch (e) {
        console.error('Annonce non transmise :', (e as Error).message);
      }
    }
  };

  /** Ajoute un abonné ; renvoie la fonction qui le retire. */
  const abonner = (abonne: (annonce: Annonce) => void) => {
    abonnes.add(abonne);
    return () => void abonnes.delete(abonne);
  };

  return { publier, abonner, nombreAbonnes: () => abonnes.size };
};

export type Annonces = ReturnType<typeof creerAnnonces>;
