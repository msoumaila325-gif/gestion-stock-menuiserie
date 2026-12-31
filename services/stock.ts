import type { Transaction } from '@/lib/base';
import { ErreurMetier, introuvable } from '@/lib/erreurs';
import { quantite as ecrire } from '@/lib/format';
import type { TypeMouvement } from '@/prisma/client/enums';

type Changement = {
  articleId: number;
  type: TypeMouvement;
  /** Positif pour ajouter au stock, négatif pour enlever */
  quantite: number;
  auteurId: string;
  motif?: string | null;
  entreeId?: number;
  demandeId?: number;
  inventaireId?: number;
};

/**
 * LE SEUL endroit du code qui change un stock.
 * Le stock et le journal changent ensemble, et le stock ne descend jamais sous zéro,
 * même si deux personnes valident au même instant.
 */
export async function changerStock(tx: Transaction, c: Changement) {
  const { count } = await tx.article.updateMany({
    where: { id: c.articleId, stock: { gte: -c.quantite } },
    data: { stock: { increment: c.quantite } }
  });
  const article = await tx.article.findUnique({ where: { id: c.articleId }, select: { nom: true, unite: true, stock: true } });
  if (!article) throw introuvable('Article');
  if (!count) throw new ErreurMetier(`Stock insuffisant pour « ${article.nom} » : il reste ${ecrire(article.stock, article.unite)}.`, 409);
  await tx.mouvement.create({ data: { ...c, stockApres: article.stock } });
}

/** Toujours dans le même ordre, pour que deux enregistrements simultanés ne se bloquent pas */
export const parArticle = <T extends { articleId: number }>(lignes: T[]) => [...lignes].sort((a, b) => a.articleId - b.articleId);

/** Les calculs sur les quantités, sans les petites erreurs de virgule de l'ordinateur */
export const arrondi = (n: number) => Math.round(n * 100) / 100;
