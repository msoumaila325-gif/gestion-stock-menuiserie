import type { Metadata } from 'next';
import { Entete } from '@/composants/Elements';
import { FormulaireEntree } from '@/composants/FormulaireEntree';
import { base } from '@/lib/base';
import { exiger } from '@/lib/session';
import { choixArticles } from '@/services/articles';

export const metadata: Metadata = { title: 'Nouvelle entrée' };

export default async function Page() {
  await exiger('entrees.gerer');
  const [articles, fournisseurs] = await Promise.all([choixArticles(), base.fournisseur.findMany({ where: { archive: false }, orderBy: { nom: 'asc' } })]);
  return <><Entete titre="Nouvelle entrée" sous="Notez ce qui vient d'être livré." retour={{ href: '/entrees', nom: 'Entrées' }} /><FormulaireEntree articles={articles} fournisseurs={fournisseurs} /></>;
}
