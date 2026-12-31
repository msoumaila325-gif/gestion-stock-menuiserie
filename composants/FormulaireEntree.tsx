'use client';
import { useState } from 'react';
import type { ChoixArticle } from '@/services/articles';
import { useEnvoi } from './envoi';
import { Champ } from './Elements';
import { Bas } from './Formulaire';
import { ListeArticles, type Ligne } from './ListeArticles';

export function FormulaireEntree({ articles, fournisseurs }: { articles: ChoixArticle[]; fournisseurs: { id: number; nom: string }[] }) {
  const [fournisseurId, setFournisseur] = useState('');
  const [note, setNote] = useState('');
  const [lignes, setLignes] = useState<Ligne[]>([]);
  const { envoyer, erreur, setErreur, enCours } = useEnvoi();

  function valider(e: React.FormEvent) {
    e.preventDefault();
    if (enCours) return;
    if (!lignes.length) return setErreur('Ajoutez au moins un article.');
    envoyer('/api/entrees', 'POST', { fournisseurId, note, lignes: lignes.map((l) => ({ ...l, prixUnitaire: l.prixUnitaire.replace(/\s/g, '') })) }, '/entrees/:id');
  }

  return (
    <form onSubmit={valider} className="carte grid max-w-4xl gap-6">
      <Champ nom="Fournisseur">
        <select className="champ" value={fournisseurId} onChange={(e) => setFournisseur(e.target.value)}>
          <option value="">Non précisé</option>
          {fournisseurs.map((f) => <option key={f.id} value={f.id}>{f.nom}</option>)}
        </select>
      </Champ>
      <ListeArticles articles={articles} lignes={lignes} changer={setLignes} avecPrix />
      <Champ nom="Note" aide="Par exemple le numéro de la facture."><textarea className="champ" rows={2} value={note} onChange={(e) => setNote(e.target.value)} /></Champ>
      <Bas erreur={erreur}><button className="bouton" disabled={enCours}>{enCours ? 'Enregistrement…' : 'Ajouter au stock'}</button></Bas>
    </form>
  );
}
