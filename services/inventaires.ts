import type { z } from 'zod';
import { base, type Transaction } from '@/lib/base';
import { ErreurMetier, introuvable } from '@/lib/erreurs';
import type * as v from '@/validations';
import { changerStock, parArticle } from './stock';

export async function ouvrirInventaire({ titre, categorieId }: z.output<typeof v.inventaire>, auteurId: string) {
  const articles = await base.article.findMany({ where: { archive: false, categorieId: categorieId ?? undefined }, select: { id: true, stock: true } });
  if (!articles.length) throw new ErreurMetier("Il n'y a aucun article à compter.");
  const { id } = await base.inventaire.create({
    data: { titre, auteurId, lignes: { create: articles.map((a) => ({ articleId: a.id, prevu: a.stock })) } }
  });
  return { id };
}

async function ouvrir(tx: Transaction, id: number) {
  await tx.$queryRaw`SELECT id FROM "Inventaire" WHERE id = ${id} FOR UPDATE`;
  const inventaire = await tx.inventaire.findUnique({ where: { id }, include: { lignes: true } });
  if (!inventaire) throw introuvable('Inventaire');
  if (inventaire.etat !== 'OUVERT') throw new ErreurMetier('Cet inventaire est déjà terminé.', 409);
  return inventaire;
}

/**
 * Garde les quantités comptées. Le stock prévu est relevé à cet instant :
 * si des articles sortent ensuite, l'écart reste juste.
 */
export function enregistrerComptage(id: number, lignes: z.output<typeof v.comptage>['lignes']) {
  return base.$transaction(async (tx) => {
    const inventaire = await ouvrir(tx, id);
    for (const { id: ligneId, compte } of lignes) {
      const ligne = inventaire.lignes.find((l) => l.id === ligneId);
      if (!ligne) throw introuvable('Ligne');
      if ((ligne.compte?.toNumber() ?? null) === compte) continue;
      const { stock } = await tx.article.findUniqueOrThrow({ where: { id: ligne.articleId }, select: { stock: true } });
      await tx.ligneInventaire.update({ where: { id: ligneId }, data: { compte, prevu: stock } });
    }
  }, { timeout: 30_000 });
}

/** Applique les écarts au stock. Les articles non comptés ne changent pas. */
export function validerInventaire(id: number, auteurId: string) {
  return base.$transaction(async (tx) => {
    const inventaire = await ouvrir(tx, id);
    const comptees = inventaire.lignes.filter((l) => l.compte !== null);
    if (!comptees.length) throw new ErreurMetier('Comptez au moins un article avant de valider.');
    for (const l of parArticle(comptees)) {
      const ecart = l.compte!.minus(l.prevu).toNumber();
      if (ecart) await changerStock(tx, { articleId: l.articleId, type: 'INVENTAIRE', quantite: ecart, auteurId, inventaireId: id, motif: inventaire.titre });
    }
    await tx.inventaire.update({ where: { id }, data: { etat: 'VALIDE', valideLe: new Date() } });
  }, { timeout: 30_000 });
}

export function annulerInventaire(id: number) {
  return base.$transaction(async (tx) => {
    await ouvrir(tx, id);
    await tx.inventaire.update({ where: { id }, data: { etat: 'ANNULE' } });
  });
}
