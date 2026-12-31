import { base } from '@/lib/base';
import { route } from '@/lib/route';
import { peut } from '@/reglages/droits';
import { creerCommande } from '@/services/commandes';
import { commande } from '@/validations';

export const GET = route({}, ({ personne }) => base.commande.findMany({
  where: peut(personne, 'commandes.voir') ? {} : { menuisierId: personne.id }, orderBy: { id: 'desc' }, take: 100
}));
export const POST = route({ droit: 'commandes.gerer', corps: commande }, ({ corps, personne }) => creerCommande(corps, personne.id));
