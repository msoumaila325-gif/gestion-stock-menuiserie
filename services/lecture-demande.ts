import { notFound } from 'next/navigation';
import { base } from '@/lib/base';
import { lireNumero } from '@/lib/filtres';
import { peut, type Personne } from '@/reglages/droits';

/** Une demande avec tous ses détails, si la personne a le droit de la voir */
export async function lireDemande(texte: string, personne: Personne) {
  const id = lireNumero(texte);
  const demande = id && await base.demande.findUnique({ where: { id }, include: { menuisier: true, auteur: true, commande: true, lignes: { include: { article: { include: { categorie: true } } }, orderBy: { id: 'asc' } } } });
  const permis = (['demandes.voir', 'demandes.gerer', 'remises.valider'] as const).some((d) => peut(personne, d));
  if (!demande || (!permis && demande.menuisierId !== personne.id)) notFound();
  return demande;
}
