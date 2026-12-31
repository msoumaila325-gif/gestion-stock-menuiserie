import type { Metadata } from 'next';
import { Columns3, List } from 'lucide-react';
import Link from 'next/link';
import { Chercher, Entete, EtatC, Initiales, Onglets, Pages, Tableau } from '@/composants/Elements';
import { base } from '@/lib/base';
import { adresse, lireFiltres, lireNumero, lirePage, PAR_PAGE, type Recherche } from '@/lib/filtres';
import { aujourdhui, jour, numeroCommande } from '@/lib/format';
import { exiger } from '@/lib/session';
import type { Prisma } from '@/prisma/client/client';
import type { Avancement } from '@/prisma/client/enums';
import { AVANCEMENTS } from '@/reglages/application';
import { peut } from '@/reglages/droits';

export const metadata: Metadata = { title: 'Commandes' };

export default async function Page({ searchParams }: { searchParams: Recherche }) {
  const personne = await exiger('commandes.voir');
  const f = await lireFiltres(searchParams), page = lirePage(f), auj = aujourdhui();
  const contient = { contains: f.recherche, mode: 'insensitive' as const };
  const cherche: Prisma.CommandeWhereInput = {
    OR: f.recherche ? [{ id: lireNumero(f.recherche) ?? -1 }, { client: contient }, { meuble: contient }, { menuisier: { nom: contient } }] : undefined
  };
  const colonnes = f.vue === 'colonnes';
  const enRetard: Prisma.CommandeWhereInput = { avancement: { in: ['A_FAIRE', 'EN_COURS'] }, datePrevue: { lt: auj } };
  const where: Prisma.CommandeWhereInput = { ...cherche, ...(f.avancement === 'retard' ? enRetard : f.avancement && Object.hasOwn(AVANCEMENTS, f.avancement) ? { avancement: f.avancement as Avancement } : {}) };
  const [commandes, total, parAvancement, retards] = await Promise.all([base.commande.findMany({ where, include: { menuisier: true }, orderBy: { id: 'desc' }, take: PAR_PAGE, skip: (page - 1) * PAR_PAGE }), base.commande.count({ where }),
    base.commande.groupBy({ by: ['avancement'], _count: true, where: cherche }), base.commande.count({ where: { AND: [cherche, enRetard] } })]);
  const n = (e?: string) => parAvancement.filter((x) => !e || x.avancement === e).reduce((t, x) => t + x._count, 0);
  const retard = (c: typeof commandes[number]) => !!c.datePrevue && c.datePrevue < auj && (c.avancement === 'A_FAIRE' || c.avancement === 'EN_COURS');
  const vues = [{ vue: '', nom: 'En liste', Icone: List }, { vue: 'colonnes', nom: 'En colonnes', Icone: Columns3 }];
  return (
    <>
      <Entete titre="Commandes" sous="Les meubles demandés par les clients.">
        {peut(personne, 'rapports.voir') && <a download href="/api/rapports/commandes" className="bouton-2">Exporter vers Excel</a>}
        {peut(personne, 'commandes.gerer') && <Link href="/commandes/nouvelle" className="bouton">Nouvelle commande</Link>}
      </Entete>
      <Onglets nom="Avancement" base="/commandes" filtres={f} cle="avancement" choix={[{ valeur: '', nom: 'Toutes', n: n() }, { valeur: 'retard', nom: 'En retard', n: retards, alerte: true }, ...Object.entries(AVANCEMENTS).map(([k, nom]) => ({ valeur: k, nom, n: n(k) }))]} />
      <Chercher nom="Chercher une commande" exemple="Client, meuble ou menuisier" filtres={f}>
        <span className="flex overflow-hidden rounded-lg border border-[#c3cad6] bg-white">{vues.map(({ vue, nom, Icone }) => <Link key={vue} href={adresse('/commandes', { ...f, vue })} aria-label={nom} title={nom} aria-current={(f.vue ?? '') === vue ? 'true' : undefined} className={`grid min-h-11 w-11 place-items-center ${(f.vue ?? '') === vue ? 'bg-marque-clair text-marque' : 'text-gris hover:bg-fond'}`}><Icone size={20} aria-hidden /></Link>)}</span>
      </Chercher>
      {colonnes && commandes.length > 0 ? (
        <div className="-mx-4 flex gap-4 overflow-x-auto px-4 pb-2 sm:mx-0 sm:px-0">
          {(['A_FAIRE', 'EN_COURS', 'TERMINE', 'LIVRE'] as const).map((etape) => {
            const ici = commandes.filter((c) => c.avancement === etape);
            return (
              <section key={etape} className="w-64 shrink-0 lg:flex-1">
                <h2 className="mb-3 flex items-center gap-2 text-base"><EtatC etat={etape} /><span className="text-sm font-semibold text-gris">{ici.length}</span></h2>
                <ul className="grid gap-2.5">
                  {ici.map((c) => <li key={c.id}><Link href={`/commandes/${c.id}`} className="block rounded-xl border border-trait bg-white p-3.5 hover:border-marque"><span className="block font-semibold">{c.meuble}</span><span className="block text-sm text-gris">{numeroCommande(c.id)} · {c.client}</span>
                    <span className="mt-3 flex items-center justify-between gap-2 text-sm"><span className="flex items-center gap-2">{c.menuisier ? <><Initiales nom={c.menuisier.nom} taille={26} />{c.menuisier.nom}</> : <span className="text-gris">Menuisier à choisir</span>}</span>{c.datePrevue && <span className={retard(c) ? 'font-semibold text-danger' : 'text-gris'}>{jour(c.datePrevue)}</span>}</span></Link></li>)}
                  {!ici.length && <li className="rounded-xl border border-dashed border-[#c3cad6] px-3 py-5 text-center text-sm text-gris">Aucun meuble</li>}
                </ul>
              </section>
            );
          })}
        </div>
      ) : <Tableau lignes={commandes.length} vide="Aucune commande trouvée.">
        <thead><tr><th>Numéro</th><th className="max-sm:hidden">Meuble</th><th className="max-sm:hidden">Client</th><th className="max-md:hidden">Menuisier</th><th className="max-md:hidden">Prévu le</th><th>Avancement</th></tr></thead>
        <tbody>{commandes.map((c) => (
          <tr key={c.id} className="hover:bg-fond"><td><Link className="lien" href={`/commandes/${c.id}`}>{numeroCommande(c.id)}</Link><span className="block font-medium sm:hidden">{c.meuble}</span><span className="block text-sm text-gris sm:hidden">{c.client}</span></td><td className="font-medium max-sm:hidden">{c.meuble}</td><td className="max-sm:hidden">{c.client}</td><td className="max-md:hidden">{c.menuisier?.nom ?? <span className="text-gris">À choisir</span>}</td><td className={`max-md:hidden whitespace-nowrap ${retard(c) ? 'font-semibold text-danger' : ''}`}>{jour(c.datePrevue)}{retard(c) && ' (retard)'}</td><td><EtatC etat={c.avancement} />{retard(c) && <span className="mt-1 block text-sm font-semibold text-danger md:hidden">En retard</span>}</td></tr>
        ))}</tbody>
      </Tableau>}
      <Pages page={page} total={total} filtres={f} base="/commandes" />
    </>
  );
}
