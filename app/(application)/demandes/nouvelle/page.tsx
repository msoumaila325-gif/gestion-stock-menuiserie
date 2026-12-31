import type { Metadata } from 'next';
import { Entete } from '@/composants/Elements';
import { FormulaireDemande } from '@/composants/FormulaireDemande';
import { lireFiltres, type Recherche } from '@/lib/filtres';
import { exiger } from '@/lib/session';
import { choixArticles } from '@/services/articles';
import { choixCommandes, choixMenuisiers } from '@/services/choix';

export const metadata: Metadata = { title: 'Nouvelle demande' };

export default async function Page({ searchParams }: { searchParams: Recherche }) {
  await exiger('demandes.gerer');
  const [f, articles, menuisiers, commandes] = await Promise.all([lireFiltres(searchParams), choixArticles(), choixMenuisiers(), choixCommandes()]);
  return (
    <>
      <Entete titre="Nouvelle demande" sous="Notez tout ce que le menuisier demande. Le stock baissera à la remise." retour={{ href: '/demandes', nom: 'Demandes' }} />
      <FormulaireDemande articles={articles} menuisiers={menuisiers} commandes={commandes} commandeDepart={Number(f.commande) || undefined} />
    </>
  );
}
