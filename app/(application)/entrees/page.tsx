import type { Metadata } from 'next';
import Link from 'next/link';
import { Entete, Pages, Tableau } from '@/composants/Elements';
import { base } from '@/lib/base';
import { lireFiltres, lirePage, PAR_PAGE, type Recherche } from '@/lib/filtres';
import { dateHeure, numeroEntree, prix } from '@/lib/format';
import { exiger } from '@/lib/session';

export const metadata: Metadata = { title: 'Entrées de stock' };

export default async function Page({ searchParams }: { searchParams: Recherche }) {
  await exiger('entrees.gerer');
  const f = await lireFiltres(searchParams), page = lirePage(f);
  const [entrees, total] = await Promise.all([
    base.entree.findMany({ include: { fournisseur: true, auteur: true, lignes: true }, orderBy: { id: 'desc' }, take: PAR_PAGE, skip: (page - 1) * PAR_PAGE }), base.entree.count()
  ]);
  return (
    <>
      <Entete titre="Entrées de stock" sous="Chaque livraison augmente le stock."><Link href="/entrees/nouvelle" className="bouton">Nouvelle entrée</Link></Entete>
      <Tableau lignes={entrees.length} vide="Aucune livraison enregistrée.">
        <thead><tr><th>Numéro</th><th>Date</th><th>Fournisseur</th><th className="n">Articles</th><th className="n">Montant</th><th>Enregistrée par</th></tr></thead>
        <tbody>
          {entrees.map((e) => (
            <tr key={e.id} className="hover:bg-fond">
              <td><Link className="lien" href={`/entrees/${e.id}`}>{numeroEntree(e.id)}</Link></td><td className="whitespace-nowrap">{dateHeure(e.creeLe)}</td><td>{e.fournisseur?.nom ?? 'Non précisé'}</td>
              <td className="n">{e.lignes.length}</td><td className="n whitespace-nowrap">{prix(Math.round(e.lignes.reduce((s, l) => s + l.quantite.toNumber() * (l.prixUnitaire ?? 0), 0)) || null)}</td><td>{e.auteur.nom}</td>
            </tr>
          ))}
        </tbody>
      </Tableau>
      <Pages page={page} total={total} filtres={f} base="/entrees" />
    </>
  );
}
