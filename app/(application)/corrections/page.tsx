import type { Metadata } from 'next';
import { Champ, Entete } from '@/composants/Elements';
import { Formulaire } from '@/composants/Formulaire';
import { ListeMouvements } from '@/composants/ListeMouvements';
import { base } from '@/lib/base';
import { lireFiltres, type Recherche } from '@/lib/filtres';
import { quantite } from '@/lib/format';
import { exiger } from '@/lib/session';
import { choixArticles } from '@/services/articles';
import { detailsMouvement } from '@/services/rapports';

export const metadata: Metadata = { title: 'Casses et corrections' };

export default async function Page({ searchParams }: { searchParams: Recherche }) {
  await exiger('stock.corriger');
  const { article } = await lireFiltres(searchParams);
  const [articles, mouvements] = await Promise.all([choixArticles(), base.mouvement.findMany({ where: { type: { in: ['CASSE', 'CORRECTION'] } }, include: detailsMouvement, orderBy: { id: 'desc' }, take: 20 })]);
  return (
    <>
      <Entete titre="Casses et corrections" sous="Pour un article cassé, perdu, ou un nombre mal saisi. Le surplus d'un menuisier se rend depuis sa demande." />
      <Formulaire adresse="/api/mouvements" bouton="Enregistrer" vider className="carte mb-10 grid max-w-3xl gap-5">
        <div className="grid gap-4 sm:grid-cols-2">
          <Champ nom="Article" large><select name="articleId" className="champ" required defaultValue={article ?? ''}><option value="">Choisir…</option>{articles.map((a) => <option key={a.id} value={a.id}>{a.nom} ({quantite(a.stock, a.unite)})</option>)}</select></Champ>
          <Champ nom="Que s'est-il passé ?"><select name="type" className="champ"><option value="CASSE">Casse ou perte : enlever du stock</option><option value="CORRECTION">Correction : ajouter ou enlever</option></select></Champ>
          <Champ nom="Quantité" aide="Pour une correction, écrivez -3 pour enlever 3."><input name="quantite" className="champ" required /></Champ>
          <Champ nom="Motif" large><input name="motif" className="champ" required maxLength={200} placeholder="Exemple : feuille abîmée par la pluie" /></Champ>
        </div>
      </Formulaire>
      <h2 className="mb-3">Dernières casses et corrections</h2>
      <ListeMouvements mouvements={mouvements} />
    </>
  );
}
