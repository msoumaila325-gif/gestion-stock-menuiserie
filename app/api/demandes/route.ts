import { base } from '@/lib/base';
import { route } from '@/lib/route';
import { peut } from '@/reglages/droits';
import { creerDemande } from '@/services/demandes';
import { demande } from '@/validations';

export const GET = route({}, ({ personne }) => base.demande.findMany({
  where: peut(personne, 'demandes.voir') ? {} : { menuisierId: personne.id }, include: { lignes: true }, orderBy: { id: 'desc' }, take: 100
}));
export const POST = route({ droit: 'demandes.gerer', corps: demande }, ({ corps, personne }) => creerDemande(corps, personne.id));
