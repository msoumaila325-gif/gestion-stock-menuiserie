import type { z } from 'zod';
import { base, type Transaction } from '@/lib/base';
import { ErreurMetier, interdit, introuvable } from '@/lib/erreurs';
import { peut, type Personne } from '@/reglages/droits';
import type * as v from '@/validations';

type Commande = z.output<typeof v.commande>;

async function verifierMenuisier(tx: Transaction, id: string | null, actuel?: string | null) {
  if (id && id !== actuel && !await tx.utilisateur.findFirst({ where: { id, role: 'MENUISIER', actif: true } })) throw new ErreurMetier('Menuisier : à choisir dans la liste.');
}

export function creerCommande(donnees: Commande, auteurId: string) {
  return base.$transaction(async (tx) => {
    await verifierMenuisier(tx, donnees.menuisierId);
    const { id } = await tx.commande.create({ data: { ...donnees, auteurId, suivis: { create: { avancement: 'A_FAIRE', auteurId, note: 'Commande enregistrée' } } } });
    return { id };
  });
}

export function modifierCommande(id: number, donnees: Commande) {
  return base.$transaction(async (tx) => {
    const commande = await tx.commande.findUnique({ where: { id } });
    if (!commande) throw introuvable('Commande');
    await verifierMenuisier(tx, donnees.menuisierId, commande.menuisierId);
    await tx.commande.update({ where: { id }, data: donnees });
    return { id };
  });
}

/** Le menuisier fait avancer ses propres meubles ; livrer ou annuler revient au bureau */
export function changerAvancement(id: number, { avancement, note }: z.output<typeof v.avancement>, personne: Personne) {
  return base.$transaction(async (tx) => {
    const commande = await tx.commande.findUnique({ where: { id } });
    if (!commande) throw introuvable('Commande');
    if (!peut(personne, 'commandes.gerer')) {
      if (commande.menuisierId !== personne.id) throw interdit();
      const fini = (a: string) => a === 'LIVRE' || a === 'ANNULE';
      if (fini(avancement) || fini(commande.avancement)) throw new ErreurMetier('Seul le bureau peut livrer, annuler ou rouvrir une commande.', 403);
    }
    if (avancement === commande.avancement && !note) throw new ErreurMetier('Choisissez un autre avancement ou écrivez une note.');
    await tx.commande.update({ where: { id }, data: { avancement } });
    await tx.suiviAvancement.create({ data: { commandeId: id, avancement, note, auteurId: personne.id } });
  });
}
