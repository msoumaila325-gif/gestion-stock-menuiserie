import Link from 'next/link';
import { notFound } from 'next/navigation';
import { Avancement } from '@/composants/Avancement';
import { Entete, EtatC, EtatD, Tableau } from '@/composants/Elements';
import { base } from '@/lib/base';
import { aujourdhui, dateHeure, jour, nombre, numeroCommande, numeroDemande, quantite } from '@/lib/format';
import { exiger } from '@/lib/session';
import { peut } from '@/reglages/droits';
import { materielRecu } from '@/services/rapports';

export default async function Page({ params }: { params: Promise<{ id: string }> }) {
  const personne = await exiger();
  const { id } = await params;
  const moi = id === personne.id;
  if (!moi && !peut(personne, 'personnel.voir')) notFound();
  const [m, travaux, faits, demandes, materiel] = await Promise.all([
    base.utilisateur.findFirst({ where: { id, OR: [{ role: 'MENUISIER' }, { commandes: { some: {} } }] } }),
    base.commande.findMany({ where: { menuisierId: id, avancement: { in: ['A_FAIRE', 'EN_COURS'] } }, include: { suivis: { orderBy: { id: 'desc' }, take: 1, where: { note: { not: null } } } }, orderBy: [{ datePrevue: { sort: 'asc', nulls: 'last' } }, { id: 'asc' }] }),
    base.commande.findMany({ where: { menuisierId: id, avancement: { in: ['TERMINE', 'LIVRE'] } }, orderBy: { id: 'desc' }, take: 30 }),
    base.demande.findMany({ where: { menuisierId: id }, include: { commande: true }, orderBy: { id: 'desc' }, take: 10 }),
    materielRecu(id)
  ]);
  if (!m) notFound();
  const auj = aujourdhui(), gerer = peut(personne, 'commandes.gerer'), ouvrir = moi || peut(personne, 'commandes.voir');
  const Titre = ({ c }: { c: { id: number; meuble: string } }) => (ouvrir ? <Link className="lien text-lg" href={`/commandes/${c.id}`}>{c.meuble}</Link> : <span className="text-lg font-semibold">{c.meuble}</span>);

  return (
    <>
      <Entete titre={moi ? `Bonjour ${m.nom}` : m.nom} sous={moi ? 'Vos meubles à fabriquer. Mettez à jour l’avancement quand le travail avance.' : m.telephone} retour={peut(personne, 'personnel.voir') ? { href: '/personnel', nom: 'Suivi du personnel' } : undefined} />
      <section className="mb-8"><h2 className="mb-3">Meubles à faire et en cours</h2>
        <ul className="grid gap-4">
          {travaux.map((c) => (
            <li key={c.id} className="carte">
              <div className="mb-3 flex flex-wrap items-start justify-between gap-2">
                <div><Titre c={c} /><p className="text-gris">{numeroCommande(c.id)} · {c.client}{c.datePrevue && <span className={c.datePrevue < auj ? 'font-semibold text-rouge' : ''}> · {c.datePrevue < auj ? 'en retard, prévu le' : 'pour le'} {jour(c.datePrevue)}</span>}</p>{c.suivis[0]?.note && <p className="mt-1">Dernière note : {c.suivis[0].note}</p>}</div>
                <EtatC etat={c.avancement} />
              </div>
              {(moi || gerer) && <Avancement id={c.id} actuel={c.avancement} bureau={gerer} />}
            </li>
          ))}
          {!travaux.length && <li className="text-gris">Aucun meuble en attente.</li>}
        </ul>
      </section>
      <div className="grid gap-8 lg:grid-cols-2">
        <section><h2 className="mb-3">Demandes de matériel</h2>
          <ul className="divide-y divide-trait border-y border-trait">
            {demandes.map((d) => <li key={d.id} className="flex items-center justify-between gap-3 py-2.5"><span>{moi || peut(personne, 'demandes.voir') ? <Link className="lien" href={`/demandes/${d.id}`}>{numeroDemande(d.id)}</Link> : numeroDemande(d.id)} <span className="block text-sm text-gris">{d.commande?.meuble ?? 'Sans commande'} · {dateHeure(d.creeLe)}</span></span><EtatD etat={d.etat} /></li>)}
            {!demandes.length && <li className="py-4 text-gris">Aucune demande.</li>}
          </ul>
        </section>
        <section><h2 className="mb-3">Matériel reçu au total</h2>
          <Tableau lignes={materiel.length} vide="Aucun article reçu."><thead><tr><th>Article</th><th className="n">Reçu</th><th className="n">Rendu</th></tr></thead><tbody>{materiel.map((x) => <tr key={x.id}><td className="font-medium">{x.nom}</td><td className="n">{quantite(x.remis, x.unite)}</td><td className="n">{x.rendu ? nombre(x.rendu) : ''}</td></tr>)}</tbody></Tableau>
        </section>
        <section className="lg:col-span-2"><h2 className="mb-3">Meubles terminés</h2>
          <ul className="divide-y divide-trait border-y border-trait">{faits.map((c) => <li key={c.id} className="flex items-center justify-between gap-3 py-2.5"><span><Titre c={c} /><span className="block text-sm text-gris">{numeroCommande(c.id)} · {c.client}</span></span><EtatC etat={c.avancement} /></li>)}{!faits.length && <li className="py-4 text-gris">Aucun meuble terminé.</li>}</ul>
        </section>
      </div>
    </>
  );
}
