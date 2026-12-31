import type { Metadata } from 'next';
import Link from 'next/link';
import { Entete, Etiquette, Tableau } from '@/composants/Elements';
import { base } from '@/lib/base';
import { exiger } from '@/lib/session';
import { ROLES } from '@/reglages/application';
import { LISTE_DROITS } from '@/reglages/droits';

export const metadata: Metadata = { title: 'Utilisateurs' };

export default async function Page() {
  await exiger('admin');
  const utilisateurs = await base.utilisateur.findMany({ orderBy: [{ actif: 'desc' }, { nom: 'asc' }] });
  return (
    <>
      <Entete titre="Utilisateurs" sous="Chaque personne a son compte et ses autorisations."><Link href="/utilisateurs/nouveau" className="bouton">Nouvel utilisateur</Link></Entete>
      <Tableau lignes={utilisateurs.length} vide="">
        <thead><tr><th>Nom</th><th>Identifiant</th><th>Rôle</th><th>Autorisations</th><th>Compte</th></tr></thead>
        <tbody>{utilisateurs.map((u) => <tr key={u.id} className="hover:bg-fond"><td><Link className="lien" href={`/utilisateurs/${u.id}`}>{u.nom}</Link></td><td>{u.identifiant}</td><td>{ROLES[u.role]}</td><td>{u.role === 'ADMINISTRATEUR' ? 'Toutes' : u.droits.length ? `${u.droits.length} sur ${LISTE_DROITS.length}` : u.role === 'MENUISIER' ? 'Ses propres travaux' : 'Aucune'}</td><td><Etiquette ton={u.actif ? 'bon' : 'neutre'}>{u.actif ? 'Ouvert' : 'Fermé'}</Etiquette></td></tr>)}</tbody>
      </Tableau>
    </>
  );
}
