import { randomUUID } from 'node:crypto';
import { hashPassword } from 'better-auth/crypto';
import type { z } from 'zod';
import { base, type Base } from '@/lib/base';
import { ErreurMetier } from '@/lib/erreurs';
import type * as v from '@/validations';

/** Better Auth demande une adresse e-mail ; les menuisiers n'en ont pas toujours, on en fabrique une. */
const adresse = (identifiant: string) => `${identifiant}@compte.invalid`;

export async function creerUtilisateur({ motDePasse, ...donnees }: z.output<typeof v.nouvelUtilisateur>, client: Pick<Base, 'utilisateur'> = base) {
  const id = randomUUID();
  await client.utilisateur.create({
    data: {
      ...donnees, id, email: adresse(donnees.identifiant),
      comptes: { create: { id: randomUUID(), accountId: id, providerId: 'credential', password: await hashPassword(motDePasse) } }
    }
  });
  return { id };
}

export async function modifierUtilisateur(id: string, { motDePasse, ...donnees }: z.output<typeof v.utilisateurModifie>, auteurId: string) {
  if (id === auteurId && (!donnees.actif || donnees.role !== 'ADMINISTRATEUR')) throw new ErreurMetier('Vous ne pouvez pas retirer vos propres droits d’administrateur.', 409);
  const password = motDePasse ? await hashPassword(motDePasse) : null;
  await base.$transaction(async (tx) => {
    await tx.utilisateur.update({ where: { id }, data: { ...donnees, email: adresse(donnees.identifiant) } });
    if (password) await tx.compte.updateMany({ where: { userId: id, providerId: 'credential' }, data: { password } });
    // Un compte fermé ou un mot de passe changé déconnecte la personne partout.
    if (!donnees.actif || (password && id !== auteurId)) await tx.session.deleteMany({ where: { userId: id } });
  });
  return { id };
}
