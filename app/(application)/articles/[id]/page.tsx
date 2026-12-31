import Link from 'next/link';
import { notFound } from 'next/navigation';
import { BoutonAction } from '@/composants/BoutonAction';
import { ChampsArticle } from '@/composants/ChampsArticle';
import { ChoixPhoto } from '@/composants/ChoixPhoto';
import { Entete, EtatA, Jauge, Vignette } from '@/composants/Elements';
import { Formulaire } from '@/composants/Formulaire';
import { ListeMouvements } from '@/composants/ListeMouvements';
import { base } from '@/lib/base';
import { lireNumero } from '@/lib/filtres';
import { nombre, prix, quantite } from '@/lib/format';
import { exiger } from '@/lib/session';
import { peut } from '@/reglages/droits';
import { dejaDemandees } from '@/services/articles';
import { listerMouvements } from '@/services/rapports';

export default async function Page({ params }: { params: Promise<{ id: string }> }) {
  const personne = await exiger('articles.voir');
  const id = lireNumero((await params).id);
  const article = id && await base.article.findUnique({ where: { id }, include: { categorie: true } });
  if (!article) notFound();
  const gerer = peut(personne, 'articles.gerer'), prixVisible = peut(personne, 'prix.voir');
  const [demandes, mouvements, categories] = await Promise.all([dejaDemandees(), listerMouvements({ articleId: String(id) }, 20), gerer ? base.categorie.findMany({ orderBy: { nom: 'asc' } }) : []]);
  const demande = demandes.get(article.id) ?? 0;
  const etat = { stock: article.stock.toNumber(), seuil: article.seuil.toNumber(), demande };

  return (
    <>
      <Entete titre={article.nom} sous={`${article.reference} · ${article.categorie.nom}`} retour={{ href: '/articles', nom: 'Articles' }}>
        {peut(personne, 'stock.corriger') && !article.archive && <Link href={`/corrections?article=${article.id}`} className="bouton-2">Casse ou correction</Link>}
        {gerer && (article.archive
          ? <BoutonAction adresse={`/api/articles/${article.id}`} methode="PATCH" corps={{ archive: false }}>Remettre dans la liste</BoutonAction>
          : <BoutonAction adresse={`/api/articles/${article.id}`} methode="PATCH" corps={{ archive: true }} className="bouton-danger" question={`Retirer « ${article.nom} » de la liste ? Son historique reste gardé, et vous pourrez le remettre.`} oui="Retirer l'article">Retirer</BoutonAction>)}
      </Entete>
      {article.archive && <p className="mb-6 rounded-md bg-attente-clair px-4 py-3 font-medium text-attente">Cet article est retiré : il n&apos;est plus proposé dans les demandes et les livraisons.</p>}
      <div className="carte mb-8 grid gap-6 md:grid-cols-[auto_1fr] md:items-center md:gap-10">
        {gerer ? <ChoixPhoto adresse={`/api/articles/${article.id}/photo`} existe={!!article.photoLe} nom="la photo"><Vignette article={article} taille={112} /></ChoixPhoto> : <Vignette article={article} taille={112} />}
        <div>
          <p className="flex flex-wrap items-center gap-3"><span className="text-3xl font-bold tracking-tight">{quantite(article.stock, article.unite)}</span> <span className="text-gris">en stock</span> <EtatA a={etat} /></p>
          <Jauge a={etat} className="mt-4 mb-5" />
        <dl className="flex flex-wrap gap-x-10 gap-y-3">
          <div><dt className="text-sm text-gris">Déjà demandé</dt><dd className="text-lg font-semibold">{nombre(demande)}</dd></div>
          <div><dt className="text-sm text-gris">Seuil d&apos;alerte</dt><dd className="text-lg font-semibold">{nombre(article.seuil)}</dd></div>
          {prixVisible && article.prixAchat != null && <div><dt className="text-sm text-gris">Prix d&apos;achat</dt><dd className="text-lg font-semibold">{prix(article.prixAchat)}</dd></div>}
        </dl>
        </div>
      </div>
      {gerer && (
        <details className="carte mb-8"><summary className="font-semibold">Modifier l&apos;article</summary>
          <Formulaire key={article.nom} adresse={`/api/articles/${article.id}`} methode="PUT" bouton="Enregistrer" className="mt-5 grid max-w-3xl gap-6">
            <ChampsArticle article={article} categories={categories} avecPrix={prixVisible} />
          </Formulaire>
        </details>
      )}
      <div className="mb-3 flex items-baseline justify-between gap-4"><h2>Derniers mouvements</h2>{peut(personne, 'rapports.voir') && <Link className="lien" href={`/mouvements?articleId=${article.id}`}>Tout voir</Link>}</div>
      <ListeMouvements mouvements={mouvements} sansArticle />
    </>
  );
}
