import { PrismaPg } from '@prisma/adapter-pg';
import { PrismaClient } from '@/prisma/client/client';

const garde = globalThis as unknown as { base?: PrismaClient };

/** La connexion à la base de données, partagée par toute l'application */
export const base = garde.base ??= new PrismaClient({
  adapter: new PrismaPg({ connectionString: process.env.DATABASE_URL }),
  // Les photos sont lourdes : on ne les lit que quand on les demande.
  omit: { article: { photo: true }, entreprise: { logo: true } }
});

export type Base = typeof base;
export type Transaction = Parameters<Parameters<Base['$transaction']>[0]>[0];
