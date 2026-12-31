import type { Metadata } from 'next';
import { ChangerMotDePasse } from '@/composants/Connexion';
import { Entete } from '@/composants/Elements';
import { exiger } from '@/lib/session';
import { ROLES } from '@/reglages/application';

export const metadata: Metadata = { title: 'Mon compte' };

export default async function Page() {
  const p = await exiger();
  return <><Entete titre="Mon compte" sous={`${p.nom} · ${ROLES[p.role]} · identifiant : ${p.identifiant}`} /><h2 className="mb-3">Changer mon mot de passe</h2><ChangerMotDePasse /></>;
}
