import type { Metadata } from 'next';
import Link from 'next/link';
import { redirect } from 'next/navigation';
import { Entete, EtatD } from '@/composants/Elements';
import { base } from '@/lib/base';
import { lireFiltres, lireNumero, type Recherche } from '@/lib/filtres';
import { dateHeure, numeroDemande } from '@/lib/format';
import { exiger } from '@/lib/session';

export const metadata: Metadata = { title: 'Remise au magasin' };

export default async function Page({ searchParams }: { searchParams: Recherche }) {
  await exiger('remises.valider');
  const { numero } = await lireFiltres(searchParams);
  const id = lireNumero(numero);
  if (id && await base.demande.findUnique({ where: { id }, select: { id: true } })) redirect(`/demandes/${id}`);
  const demandes = await base.demande.findMany({ where: { etat: { in: ['EN_ATTENTE', 'PARTIELLE'] } }, include: { menuisier: true, commande: true, lignes: { include: { article: true } } }, orderBy: { id: 'asc' }, take: 100 });
  return (
    <>
      <Entete titre="Remise au magasin" sous="Un menuisier arrive avec sa fiche : écrivez le numéro écrit en haut à droite." />
      <form className="mb-8 flex max-w-lg gap-3"><input name="numero" aria-label="Numéro de la fiche" placeholder="D-0001" defaultValue={numero} autoComplete="off" className="champ text-lg" required /><button className="bouton">Ouvrir</button></form>
      {numero && <p role="alert" className="mb-6 rounded-md bg-rouge-clair px-3 py-2 font-medium text-rouge">Aucune fiche ne porte le numéro « {numero} ».</p>}
      <h2 className="mb-3">Fiches à servir</h2>
      <ul className="divide-y divide-trait border-y border-trait">
        {demandes.map((d) => {
          const manque = d.lignes.filter((l) => l.article.stock.lt(l.quantite.minus(l.remis))).length;
          return (
            <li key={d.id}><Link href={`/demandes/${d.id}`} className="flex flex-wrap items-center justify-between gap-x-4 gap-y-1 py-3 hover:text-vert">
              <span className="min-w-52 flex-1"><span className="font-semibold">{numeroDemande(d.id)} · {d.menuisier.nom}</span><span className="block text-sm text-gris">{d.commande?.meuble ?? 'Sans commande'} · {d.lignes.length} article{d.lignes.length > 1 ? 's' : ''} · {dateHeure(d.creeLe)}</span></span>
              {manque > 0 && <span className="text-sm font-semibold text-rouge">Il manque {manque} article{manque > 1 ? 's' : ''}</span>}<EtatD etat={d.etat} />
            </Link></li>
          );
        })}
        {!demandes.length && <li className="py-4 text-gris">Aucune fiche en attente.</li>}
      </ul>
    </>
  );
}
