'use client';
/* eslint-disable @next/next/no-location-assign-relative-destination -- recharger toute la page efface les données de la personne précédente */
import { useState } from 'react';
import { Champ } from './Elements';
import { Bas } from './Formulaire';

const appeler = (chemin: string, corps: object = {}) =>
  fetch(`/api/auth/${chemin}`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(corps) });

export function FormulaireConnexion() {
  const [erreur, setErreur] = useState('');
  const [enCours, setEnCours] = useState(false);
  async function valider(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const f = new FormData(e.currentTarget);
    setEnCours(true); setErreur('');
    const r = await appeler('sign-in/username', { username: String(f.get('identifiant')).trim(), password: f.get('motDePasse') }).catch(() => null);
    if (r?.ok) return location.assign('/');
    setEnCours(false);
    setErreur(!r ? 'Pas de réponse. Vérifiez la connexion Internet.' : r.status === 429 ? 'Trop d’essais. Attendez quelques secondes, puis recommencez.' : r.status >= 500 ? 'Une erreur est survenue. Réessayez.' : 'Identifiant ou mot de passe incorrect.');
  }
  return (
    <form onSubmit={valider} className="grid gap-4">
      <Champ nom="Identifiant"><input name="identifiant" className="champ" required autoComplete="username" autoCapitalize="none" spellCheck={false} /></Champ>
      <Champ nom="Mot de passe"><input name="motDePasse" type="password" className="champ" required autoComplete="current-password" /></Champ>
      <Bas erreur={erreur}><button className="bouton w-full" disabled={enCours}>{enCours ? 'Connexion…' : 'Se connecter'}</button></Bas>
    </form>
  );
}

export function Deconnexion() {
  return <button type="button" className="mt-1 min-h-10 w-full rounded-lg px-3 text-left font-medium text-nuit-texte hover:bg-nuit-2 hover:text-white" onClick={async () => { await appeler('sign-out').catch(() => null); location.assign('/connexion'); }}>Se déconnecter</button>;
}

export function ChangerMotDePasse() {
  const [erreur, setErreur] = useState('');
  const [fait, setFait] = useState(false);
  const [enCours, setEnCours] = useState(false);
  async function valider(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const formulaire = e.currentTarget, f = new FormData(formulaire);
    setErreur(''); setFait(false);
    if (f.get('nouveau') !== f.get('encore')) return setErreur('Les deux nouveaux mots de passe sont différents.');
    setEnCours(true);
    const r = await appeler('change-password', { currentPassword: f.get('actuel'), newPassword: f.get('nouveau'), revokeOtherSessions: true }).catch(() => null);
    setEnCours(false);
    if (!r?.ok) return setErreur(r && r.status < 500 && r.status !== 429 ? 'Le mot de passe actuel est incorrect.' : 'Le changement n’a pas été fait. Réessayez.');
    formulaire.reset(); setFait(true);
  }
  return (
    <form onSubmit={valider} className="carte grid max-w-md gap-4">
      <Champ nom="Mot de passe actuel"><input name="actuel" type="password" className="champ" required autoComplete="current-password" /></Champ>
      <Champ nom="Nouveau mot de passe" aide="8 caractères au minimum."><input name="nouveau" type="password" className="champ" required minLength={8} maxLength={128} autoComplete="new-password" /></Champ>
      <Champ nom="Nouveau mot de passe, encore une fois"><input name="encore" type="password" className="champ" required minLength={8} maxLength={128} autoComplete="new-password" /></Champ>
      <Bas erreur={erreur} fait={fait}><button className="bouton" disabled={enCours}>Changer le mot de passe</button></Bas>
    </form>
  );
}
