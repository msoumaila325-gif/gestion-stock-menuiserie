import { base } from '@/lib/base';
import { route } from '@/lib/route';
import { nomSeul } from '@/validations';

export const GET = route({ droit: 'articles.voir' }, () => base.categorie.findMany({ orderBy: { nom: 'asc' } }));
export const POST = route({ droit: 'articles.gerer', corps: nomSeul }, ({ corps }) => base.categorie.create({ data: corps }));
