import { base } from '@/lib/base';
import { numeroCommande } from '@/lib/format';

export const choixMenuisiers = () => base.utilisateur.findMany({ where: { role: 'MENUISIER', actif: true }, select: { id: true, nom: true }, orderBy: { nom: 'asc' } });

/** Les commandes encore ouvertes, plus celle déjà choisie */
export async function choixCommandes(actuelle?: number | null) {
  const commandes = await base.commande.findMany({ where: { OR: [{ avancement: { in: ['A_FAIRE', 'EN_COURS'] } }, { id: actuelle ?? -1 }] }, orderBy: { id: 'desc' } });
  return commandes.map((c) => ({ id: c.id, titre: `${numeroCommande(c.id)} · ${c.meuble} (${c.client})`, menuisierId: c.menuisierId }));
}
