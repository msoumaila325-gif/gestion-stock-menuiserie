import type { Article, Categorie } from '@/prisma/client/client';
import { MONNAIE, UNITES } from '@/reglages/application';
import { Champ } from './Elements';

export function ChampsArticle({ article: a, categories, avecPrix, avecStock }: { article?: Omit<Article, 'photo'>; categories: Categorie[]; avecPrix: boolean; avecStock?: boolean }) {
  return (
    <div className="grid gap-4 sm:grid-cols-2">
      <Champ nom="Nom" large><input name="nom" className="champ" required maxLength={120} defaultValue={a?.nom} /></Champ>
      <Champ nom="Référence" aide="Un code court, différent pour chaque article."><input name="reference" className="champ" required maxLength={30} defaultValue={a?.reference} /></Champ>
      <Champ nom="Catégorie"><select name="categorieId" className="champ" required defaultValue={a?.categorieId ?? ''}><option value="">Choisir…</option>{categories.filter((c) => !c.archive || c.id === a?.categorieId).map((c) => <option key={c.id} value={c.id}>{c.nom}</option>)}</select></Champ>
      <Champ nom="Unité"><select name="unite" className="champ" defaultValue={a?.unite ?? UNITES[0]}>{UNITES.map((u) => <option key={u}>{u}</option>)}</select></Champ>
      <Champ nom="Seuil d'alerte" aide="L'article est « à racheter » quand le stock arrive à ce nombre."><input name="seuil" className="champ" inputMode="decimal" required defaultValue={a ? String(a.seuil).replace('.', ',') : '0'} /></Champ>
      {avecPrix && <Champ nom={`Prix d'achat (${MONNAIE})`} aide="Facultatif, pour une unité."><input name="prixAchat" className="champ" inputMode="numeric" defaultValue={a?.prixAchat ?? ''} /></Champ>}
      {avecStock && <Champ nom="Stock de départ" aide="Ce qu'il y a déjà au magasin."><input name="stockDepart" className="champ" inputMode="decimal" required defaultValue="0" /></Champ>}
    </div>
  );
}
