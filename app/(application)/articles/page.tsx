import type { Metadata } from 'next';
import Link from 'next/link';
import { Entete, Etiquette, Tableau, Vignette } from '@/composants/Elements';
import { base } from '@/lib/base';
import { lireFiltres, type Recherche } from '@/lib/filtres';
import { nombre, prix, quantite } from '@/lib/format';
import { exiger } from '@/lib/session';
import { peut } from '@/reglages/droits';
import { listerArticles } from '@/services/articles';

export const metadata: Metadata = { title: 'Articles et stock' };

export default async function Page({ searchParams }: { searchParams: Recherche }) {
  const personne = await exiger('articles.voir');
  const f = await lireFiltres(searchParams);
  const [articles, categories] = await Promise.all([
    listerArticles({ recherche: f.recherche, categorieId: /^\d{1,9}$/.test(f.categorie ?? '') ? Number(f.categorie) : undefined, alerte: f.alerte === '1', archives: f.alerte === 'archives' }),
    base.categorie.findMany({ where: { archive: false }, orderBy: { nom: 'asc' } })
  ]);
  const prixVisible = peut(personne, 'prix.voir');
  const valeur = articles.reduce((s, a) => s + (a.prixAchat ?? 0) * a.stock, 0);

  return (
    <>
      <Entete titre="Articles et stock" sous={`${articles.length} article${articles.length > 1 ? 's' : ''}${prixVisible && valeur ? `, valeur du stock : ${prix(Math.round(valeur))}` : ''}`}>
        {peut(personne, 'rapports.voir') && <a download href="/api/rapports/articles" className="bouton-2">Exporter vers Excel</a>}
        {peut(personne, 'articles.gerer') && <Link href="/articles/nouveau" className="bouton">Nouvel article</Link>}
      </Entete>
      <form className="mb-5 grid gap-3 sm:grid-cols-[1fr_auto_auto_auto]">
        <input name="recherche" type="search" aria-label="Chercher un article" placeholder="Nom ou référence" defaultValue={f.recherche} className="champ" />
        <select name="categorie" aria-label="Catégorie" defaultValue={f.categorie ?? ''} className="champ"><option value="">Toutes les catégories</option>{categories.map((c) => <option key={c.id} value={c.id}>{c.nom}</option>)}</select>
        <select name="alerte" aria-label="État" defaultValue={f.alerte ?? ''} className="champ"><option value="">Articles utilisés</option><option value="1">À racheter</option><option value="archives">Retirés</option></select>
        <button className="bouton-2">Chercher</button>
      </form>
      <Tableau lignes={articles.length} vide="Aucun article trouvé.">
        <thead><tr><th>Article</th><th className="max-md:hidden">Catégorie</th><th className="n">En stock</th><th className="n max-sm:hidden">Déjà demandé</th>{prixVisible && <th className="n max-md:hidden">Prix d&apos;achat</th>}<th className="max-sm:hidden">État</th></tr></thead>
        <tbody>
          {articles.map((a) => (
            <tr key={a.id} className="hover:bg-lin">
              <td><Link href={`/articles/${a.id}`} className="flex items-center gap-3"><Vignette article={a} /><span><span className="font-semibold">{a.nom}</span><span className="block text-sm text-gris">{a.reference}</span></span></Link></td>
              <td className="max-md:hidden">{a.categorie.nom}</td>
              <td className={`n font-semibold whitespace-nowrap ${a.stock <= a.seuil ? 'text-rouge' : ''}`}>{quantite(a.stock, a.unite)}</td>
              <td className="n max-sm:hidden">{a.demande ? nombre(a.demande) : ''}</td>
              {prixVisible && <td className="n whitespace-nowrap max-md:hidden">{prix(a.prixAchat)}</td>}
              <td className="max-sm:hidden">{a.stock === 0 ? <Etiquette ton="danger">Fini</Etiquette> : a.stock <= a.seuil ? <Etiquette ton="danger">À racheter</Etiquette> : a.demande > a.stock ? <Etiquette ton="attente">Pas assez</Etiquette> : <Etiquette ton="bon">Disponible</Etiquette>}</td>
            </tr>
          ))}
        </tbody>
      </Tableau>
    </>
  );
}
