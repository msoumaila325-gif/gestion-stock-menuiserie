import { base } from '@/lib/base';
import { introuvable } from '@/lib/erreurs';
import { numero, route } from '@/lib/route';
import { peut } from '@/reglages/droits';
import { archiverArticle } from '@/services/articles';
import { archivage, article } from '@/validations';

export const GET = route({ droit: 'articles.voir' }, async ({ id, personne }) => {
  const trouve = await base.article.findUnique({ where: { id: numero(id) }, include: { categorie: true } });
  if (!trouve) throw introuvable('Article');
  return peut(personne, 'prix.voir') ? trouve : { ...trouve, prixAchat: undefined };
});

/** Le stock n'est pas modifiable ici : il change seulement par un mouvement */
export const PUT = route({ droit: 'articles.gerer', corps: article }, async ({ id, corps: { prixAchat, ...corps }, personne }) => {
  await base.article.update({ where: { id: numero(id) }, data: { ...corps, ...(peut(personne, 'prix.voir') && { prixAchat }) } });
});

export const PATCH = route({ droit: 'articles.gerer', corps: archivage }, ({ id, corps }) => archiverArticle(numero(id), corps.archive));
