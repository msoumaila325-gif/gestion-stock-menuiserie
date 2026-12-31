import type { z } from 'zod';
import { base } from '@/lib/base';
import type * as v from '@/validations';
import { changerStock, parArticle } from './stock';

/** Enregistre une livraison : le stock de chaque article monte */
export function enregistrerEntree({ lignes, ...entete }: z.output<typeof v.entree>, auteurId: string) {
  return base.$transaction(async (tx) => {
    const { id } = await tx.entree.create({ data: { ...entete, auteurId, lignes: { create: lignes } } });
    for (const l of parArticle(lignes)) {
      await changerStock(tx, { articleId: l.articleId, type: 'ENTREE', quantite: l.quantite, auteurId, entreeId: id });
      // Le dernier prix payé devient le prix d'achat de l'article.
      if (l.prixUnitaire != null) await tx.article.update({ where: { id: l.articleId }, data: { prixAchat: l.prixUnitaire } });
    }
    return { id };
  }, { timeout: 20_000 });
}
