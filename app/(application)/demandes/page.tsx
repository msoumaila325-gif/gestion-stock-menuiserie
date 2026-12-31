import type { Metadata } from 'next';
import Link from 'next/link';
import { Entete, EtatD, Pages, Tableau } from '@/composants/Elements';
import { base } from '@/lib/base';
import { lireFiltres, lireNumero, lirePage, PAR_PAGE, type Recherche } from '@/lib/filtres';
import { dateHeure, numeroDemande } from '@/lib/format';
import { exiger } from '@/lib/session';
import type { Prisma } from '@/prisma/client/client';
import type { EtatDemande } from '@/prisma/client/enums';
import { ETATS_DEMANDE } from '@/reglages/application';
import { peut } from '@/reglages/droits';

export const metadata: Metadata = { title: 'Demandes de matériel' };

export default async function Page({ searchParams }: { searchParams: Recherche }) {
  const personne = await exiger();
  const tout = peut(personne, 'demandes.voir');
  const f = await lireFiltres(searchParams), page = lirePage(f);
  const contient = { contains: f.recherche, mode: 'insensitive' as const };
  const where: Prisma.DemandeWhereInput = {
    menuisierId: tout ? undefined : personne.id,
    etat: f.etat === 'ouvertes' ? { in: ['EN_ATTENTE', 'PARTIELLE'] } : f.etat && Object.hasOwn(ETATS_DEMANDE, f.etat) ? f.etat as EtatDemande : undefined,
    OR: f.recherche ? [{ id: lireNumero(f.recherche) ?? -1 }, { menuisier: { nom: contient } }, { commande: { meuble: contient } }, { commande: { client: contient } }] : undefined
  };
  const [demandes, total] = await Promise.all([
    base.demande.findMany({ where, include: { menuisier: true, commande: true, _count: { select: { lignes: true } } }, orderBy: { id: 'desc' }, take: PAR_PAGE, skip: (page - 1) * PAR_PAGE }), base.demande.count({ where })
  ]);
  return (
    <>
      <Entete titre={tout ? 'Demandes de matériel' : 'Mes demandes de matériel'}>{peut(personne, 'demandes.gerer') && <Link href="/demandes/nouvelle" className="bouton">Nouvelle demande</Link>}</Entete>
      <form className="mb-5 grid gap-3 sm:grid-cols-[1fr_auto_auto]">
        <input name="recherche" type="search" aria-label="Chercher une demande" placeholder="Numéro, menuisier, meuble ou client" defaultValue={f.recherche} className="champ" />
        <select name="etat" aria-label="État" defaultValue={f.etat ?? ''} className="champ"><option value="">Toutes</option><option value="ouvertes">À remettre</option>{Object.entries(ETATS_DEMANDE).map(([k, n]) => <option key={k} value={k}>{n}</option>)}</select>
        <button className="bouton-2">Chercher</button>
      </form>
      <Tableau lignes={demandes.length} vide="Aucune demande trouvée.">
        <thead><tr><th>Numéro</th><th>Menuisier</th><th>Meuble</th><th className="n max-sm:hidden">Articles</th><th>État</th><th>Date</th></tr></thead>
        <tbody>{demandes.map((d) => (
          <tr key={d.id} className="hover:bg-lin"><td><Link className="lien" href={`/demandes/${d.id}`}>{numeroDemande(d.id)}</Link></td><td>{d.menuisier.nom}</td><td>{d.commande ? <>{d.commande.meuble}<span className="block text-sm text-gris">{d.commande.client}</span></> : ''}</td><td className="n max-sm:hidden">{d._count.lignes}</td><td><EtatD etat={d.etat} /></td><td className="whitespace-nowrap text-gris">{dateHeure(d.creeLe)}</td></tr>
        ))}</tbody>
      </Tableau>
      <Pages page={page} total={total} filtres={f} base="/demandes" />
    </>
  );
}
