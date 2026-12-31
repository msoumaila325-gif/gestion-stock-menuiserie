'use client';
import { useId, useState } from 'react';
import type { ChoixArticle } from '@/services/articles';
import { nombre, quantite as ecrire } from '@/lib/format';
import { MONNAIE } from '@/reglages/application';

export type Ligne = { articleId: number; quantite: string; prixUnitaire: string };
export const lireQuantite = (t: string) => Number(t.replace(/\s/g, '').replace(',', '.')) || 0;
const simple = (t: string) => t.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();

type Props = { articles: ChoixArticle[]; lignes: Ligne[]; changer: (l: Ligne[]) => void; /** Montre les prix (livraison) au lieu du stock disponible (demande) */ avecPrix?: boolean };

/** Chercher un article, l'ajouter, écrire la quantité */
export function ListeArticles({ articles, lignes, changer, avecPrix }: Props) {
  const [recherche, setRecherche] = useState('');
  const champ = useId();
  const mots = simple(recherche).split(/\s+/).filter(Boolean);
  const pris = new Set(lignes.map((l) => l.articleId));
  const trouves = mots.length ? articles.filter((a) => !pris.has(a.id) && mots.every((m) => simple(`${a.reference} ${a.nom}`).includes(m))).slice(0, 8) : [];

  const ajouter = (a: ChoixArticle) => {
    changer([...lignes, { articleId: a.id, quantite: '1', prixUnitaire: '' }]);
    setRecherche('');
    // Le curseur va directement sur la quantité du nouvel article.
    setTimeout(() => (document.getElementById(`${champ}-q-${a.id}`) as HTMLInputElement | null)?.select());
  };
  const modifier = (id: number, m: Partial<Ligne>) => changer(lignes.map((l) => (l.articleId === id ? { ...l, ...m } : l)));

  return (
    <div>
      <label htmlFor={champ} className="mb-1 block font-semibold">Ajouter un article</label>
      <input id={champ} type="search" className="champ" autoComplete="off" placeholder="Écrivez le nom ou la référence" value={recherche}
        onChange={(e) => setRecherche(e.target.value)}
        onKeyDown={(e) => { if (e.key === 'Enter') { e.preventDefault(); if (trouves[0]) ajouter(trouves[0]); } }} />
      {recherche && (
        <ul aria-label="Articles trouvés" className="mt-1 overflow-hidden rounded-md border border-trait">
          {trouves.map((a) => (
            <li key={a.id} className="border-b border-trait last:border-0">
              <button type="button" onClick={() => ajouter(a)} className="flex min-h-11 w-full items-center justify-between gap-3 px-3 py-2 text-left hover:bg-vert-clair">
                <span className="font-medium">{a.nom} <span className="text-sm font-normal text-gris">{a.reference}</span></span>
                <span className="text-sm whitespace-nowrap text-gris">{ecrire(a.stock, a.unite)}</span>
              </button>
            </li>
          ))}
          {!trouves.length && <li className="px-3 py-3 text-gris">Aucun autre article trouvé.</li>}
        </ul>
      )}

      {lignes.length > 0 && (
        <ul className="mt-4 divide-y divide-trait border-y border-trait">
          {lignes.map((l) => {
            const a = articles.find((x) => x.id === l.articleId);
            if (!a) return null;
            const libre = Math.max(0, a.stock - a.demande);
            return (
              <li key={l.articleId} className="flex flex-wrap items-end gap-3 py-3">
                <div className="min-w-48 flex-1 self-center">
                  <p className="font-medium">{a.nom}</p>
                  {!avecPrix && (
                    <p className={`text-sm ${lireQuantite(l.quantite) > libre ? 'font-semibold text-rouge' : 'text-gris'}`}>
                      {lireQuantite(l.quantite) > libre ? 'Pas assez : ' : ''}{ecrire(libre, a.unite)} libre{libre >= 2 ? 's' : ''}{a.demande > 0 && ` (${nombre(a.stock)} en stock, ${nombre(a.demande)} déjà demandés)`}
                    </p>
                  )}
                </div>
                <label className="w-28"><span className="block text-sm text-gris">Quantité ({a.unite})</span>
                  <input id={`${champ}-q-${a.id}`} className="champ" inputMode="decimal" required value={l.quantite} onChange={(e) => modifier(l.articleId, { quantite: e.target.value })} />
                </label>
                {avecPrix && (
                  <label className="w-36"><span className="block text-sm text-gris">Prix par {a.unite} ({MONNAIE})</span>
                    <input className="champ" inputMode="numeric" value={l.prixUnitaire} onChange={(e) => modifier(l.articleId, { prixUnitaire: e.target.value })} />
                  </label>
                )}
                <button type="button" className="bouton-danger" aria-label={`Enlever ${a.nom}`} onClick={() => changer(lignes.filter((x) => x !== l))}>Enlever</button>
              </li>
            );
          })}
        </ul>
      )}
      {!lignes.length && !recherche && <p className="mt-3 text-gris">La liste est vide.</p>}
    </div>
  );
}
