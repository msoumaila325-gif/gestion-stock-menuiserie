import type { Metadata } from 'next';
import Link from 'next/link';
import { Chercher, Entete, EtatD, Initiales, Onglets, Pages, Tableau } from '@/composants/Elements';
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
  const visibles: Prisma.DemandeWhereInput = {
    menuisierId: tout ? undefined : personne.id,
    OR: f.recherche ? [{ id: lireNumero(f.recherche) ?? -1 }, { menuisier: { nom: contient } }, { commande: { meuble: contient } }, { commande: { client: contient } }] : undefined
  };
  const where: Prisma.DemandeWhereInput = { ...visibles, etat: f.etat === 'ouvertes' ? { in: ['EN_ATTENTE', 'PARTIELLE'] } : f.etat && Object.hasOwn(ETATS_DEMANDE, f.etat) ? f.etat as EtatDemande : undefined };
  const [demandes, total, parEtat] = await Promise.all([
    base.demande.findMany({ where, include: { menuisier: true, commande: true, _count: { select: { lignes: true } } }, orderBy: { id: 'desc' }, take: PAR_PAGE, skip: (page - 1) * PAR_PAGE }), base.demande.count({ where }),
    base.demande.groupBy({ by: ['etat'], _count: true, where: visibles })
  ]);
  const n = (...e: string[]) => parEtat.filter((x) => e.includes(x.etat)).reduce((t, x) => t + x._count, 0);
  return (
    <>
      <Entete titre={tout ? 'Demandes de matériel' : 'Mes demandes de matériel'}>{peut(personne, 'demandes.gerer') && <Link href="/demandes/nouvelle" className="bouton">Nouvelle demande</Link>}</Entete>
      <Onglets nom="État des demandes" base="/demandes" filtres={f} cle="etat" choix={[{ valeur: '', nom: 'Toutes', n: n(...Object.keys(ETATS_DEMANDE)) }, { valeur: 'ouvertes', nom: 'À remettre', n: n('EN_ATTENTE', 'PARTIELLE') }, ...Object.entries(ETATS_DEMANDE).filter(([k]) => k !== 'EN_ATTENTE').map(([k, nom]) => ({ valeur: k, nom, n: n(k) }))]} />
      <Chercher nom="Chercher une demande" exemple="Numéro, menuisier, meuble ou client" filtres={f} />
      <Tableau lignes={demandes.length} vide="Aucune demande trouvée.">
        <thead><tr><th>Numéro</th><th className="max-sm:hidden">Menuisier</th><th className="max-md:hidden">Meuble</th><th className="n max-sm:hidden">Articles</th><th>État</th><th className="max-md:hidden">Date</th></tr></thead>
        <tbody>{demandes.map((d) => (
          <tr key={d.id} className="hover:bg-fond"><td><Link className="lien" href={`/demandes/${d.id}`}>{numeroDemande(d.id)}</Link><span className="block sm:hidden">{d.menuisier.nom}</span><span className="block text-sm text-gris md:hidden">{d.commande?.meuble}</span></td><td className="max-sm:hidden"><span className="flex items-center gap-2.5"><Initiales nom={d.menuisier.nom} taille={32} />{d.menuisier.nom}</span></td><td className="max-md:hidden">{d.commande ? <>{d.commande.meuble}<span className="block text-sm text-gris">{d.commande.client}</span></> : ''}</td><td className="n max-sm:hidden">{d._count.lignes}</td><td><EtatD etat={d.etat} /></td><td className="whitespace-nowrap text-gris max-md:hidden">{dateHeure(d.creeLe)}</td></tr>
        ))}</tbody>
      </Tableau>
      <Pages page={page} total={total} filtres={f} base="/demandes" />
    </>
  );
}
