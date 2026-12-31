import { base } from '@/lib/base';
import { ErreurMetier } from '@/lib/erreurs';
import type { z } from 'zod';
import type * as v from '@/validations';
import { changerStock } from './stock';

/** Quantités demandées mais pas encore remises, par article */
export async function dejaDemandees(sauf?: number) {
  const lignes = await base.ligneDemande.findMany({
    where: { demande: { etat: { in: ['EN_ATTENTE', 'PARTIELLE'] } }, demandeId: sauf ? { not: sauf } : undefined },
    select: { articleId: true, quantite: true, remis: true }
  });
  const total = new Map<number, number>();
  for (const l of lignes) total.set(l.articleId, (total.get(l.articleId) ?? 0) + l.quantite.minus(l.remis).toNumber());
  return total;
}

export async function listerArticles(f: { recherche?: string; categorieId?: number; archives?: boolean; alerte?: boolean } = {}) {
  const [articles, demandes] = await Promise.all([
    base.article.findMany({
      where: {
        archive: f.archives ?? false,
        categorieId: f.categorieId,
        stock: f.alerte ? { lte: base.article.fields.seuil } : undefined,
        OR: f.recherche ? [{ nom: { contains: f.recherche, mode: 'insensitive' } }, { reference: { contains: f.recherche, mode: 'insensitive' } }] : undefined
      },
      include: { categorie: true }, orderBy: { nom: 'asc' }
    }),
    dejaDemandees()
  ]);
  return articles.map((a) => ({ ...a, stock: a.stock.toNumber(), seuil: a.seuil.toNumber(), demande: demandes.get(a.id) ?? 0 }));
}
export type ArticleListe = Awaited<ReturnType<typeof listerArticles>>[number];

/** La liste courte utilisée pour choisir un article dans un formulaire */
export async function choixArticles(sauf?: number) {
  const [articles, demandes] = await Promise.all([
    base.article.findMany({ where: { archive: false }, select: { id: true, nom: true, reference: true, unite: true, stock: true, photoLe: true, categorie: { select: { nom: true } } }, orderBy: { nom: 'asc' } }),
    dejaDemandees(sauf)
  ]);
  return articles.map((a) => ({ ...a, stock: a.stock.toNumber(), demande: demandes.get(a.id) ?? 0 }));
}
export type ChoixArticle = Awaited<ReturnType<typeof choixArticles>>[number];

export function creerArticle({ stockDepart, ...donnees }: z.output<typeof v.nouvelArticle>, auteurId: string) {
  return base.$transaction(async (tx) => {
    const article = await tx.article.create({ data: donnees });
    if (stockDepart) await changerStock(tx, { articleId: article.id, type: 'CORRECTION', quantite: stockDepart, auteurId, motif: 'Stock de départ' });
    return { id: article.id };
  });
}

export async function archiverArticle(id: number, archive: boolean) {
  if (archive && await base.ligneDemande.findFirst({ where: { articleId: id, demande: { etat: { in: ['EN_ATTENTE', 'PARTIELLE'] } } } }))
    throw new ErreurMetier('Cet article est dans une demande en attente. Terminez ou annulez la demande avant de le retirer.', 409);
  await base.article.update({ where: { id }, data: { archive } });
}
