import { fichierExcel } from '@/lib/csv';
import { introuvable } from '@/lib/erreurs';
import { dateHeure, numeroCommande, numeroDemande } from '@/lib/format';
import { route } from '@/lib/route';
import { base } from '@/lib/base';
import { AVANCEMENTS, TYPES_MOUVEMENT } from '@/reglages/application';
import { peut } from '@/reglages/droits';
import { listerArticles } from '@/services/articles';
import { chiffresDuJour, listerMouvements } from '@/services/rapports';

/** chiffres (tableau de bord), ou un fichier pour Excel : articles, mouvements, commandes */
export const GET = route({ droit: 'rapports.voir' }, async ({ requete, personne }) => {
  const nom = requete.nextUrl.pathname.split('/').pop();
  if (nom === 'chiffres') return chiffresDuJour();
  if (nom === 'articles') {
    const prix = peut(personne, 'prix.voir');
    return fichierExcel('articles', [
      ['Référence', 'Article', 'Catégorie', 'Unité', 'Stock', 'Déjà demandé', "Seuil d'alerte", ...(prix ? ["Prix d'achat", 'Valeur du stock'] : [])],
      ...(await listerArticles()).map((a) => [a.reference, a.nom, a.categorie.nom, a.unite, a.stock, a.demande, a.seuil, ...(prix ? [a.prixAchat, a.prixAchat == null ? null : Math.round(a.prixAchat * a.stock)] : [])])
    ]);
  }
  if (nom === 'mouvements') return fichierExcel('mouvements', [
    ['Date', 'Type', 'Référence', 'Article', 'Quantité', 'Unité', 'Stock après', 'Enregistré par', 'Demande', 'Menuisier', 'Meuble', 'Motif'],
    ...(await listerMouvements(Object.fromEntries(requete.nextUrl.searchParams), 50_000)).map((m) => [
      dateHeure(m.creeLe), TYPES_MOUVEMENT[m.type], m.article.reference, m.article.nom, m.quantite.toNumber(), m.article.unite, m.stockApres.toNumber(),
      m.auteur.nom, m.demande && numeroDemande(m.demande.id), m.demande?.menuisier.nom, m.demande?.commande?.meuble, m.motif
    ])
  ]);
  if (nom === 'commandes' && peut(personne, 'commandes.voir')) return fichierExcel('commandes', [
    ['Numéro', 'Client', 'Téléphone', 'Meuble', 'Menuisier', 'Avancement', 'Date prévue', 'Enregistrée le'],
    ...(await base.commande.findMany({ include: { menuisier: true }, orderBy: { id: 'desc' } })).map((c) => [
      numeroCommande(c.id), c.client, c.telephone, c.meuble, c.menuisier?.nom, AVANCEMENTS[c.avancement], c.datePrevue?.toISOString().slice(0, 10), dateHeure(c.creeLe)
    ])
  ]);
  throw introuvable('Rapport');
});
