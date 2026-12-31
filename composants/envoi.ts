'use client';
import { useState } from 'react';
import { useRouter } from 'next/navigation';

/** Envoie des données à l'API et garde le message d'erreur à afficher */
export function useEnvoi() {
  const router = useRouter();
  const [erreur, setErreur] = useState('');
  const [enCours, setEnCours] = useState(false);

  async function envoyer(adresse: string, methode: string, corps?: unknown, apres?: string) {
    setEnCours(true); setErreur('');
    try {
      const photo = corps instanceof Blob;
      const reponse = await fetch(adresse, {
        method: methode,
        headers: corps === undefined ? undefined : { 'Content-Type': photo ? corps.type : 'application/json' },
        body: corps === undefined ? undefined : photo ? corps : JSON.stringify(corps)
      });
      const resultat = await reponse.json().catch(() => ({}));
      if (reponse.status === 401) { router.push('/connexion'); return null; }
      if (!reponse.ok) { setErreur(resultat.erreur ?? "Une erreur est survenue. Rien n'a été enregistré."); return null; }
      if (apres) router.push(apres.replace(':id', resultat.id));
      router.refresh();
      return resultat;
    } catch {
      setErreur("Pas de réponse. Vérifiez la connexion Internet, puis regardez si l'enregistrement a été fait avant de recommencer.");
      return null;
    } finally {
      setEnCours(false);
    }
  }
  return { envoyer, erreur, setErreur, enCours };
}
