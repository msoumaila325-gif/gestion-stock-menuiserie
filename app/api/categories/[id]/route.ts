import { base } from '@/lib/base';
import { ErreurMetier } from '@/lib/erreurs';
import { numero, route } from '@/lib/route';
import { archivage, nomSeul } from '@/validations';

export const PUT = route({ droit: 'articles.gerer', corps: nomSeul }, ({ id, corps }) => base.categorie.update({ where: { id: numero(id) }, data: corps }));

export const PATCH = route({ droit: 'articles.gerer', corps: archivage }, async ({ id, corps }) => {
  if (corps.archive && await base.article.findFirst({ where: { categorieId: numero(id), archive: false } }))
    throw new ErreurMetier("Cette catégorie contient encore des articles. Changez d'abord leur catégorie.", 409);
  await base.categorie.update({ where: { id: numero(id) }, data: corps });
});
