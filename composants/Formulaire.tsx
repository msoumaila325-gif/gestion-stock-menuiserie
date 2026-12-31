'use client';
import { useRef, useState } from 'react';
import { useEnvoi } from './envoi';

type Props = {
  adresse: string;
  methode?: 'POST' | 'PUT' | 'PATCH';
  bouton: string;
  /** Page à ouvrir ensuite ; :id est remplacé par le numéro créé */
  apres?: string;
  /** Vide les champs après l'enregistrement, pour en saisir un autre */
  vider?: boolean;
  /** Champs à cases multiples, envoyés comme une liste */
  listes?: string[];
  /** Cases oui/non */
  ouiNon?: string[];
  className?: string;
  children: React.ReactNode;
};

/** Un formulaire simple : chaque champ est envoyé à l'API sous son nom */
export function Formulaire({ adresse, methode = 'POST', bouton, apres, vider, listes = [], ouiNon = [], className = 'grid gap-4', children }: Props) {
  const { envoyer, erreur, enCours } = useEnvoi();
  const [fait, setFait] = useState(false);
  const formulaire = useRef<HTMLFormElement>(null);

  async function valider(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (enCours) return;
    setFait(false);
    const champs = new FormData(e.currentTarget);
    const corps: Record<string, unknown> = Object.fromEntries(champs);
    for (const l of listes) corps[l] = champs.getAll(l);
    for (const o of ouiNon) corps[o] = champs.has(o);
    if (await envoyer(adresse, methode, corps, apres)) {
      setFait(!apres);
      if (vider) formulaire.current?.reset();
    }
  }

  return (
    <form ref={formulaire} onSubmit={valider} onChange={() => setFait(false)} className={className}>
      {children}
      <Bas erreur={erreur} fait={fait}><button className="bouton" disabled={enCours}>{enCours ? 'Enregistrement…' : bouton}</button></Bas>
    </form>
  );
}

export function Bas({ erreur, fait, children }: { erreur: string; fait?: boolean; children: React.ReactNode }) {
  return (
    <div className="grid gap-3">
      {erreur && <p role="alert" className="rounded-md bg-danger-clair px-3 py-2 font-medium text-danger">{erreur}</p>}
      <div className="flex flex-wrap items-center gap-3">{children}<span role="status" className="font-semibold text-bon">{fait && 'Enregistré'}</span></div>
    </div>
  );
}
