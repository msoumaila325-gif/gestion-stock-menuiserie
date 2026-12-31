import type { Metadata } from 'next';
import { ChampsArticle } from '@/composants/ChampsArticle';
import { Entete } from '@/composants/Elements';
import { Formulaire } from '@/composants/Formulaire';
import { base } from '@/lib/base';
import { exiger } from '@/lib/session';
import { peut } from '@/reglages/droits';

export const metadata: Metadata = { title: 'Nouvel article' };

export default async function Page() {
  const personne = await exiger('articles.gerer');
  const categories = await base.categorie.findMany({ where: { archive: false }, orderBy: { nom: 'asc' } });
  return (
    <>
      <Entete titre="Nouvel article" retour={{ href: '/articles', nom: 'Articles' }} />
      <Formulaire adresse="/api/articles" bouton="Ajouter l'article" apres="/articles/:id" className="carte grid max-w-3xl gap-6">
        <ChampsArticle categories={categories} avecPrix={peut(personne, 'prix.voir')} avecStock={peut(personne, 'stock.corriger')} />
      </Formulaire>
    </>
  );
}
