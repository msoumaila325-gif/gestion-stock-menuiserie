import type { Utilisateur } from '@/prisma/client/client';
import { Droits } from './Droits';
import { Champ } from './Elements';

export const ChampsUtilisateur = ({ utilisateur: u }: { utilisateur?: Utilisateur }) => (
  <div className="grid gap-4 sm:grid-cols-2">
    <Champ nom="Nom"><input name="nom" className="champ" required maxLength={80} defaultValue={u?.nom} autoComplete="off" /></Champ>
    <Champ nom="Téléphone"><input name="telephone" type="tel" className="champ" maxLength={40} defaultValue={u?.telephone ?? ''} autoComplete="off" /></Champ>
    <Champ nom="Identifiant" aide="Pour se connecter. Sans espace ni accent."><input name="identifiant" className="champ" required maxLength={30} defaultValue={u?.identifiant} autoComplete="off" autoCapitalize="none" /></Champ>
    <Champ nom={u ? 'Nouveau mot de passe' : 'Mot de passe'} aide={u ? 'Laissez vide pour garder l’ancien.' : '8 caractères au minimum.'}><input name="motDePasse" type="password" className="champ" required={!u} minLength={8} maxLength={128} autoComplete="new-password" /></Champ>
    <Droits role={u?.role} droits={u?.droits} />
    {u && <label className="flex min-h-11 items-center gap-3 sm:col-span-full"><input type="checkbox" name="actif" defaultChecked={u.actif} className="size-5 accent-marque" /><span><span className="font-semibold">Compte ouvert</span> <span className="text-gris">Décochez si la personne quitte l&apos;entreprise. Son nom reste dans l&apos;historique.</span></span></label>}
  </div>
);
