import { base } from '@/lib/base';
import { route } from '@/lib/route';
import { ouvrirInventaire } from '@/services/inventaires';
import { inventaire } from '@/validations';

export const GET = route({ droit: 'inventaires.gerer' }, () => base.inventaire.findMany({ orderBy: { id: 'desc' }, take: 100 }));
export const POST = route({ droit: 'inventaires.gerer', corps: inventaire }, ({ corps, personne }) => ouvrirInventaire(corps, personne.id));
