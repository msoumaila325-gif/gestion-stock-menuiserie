import type { z } from 'zod';
import { base, type Transaction } from '@/lib/base';
import { ErreurMetier, introuvable } from '@/lib/erreurs';
import type * as v from '@/validations';
import { arrondi, changerStock, parArticle } from './stock';

type NouvelleDemande = z.output<typeof v.demande>;
type Quantites = z.output<typeof v.quantites>['lignes'];

/** Réserve la demande à une seule personne à la fois, puis la relit */
async function ouvrir(tx: Transaction, id: number) {
  await tx.$queryRaw`SELECT id FROM "Demande" WHERE id = ${id} FOR UPDATE`;
  const demande = await tx.demande.findUnique({ where: { id }, include: { lignes: { include: { article: { select: { nom: true } } } } } });
  if (!demande) throw introuvable('Demande');
  return demande;
}

async function verifier(tx: Transaction, d: NouvelleDemande) {
  const menuisier = await tx.utilisateur.findFirst({ where: { id: d.menuisierId, role: 'MENUISIER', actif: true } });
  if (!menuisier) throw new ErreurMetier('Menuisier : à choisir dans la liste.');
  const articles = await tx.article.count({ where: { id: { in: d.lignes.map((l) => l.articleId) }, archive: false } });
  if (articles !== d.lignes.length) throw new ErreurMetier("Un article de la liste n'est plus utilisé. Rechargez la page.");
}

/** Enregistre la liste du menuisier. Le stock ne change pas encore. */
export function creerDemande(d: NouvelleDemande, auteurId: string) {
  return base.$transaction(async (tx) => {
    await verifier(tx, d);
    const { lignes, ...entete } = d;
    const { id } = await tx.demande.create({ data: { ...entete, auteurId, lignes: { create: lignes } } });
    return { id };
  });
}

/** Possible seulement tant que rien n'a été remis */
export function modifierDemande(id: number, { version, lignes, ...entete }: z.output<typeof v.demandeModifiee>) {
  return base.$transaction(async (tx) => {
    const demande = await ouvrir(tx, id);
    if (demande.etat !== 'EN_ATTENTE') throw new ErreurMetier('Cette demande ne peut plus être modifiée.', 409);
    if (demande.version !== version) throw new ErreurMetier("Quelqu'un vient de modifier cette demande. Rechargez la page.", 409);
    await verifier(tx, { ...entete, lignes });
    await tx.ligneDemande.deleteMany({ where: { demandeId: id } });
    await tx.demande.update({ where: { id }, data: { ...entete, version: { increment: 1 }, lignes: { create: lignes } } });
    return { id };
  });
}

/** Annule une demande, ou seulement ce qui reste à remettre si une partie est déjà partie */
export function annulerDemande(id: number) {
  return base.$transaction(async (tx) => {
    const demande = await ouvrir(tx, id);
    if (demande.etat !== 'EN_ATTENTE' && demande.etat !== 'PARTIELLE') throw new ErreurMetier('Cette demande est déjà terminée.', 409);
    await tx.demande.update({ where: { id }, data: { etat: demande.etat === 'PARTIELLE' ? 'REMISE' : 'ANNULEE' } });
  });
}

/** Le magasinier donne les articles : c'est ICI que le stock baisse */
export function remettre(id: number, quantites: Quantites, version: number, auteurId: string) {
  return base.$transaction(async (tx) => {
    const demande = await ouvrir(tx, id);
    if (demande.etat !== 'EN_ATTENTE' && demande.etat !== 'PARTIELLE') throw new ErreurMetier('Cette demande est déjà terminée.', 409);
    if (demande.version !== version) throw new ErreurMetier("Cette demande a changé depuis l'ouverture de la page. Rechargez la page avant de valider.", 409);
    const donnes = rapprocher(demande.lignes, quantites);
    if (!donnes.length) throw new ErreurMetier('Indiquez au moins une quantité remise.');
    for (const { ligne, quantite } of donnes) {
      if (quantite > arrondi(ligne.quantite.minus(ligne.remis).toNumber())) throw new ErreurMetier(`« ${ligne.article.nom} » : vous donnez plus que la quantité demandée.`);
      await changerStock(tx, { articleId: ligne.articleId, type: 'REMISE', quantite: -quantite, auteurId, demandeId: id });
      await tx.ligneDemande.update({ where: { id: ligne.id }, data: { remis: { increment: quantite } } });
    }
    const lignes = await tx.ligneDemande.findMany({ where: { demandeId: id } });
    const etat = lignes.every((l) => l.remis.equals(l.quantite)) ? 'REMISE' : 'PARTIELLE';
    await tx.demande.update({ where: { id }, data: { etat, version: { increment: 1 } } });
    return { etat };
  }, { timeout: 20_000 });
}

/** Le menuisier rapporte ce qu'il n'a pas utilisé : le stock remonte */
export function reprendre(id: number, quantites: Quantites, auteurId: string) {
  return base.$transaction(async (tx) => {
    const demande = await ouvrir(tx, id);
    const rendus = rapprocher(demande.lignes, quantites);
    if (!rendus.length) throw new ErreurMetier('Indiquez au moins une quantité rendue.');
    for (const { ligne, quantite } of rendus) {
      if (quantite > arrondi(ligne.remis.minus(ligne.rendu).toNumber())) throw new ErreurMetier(`« ${ligne.article.nom} » : le retour dépasse la quantité remise.`);
      await changerStock(tx, { articleId: ligne.articleId, type: 'RETOUR', quantite, auteurId, demandeId: id, motif: 'Surplus rendu' });
      await tx.ligneDemande.update({ where: { id: ligne.id }, data: { rendu: { increment: quantite } } });
    }
  }, { timeout: 20_000 });
}

/** Associe les quantités envoyées aux lignes de la demande, sans les zéros */
function rapprocher<L extends { id: number; articleId: number }>(lignes: L[], quantites: Quantites) {
  return parArticle(quantites.filter((q) => q.quantite > 0).map((q) => {
    const ligne = lignes.find((l) => l.id === q.id);
    if (!ligne) throw new ErreurMetier('Cette demande a changé. Rechargez la page.', 409);
    return { ligne, quantite: q.quantite, articleId: ligne.articleId };
  }));
}
