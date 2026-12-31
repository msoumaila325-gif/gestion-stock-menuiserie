import Link from 'next/link';
import { redirect } from 'next/navigation';
import { Entete, EtatC, EtatD, Vignette } from '@/composants/Elements';
import { ListeMouvements } from '@/composants/ListeMouvements';
import { base } from '@/lib/base';
import { aujourdhui, jour, nombre, numeroCommande, numeroDemande, quantite } from '@/lib/format';
import { exiger } from '@/lib/session';
import { peut } from '@/reglages/droits';
import { listerArticles } from '@/services/articles';
import { chiffresDuJour, listerMouvements } from '@/services/rapports';

export default async function TableauDeBord() {
  const personne = await exiger();
  const a = (d: Parameters<typeof peut>[1]) => peut(personne, d);
  // Un menuisier sans autre autorisation arrive directement sur ses travaux.
  if (personne.role === 'MENUISIER' && !personne.droits.length) redirect(`/personnel/${personne.id}`);

  const [chiffres, alertes, demandes, commandes, mouvements] = await Promise.all([
    chiffresDuJour(),
    a('articles.voir') ? listerArticles({ alerte: true }) : [],
    a('demandes.voir') ? base.demande.findMany({ where: { etat: { in: ['EN_ATTENTE', 'PARTIELLE'] } }, include: { menuisier: true, commande: true }, orderBy: { id: 'asc' }, take: 6 }) : [],
    a('commandes.voir') ? base.commande.findMany({ where: { avancement: { in: ['A_FAIRE', 'EN_COURS'] } }, include: { menuisier: true }, orderBy: [{ datePrevue: { sort: 'asc', nulls: 'last' } }, { id: 'asc' }], take: 6 }) : [],
    a('rapports.voir') ? listerMouvements({}, 8) : []
  ]);
  const tuiles = [
    { voir: a('articles.voir'), href: '/articles?alerte=1', n: chiffres.alertes, nom: 'articles à racheter', fort: chiffres.alertes > 0 },
    { voir: a('demandes.voir'), href: '/demandes?etat=ouvertes', n: chiffres.demandes, nom: 'demandes à remettre' },
    { voir: a('commandes.voir'), href: '/commandes?avancement=EN_COURS', n: chiffres.enCours, nom: 'meubles en cours' },
    { voir: a('commandes.voir'), href: '/commandes?avancement=retard', n: chiffres.enRetard, nom: 'commandes en retard', fort: chiffres.enRetard > 0 }
  ].filter((t) => t.voir);
  const auj = aujourdhui();

  return (
    <>
      <Entete titre={`Bonjour ${personne.nom}`}>
        {a('demandes.gerer') && <Link href="/demandes/nouvelle" className="bouton">Nouvelle demande</Link>}
        {a('entrees.gerer') && <Link href="/entrees/nouvelle" className="bouton-2">Nouvelle entrée</Link>}
      </Entete>
      {tuiles.length > 0 && (
        <ul className="mb-8 grid grid-cols-2 gap-3 lg:grid-cols-4">
          {tuiles.map((t) => (
            <li key={t.href}><Link href={t.href} className={`carte block h-full hover:border-vert ${t.fort ? 'bg-rouge-clair' : ''}`}>
              <span className={`block text-3xl font-semibold tabular-nums ${t.fort ? 'text-rouge' : ''}`}>{nombre(t.n)}</span><span>{t.nom}</span>
            </Link></li>
          ))}
        </ul>
      )}
      <div className="grid gap-8 lg:grid-cols-2">
        {a('demandes.voir') && (
          <section><h2 className="mb-3">Demandes à remettre</h2>
            <ul className="divide-y divide-trait border-y border-trait">
              {demandes.map((d) => (
                <li key={d.id}><Link href={`/demandes/${d.id}`} className="flex items-center justify-between gap-3 py-3 hover:text-vert">
                  <span><span className="font-semibold">{numeroDemande(d.id)} · {d.menuisier.nom}</span><span className="block text-sm text-gris">{d.commande?.meuble ?? 'Sans commande'}</span></span><EtatD etat={d.etat} />
                </Link></li>
              ))}
              {!demandes.length && <li className="py-4 text-gris">Tout est remis.</li>}
            </ul>
          </section>
        )}
        {a('articles.voir') && (
          <section><h2 className="mb-3">Articles à racheter</h2>
            <ul className="divide-y divide-trait border-y border-trait">
              {alertes.slice(0, 6).map((x) => (
                <li key={x.id}><Link href={`/articles/${x.id}`} className="flex items-center gap-3 py-2 hover:text-vert">
                  <Vignette article={x} taille={40} /><span className="flex-1 font-semibold">{x.nom}</span>
                  <span className="text-right text-sm"><span className="block font-semibold text-rouge">{quantite(x.stock, x.unite)}</span><span className="text-gris">seuil {nombre(x.seuil)}</span></span>
                </Link></li>
              ))}
              {!alertes.length && <li className="py-4 text-gris">Aucun article sous son seuil.</li>}
            </ul>
            {alertes.length > 6 && <Link href="/articles?alerte=1" className="lien mt-3 inline-block">Voir les {alertes.length} articles</Link>}
          </section>
        )}
        {a('commandes.voir') && (
          <section className="lg:col-span-2"><h2 className="mb-3">Prochains meubles à finir</h2>
            <ul className="divide-y divide-trait border-y border-trait">
              {commandes.map((c) => (
                <li key={c.id}><Link href={`/commandes/${c.id}`} className="flex flex-wrap items-center justify-between gap-x-4 gap-y-1 py-3 hover:text-vert">
                  <span className="min-w-52 flex-1"><span className="font-semibold">{c.meuble}</span><span className="block text-sm text-gris">{numeroCommande(c.id)} · {c.client} · {c.menuisier?.nom ?? 'Pas encore de menuisier'}</span></span>
                  {c.datePrevue && <span className={c.datePrevue < auj ? 'font-semibold text-rouge' : ''}>{c.datePrevue < auj ? 'En retard, prévu le ' : 'Pour le '}{jour(c.datePrevue)}</span>}
                  <EtatC etat={c.avancement} />
                </Link></li>
              ))}
              {!commandes.length && <li className="py-4 text-gris">Aucun meuble en attente.</li>}
            </ul>
          </section>
        )}
        {a('rapports.voir') && (
          <section className="lg:col-span-2"><div className="mb-3 flex items-baseline justify-between"><h2>Derniers mouvements</h2><Link href="/mouvements" className="lien">Tout l&apos;historique</Link></div>
            <ListeMouvements mouvements={mouvements} />
          </section>
        )}
      </div>
    </>
  );
}
