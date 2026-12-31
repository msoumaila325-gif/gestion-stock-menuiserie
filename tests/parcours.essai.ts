import { expect, test, type Browser, type Page } from '@playwright/test';

const pages = new Map<string, Page>();
const erreurs: string[] = [];

/** Une fenêtre par personne, comme dans l'atelier */
async function entrer(browser: Browser, identifiant: string) {
  if (pages.has(identifiant)) return pages.get(identifiant)!;
  const page = await (await browser.newContext({ baseURL: 'http://localhost:3200', locale: 'fr-FR' })).newPage();
  page.on('pageerror', (e) => erreurs.push(`${identifiant} : ${e.message}`));
  await page.goto('/connexion');
  await page.getByLabel('Identifiant').fill(identifiant);
  await page.getByLabel('Mot de passe').fill('atelier2026');
  // Better Auth accepte 3 connexions par 10 secondes : on recommence si besoin.
  await expect(async () => {
    if (page.url().includes('/connexion')) await page.getByRole('button', { name: 'Se connecter' }).click();
    await expect(page.getByRole('button', { name: 'Se déconnecter' })).toBeVisible({ timeout: 2000 });
  }).toPass({ timeout: 25_000, intervals: [3000] });
  pages.set(identifiant, page);
  return page;
}

test.describe.configure({ mode: 'serial' });
test.afterAll(() => { expect(erreurs).toEqual([]); });

test('de la demande du menuisier à la baisse du stock', async ({ browser }) => {
  const bureau = await entrer(browser, 'bureau');
  await bureau.goto('/demandes/nouvelle');
  await bureau.getByLabel('Meuble à fabriquer').selectOption({ label: 'C-0002 · 2 fauteuils (Client exemple B)' });
  await expect(bureau.getByRole('combobox', { name: 'Menuisier', exact: true })).toHaveValue(/.+/);
  await bureau.getByLabel('Ajouter un article').fill('poignee');
  await bureau.getByLabel('Ajouter un article').press('Enter');
  await bureau.getByLabel('Quantité (pièce)').fill('3');
  await bureau.getByRole('button', { name: 'Enregistrer et voir la fiche' }).click();
  await expect(bureau.getByRole('heading', { name: 'Fiche à imprimer' })).toBeVisible();
  const numero = (await bureau.getByRole('article').textContent())!.match(/D-\d{4}/)![0];
  await bureau.goto('/articles?recherche=POI-01');
  await expect(bureau.getByRole('cell', { name: '8 pièces' })).toBeVisible();

  const magasin = await entrer(browser, 'magasin');
  await magasin.goto('/magasin');
  await magasin.getByLabel('Numéro de la fiche').fill(numero);
  await magasin.getByRole('button', { name: 'Ouvrir' }).click();
  await magasin.getByLabel('Remis : Poignée de porte').fill('2');
  await magasin.getByRole('button', { name: 'Valider la remise' }).click();
  await expect(magasin.getByText('Remise en partie')).toBeVisible();
  await magasin.getByRole('button', { name: 'Valider la remise' }).click();
  await expect(magasin.getByRole('button', { name: 'Valider la remise' })).toBeHidden();
  await magasin.getByText('Le menuisier rapporte un surplus').click();
  await magasin.getByLabel('Rendu : Poignée de porte').fill('1');
  await magasin.getByRole('button', { name: 'Remettre en stock' }).click();
  await expect(magasin.getByText('Surplus rendu')).toBeVisible();
  await magasin.goto('/articles?recherche=POI-01');
  await expect(magasin.getByRole('cell', { name: '6 pièces' })).toBeVisible();
});

test('une livraison, une casse et un inventaire', async ({ browser }) => {
  const page = await entrer(browser, 'magasin');
  await page.goto('/entrees/nouvelle');
  await page.getByLabel('Ajouter un article').fill('vernis');
  await page.getByRole('button', { name: /Vernis brillant/ }).click();
  await page.getByLabel('Quantité (litre)').fill('7,5');
  await page.getByLabel(/Prix par litre/).fill('4600');
  await page.getByRole('button', { name: 'Ajouter au stock' }).click();
  await expect(page.getByRole('heading', { name: /Entrée E-/ })).toBeVisible();

  await page.goto('/corrections');
  await page.getByRole('combobox', { name: 'Article', exact: true }).selectOption({ label: 'Vernis brillant (7,5 litres)' });
  await page.getByLabel('Quantité').fill('99');
  await page.getByLabel('Motif').fill('Pot renversé');
  await page.getByRole('button', { name: 'Enregistrer' }).click();
  await expect(page.getByText(/Stock insuffisant/)).toBeVisible();
  await page.getByLabel('Quantité').fill('0,5');
  await page.getByRole('button', { name: 'Enregistrer' }).click();
  await expect(page.getByRole('cell', { name: /Pot renversé/ })).toBeVisible();

  await page.goto('/inventaires');
  await page.getByRole('button', { name: 'Commencer à compter' }).click();
  await page.getByLabel('Compté : Vernis brillant').fill('6');
  await page.getByRole('button', { name: 'Valider et corriger le stock' }).click();
  await expect(page.getByText('Validé', { exact: true })).toBeVisible();
  await page.goto('/articles?recherche=VER-01');
  await expect(page.getByRole('cell', { name: '6 litres' })).toBeVisible();
});

test('le menuisier suit ses travaux et ne voit rien d’autre', async ({ browser }) => {
  const page = await entrer(browser, 'menuisier1');
  await expect(page).toHaveURL(/personnel/);
  const lit = page.getByRole('listitem').filter({ hasText: 'Lit 2 places' }).first();
  await lit.getByLabel('Avancement').selectOption('EN_COURS');
  await lit.getByLabel('Note').fill('Bois choisi');
  await lit.getByRole('button', { name: 'Mettre à jour' }).click();
  await expect(page.getByText('Dernière note : Bois choisi')).toBeVisible();
  for (const adresse of ['/articles', '/utilisateurs', '/mouvements', '/demandes/2', '/commandes/2'])
    { await page.goto(adresse); await expect(page.getByRole('heading', { name: 'Page introuvable' })).toBeVisible(); }
  // La recherche ne montre que ses propres travaux.
  await page.goto('/recherche?recherche=Client exemple');
  await expect(page.getByRole('link', { name: /Lit 2 places/ }).first()).toBeVisible();
  await expect(page.getByText('2 fauteuils')).toHaveCount(0);
  const appels = await page.evaluate(async () => {
    const envoyer = (u: string, m: string, c?: object) => fetch(u, { method: m, headers: { 'Content-Type': 'application/json' }, body: c && JSON.stringify(c) }).then((r) => r.status);
    return [await envoyer('/api/articles', 'GET'), await envoyer('/api/demandes/3/remise', 'POST', { version: 1, lignes: [] }), await envoyer('/api/utilisateurs', 'POST', {}),
      await envoyer('/api/commandes/2/avancement', 'POST', { avancement: 'TERMINE' }), await envoyer('/api/rapports/mouvements', 'GET')];
  });
  expect(appels).toEqual([403, 403, 403, 403, 403]);
});

test('l’administrateur donne une autorisation, change le nom et ferme un compte', async ({ browser }) => {
  const admin = await entrer(browser, 'admin'), menuisier = await entrer(browser, 'menuisier1');
  const ouvrir = async () => { await admin.goto('/utilisateurs'); await admin.getByRole('link', { name: 'Menuisier 1' }).click(); };
  await ouvrir();
  await admin.getByLabel('Voir le stock et les articles').check();
  await admin.getByRole('button', { name: 'Enregistrer' }).click();
  await expect(admin.getByText('Enregistré', { exact: true })).toBeVisible();
  await menuisier.goto('/articles');
  await expect(menuisier.getByRole('heading', { name: 'Articles et stock' })).toBeVisible();
  await expect(menuisier.getByText('FCFA')).toHaveCount(0);

  await admin.goto('/reglages');
  await admin.getByLabel("Nom de l'entreprise").fill('Atelier Essai');
  await admin.getByRole('button', { name: 'Enregistrer' }).click();
  await expect(admin.getByRole('complementary').getByText('Atelier Essai')).toBeVisible();
  // Une petite image fabriquée ici, comme une photo choisie sur le téléphone
  const png = Buffer.from('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNk+M9QDwADhgGAWjR9awAAAABJRU5ErkJggg==', 'base64');
  await admin.getByLabel('Ajouter le logo').setInputFiles({ name: 'logo.png', mimeType: 'image/png', buffer: png });
  await expect(admin.getByRole('button', { name: 'Enlever' })).toBeVisible();

  await ouvrir();
  await admin.getByLabel(/Compte ouvert/).uncheck();
  await admin.getByRole('button', { name: 'Enregistrer' }).click();
  await expect(admin.getByText('Enregistré', { exact: true })).toBeVisible();
  await menuisier.goto('/articles');
  await expect(menuisier).toHaveURL(/connexion/);
});

test('l’export Excel et toutes les pages sur un téléphone', async ({ browser }) => {
  const page = await entrer(browser, 'admin');
  const csv = await page.evaluate(() => fetch('/api/rapports/mouvements').then((r) => r.text()));
  expect(csv).toContain('Pot renversé'); expect(csv).toContain(';-0,5;');
  await page.setViewportSize({ width: 375, height: 740 });
  for (const adresse of ['/', '/articles', '/articles/1', '/articles/nouveau', '/categories', '/fournisseurs', '/entrees', '/entrees/1', '/entrees/nouvelle', '/corrections', '/inventaires', '/inventaires/1', '/demandes', '/demandes/1', '/demandes/3', '/demandes/3/modifier', '/demandes/3/fiche', '/demandes/nouvelle?commande=1', '/magasin', '/commandes', '/commandes/1', '/commandes/nouvelle', '/personnel', '/mouvements', '/recherche?recherche=lit', '/articles?vue=photos', '/commandes?vue=colonnes', '/utilisateurs', '/utilisateurs/nouveau', '/reglages', '/mon-compte']) {
    const r = await page.goto(adresse);
    expect(r!.status(), adresse).toBe(200);
    expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth), `${adresse} dépasse l'écran`).toBeLessThanOrEqual(0);
  }
});
