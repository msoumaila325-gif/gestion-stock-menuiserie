import type { Metadata } from 'next';
import { Entete, Champ, Pages } from '@/composants/Elements';
import { Imprimer } from '@/composants/Imprimer';
import { ListeMouvements } from '@/composants/ListeMouvements';
import { base } from '@/lib/base';
import { lireFiltres, lirePage, PAR_PAGE, type Recherche } from '@/lib/filtres';
import { exiger } from '@/lib/session';
import { TYPES_MOUVEMENT } from '@/reglages/application';
import { filtreMouvements, listerMouvements } from '@/services/rapports';

export const metadata: Metadata = { title: 'Historique et rapports' };

export default async function Page({ searchParams }: { searchParams: Recherche }) {
  await exiger('rapports.voir');
  const f = await lireFiltres(searchParams), page = lirePage(f);
  const [mouvements, total, articles, personnes, commandes] = await Promise.all([
    listerMouvements(f, PAR_PAGE, (page - 1) * PAR_PAGE), base.mouvement.count({ where: filtreMouvements(f) }),
    base.article.findMany({ select: { id: true, nom: true }, orderBy: { nom: 'asc' } }),
    base.utilisateur.findMany({ select: { id: true, nom: true }, orderBy: { nom: 'asc' } }),
    base.commande.findMany({ where: { demandes: { some: {} } }, select: { id: true, meuble: true, client: true }, orderBy: { id: 'desc' } })
  ]);
  const filtres = new URLSearchParams(Object.entries(f).filter((x): x is [string, string] => !!x[1] && x[0] !== 'page'));
  return (
    <>
      <Entete titre="Historique et rapports" sous={`${total} mouvement${total > 1 ? 's' : ''} de stock`}><Imprimer /><a href={`/api/rapports/mouvements?${filtres}`} className="bouton-2">Exporter vers Excel</a></Entete>
      <h1 className="mb-4 hidden print:block">Mouvements de stock{f.du && ` du ${f.du.split('-').reverse().join('/')}`}{f.au && ` au ${f.au.split('-').reverse().join('/')}`}</h1>
      <form className="carte mb-6 grid items-end gap-3 sm:grid-cols-2 lg:grid-cols-4 print:hidden">
        <Champ nom="Du"><input name="du" type="date" className="champ" defaultValue={f.du} /></Champ>
        <Champ nom="Au"><input name="au" type="date" className="champ" defaultValue={f.au} /></Champ>
        <Champ nom="Type"><select name="type" className="champ" defaultValue={f.type ?? ''}><option value="">Tous</option>{Object.entries(TYPES_MOUVEMENT).map(([k, n]) => <option key={k} value={k}>{n}</option>)}</select></Champ>
        <Champ nom="Article"><select name="articleId" className="champ" defaultValue={f.articleId ?? ''}><option value="">Tous</option>{articles.map((a) => <option key={a.id} value={a.id}>{a.nom}</option>)}</select></Champ>
        <Champ nom="Personne"><select name="personne" className="champ" defaultValue={f.personne ?? ''}><option value="">Toutes</option>{personnes.map((p) => <option key={p.id} value={p.id}>{p.nom}</option>)}</select></Champ>
        <Champ nom="Meuble"><select name="commandeId" className="champ" defaultValue={f.commandeId ?? ''}><option value="">Tous</option>{commandes.map((c) => <option key={c.id} value={c.id}>{c.meuble} ({c.client})</option>)}</select></Champ>
        <button className="bouton">Filtrer</button>
      </form>
      <ListeMouvements mouvements={mouvements} />
      <Pages page={page} total={total} filtres={f} base="/mouvements" />
    </>
  );
}
