import { numero, route } from '@/lib/route';
import { validerInventaire } from '@/services/inventaires';

/** Applique les écarts au stock */
export const POST = route({ droit: 'inventaires.gerer' }, ({ id, personne }) => validerInventaire(numero(id), personne.id));
