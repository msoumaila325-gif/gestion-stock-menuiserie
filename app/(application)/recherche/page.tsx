import type { Metadata } from 'next';
import Link from 'next/link';
import { Chercher, Entete, EtatA, EtatC, EtatD, Vignette } from '@/composants/Elements';
import { base } from '@/lib/base';
import { lireFiltres, lireNumero, type Recherche } from '@/lib/filtres';
import { numeroCommande, numeroDemande, quantite } from '@/lib/format';
import { exiger } from '@/lib/session';
import { peut } from '@/reglages/droits';
import { listerArticles } from '@/services/articles';

export const metadata: Metadata = { title: 'Recherche' };

/** Cherche dans tout ce que la personne a le droit de voir */
export default async function Page({ searchParams }: { searchParams: Recherche }) {
  const personne = await exiger();
  const { recherche } = await lireFiltres(searchParams);
  const contient = { contains: recherche, mode: 'insensitive' as const }, id = lireNumero(recherche) ?? -1;
  const [articles, demandes, commandes] = recherche ? await Promise.all([
    peut(personne, 'articles.voir') ? listerArticles({ recherche }) : [],
    base.demande.findMany({ where: { menuisierId: peut(personne, 'demandes.voir') ? undefined : personne.id, OR: [{ id }, { menuisier: { nom: contient } }, { commande: { meuble: contient } }, { commande: { client: contient } }] }, include: { menuisier: true, commande: true }, orderBy: { id: 'desc' }, take: 10 }),
    base.commande.findMany({ where: { menuisierId: peut(personne, 'commandes.voir') ? undefined : personne.id, OR: [{ id }, { meuble: contient }, { client: contient }, { menuisier: { nom: contient } }] }, include: { menuisier: true }, orderBy: { id: 'desc' }, take: 10 })
  ]) : [[], [], []];
  const rien = !articles.length && !demandes.length && !commandes.length;

  return (
    <>
      <Entete titre="Recherche" />
      <Chercher nom="Que cherchez-vous ?" exemple="Article, menuisier, meuble, client ou numéro" filtres={{ recherche }} />
      {!recherche && <p className="text-gris">Écrivez un nom, ou un numéro comme D-0002.</p>}
      {recherche && rien && <p className="carte py-10 text-center text-gris">Rien ne correspond à « {recherche} ». Essayez un mot plus court.</p>}
      <div className="grid gap-8">
        {articles.length > 0 && <section><h2 className="mb-3">Articles</h2><ul className="liste">{articles.slice(0, 10).map((a) => <li key={a.id}><Link href={`/articles/${a.id}`} className="flex items-center gap-3 py-2.5"><Vignette article={a} /><span className="flex-1"><span className="block font-semibold">{a.nom}</span><span className="text-sm text-gris">{a.reference} · {quantite(a.stock, a.unite)}</span></span><EtatA a={a} /></Link></li>)}</ul></section>}
        {demandes.length > 0 && <section><h2 className="mb-3">Demandes de matériel</h2><ul className="liste">{demandes.map((d) => <li key={d.id}><Link href={`/demandes/${d.id}`} className="flex items-center justify-between gap-3 py-2.5"><span><span className="block font-semibold">{numeroDemande(d.id)} · {d.menuisier.nom}</span><span className="text-sm text-gris">{d.commande?.meuble ?? 'Sans commande'}</span></span><EtatD etat={d.etat} /></Link></li>)}</ul></section>}
        {commandes.length > 0 && <section><h2 className="mb-3">Commandes</h2><ul className="liste">{commandes.map((c) => <li key={c.id}><Link href={`/commandes/${c.id}`} className="flex items-center justify-between gap-3 py-2.5"><span><span className="block font-semibold">{c.meuble}</span><span className="text-sm text-gris">{numeroCommande(c.id)} · {c.client} · {c.menuisier?.nom ?? 'Pas encore de menuisier'}</span></span><EtatC etat={c.avancement} /></Link></li>)}</ul></section>}
      </div>
    </>
  );
}
