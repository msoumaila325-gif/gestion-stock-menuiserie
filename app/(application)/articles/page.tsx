import type { Metadata } from 'next';
import { LayoutGrid, List } from 'lucide-react';
import Link from 'next/link';
import { Chercher, Entete, EtatA, Jauge, Onglets, Tableau, Vignette } from '@/composants/Elements';
import { base } from '@/lib/base';
import { adresse, lireFiltres, type Recherche } from '@/lib/filtres';
import { nombre, prix, quantite } from '@/lib/format';
import { exiger } from '@/lib/session';
import { peut } from '@/reglages/droits';
import { listerArticles } from '@/services/articles';

export const metadata: Metadata = { title: 'Articles et stock' };

export default async function Page({ searchParams }: { searchParams: Recherche }) {
  const personne = await exiger('articles.voir');
  const f = await lireFiltres(searchParams);
  const retires = f.alerte === 'archives', categorieId = /^\d{1,9}$/.test(f.categorie ?? '') ? Number(f.categorie) : undefined;
  const [actifs, archives, categories] = await Promise.all([
    listerArticles({ recherche: f.recherche, categorieId }), listerArticles({ recherche: f.recherche, categorieId, archives: true }),
    base.categorie.findMany({ where: { archive: false }, orderBy: { nom: 'asc' } })
  ]);
  const bas = actifs.filter((a) => a.stock <= a.seuil), finis = actifs.filter((a) => a.stock === 0);
  const articles = retires ? archives : f.alerte === '1' ? bas : f.alerte === 'fini' ? finis : actifs;
  const prixVisible = peut(personne, 'prix.voir');
  const valeur = articles.reduce((s, a) => s + (a.prixAchat ?? 0) * a.stock, 0);
  const photos = f.vue === 'photos';
  const vues = [{ vue: '', nom: 'En liste', Icone: List }, { vue: 'photos', nom: 'En photos', Icone: LayoutGrid }];

  return (
    <>
      <Entete titre="Articles et stock" sous={`${articles.length} article${articles.length > 1 ? 's' : ''}${prixVisible && valeur ? `, valeur du stock : ${prix(Math.round(valeur))}` : ''}`}>
        {peut(personne, 'rapports.voir') && <a download href="/api/rapports/articles" className="bouton-2">Exporter vers Excel</a>}
        {peut(personne, 'articles.gerer') && <Link href="/articles/nouveau" className="bouton">Nouvel article</Link>}
      </Entete>
      <Onglets nom="État du stock" base="/articles" filtres={f} cle="alerte" choix={[{ valeur: '', nom: 'Tous', n: actifs.length }, { valeur: '1', nom: 'À racheter', n: bas.length, alerte: true }, { valeur: 'fini', nom: 'Finis', n: finis.length, alerte: true }, { valeur: 'archives', nom: 'Retirés', n: archives.length }]} />
      <Chercher nom="Chercher un article" exemple="Nom ou référence" filtres={f}>
        <span className="flex overflow-hidden rounded-lg border border-[#c3cad6] bg-white">{vues.map(({ vue, nom, Icone }) => <Link key={vue} href={adresse('/articles', { ...f, vue })} aria-label={nom} title={nom} aria-current={(f.vue ?? '') === vue ? 'true' : undefined} className={`grid min-h-11 w-11 place-items-center ${(f.vue ?? '') === vue ? 'bg-marque-clair text-marque' : 'text-gris hover:bg-fond'}`}><Icone size={20} aria-hidden /></Link>)}</span>
      </Chercher>
      <nav aria-label="Catégories" className="mb-5 flex gap-2 overflow-x-auto pb-1">
        {[{ id: undefined, nom: 'Toutes les catégories' }, ...categories].map((c) => <Link key={c.id ?? 0} href={adresse('/articles', { ...f, categorie: c.id ? String(c.id) : '' })} aria-current={c.id === categorieId ? 'true' : undefined} className={`inline-flex min-h-9 shrink-0 items-center rounded-full border px-3.5 text-sm font-semibold ${c.id === categorieId ? 'border-marque bg-marque text-white' : 'border-[#c3cad6] bg-white hover:border-bord'}`}>{c.nom}</Link>)}
      </nav>
      {photos && articles.length > 0 ? (
        <ul className="grid grid-cols-2 gap-3 sm:grid-cols-3 sm:gap-4 lg:grid-cols-4">
          {articles.map((a) => (
            <li key={a.id}><Link href={`/articles/${a.id}`} className="flex h-full flex-col overflow-hidden rounded-xl border border-trait bg-white hover:border-marque">
              <Vignette article={a} pleine />
              <span className="flex flex-1 flex-col p-3"><span className="font-semibold">{a.nom}</span><span className="text-sm text-gris">{a.reference}</span>
                <span className="mt-auto flex flex-wrap items-center justify-between gap-1 pt-3 pb-2"><span className="font-bold">{quantite(a.stock, a.unite)}</span><EtatA a={a} /></span><Jauge a={a} />
              </span>
            </Link></li>
          ))}
        </ul>
      ) : <Tableau lignes={articles.length} vide="Aucun article trouvé.">
        <thead><tr><th>Article</th><th className="max-md:hidden">Catégorie</th><th>En stock</th><th className="n max-sm:hidden">Déjà demandé</th>{prixVisible && <th className="n max-md:hidden">Prix d&apos;achat</th>}<th className="max-sm:hidden">État</th></tr></thead>
        <tbody>
          {articles.map((a) => (
            <tr key={a.id} className="hover:bg-fond">
              <td><Link href={`/articles/${a.id}`} className="flex items-center gap-3"><Vignette article={a} /><span><span className="font-semibold">{a.nom}</span><span className="block text-sm text-gris">{a.reference}</span></span></Link></td>
              <td className="max-md:hidden">{a.categorie.nom}</td>
              <td className="w-40 sm:w-52"><span className="mb-1.5 flex items-center justify-between gap-2 font-semibold whitespace-nowrap">{quantite(a.stock, a.unite)}</span><Jauge a={a} /></td>
              <td className="n max-sm:hidden">{a.demande ? nombre(a.demande) : ''}</td>
              {prixVisible && <td className="n whitespace-nowrap max-md:hidden">{prix(a.prixAchat)}</td>}
              <td className="max-sm:hidden"><EtatA a={a} /></td>
            </tr>
          ))}
        </tbody>
      </Tableau>}
    </>
  );
}
