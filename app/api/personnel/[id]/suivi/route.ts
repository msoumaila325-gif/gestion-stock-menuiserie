import { base } from '@/lib/base';
import { interdit } from '@/lib/erreurs';
import { route } from '@/lib/route';
import { peut } from '@/reglages/droits';
import { materielRecu } from '@/services/rapports';

/** Les travaux et le matériel d'un menuisier. Chacun peut voir les siens. */
export const GET = route({}, async ({ id, personne }) => {
  if (id !== personne.id && !peut(personne, 'personnel.voir')) throw interdit();
  const [travaux, materiel] = await Promise.all([base.commande.findMany({ where: { menuisierId: id }, orderBy: { id: 'desc' } }), materielRecu(id)]);
  return { travaux, materiel };
});
