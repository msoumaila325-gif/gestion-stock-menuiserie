import Link from 'next/link';
import { BoutonAction } from '@/composants/BoutonAction';
import { Entete, EtatD, Tableau, Vignette } from '@/composants/Elements';
import { FormulaireRemise } from '@/composants/FormulaireRemise';
import { ListeMouvements } from '@/composants/ListeMouvements';
import { base } from '@/lib/base';
import { dateHeure, nombre, numeroCommande, numeroDemande, quantite } from '@/lib/format';
import { exiger } from '@/lib/session';
import { peut } from '@/reglages/droits';
import { lireDemande } from '@/services/lecture-demande';
import { detailsMouvement } from '@/services/rapports';

export default async function Page({ params }: { params: Promise<{ id: string }> }) {
  const personne = await exiger();
  const d = await lireDemande((await params).id, personne);
  const mouvements = await base.mouvement.findMany({ where: { demandeId: d.id }, include: detailsMouvement, orderBy: { id: 'desc' } });
  const ouverte = d.etat === 'EN_ATTENTE' || d.etat === 'PARTIELLE';
  const gerer = peut(personne, 'demandes.gerer'), magasin = peut(personne, 'remises.valider');
  const ligne = (l: typeof d.lignes[number], reste: number) => ({ id: l.id, nom: l.article.nom, unite: l.article.unite, reste, stock: l.article.stock.toNumber(), article: { id: l.article.id, photoLe: l.article.photoLe, categorie: { nom: l.article.categorie.nom } } });
  const aRemettre = d.lignes.map((l) => ligne(l, l.quantite.minus(l.remis).toNumber())).filter((l) => l.reste > 0);
  const chezMenuisier = d.lignes.map((l) => ligne(l, l.remis.minus(l.rendu).toNumber())).filter((l) => l.reste > 0);

  return (
    <>
      <Entete titre={<>Demande {numeroDemande(d.id)} <EtatD etat={d.etat} /></>} sous={`Enregistrée le ${dateHeure(d.creeLe)} par ${d.auteur.nom}`} retour={{ href: magasin && !peut(personne, 'demandes.voir') ? '/magasin' : '/demandes', nom: 'Demandes' }}>
        <Link href={`/demandes/${d.id}/fiche`} className="bouton-2">Voir la fiche</Link>
        {gerer && d.etat === 'EN_ATTENTE' && <Link href={`/demandes/${d.id}/modifier`} className="bouton-2">Modifier</Link>}
        {gerer && ouverte && <BoutonAction adresse={`/api/demandes/${d.id}`} methode="DELETE" className="bouton-danger" question={d.etat === 'PARTIELLE' ? 'Arrêter cette demande ? Les articles déjà remis restent comptés, le reste ne sera pas donné.' : 'Annuler cette demande ? Le stock ne change pas.'} oui={d.etat === 'PARTIELLE' ? 'Arrêter la demande' : 'Annuler la demande'}>{d.etat === 'PARTIELLE' ? 'Arrêter' : 'Annuler'}</BoutonAction>}
      </Entete>
      <dl className="carte mb-6 flex flex-wrap gap-x-10 gap-y-3">
        <div><dt className="text-sm text-gris">Menuisier</dt><dd className="font-semibold">{d.menuisier.nom}</dd></div>
        {d.commande && <div><dt className="text-sm text-gris">Meuble</dt><dd className="font-semibold">{peut(personne, 'commandes.voir') || d.commande.menuisierId === personne.id ? <Link className="lien" href={`/commandes/${d.commande.id}`}>{d.commande.meuble}</Link> : d.commande.meuble}</dd><dd className="text-sm text-gris">{numeroCommande(d.commande.id)} · {d.commande.client}</dd></div>}
        {d.note && <div><dt className="text-sm text-gris">Note</dt><dd className="whitespace-pre-line">{d.note}</dd></div>}
      </dl>

      {magasin && ouverte && (
        <section className="carte mb-8 border-2 border-marque"><h2>Remettre les articles</h2><p className="mb-3 text-gris">Changez les quantités si vous ne donnez pas tout. Le stock baisse quand vous validez.</p>
          <FormulaireRemise key={d.version} demandeId={d.id} version={d.version} lignes={aRemettre} />
        </section>
      )}
      <Tableau lignes={d.lignes.length} vide="">
        <thead><tr><th>Article</th><th className="n">Demandé</th><th className="n">Remis</th><th className="n">Rendu</th></tr></thead>
        <tbody>{d.lignes.map((l) => <tr key={l.id}><td><span className="flex items-center gap-3"><Vignette article={l.article} taille={40} /><span><span className="font-medium">{l.article.nom}</span><span className="block text-sm text-gris">{l.article.reference}</span></span></span></td><td className="n">{quantite(l.quantite, l.article.unite)}</td><td className="n">{nombre(l.remis)}</td><td className="n">{l.rendu.isZero() ? '' : nombre(l.rendu)}</td></tr>)}</tbody>
      </Tableau>
      {magasin && chezMenuisier.length > 0 && (
        <details className="carte mt-6"><summary className="font-semibold">Le menuisier rapporte un surplus</summary>
          <div className="mt-4"><FormulaireRemise key={mouvements.length} demandeId={d.id} version={d.version} lignes={chezMenuisier} retour /></div>
        </details>
      )}
      {mouvements.length > 0 && peut(personne, 'rapports.voir') && <section className="mt-8"><h2 className="mb-3">Ce qui est sorti et revenu</h2><ListeMouvements mouvements={mouvements} /></section>}
    </>
  );
}
