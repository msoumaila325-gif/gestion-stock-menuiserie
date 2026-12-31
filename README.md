# Gestion de stock de la menuiserie

L'application suit les articles du magasin, de la livraison jusqu'au meuble : le bureau enregistre la demande du menuisier et imprime sa fiche, le magasinier remet les articles, et le stock baisse à ce moment-là.

## Essayer sans rien installer

[Ouvrir dans GitHub Codespaces](https://codespaces.new/msoumaila325-gif/gestion-stock-menuiserie). GitHub prépare tout, puis l'application s'ouvre dans le navigateur. La première fois, comptez quelques minutes.

## Ouvrir l'application sur un ordinateur

Il faut [Git](https://git-scm.com) et [Node.js](https://nodejs.org), version 24 conseillée (20.19 au minimum, et 22 pour `npm test`). Il n'y a pas de base de données à installer : elle démarre toute seule.

```bash
git clone https://github.com/msoumaila325-gif/gestion-stock-menuiserie.git
cd gestion-stock-menuiserie
./demarrer.sh
```

Ce fichier installe ce qui manque et ouvre l'application. Sous Windows, lancez plutôt `npm ci`, puis `npm run dev`.

Ouvrez ensuite http://localhost:3000. La première fois, des données provisoires sont ajoutées avec ces comptes. Le mot de passe est `atelier2026` pour tous : il est public et ne sert qu'aux essais.

| Identifiant | Rôle |
| --- | --- |
| `admin` | Voit tout, gère les comptes et les réglages |
| `bureau` | Commandes, demandes et fiches |
| `magasin` | Stock, livraisons, remises, inventaires |
| `menuisier1`, `menuisier2` | Leurs propres travaux |

L'application ne s'ouvre que depuis cet ordinateur. Pour l'essayer aussi depuis un téléphone sur le même Wi-Fi, changez d'abord les mots de passe, puis lancez `npm run dev -- -H 0.0.0.0`.

Vos données restent dans le dossier `donnees/`, sur cet ordinateur seulement. Pour repartir de zéro, arrêtez l'application et effacez ce dossier.

## Remplacer les informations provisoires

Tout se fait dans l'application, sans toucher au code :

| Pour changer | Écran |
| --- | --- |
| Le nom, le logo, le téléphone, l'adresse | Réglages |
| Un article ou sa photo | Articles et stock, puis l'article |
| Les catégories et les fournisseurs | Catégories, Fournisseurs |
| Les personnes, mots de passe et autorisations | Utilisateurs |

## Où modifier le code

| Pour changer | Fichier |
| --- | --- |
| Les unités, la monnaie, les noms des états | `reglages/application.ts` |
| Les autorisations et celles de chaque rôle | `reglages/droits.ts` |
| Les couleurs et le style | le début de `app/globals.css` |
| La fiche imprimée | `app/(application)/demandes/[id]/fiche/page.tsx` |
| Un écran | `app/(application)/`, un dossier par écran |
| Le menu | `app/(application)/layout.tsx` |
| Une règle de gestion | `services/`, un fichier par sujet |
| Un contrôle de saisie | `validations/index.ts` |
| Une adresse de l'API | `app/api/` |
| Les modèles de données | `prisma/schema.prisma`, puis `npm run migration -- nom_du_changement` |

`composants/` contient les morceaux d'écran, `lib/` les outils communs. Le stock ne change qu'à un seul endroit, `services/stock.ts`, qui écrit aussi l'historique. Gardez cette règle : c'est elle qui rend les chiffres sûrs.

## Commandes

| Commande | Effet |
| --- | --- |
| `npm run dev` | Ouvre l'application pour travailler dessus |
| `npm run verifier` | Cherche les erreurs dans le code |
| `npm test` | Teste les règles de stock |
| `npm run build` puis `npm run essais` | Essaie l'application dans un vrai navigateur (la première fois : `npx playwright install chromium`) |
| `npm run donnees` | Montre le contenu de la base de données |

GitHub lance ces contrôles à chaque envoi, dans l'onglet « Actions ».

## Mettre en ligne

Il faut un hébergeur pour Next.js et une base PostgreSQL avec sauvegardes.

1. Donnez à l'hébergeur les trois valeurs décrites dans `.env.exemple`.
2. Préparez la base : `npm run migrer`.
3. Créez votre compte : `MOT_DE_PASSE="…" npm run creer-admin -- admin "Votre nom"`.
4. Lancez `npm run build`, puis `npm start`.

La base en ligne commence vide : les comptes et les articles provisoires n'y sont pas ajoutés.
