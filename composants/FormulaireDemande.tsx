'use client';
import { useState } from 'react';
import type { ChoixArticle } from '@/services/articles';
import { useEnvoi } from './envoi';
import { Champ } from './Elements';
import { Bas } from './Formulaire';
import { ListeArticles, type Ligne } from './ListeArticles';

type Props = {
  articles: ChoixArticle[];
  menuisiers: { id: string; nom: string }[];
  commandes: { id: number; titre: string; menuisierId: string | null }[];
  demande?: { id: number; version: number; menuisierId: string; commandeId: number | null; note: string | null; lignes: Ligne[] };
  commandeDepart?: number;
};

export function FormulaireDemande({ articles, menuisiers, commandes, demande, commandeDepart }: Props) {
  const depart = commandes.find((c) => c.id === commandeDepart);
  const [menuisierId, setMenuisier] = useState(demande?.menuisierId ?? depart?.menuisierId ?? '');
  const [commandeId, setCommande] = useState(String(demande?.commandeId ?? depart?.id ?? ''));
  const [note, setNote] = useState(demande?.note ?? '');
  const [lignes, setLignes] = useState<Ligne[]>(demande?.lignes ?? []);
  const { envoyer, erreur, setErreur, enCours } = useEnvoi();

  function choisirCommande(id: string) {
    setCommande(id);
    const m = commandes.find((c) => String(c.id) === id)?.menuisierId;
    if (m && menuisiers.some((x) => x.id === m)) setMenuisier(m);
  }
  function valider(e: React.FormEvent) {
    e.preventDefault();
    if (enCours) return;
    if (!lignes.length) return setErreur('Ajoutez au moins un article.');
    const corps = { menuisierId, commandeId, note, lignes: lignes.map(({ articleId, quantite }) => ({ articleId, quantite })) };
    if (demande) envoyer(`/api/demandes/${demande.id}`, 'PUT', { ...corps, version: demande.version }, '/demandes/:id');
    else envoyer('/api/demandes', 'POST', corps, '/demandes/:id/fiche');
  }

  return (
    <form onSubmit={valider} className="carte grid max-w-4xl gap-6">
      <div className="grid gap-4 sm:grid-cols-2">
        <Champ nom="Meuble à fabriquer" aide="Facultatif : pour savoir quel meuble a utilisé quoi.">
          <select className="champ" value={commandeId} onChange={(e) => choisirCommande(e.target.value)}>
            <option value="">Sans commande</option>
            {commandes.map((c) => <option key={c.id} value={c.id}>{c.titre}</option>)}
          </select>
        </Champ>
        <Champ nom="Menuisier">
          <select className="champ" required value={menuisierId} onChange={(e) => setMenuisier(e.target.value)}>
            <option value="">Choisir…</option>
            {menuisiers.map((m) => <option key={m.id} value={m.id}>{m.nom}</option>)}
          </select>
        </Champ>
      </div>
      <ListeArticles articles={articles} lignes={lignes} changer={setLignes} />
      <Champ nom="Note"><textarea className="champ" rows={2} value={note} onChange={(e) => setNote(e.target.value)} /></Champ>
      <Bas erreur={erreur}><button className="bouton" disabled={enCours}>{enCours ? 'Enregistrement…' : demande ? 'Enregistrer les changements' : 'Enregistrer et voir la fiche'}</button></Bas>
    </form>
  );
}
