import { base } from '@/lib/base';
import { introuvable } from '@/lib/erreurs';
import { envoyerImage, lireImage } from '@/lib/image';
import { numero, route } from '@/lib/route';

export const GET = route({}, async ({ id }) => {
  const a = await base.article.findUnique({ where: { id: numero(id) }, select: { photo: true, photoType: true } });
  if (!a?.photo || !a.photoType) throw introuvable('Photo');
  return envoyerImage(a.photo, a.photoType);
});

export const PUT = route({ droit: 'articles.gerer' }, async ({ id, requete }) => {
  const { octets, type } = await lireImage(requete);
  await base.article.update({ where: { id: numero(id) }, data: { photo: octets, photoType: type, photoLe: new Date() } });
});

export const DELETE = route({ droit: 'articles.gerer' }, async ({ id }) => {
  await base.article.update({ where: { id: numero(id) }, data: { photo: null, photoType: null, photoLe: null } });
});
