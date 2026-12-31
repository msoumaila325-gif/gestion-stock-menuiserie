import { cache } from 'react';
import { headers } from 'next/headers';
import { notFound, redirect } from 'next/navigation';
import { peut, type Droit, type Personne } from '@/reglages/droits';
import { base } from './base';
import { connexion } from './connexion';

/** La personne connectée, relue dans la base à chaque page : un droit retiré s'applique tout de suite */
export const personneConnectee = cache(async (): Promise<Personne | null> => {
  const session = await connexion.api.getSession({ headers: await headers() });
  if (!session) return null;
  return base.utilisateur.findFirst({
    where: { id: session.user.id, actif: true },
    select: { id: true, nom: true, identifiant: true, role: true, droits: true }
  });
});

/** À mettre en haut de chaque page : renvoie vers la connexion, ou « introuvable » si le droit manque */
export async function exiger(droit?: Droit | 'admin'): Promise<Personne> {
  const personne = await personneConnectee();
  if (!personne) redirect('/connexion');
  if (droit && !peut(personne, droit)) notFound();
  return personne;
}
