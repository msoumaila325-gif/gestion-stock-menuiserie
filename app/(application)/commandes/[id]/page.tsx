import Link from 'next/link';
import { notFound } from 'next/navigation';
import { Avancement, Etapes } from '@/composants/Avancement';
import { ChampsCommande } from '@/composants/ChampsCommande';
import { Entete, EtatC, EtatD, Tableau } from '@/composants/Elements';
import { Formulaire } from '@/composants/Formulaire';
import { base } from '@/lib/base';
import { lireNumero } from '@/lib/filtres';
import { dateHeure, jour, numeroCommande, numeroDemande, prix, quantite } from '@/lib/format';
import { exiger } from '@/lib/session';
import { AVANCEMENTS } from '@/reglages/application';
import { peut } from '@/reglages/droits';
import { choixMenuisiers } from '@/services/choix';

export default async function Page({ params }: { params: Promise<{ id: string }> }) {
  const personne = await exiger();
  const id = lireNumero((await params).id);
  const c = id && await base.commande.findUnique({ where: { id }, include: { menuisier: true, suivis: { include: { auteur: true }, orderBy: { id: 'desc' } }, demandes: { include: { menuisier: true, lignes: { include: { article: true } } }, orderBy: { id: 'desc' } } } });
  const mien = c && c.menuisierId === personne.id;
  if (!c || (!mien && !peut(personne, 'commandes.voir'))) notFound();
  const gerer = peut(personne, 'commandes.gerer'), prixVisible = peut(personne, 'prix.voir');
  const fini = c.avancement === 'LIVRE' || c.avancement === 'ANNULE';

  // Ce que le meuble a vraiment consommé : remis moins rendu, toutes demandes confondues.
  const materiel = new Map<number, { nom: string; unite: string; n: number; prix: number | null }>();
  for (const l of c.demandes.flatMap((d) => d.lignes)) {
    const n = l.remis.minus(l.rendu).toNumber();
    if (n > 0) materiel.set(l.articleId, { nom: l.article.nom, unite: l.article.unite, prix: l.article.prixAchat, n: n + (materiel.get(l.articleId)?.n ?? 0) });
  }
  const cout = [...materiel.values()].reduce((s, m) => s + m.n * (m.prix ?? 0), 0);
  const menuisiers = gerer ? await choixMenuisiers() : [];
  if (c.menuisier && !menuisiers.some((m) => m.id === c.menuisierId)) menuisiers.push(c.menuisier);

  return (
    <>
      <Entete titre={<>{c.meuble} <EtatC etat={c.avancement} /></>} sous={`${numeroCommande(c.id)} · enregistrée le ${dateHeure(c.creeLe)}`} retour={mien && !peut(personne, 'commandes.voir') ? { href: `/personnel/${personne.id}`, nom: 'Mes travaux' } : { href: '/commandes', nom: 'Commandes' }}>
        {peut(personne, 'demandes.gerer') && !fini && <Link href={`/demandes/nouvelle?commande=${c.id}`} className="bouton">Demander du matériel</Link>}
      </Entete>
      {c.avancement !== 'ANNULE' && <Etapes actuel={c.avancement} />}
      <dl className="carte mb-6 flex flex-wrap gap-x-10 gap-y-3">
        <div><dt className="text-sm text-gris">Client</dt><dd className="font-semibold">{c.client}</dd>{c.telephone && <dd><a className="lien" href={`tel:${c.telephone.replace(/[^\d+]/g, '')}`}>{c.telephone}</a></dd>}</div>
        <div><dt className="text-sm text-gris">Menuisier</dt><dd className="font-semibold">{c.menuisier?.nom ?? 'À choisir'}</dd></div>
        <div><dt className="text-sm text-gris">Date prévue</dt><dd className="font-semibold">{jour(c.datePrevue) || 'Non fixée'}</dd></div>
        {c.description && <div className="basis-full"><dt className="text-sm text-gris">Description</dt><dd className="whitespace-pre-line">{c.description}</dd></div>}
      </dl>
      {(gerer || (mien && !fini)) && <div className="carte mb-8"><Avancement id={c.id} actuel={c.avancement} bureau={gerer} /></div>}
      {gerer && <details className="carte mb-8"><summary className="font-semibold">Modifier la commande</summary><Formulaire adresse={`/api/commandes/${c.id}`} methode="PUT" bouton="Enregistrer" className="mt-5 grid max-w-3xl gap-6"><ChampsCommande commande={c} menuisiers={menuisiers} /></Formulaire></details>}
      <div className="grid gap-8 lg:grid-cols-2">
        <section><h2 className="mb-3">Matériel utilisé</h2>
          <Tableau lignes={materiel.size} vide="Aucun article remis pour ce meuble."><tbody>{[...materiel.values()].map((m) => <tr key={m.nom}><td className="font-medium">{m.nom}</td><td className="n">{quantite(m.n, m.unite)}</td></tr>)}</tbody></Tableau>
          {prixVisible && cout > 0 && <p className="mt-3">Coût du matériel, aux derniers prix d&apos;achat : <span className="font-semibold">{prix(Math.round(cout))}</span></p>}
          {c.demandes.length > 0 && <><h2 className="mt-6 mb-3">Demandes</h2><ul className="liste">{c.demandes.map((d) => <li key={d.id} className="flex items-center justify-between gap-3 py-2.5"><span><Link className="lien" href={`/demandes/${d.id}`}>{numeroDemande(d.id)}</Link> {d.menuisier.nom}</span><EtatD etat={d.etat} /></li>)}</ul></>}
        </section>
        <section><h2 className="mb-3">Suivi du travail</h2>
          <ol className="liste">{c.suivis.map((s) => <li key={s.id} className="py-2.5"><span className="font-semibold">{AVANCEMENTS[s.avancement]}</span> <span className="text-sm text-gris">{dateHeure(s.creeLe)} · {s.auteur.nom}</span>{s.note && <p>{s.note}</p>}</li>)}</ol>
        </section>
      </div>
    </>
  );
}
