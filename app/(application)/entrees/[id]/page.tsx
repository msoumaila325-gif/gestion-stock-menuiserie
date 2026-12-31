import Link from 'next/link';
import { notFound } from 'next/navigation';
import { Entete, Tableau } from '@/composants/Elements';
import { base } from '@/lib/base';
import { lireNumero } from '@/lib/filtres';
import { dateHeure, numeroEntree, prix, quantite } from '@/lib/format';
import { exiger } from '@/lib/session';

export default async function Page({ params }: { params: Promise<{ id: string }> }) {
  await exiger('entrees.gerer');
  const id = lireNumero((await params).id);
  const e = id && await base.entree.findUnique({ where: { id }, include: { fournisseur: true, auteur: true, lignes: { include: { article: true }, orderBy: { id: 'asc' } } } });
  if (!e) notFound();
  return (
    <>
      <Entete titre={`Entrée ${numeroEntree(e.id)}`} sous={`${dateHeure(e.creeLe)} · ${e.fournisseur?.nom ?? 'Fournisseur non précisé'} · par ${e.auteur.nom}`} retour={{ href: '/entrees', nom: 'Entrées' }}><Link href="/entrees/nouvelle" className="bouton">Nouvelle entrée</Link></Entete>
      {e.note && <p className="mb-5">{e.note}</p>}
      <Tableau lignes={e.lignes.length} vide="">
        <thead><tr><th>Article</th><th className="n">Quantité</th><th className="n">Prix unitaire</th><th className="n">Montant</th></tr></thead>
        <tbody>{e.lignes.map((l) => <tr key={l.id}><td className="font-medium">{l.article.nom}</td><td className="n">{quantite(l.quantite, l.article.unite)}</td><td className="n">{prix(l.prixUnitaire)}</td><td className="n">{l.prixUnitaire == null ? '' : prix(Math.round(l.quantite.toNumber() * l.prixUnitaire))}</td></tr>)}</tbody>
      </Tableau>
      <p className="mt-4 text-gris">Une erreur dans cette livraison ? Corrigez la quantité depuis « Casses et corrections », avec un motif.</p>
    </>
  );
}
