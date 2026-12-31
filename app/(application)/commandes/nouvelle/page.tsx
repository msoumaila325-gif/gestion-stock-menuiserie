import type { Metadata } from 'next';
import { ChampsCommande } from '@/composants/ChampsCommande';
import { Entete } from '@/composants/Elements';
import { Formulaire } from '@/composants/Formulaire';
import { exiger } from '@/lib/session';
import { choixMenuisiers } from '@/services/choix';

export const metadata: Metadata = { title: 'Nouvelle commande' };

export default async function Page() {
  await exiger('commandes.gerer');
  return (
    <>
      <Entete titre="Nouvelle commande" retour={{ href: '/commandes', nom: 'Commandes' }} />
      <Formulaire adresse="/api/commandes" bouton="Enregistrer la commande" apres="/commandes/:id" className="carte grid max-w-3xl gap-6"><ChampsCommande menuisiers={await choixMenuisiers()} /></Formulaire>
    </>
  );
}
