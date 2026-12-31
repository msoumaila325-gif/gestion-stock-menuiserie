import { notFound } from 'next/navigation';
import { ChampsUtilisateur } from '@/composants/ChampsUtilisateur';
import { Entete } from '@/composants/Elements';
import { Formulaire } from '@/composants/Formulaire';
import { base } from '@/lib/base';
import { exiger } from '@/lib/session';

export default async function Page({ params }: { params: Promise<{ id: string }> }) {
  await exiger('admin');
  const u = await base.utilisateur.findUnique({ where: { id: (await params).id } });
  if (!u) notFound();
  return <><Entete titre={u.nom} retour={{ href: '/utilisateurs', nom: 'Utilisateurs' }} /><Formulaire adresse={`/api/utilisateurs/${u.id}`} methode="PUT" bouton="Enregistrer" listes={['droits']} ouiNon={['actif']} className="carte grid max-w-3xl gap-6"><ChampsUtilisateur utilisateur={u} /></Formulaire></>;
}
