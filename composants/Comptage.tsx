'use client';
import { useState } from 'react';
import { quantite as ecrire, signe } from '@/lib/format';
import { useEnvoi } from './envoi';
import { Bas } from './Formulaire';
import { lireQuantite } from './ListeArticles';

type Ligne = { id: number; nom: string; reference: string; unite: string; prevu: number; compte: number | null };

export function Comptage({ id, lignes }: { id: number; lignes: Ligne[] }) {
  const texte = (n: number | null) => (n === null ? '' : String(n).replace('.', ','));
  const [valeurs, setValeurs] = useState<Record<number, string>>(() => Object.fromEntries(lignes.map((l) => [l.id, texte(l.compte)])));
  const [fait, setFait] = useState(false);
  const { envoyer, erreur, enCours } = useEnvoi();
  const change = lignes.filter((l) => valeurs[l.id].trim() !== texte(l.compte));

  async function enregistrer(valider: boolean) {
    if (enCours) return;
    if (change.length && !await envoyer(`/api/inventaires/${id}`, 'PUT', { lignes: change.map((l) => ({ id: l.id, compte: valeurs[l.id].trim() || null })) })) return;
    if (valider) await envoyer(`/api/inventaires/${id}/validation`, 'POST'); else setFait(true);
  }

  return (
    <form onSubmit={(e) => { e.preventDefault(); enregistrer(false); }} className="grid gap-4">
      <div className="overflow-x-auto rounded-lg border border-trait">
        <table className="tableau">
          <thead><tr><th>Article</th><th className="n">Prévu</th><th>Compté</th><th className="n">Écart</th></tr></thead>
          <tbody>
            {lignes.map((l) => {
              const v = valeurs[l.id].trim(), ecart = v ? Math.round((lireQuantite(v) - l.prevu) * 100) / 100 : null;
              return (
                <tr key={l.id}>
                  <td><span className="font-medium">{l.nom}</span> <span className="text-sm text-gris max-sm:hidden">{l.reference}</span></td>
                  <td className="n whitespace-nowrap">{ecrire(l.prevu, l.unite)}</td>
                  <td><input className="champ w-24" inputMode="decimal" aria-label={`Compté : ${l.nom}`} value={valeurs[l.id]} onChange={(e) => { setFait(false); setValeurs({ ...valeurs, [l.id]: e.target.value }); }} /></td>
                  <td className={`n font-semibold ${ecart ? 'text-rouge' : 'text-gris'}`}>{ecart === null ? '' : signe(ecart)}</td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
      <Bas erreur={erreur} fait={fait}>
        <button className="bouton-2" disabled={enCours}>Enregistrer et continuer plus tard</button>
        <button type="button" className="bouton" disabled={enCours} onClick={() => enregistrer(true)}>Valider et corriger le stock</button>
      </Bas>
      <p className="text-gris">Laissez vide un article que vous n&apos;avez pas compté : son stock ne changera pas.</p>
    </form>
  );
}
