import { base } from '@/lib/base';
import { route } from '@/lib/route';
import { fournisseur } from '@/validations';

export const GET = route({ droit: 'articles.voir' }, () => base.fournisseur.findMany({ orderBy: { nom: 'asc' } }));
export const POST = route({ droit: 'articles.gerer', corps: fournisseur }, ({ corps }) => base.fournisseur.create({ data: corps }));
