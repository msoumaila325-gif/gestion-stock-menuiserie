import { base } from '@/lib/base';
import { introuvable } from '@/lib/erreurs';
import { envoyerImage, lireImage } from '@/lib/image';
import { route } from '@/lib/route';
import { ENTREPRISE_PROVISOIRE } from '@/reglages/application';

/** Le logo est public, pour l'écran de connexion */
export async function GET() {
  const e = await base.entreprise.findUnique({ where: { id: 1 }, select: { logo: true, logoType: true } });
  return e?.logo && e.logoType ? envoyerImage(e.logo, e.logoType) : new Response(null, { status: 404 });
}

export const PUT = route({ droit: 'admin' }, async ({ requete }) => {
  const { octets, type } = await lireImage(requete);
  const logo = { logo: octets, logoType: type, logoLe: new Date() };
  await base.entreprise.upsert({ where: { id: 1 }, create: { id: 1, ...ENTREPRISE_PROVISOIRE, ...logo }, update: logo });
});

export const DELETE = route({ droit: 'admin' }, async () => {
  const { count } = await base.entreprise.updateMany({ where: { id: 1 }, data: { logo: null, logoType: null, logoLe: null } });
  if (!count) throw introuvable('Logo');
});
