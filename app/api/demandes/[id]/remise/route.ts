import { numero, route } from '@/lib/route';
import { remettre } from '@/services/demandes';
import { remise } from '@/validations';

/** Valide la remise : le stock baisse */
export const POST = route({ droit: 'remises.valider', corps: remise }, ({ id, corps, personne }) => remettre(numero(id), corps.lignes, corps.version, personne.id));
