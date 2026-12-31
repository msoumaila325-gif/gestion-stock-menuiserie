import { cache } from 'react';
import { connection } from 'next/server';
import { ENTREPRISE_PROVISOIRE } from '@/reglages/application';
import { base } from './base';

/** Le nom, l'adresse et le logo : ceux de l'écran Réglages, sinon les provisoires */
export const entreprise = cache(async () => {
  await connection();
  const e = await base.entreprise.findUnique({ where: { id: 1 } });
  return { ...ENTREPRISE_PROVISOIRE, logoLe: null, ...e, logo: e?.logoLe ? `/api/entreprise/logo?v=${e.logoLe.getTime()}` : null };
});
export type Entreprise = Awaited<ReturnType<typeof entreprise>>;
