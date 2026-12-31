import { numero, route } from '@/lib/route';
import { modifierCommande } from '@/services/commandes';
import { commande } from '@/validations';

export const PUT = route({ droit: 'commandes.gerer', corps: commande }, ({ id, corps }) => modifierCommande(numero(id), corps));
