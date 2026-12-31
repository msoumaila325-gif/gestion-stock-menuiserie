import { base } from '@/lib/base';
import { numero, route } from '@/lib/route';
import { archivage, fournisseur } from '@/validations';

export const PUT = route({ droit: 'articles.gerer', corps: fournisseur }, ({ id, corps }) => base.fournisseur.update({ where: { id: numero(id) }, data: corps }));
export const PATCH = route({ droit: 'articles.gerer', corps: archivage }, ({ id, corps }) => base.fournisseur.update({ where: { id: numero(id) }, data: corps }));
