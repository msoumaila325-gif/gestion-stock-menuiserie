import type { Metadata } from 'next';
import { ChampsUtilisateur } from '@/composants/ChampsUtilisateur';
import { Entete } from '@/composants/Elements';
import { Formulaire } from '@/composants/Formulaire';
import { exiger } from '@/lib/session';

export const metadata: Metadata = { title: 'Nouvel utilisateur' };

export default async function Page() {
  await exiger('admin');
  return <><Entete titre="Nouvel utilisateur" retour={{ href: '/utilisateurs', nom: 'Utilisateurs' }} /><Formulaire adresse="/api/utilisateurs" bouton="Créer le compte" apres="/utilisateurs" listes={['droits']} className="carte grid max-w-3xl gap-6"><ChampsUtilisateur /></Formulaire></>;
}
