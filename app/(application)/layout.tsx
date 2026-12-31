import Link from 'next/link';
import { BarreHaut } from '@/composants/BarreHaut';
import { Deconnexion } from '@/composants/Connexion';
import { Initiales } from '@/composants/Elements';
import { Marque } from '@/composants/Marque';
import { Navigation, type Groupe } from '@/composants/Navigation';
import { base } from '@/lib/base';
import { entreprise } from '@/lib/entreprise';
import { exiger } from '@/lib/session';
import { peut, type Droit } from '@/reglages/droits';

export default async function Cadre({ children }: { children: React.ReactNode }) {
  const [personne, e] = await Promise.all([exiger(), entreprise()]);
  const a = (d: Droit | 'admin') => peut(personne, d);
  const attente = a('remises.valider') ? await base.demande.count({ where: { etat: { in: ['EN_ATTENTE', 'PARTIELLE'] } } }) : 0;

  // Le menu ne montre que ce que la personne a le droit d'ouvrir.
  const groupes: Groupe[] = [
    { nom: 'Atelier', liens: [
      // Un menuisier sans autre autorisation n'a pas de tableau de bord.
      ...(personne.role === 'MENUISIER' && !personne.droits.length ? [] : [{ href: '/', icone: 'accueil' as const, court: 'Accueil', nom: 'Tableau de bord' }]),
      ...(personne.role === 'MENUISIER' ? [{ href: `/personnel/${personne.id}`, icone: 'travaux' as const, court: 'Travaux', nom: 'Mes travaux' }] : []),
      ...(a('commandes.voir') ? [{ href: '/commandes', icone: 'commandes' as const, court: 'Commandes', nom: 'Commandes' }] : []),
      ...(a('demandes.voir') || personne.role === 'MENUISIER' ? [{ href: '/demandes', icone: 'demandes' as const, court: 'Demandes', nom: 'Demandes de matériel' }] : []),
      ...(a('personnel.voir') ? [{ href: '/personnel', icone: 'personnel' as const, court: 'Équipe', nom: 'Suivi du personnel' }] : [])
    ] },
    { nom: 'Magasin', liens: [
      ...(a('remises.valider') ? [{ href: '/magasin', icone: 'magasin' as const, court: 'Magasin', nom: 'Remise au magasin', compte: attente }] : []),
      ...(a('articles.voir') ? [{ href: '/articles', icone: 'articles' as const, court: 'Stock', nom: 'Articles et stock' }] : []),
      ...(a('entrees.gerer') ? [{ href: '/entrees', icone: 'entrees' as const, court: 'Entrées', nom: 'Entrées de stock' }] : []),
      ...(a('stock.corriger') ? [{ href: '/corrections', icone: 'corrections' as const, nom: 'Casses et corrections' }] : []),
      ...(a('inventaires.gerer') ? [{ href: '/inventaires', icone: 'inventaires' as const, nom: 'Inventaires' }] : []),
      ...(a('articles.gerer') ? [{ href: '/categories', icone: 'categories' as const, nom: 'Catégories' }, { href: '/fournisseurs', icone: 'fournisseurs' as const, nom: 'Fournisseurs' }] : [])
    ] },
    { nom: 'Gestion', liens: [
      ...(a('rapports.voir') ? [{ href: '/mouvements', icone: 'rapports' as const, nom: 'Historique et rapports' }] : []),
      ...(a('admin') ? [{ href: '/utilisateurs', icone: 'utilisateurs' as const, nom: 'Utilisateurs' }, { href: '/reglages', icone: 'reglages' as const, nom: 'Réglages' }] : [])
    ] }
  ].filter((g) => g.liens.length);

  const creer = [
    ...(a('demandes.gerer') ? [{ href: '/demandes/nouvelle', nom: 'Demande de matériel' }] : []),
    ...(a('commandes.gerer') ? [{ href: '/commandes/nouvelle', nom: 'Commande client' }] : []),
    ...(a('entrees.gerer') ? [{ href: '/entrees/nouvelle', nom: 'Entrée de stock' }] : []),
    ...(a('articles.gerer') ? [{ href: '/articles/nouveau', nom: 'Article' }] : [])
  ];

  return (
    <div className="lg:flex">
      <Navigation groupes={groupes} marque={<Marque entreprise={e} claire />} compte={
        <div className="border-t border-nuit-2 pt-3">
          <Link href="/mon-compte" className="flex items-center gap-3 rounded-lg px-3 py-2 hover:bg-nuit-2"><Initiales nom={personne.nom} taille={36} /><span><span className="block font-semibold text-white">{personne.nom}</span><span className="text-sm text-nuit-texte">Mon compte</span></span></Link>
          <Deconnexion />
        </div>
      } />
      <div className="min-w-0 flex-1">
        <BarreHaut marque={<Marque entreprise={e} />} creer={creer} />
        <main className="px-4 pt-6 pb-28 sm:px-8 lg:pb-12 print:p-0"><div className="mx-auto max-w-6xl">{children}</div></main>
      </div>
    </div>
  );
}
