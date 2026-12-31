import Link from 'next/link';
import type { listerMouvements } from '@/services/rapports';
import { dateHeure, nombre, numeroDemande, numeroEntree, signe } from '@/lib/format';
import { TYPES_MOUVEMENT } from '@/reglages/application';
import { Tableau } from './Elements';

export function ListeMouvements({ mouvements, sansArticle }: { mouvements: Awaited<ReturnType<typeof listerMouvements>>; sansArticle?: boolean }) {
  return (
    <Tableau lignes={mouvements.length} vide="Aucun mouvement.">
      <thead><tr><th>Date</th>{!sansArticle && <th>Article</th>}<th>Mouvement</th><th className="n">Quantité</th><th className="n">Stock après</th><th>Pour</th><th>Enregistré par</th></tr></thead>
      <tbody>
        {mouvements.map((m) => (
          <tr key={m.id}>
            <td className="whitespace-nowrap text-gris">{dateHeure(m.creeLe)}</td>
            {!sansArticle && <td className="font-medium">{m.article.nom}</td>}
            <td>{TYPES_MOUVEMENT[m.type]}{m.motif && <span className="block text-sm text-gris">{m.motif}</span>}</td>
            <td className={`n font-semibold ${m.quantite.isNegative() ? 'text-rouge' : 'text-vert'}`}>{signe(m.quantite)}</td>
            <td className="n">{nombre(m.stockApres)}</td>
            <td>{m.demande ? <><Link className="lien" href={`/demandes/${m.demande.id}`}>{numeroDemande(m.demande.id)}</Link> {m.demande.menuisier.nom}{m.demande.commande && <span className="block text-sm text-gris">{m.demande.commande.meuble}</span>}</> : m.entreeId ? numeroEntree(m.entreeId) : ''}</td>
            <td>{m.auteur.nom}</td>
          </tr>
        ))}
      </tbody>
    </Tableau>
  );
}
