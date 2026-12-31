import { numero, route } from '@/lib/route';
import { changerAvancement } from '@/services/commandes';
import { avancement } from '@/validations';

/** Ouvert au menuisier pour ses propres meubles : le contrôle est dans services/commandes.ts */
export const POST = route({ corps: avancement }, ({ id, corps, personne }) => changerAvancement(numero(id), corps, personne));
