import { base } from '@/lib/base';
import { route } from '@/lib/route';
import { enregistrerEntree } from '@/services/entrees';
import { entree } from '@/validations';

export const GET = route({ droit: 'entrees.gerer' }, () => base.entree.findMany({ include: { fournisseur: true, lignes: true }, orderBy: { id: 'desc' }, take: 100 }));
export const POST = route({ droit: 'entrees.gerer', corps: entree }, ({ corps, personne }) => enregistrerEntree(corps, personne.id));
