import { ClipboardList, Clock, Hammer, ShoppingCart } from 'lucide-react';
import Link from 'next/link';
import { redirect } from 'next/navigation';
import { Entete, EtatC, EtatD, Initiales, Jauge, Vignette } from '@/composants/Elements';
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

  const [chiffres, articles, demandes, commandes, mouvements] = await Promise.all([
    chiffresDuJour(),
    a('articles.voir') ? listerArticles() : [],
    a('demandes.voir') ? base.demande.findMany({ where: { etat: { in: ['EN_ATTENTE', 'PARTIELLE'] } }, include: { menuisier: true, commande: true }, orderBy: { id: 'asc' }, take: 6 }) : [],
    a('commandes.voir') ? base.commande.findMany({ where: { avancement: { in: ['A_FAIRE', 'EN_COURS'] } }, include: { menuisier: true }, orderBy: [{ datePrevue: { sort: 'asc', nulls: 'last' } }, { id: 'asc' }], take: 6 }) : [],
    a('rapports.voir') ? listerMouvements({}, 8) : []
  ]);
  // Les articles finis d'abord
  const alertes = articles.filter((x) => x.stock <= x.seuil).sort((x, y) => Number(x.stock > 0) - Number(y.stock > 0));
  const chiffresUtiles = [
    { voir: a('demandes.voir'), href: '/demandes?etat=ouvertes', n: chiffres.demandes, nom: chiffres.demandes > 1 ? 'demandes à remettre' : 'demande à remettre', Icone: ClipboardList, ton: 'bg-marque-clair text-marque' },
    { voir: a('articles.voir'), href: '/articles?alerte=1', n: chiffres.alertes, nom: chiffres.alertes > 1 ? 'articles à racheter' : 'article à racheter', Icone: ShoppingCart, ton: 'bg-attente-clair text-attente' },
    { voir: a('commandes.voir'), href: '/commandes?avancement=EN_COURS', n: chiffres.enCours, nom: chiffres.enCours > 1 ? 'meubles en cours' : 'meuble en cours', Icone: Hammer, ton: 'bg-bon-clair text-bon' },
    { voir: a('commandes.voir'), href: '/commandes?avancement=retard', n: chiffres.enRetard, nom: chiffres.enRetard > 1 ? 'commandes en retard' : 'commande en retard', Icone: Clock, ton: 'bg-danger-clair text-danger' }
  ].filter((t) => t.voir);
  const auj = aujourdhui();
  const finis = articles.filter((x) => x.stock === 0).length, bas = alertes.length - finis;
  const etats = [
    { nom: 'disponibles', n: articles.length - alertes.length, couleur: 'bg-bon-vif' },
    { nom: 'bientôt finis', n: bas, couleur: 'bg-attente-vif' },
    { nom: finis > 1 ? 'finis' : 'fini', n: finis, couleur: 'bg-danger-vif' }
  ];

  return (
    <>
      <Entete titre={`Bonjour ${personne.nom}`} sous="Voici ce qui attend aujourd'hui." />
      {chiffresUtiles.length > 0 && (
        <ul className="mb-8 grid grid-cols-2 gap-px overflow-hidden rounded-xl border border-trait bg-trait lg:flex">
          {chiffresUtiles.map(({ href, n, nom, Icone, ton }) => (
            <li key={href} className="flex-1 bg-white"><Link href={href} className="flex h-full flex-wrap items-center gap-x-3 gap-y-2 p-4 hover:bg-marque-clair/60">
              <span className={`grid size-11 place-items-center rounded-lg ${n ? ton : 'bg-fond text-gris'}`}><Icone size={22} strokeWidth={1.75} aria-hidden /></span>
              <span className="leading-tight"><span className="block text-2xl font-bold tabular-nums">{nombre(n)}</span><span className="text-sm text-gris">{nom}</span></span>
            </Link></li>
          ))}
        </ul>
      )}
      <div className="grid gap-8 lg:grid-cols-2">
        {a('demandes.voir') && (
          <section><h2 className="mb-3">Demandes à remettre</h2>
            <ul className="liste">
              {demandes.map((d) => (
                <li key={d.id}><Link href={`/demandes/${d.id}`} className="flex items-center gap-3 py-3">
                  <Initiales nom={d.menuisier.nom} />
                  <span className="flex-1"><span className="block font-semibold">{d.menuisier.nom}</span><span className="block text-sm text-gris">{numeroDemande(d.id)} · {d.commande?.meuble ?? 'Sans commande'}</span></span><EtatD etat={d.etat} />
                </Link></li>
              ))}
              {!demandes.length && <li className="py-4 text-gris">Tout est remis.</li>}
            </ul>
          </section>
        )}
        {a('articles.voir') && articles.length > 0 && (
          <section><h2 className="mb-3">État du stock</h2>
            <div className="liste">
              <div className="p-4">
                <div aria-hidden className="flex h-3 gap-0.5 overflow-hidden rounded-full">{etats.filter((e) => e.n).map((e) => <span key={e.nom} className={e.couleur} style={{ flex: e.n }} />)}</div>
                <ul className="mt-3 flex flex-wrap gap-x-5 gap-y-1">{etats.map((e) => <li key={e.nom} className="flex items-center gap-2"><span aria-hidden className={`size-2.5 rounded-full ${e.couleur}`} /><span className="font-semibold tabular-nums">{e.n}</span> {e.nom}</li>)}</ul>
              </div>
              <ul className="divide-y divide-trait">
                {alertes.slice(0, 5).map((x) => (
                  <li key={x.id}><Link href={`/articles/${x.id}`} className="flex items-center gap-3 px-4 py-2.5 hover:bg-marque-clair/60">
                    <Vignette article={x} taille={40} /><span className="flex-1"><span className="mb-1.5 flex justify-between gap-3"><span className="font-semibold">{x.nom}</span><span className={`font-semibold whitespace-nowrap ${x.stock ? 'text-attente' : 'text-danger'}`}>{quantite(x.stock, x.unite)}</span></span><Jauge a={x} /></span>
                  </Link></li>
                ))}
              </ul>
              {alertes.length > 5 && <p className="px-4 py-3"><Link href="/articles?alerte=1" className="lien">Voir les {alertes.length} articles</Link></p>}
            </div>
          </section>
        )}
        {a('commandes.voir') && (
          <section className="lg:col-span-2"><h2 className="mb-3">Prochains meubles à finir</h2>
            <ul className="liste">
              {commandes.map((c) => (
                <li key={c.id}><Link href={`/commandes/${c.id}`} className="flex flex-wrap items-center justify-between gap-x-4 gap-y-1 py-3">
                  <span className="min-w-52 flex-1"><span className="font-semibold">{c.meuble}</span><span className="block text-sm text-gris">{numeroCommande(c.id)} · {c.client} · {c.menuisier?.nom ?? 'Pas encore de menuisier'}</span></span>
                  {c.datePrevue && <span className={c.datePrevue < auj ? 'font-semibold text-danger' : ''}>{c.datePrevue < auj ? 'En retard, prévu le ' : 'Pour le '}{jour(c.datePrevue)}</span>}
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
