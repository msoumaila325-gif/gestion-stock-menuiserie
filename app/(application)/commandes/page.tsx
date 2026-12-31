import type { Metadata } from 'next';
import Link from 'next/link';
import { Entete, EtatC, Pages, Tableau } from '@/composants/Elements';
import { base } from '@/lib/base';
import { lireFiltres, lireNumero, lirePage, PAR_PAGE, type Recherche } from '@/lib/filtres';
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
  const where: Prisma.CommandeWhereInput = {
    ...(f.avancement === 'retard' ? { avancement: { in: ['A_FAIRE', 'EN_COURS'] }, datePrevue: { lt: auj } } : f.avancement && Object.hasOwn(AVANCEMENTS, f.avancement) ? { avancement: f.avancement as Avancement } : {}),
    OR: f.recherche ? [{ id: lireNumero(f.recherche) ?? -1 }, { client: contient }, { meuble: contient }, { menuisier: { nom: contient } }] : undefined
  };
  const [commandes, total] = await Promise.all([base.commande.findMany({ where, include: { menuisier: true }, orderBy: { id: 'desc' }, take: PAR_PAGE, skip: (page - 1) * PAR_PAGE }), base.commande.count({ where })]);
  return (
    <>
      <Entete titre="Commandes" sous="Les meubles demandés par les clients.">
        {peut(personne, 'rapports.voir') && <a download href="/api/rapports/commandes" className="bouton-2">Exporter vers Excel</a>}
        {peut(personne, 'commandes.gerer') && <Link href="/commandes/nouvelle" className="bouton">Nouvelle commande</Link>}
      </Entete>
      <form className="mb-5 grid gap-3 sm:grid-cols-[1fr_auto_auto]">
        <input name="recherche" type="search" aria-label="Chercher une commande" placeholder="Client, meuble ou menuisier" defaultValue={f.recherche} className="champ" />
        <select name="avancement" aria-label="Avancement" defaultValue={f.avancement ?? ''} className="champ"><option value="">Toutes</option><option value="retard">En retard</option>{Object.entries(AVANCEMENTS).map(([k, n]) => <option key={k} value={k}>{n}</option>)}</select>
        <button className="bouton-2">Chercher</button>
      </form>
      <Tableau lignes={commandes.length} vide="Aucune commande trouvée.">
        <thead><tr><th>Numéro</th><th>Meuble</th><th>Client</th><th>Menuisier</th><th>Prévu le</th><th>Avancement</th></tr></thead>
        <tbody>{commandes.map((c) => {
          const retard = c.datePrevue && c.datePrevue < auj && (c.avancement === 'A_FAIRE' || c.avancement === 'EN_COURS');
          return <tr key={c.id} className="hover:bg-lin"><td><Link className="lien" href={`/commandes/${c.id}`}>{numeroCommande(c.id)}</Link></td><td className="font-medium">{c.meuble}</td><td>{c.client}</td><td>{c.menuisier?.nom ?? <span className="text-gris">À choisir</span>}</td><td className={`whitespace-nowrap ${retard ? 'font-semibold text-rouge' : ''}`}>{jour(c.datePrevue)}{retard && ' (retard)'}</td><td><EtatC etat={c.avancement} /></td></tr>;
        })}</tbody>
      </Tableau>
      <Pages page={page} total={total} filtres={f} base="/commandes" />
    </>
  );
}
