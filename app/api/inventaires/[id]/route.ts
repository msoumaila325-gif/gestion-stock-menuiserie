import { numero, route } from '@/lib/route';
import { annulerInventaire, enregistrerComptage } from '@/services/inventaires';
import { comptage } from '@/validations';

export const PUT = route({ droit: 'inventaires.gerer', corps: comptage }, ({ id, corps }) => enregistrerComptage(numero(id), corps.lignes));
export const DELETE = route({ droit: 'inventaires.gerer' }, ({ id }) => annulerInventaire(numero(id)));
