import { numero, route } from '@/lib/route';
import { reprendre } from '@/services/demandes';
import { quantites } from '@/validations';

/** Reprend un surplus : le stock remonte */
export const POST = route({ droit: 'remises.valider', corps: quantites }, ({ id, corps, personne }) => reprendre(numero(id), corps.lignes, personne.id));
