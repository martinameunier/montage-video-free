/** Section repliable du panneau de droite, avec un texte d'aide facultatif. */
import React from 'react';

export const Section: React.FC<{ titre: string; aide?: string; children: React.ReactNode }> = ({ titre, aide, children }) => (
  <details className="section" open>
    <summary>{titre}</summary>
    {aide ? <p className="note">{aide}</p> : null}
    {children}
  </details>
);
