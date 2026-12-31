import type { Metadata } from 'next';
import { BoutonAction } from '@/composants/BoutonAction';
import { Champ, Entete } from '@/composants/Elements';
import { Formulaire } from '@/composants/Formulaire';
import { base } from '@/lib/base';
import { exiger } from '@/lib/session';

export const metadata: Metadata = { title: 'Catégories' };

export default async function Page() {
  await exiger('articles.gerer');
  const categories = await base.categorie.findMany({ include: { _count: { select: { articles: { where: { archive: false } } } } }, orderBy: [{ archive: 'asc' }, { nom: 'asc' }] });
  return (
    <>
      <Entete titre="Catégories" sous="Pour ranger les articles par famille." />
      <Formulaire adresse="/api/categories" bouton="Ajouter" vider className="mb-8 grid max-w-md gap-3"><Champ nom="Nouvelle catégorie"><input name="nom" className="champ" required maxLength={60} /></Champ></Formulaire>
      <ul className="max-w-3xl divide-y divide-trait border-y border-trait">
        {categories.map((c) => (
          <li key={c.id} className="flex flex-wrap items-center justify-between gap-3 py-3">
            <span className={c.archive ? 'text-gris' : ''}><span className="font-semibold">{c.nom}</span> <span className="text-sm text-gris">{c.archive ? 'retirée' : `${c._count.articles} article${c._count.articles > 1 ? 's' : ''}`}</span></span>
            <span className="flex flex-wrap items-start gap-2">
              <details className="relative"><summary className="bouton-2 list-none">Renommer</summary>
                <Formulaire adresse={`/api/categories/${c.id}`} methode="PUT" bouton="Enregistrer" className="mt-2 grid gap-3"><input name="nom" aria-label={`Nouveau nom de ${c.nom}`} className="champ" required maxLength={60} defaultValue={c.nom} /></Formulaire>
              </details>
              <BoutonAction adresse={`/api/categories/${c.id}`} methode="PATCH" corps={{ archive: !c.archive }}>{c.archive ? 'Remettre' : 'Retirer'}</BoutonAction>
            </span>
          </li>
        ))}
      </ul>
    </>
  );
}
