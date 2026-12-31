'use client';
import { useState } from 'react';
import { quantite as ecrire } from '@/lib/format';
import { ChampNombre } from './ChampNombre';
import { useEnvoi } from './envoi';
import { type AvecPhoto, Vignette } from './Elements';
import { Bas } from './Formulaire';

type Ligne = { id: number; nom: string; unite: string; /** Quantité encore possible */ reste: number; stock: number; article: AvecPhoto };

/** La même liste sert à remettre les articles et à reprendre un surplus */
export function FormulaireRemise({ demandeId, version, lignes, retour }: { demandeId: number; version: number; lignes: Ligne[]; retour?: boolean }) {
  const [valeurs, setValeurs] = useState<Record<number, string>>(() => Object.fromEntries(lignes.map((l) => [l.id, retour ? '' : String(Math.min(l.reste, l.stock)).replace('.', ',')])));
  const { envoyer, erreur, enCours } = useEnvoi();

  function valider(e: React.FormEvent) {
    e.preventDefault();
    if (enCours) return;
    const corps = { version, lignes: lignes.map((l) => ({ id: l.id, quantite: valeurs[l.id]?.trim() || '0' })) };
    envoyer(`/api/demandes/${demandeId}/${retour ? 'retour' : 'remise'}`, 'POST', corps);
  }

  return (
    <form onSubmit={valider} className="grid gap-4">
      <ul className="divide-y divide-trait border-y border-trait">
        {lignes.map((l) => (
          <li key={l.id} className="flex flex-wrap items-center justify-between gap-3 py-3">
            <Vignette article={l.article} />
            <div className="min-w-40 flex-1">
              <p className="font-semibold">{l.nom}</p>
              <p className="text-sm text-gris">
                {retour ? `${ecrire(l.reste, l.unite)} chez le menuisier` : `${ecrire(l.reste, l.unite)} à remettre`}
                {!retour && <> · <span className={l.stock < l.reste ? 'font-semibold text-danger' : ''}>{ecrire(l.stock, l.unite)} en stock</span></>}
              </p>
            </div>
            <div><span className="mb-1 block text-sm text-gris">{retour ? 'Rendu' : 'Remis'} ({l.unite})</span>
              <ChampNombre nom={`${retour ? 'Rendu' : 'Remis'} : ${l.nom}`} article={l.nom} valeur={valeurs[l.id]} max={retour ? l.reste : Math.min(l.reste, l.stock)} changer={(v) => setValeurs({ ...valeurs, [l.id]: v })} />
            </div>
          </li>
        ))}
      </ul>
      <Bas erreur={erreur}><button className="bouton min-h-12 px-6 text-lg max-sm:w-full" disabled={enCours}>{enCours ? 'Enregistrement…' : retour ? 'Remettre en stock' : 'Valider la remise'}</button></Bas>
    </form>
  );
}
