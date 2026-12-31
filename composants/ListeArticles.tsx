'use client';
import { Trash2 } from 'lucide-react';
import { useId, useState } from 'react';
import type { ChoixArticle } from '@/services/articles';
import { lireQuantite, nombre, quantite as ecrire } from '@/lib/format';
import { MONNAIE } from '@/reglages/application';
import { ChampNombre } from './ChampNombre';
import { Vignette } from './Elements';

export type Ligne = { articleId: number; quantite: string; prixUnitaire: string };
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
        <ul aria-label="Articles trouvés" className="mt-1 overflow-hidden rounded-lg border border-trait bg-white shadow-[0_8px_24px_rgb(19_28_51/.12)]">
          {trouves.map((a) => (
            <li key={a.id} className="border-b border-trait last:border-0">
              <button type="button" onClick={() => ajouter(a)} className="flex min-h-11 w-full items-center justify-between gap-3 px-3 py-2 text-left hover:bg-marque-clair">
                <Vignette article={a} taille={36} /><span className="flex-1 font-medium">{a.nom} <span className="text-sm font-normal text-gris">{a.reference}</span></span>
                <span className="text-sm whitespace-nowrap text-gris">{ecrire(a.stock, a.unite)}</span>
              </button>
            </li>
          ))}
          {!trouves.length && <li className="px-3 py-3 text-gris">Aucun autre article trouvé.</li>}
        </ul>
      )}

      {lignes.length > 0 && (
        <ul className="liste mt-4">
          {lignes.map((l) => {
            const a = articles.find((x) => x.id === l.articleId);
            if (!a) return null;
            const libre = Math.max(0, a.stock - a.demande);
            return (
              <li key={l.articleId} className="flex flex-wrap items-end gap-3 py-3">
                <span className="self-center"><Vignette article={a} /></span>
                <div className="min-w-40 flex-1 self-center">
                  <p className="font-semibold">{a.nom}</p>
                  {!avecPrix && (
                    <p className={`text-sm ${lireQuantite(l.quantite) > libre ? 'font-semibold text-danger' : 'text-gris'}`}>
                      {lireQuantite(l.quantite) > libre ? 'Pas assez : ' : ''}{ecrire(libre, a.unite)} libre{libre >= 2 ? 's' : ''}{a.demande > 0 && ` (${nombre(a.stock)} en stock, ${nombre(a.demande)} déjà demandés)`}
                    </p>
                  )}
                </div>
                <div><span className="mb-1 block text-sm text-gris">Quantité ({a.unite})</span>
                  <ChampNombre id={`${champ}-q-${a.id}`} nom={`Quantité (${a.unite})`} article={a.nom} requis valeur={l.quantite} changer={(v) => modifier(l.articleId, { quantite: v })} />
                </div>
                {avecPrix && (
                  <label className="w-36"><span className="mb-1 block text-sm text-gris">Prix par {a.unite} ({MONNAIE})</span>
                    <input className="champ" inputMode="numeric" value={l.prixUnitaire} onChange={(e) => modifier(l.articleId, { prixUnitaire: e.target.value })} />
                  </label>
                )}
                <button type="button" className="bouton-danger px-3" aria-label={`Enlever ${a.nom}`} title="Enlever" onClick={() => changer(lignes.filter((x) => x !== l))}><Trash2 size={19} aria-hidden /></button>
              </li>
            );
          })}
        </ul>
      )}
      {!lignes.length && !recherche && <p className="mt-3 rounded-xl border border-dashed border-[#c3cad6] px-4 py-8 text-center text-gris">La liste est vide. Cherchez un article pour l&apos;ajouter.</p>}
    </div>
  );
}
