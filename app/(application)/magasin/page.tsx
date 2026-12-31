import type { Metadata } from 'next';
import { CircleCheck, TriangleAlert } from 'lucide-react';
import Link from 'next/link';
import { redirect } from 'next/navigation';
import { Entete, EtatD, Initiales, Vignette } from '@/composants/Elements';
import { base } from '@/lib/base';
import { lireFiltres, lireNumero, type Recherche } from '@/lib/filtres';
import { dateHeure, numeroDemande, quantite } from '@/lib/format';
import { exiger } from '@/lib/session';

export const metadata: Metadata = { title: 'Remise au magasin' };

export default async function Page({ searchParams }: { searchParams: Recherche }) {
  await exiger('remises.valider');
  const { numero } = await lireFiltres(searchParams);
  const id = lireNumero(numero);
  if (id && await base.demande.findUnique({ where: { id }, select: { id: true } })) redirect(`/demandes/${id}`);
  const demandes = await base.demande.findMany({ where: { etat: { in: ['EN_ATTENTE', 'PARTIELLE'] } }, include: { menuisier: true, commande: true, lignes: { include: { article: { include: { categorie: true } } } } }, orderBy: { id: 'asc' }, take: 100 });
  return (
    <>
      <Entete titre="Remise au magasin" sous="Un menuisier arrive avec sa fiche : écrivez le numéro écrit en haut à droite." />
      <form className="mb-8 rounded-xl bg-nuit p-5 text-white sm:p-6">
        <label htmlFor="numero" className="mb-2 block text-lg font-semibold">Numéro de la fiche</label>
        <span className="flex max-w-lg gap-3"><input id="numero" name="numero" placeholder="D-0001" defaultValue={numero} autoComplete="off" className="champ min-h-14 text-2xl font-semibold tracking-wide text-encre" required /><button className="bouton min-h-14 px-6 text-lg">Ouvrir</button></span>
      </form>
      {numero && <p role="alert" className="mb-6 rounded-lg bg-danger-clair px-3 py-2 font-medium text-danger">Aucune fiche ne porte le numéro « {numero} ».</p>}
      <h2 className="mb-3">Fiches à servir</h2>
      <ul className="grid gap-4 md:grid-cols-2">
        {demandes.map((d) => {
          const restes = d.lignes.map((l) => ({ ...l, reste: l.quantite.minus(l.remis) })).filter((l) => l.reste.gt(0));
          const manque = restes.filter((l) => l.article.stock.lt(l.reste)).length;
          return (
            <li key={d.id}><Link href={`/demandes/${d.id}`} className="flex h-full flex-col rounded-xl border border-trait bg-white hover:border-marque">
              <span className="flex items-center gap-3 border-b border-trait p-4"><Initiales nom={d.menuisier.nom} taille={44} /><span className="flex-1"><span className="block text-lg font-semibold">{d.menuisier.nom}</span><span className="block text-sm text-gris">{numeroDemande(d.id)} · {d.commande?.meuble ?? 'Sans commande'}</span></span><EtatD etat={d.etat} /></span>
              <span className="grid gap-2.5 p-4">
                {restes.slice(0, 4).map((l) => <span key={l.id} className="flex items-center gap-3"><Vignette article={l.article} taille={34} /><span className="flex-1">{l.article.nom}</span><span className={`font-semibold whitespace-nowrap ${l.article.stock.lt(l.reste) ? 'text-danger' : ''}`}>{quantite(l.reste, l.article.unite)}</span></span>)}
                {restes.length > 4 && <span className="text-sm text-gris">et {restes.length - 4} autre{restes.length > 5 ? 's' : ''}</span>}
              </span>
              <span className={`mt-auto flex items-center gap-2 border-t border-trait px-4 py-3 text-sm font-semibold ${manque ? 'text-danger' : 'text-bon'}`}>{manque ? <><TriangleAlert size={18} aria-hidden />Il manque {manque} article{manque > 1 ? 's' : ''}</> : <><CircleCheck size={18} aria-hidden />Tout est en stock</>}<span className="ml-auto font-normal text-gris">{dateHeure(d.creeLe)}</span></span>
            </Link></li>
          );
        })}
      </ul>
      {!demandes.length && <p className="carte py-10 text-center text-gris">Aucune fiche en attente.</p>}
    </>
  );
}
