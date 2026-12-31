import { interdit } from '@/lib/erreurs';
import { route } from '@/lib/route';
import { peut } from '@/reglages/droits';
import { creerArticle, listerArticles } from '@/services/articles';
import { nouvelArticle } from '@/validations';

export const GET = route({ droit: 'articles.voir' }, async ({ personne, requete }) => {
  const articles = await listerArticles({ recherche: requete.nextUrl.searchParams.get('recherche') ?? undefined });
  return peut(personne, 'prix.voir') ? articles : articles.map((a) => ({ ...a, prixAchat: undefined }));
});

export const POST = route({ droit: 'articles.gerer', corps: nouvelArticle }, ({ corps, personne }) => {
  if (corps.stockDepart && !peut(personne, 'stock.corriger')) throw interdit();
  if (!peut(personne, 'prix.voir')) corps.prixAchat = null;
  return creerArticle(corps, personne.id);
});
