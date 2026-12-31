import Link from 'next/link';
import { Deconnexion } from '@/composants/Connexion';
import { Marque } from '@/composants/Marque';
import { Navigation, type Groupe } from '@/composants/Navigation';
import { base } from '@/lib/base';
import { entreprise } from '@/lib/entreprise';
import { exiger } from '@/lib/session';
import { ROLES } from '@/reglages/application';
import { peut, type Droit } from '@/reglages/droits';

export default async function Cadre({ children }: { children: React.ReactNode }) {
  const [personne, e] = await Promise.all([exiger(), entreprise()]);
  const a = (d: Droit | 'admin') => peut(personne, d);
  const attente = a('remises.valider') ? await base.demande.count({ where: { etat: { in: ['EN_ATTENTE', 'PARTIELLE'] } } }) : 0;

  // Le menu ne montre que ce que la personne a le droit d'ouvrir.
  const groupes: Groupe[] = [
    { nom: 'Atelier', liens: [
      { href: '/', nom: 'Tableau de bord' },
      ...(personne.role === 'MENUISIER' ? [{ href: `/personnel/${personne.id}`, nom: 'Mes travaux' }] : []),
      ...(a('commandes.voir') ? [{ href: '/commandes', nom: 'Commandes' }] : []),
      ...(a('demandes.voir') || personne.role === 'MENUISIER' ? [{ href: '/demandes', nom: 'Demandes de matériel' }] : []),
      ...(a('personnel.voir') ? [{ href: '/personnel', nom: 'Suivi du personnel' }] : [])
    ] },
    { nom: 'Magasin', liens: [
      ...(a('remises.valider') ? [{ href: '/magasin', nom: 'Remise au magasin', compte: attente }] : []),
      ...(a('articles.voir') ? [{ href: '/articles', nom: 'Articles et stock' }] : []),
      ...(a('entrees.gerer') ? [{ href: '/entrees', nom: 'Entrées de stock' }] : []),
      ...(a('stock.corriger') ? [{ href: '/corrections', nom: 'Casses et corrections' }] : []),
      ...(a('inventaires.gerer') ? [{ href: '/inventaires', nom: 'Inventaires' }] : []),
      ...(a('articles.gerer') ? [{ href: '/categories', nom: 'Catégories' }, { href: '/fournisseurs', nom: 'Fournisseurs' }] : [])
    ] },
    { nom: 'Gestion', liens: [
      ...(a('rapports.voir') ? [{ href: '/mouvements', nom: 'Historique et rapports' }] : []),
      ...(a('admin') ? [{ href: '/utilisateurs', nom: 'Utilisateurs' }, { href: '/reglages', nom: 'Réglages' }] : [])
    ] }
  ].filter((g) => g.liens.length);

  return (
    <div className="lg:flex">
      <Navigation groupes={groupes} marque={<Marque entreprise={e} />} compte={
        <div className="border-t border-trait pt-4">
          <Link href="/mon-compte" className="block rounded-md px-3 py-1 hover:bg-trait/60"><span className="block font-semibold">{personne.nom}</span><span className="text-sm text-gris">{ROLES[personne.role]} · mon compte</span></Link>
          <Deconnexion />
        </div>
      } />
      <main className="min-w-0 flex-1 px-4 py-6 sm:px-8 lg:py-8 print:p-0"><div className="mx-auto max-w-6xl">{children}</div></main>
    </div>
  );
}
