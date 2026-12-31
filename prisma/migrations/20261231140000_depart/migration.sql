-- CreateSchema
CREATE SCHEMA IF NOT EXISTS "public";

-- CreateEnum
CREATE TYPE "Role" AS ENUM ('ADMINISTRATEUR', 'BUREAU', 'MAGASINIER', 'MENUISIER');

-- CreateEnum
CREATE TYPE "TypeMouvement" AS ENUM ('ENTREE', 'REMISE', 'RETOUR', 'CASSE', 'CORRECTION', 'INVENTAIRE');

-- CreateEnum
CREATE TYPE "Avancement" AS ENUM ('A_FAIRE', 'EN_COURS', 'TERMINE', 'LIVRE', 'ANNULE');

-- CreateEnum
CREATE TYPE "EtatDemande" AS ENUM ('EN_ATTENTE', 'PARTIELLE', 'REMISE', 'ANNULEE');

-- CreateEnum
CREATE TYPE "EtatInventaire" AS ENUM ('OUVERT', 'VALIDE', 'ANNULE');

-- CreateTable
CREATE TABLE "Utilisateur" (
    "id" TEXT NOT NULL,
    "nom" TEXT NOT NULL,
    "identifiant" TEXT NOT NULL,
    "telephone" TEXT,
    "role" "Role" NOT NULL DEFAULT 'MENUISIER',
    "droits" TEXT[],
    "actif" BOOLEAN NOT NULL DEFAULT true,
    "email" TEXT NOT NULL,
    "emailVerified" BOOLEAN NOT NULL DEFAULT false,
    "image" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "Utilisateur_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Session" (
    "id" TEXT NOT NULL,
    "token" TEXT NOT NULL,
    "expiresAt" TIMESTAMP(3) NOT NULL,
    "ipAddress" TEXT,
    "userAgent" TEXT,
    "userId" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "Session_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Compte" (
    "id" TEXT NOT NULL,
    "accountId" TEXT NOT NULL,
    "providerId" TEXT NOT NULL,
    "userId" TEXT NOT NULL,
    "accessToken" TEXT,
    "refreshToken" TEXT,
    "idToken" TEXT,
    "accessTokenExpiresAt" TIMESTAMP(3),
    "refreshTokenExpiresAt" TIMESTAMP(3),
    "scope" TEXT,
    "password" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "Compte_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Verification" (
    "id" TEXT NOT NULL,
    "identifier" TEXT NOT NULL,
    "value" TEXT NOT NULL,
    "expiresAt" TIMESTAMP(3) NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "Verification_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "RateLimit" (
    "id" TEXT NOT NULL,
    "key" TEXT NOT NULL,
    "count" INTEGER NOT NULL,
    "lastRequest" BIGINT NOT NULL,

    CONSTRAINT "RateLimit_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Entreprise" (
    "id" INTEGER NOT NULL DEFAULT 1,
    "nom" TEXT NOT NULL,
    "activite" TEXT,
    "telephone" TEXT,
    "adresse" TEXT,
    "logo" BYTEA,
    "logoType" TEXT,
    "logoLe" TIMESTAMP(3),

    CONSTRAINT "Entreprise_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Categorie" (
    "id" SERIAL NOT NULL,
    "nom" TEXT NOT NULL,
    "archive" BOOLEAN NOT NULL DEFAULT false,

    CONSTRAINT "Categorie_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Article" (
    "id" SERIAL NOT NULL,
    "reference" TEXT NOT NULL,
    "nom" TEXT NOT NULL,
    "categorieId" INTEGER NOT NULL,
    "unite" TEXT NOT NULL,
    "stock" DECIMAL(12,2) NOT NULL DEFAULT 0,
    "seuil" DECIMAL(12,2) NOT NULL DEFAULT 0,
    "prixAchat" INTEGER,
    "archive" BOOLEAN NOT NULL DEFAULT false,
    "photo" BYTEA,
    "photoType" TEXT,
    "photoLe" TIMESTAMP(3),
    "creeLe" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "Article_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Fournisseur" (
    "id" SERIAL NOT NULL,
    "nom" TEXT NOT NULL,
    "telephone" TEXT,
    "adresse" TEXT,
    "archive" BOOLEAN NOT NULL DEFAULT false,

    CONSTRAINT "Fournisseur_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Entree" (
    "id" SERIAL NOT NULL,
    "fournisseurId" INTEGER,
    "note" TEXT,
    "auteurId" TEXT NOT NULL,
    "creeLe" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "Entree_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "LigneEntree" (
    "id" SERIAL NOT NULL,
    "entreeId" INTEGER NOT NULL,
    "articleId" INTEGER NOT NULL,
    "quantite" DECIMAL(12,2) NOT NULL,
    "prixUnitaire" INTEGER,

    CONSTRAINT "LigneEntree_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Mouvement" (
    "id" SERIAL NOT NULL,
    "articleId" INTEGER NOT NULL,
    "type" "TypeMouvement" NOT NULL,
    "quantite" DECIMAL(12,2) NOT NULL,
    "stockApres" DECIMAL(12,2) NOT NULL,
    "motif" TEXT,
    "auteurId" TEXT NOT NULL,
    "creeLe" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "entreeId" INTEGER,
    "demandeId" INTEGER,
    "inventaireId" INTEGER,

    CONSTRAINT "Mouvement_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Commande" (
    "id" SERIAL NOT NULL,
    "client" TEXT NOT NULL,
    "telephone" TEXT,
    "meuble" TEXT NOT NULL,
    "description" TEXT,
    "datePrevue" DATE,
    "avancement" "Avancement" NOT NULL DEFAULT 'A_FAIRE',
    "menuisierId" TEXT,
    "auteurId" TEXT NOT NULL,
    "creeLe" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "Commande_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "SuiviAvancement" (
    "id" SERIAL NOT NULL,
    "commandeId" INTEGER NOT NULL,
    "avancement" "Avancement" NOT NULL,
    "note" TEXT,
    "auteurId" TEXT NOT NULL,
    "creeLe" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "SuiviAvancement_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Demande" (
    "id" SERIAL NOT NULL,
    "menuisierId" TEXT NOT NULL,
    "commandeId" INTEGER,
    "etat" "EtatDemande" NOT NULL DEFAULT 'EN_ATTENTE',
    "note" TEXT,
    "auteurId" TEXT NOT NULL,
    "creeLe" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "version" INTEGER NOT NULL DEFAULT 1,

    CONSTRAINT "Demande_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "LigneDemande" (
    "id" SERIAL NOT NULL,
    "demandeId" INTEGER NOT NULL,
    "articleId" INTEGER NOT NULL,
    "quantite" DECIMAL(12,2) NOT NULL,
    "remis" DECIMAL(12,2) NOT NULL DEFAULT 0,
    "rendu" DECIMAL(12,2) NOT NULL DEFAULT 0,

    CONSTRAINT "LigneDemande_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Inventaire" (
    "id" SERIAL NOT NULL,
    "titre" TEXT NOT NULL,
    "etat" "EtatInventaire" NOT NULL DEFAULT 'OUVERT',
    "auteurId" TEXT NOT NULL,
    "creeLe" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "valideLe" TIMESTAMP(3),

    CONSTRAINT "Inventaire_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "LigneInventaire" (
    "id" SERIAL NOT NULL,
    "inventaireId" INTEGER NOT NULL,
    "articleId" INTEGER NOT NULL,
    "prevu" DECIMAL(12,2) NOT NULL,
    "compte" DECIMAL(12,2),

    CONSTRAINT "LigneInventaire_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "Utilisateur_identifiant_key" ON "Utilisateur"("identifiant");

-- CreateIndex
CREATE UNIQUE INDEX "Utilisateur_email_key" ON "Utilisateur"("email");

-- CreateIndex
CREATE UNIQUE INDEX "Session_token_key" ON "Session"("token");

-- CreateIndex
CREATE INDEX "Session_userId_idx" ON "Session"("userId");

-- CreateIndex
CREATE INDEX "Compte_userId_idx" ON "Compte"("userId");

-- CreateIndex
CREATE INDEX "Verification_identifier_idx" ON "Verification"("identifier");

-- CreateIndex
CREATE UNIQUE INDEX "RateLimit_key_key" ON "RateLimit"("key");

-- CreateIndex
CREATE UNIQUE INDEX "Categorie_nom_key" ON "Categorie"("nom");

-- CreateIndex
CREATE UNIQUE INDEX "Article_reference_key" ON "Article"("reference");

-- CreateIndex
CREATE INDEX "Article_categorieId_idx" ON "Article"("categorieId");

-- CreateIndex
CREATE UNIQUE INDEX "Fournisseur_nom_key" ON "Fournisseur"("nom");

-- CreateIndex
CREATE INDEX "Entree_creeLe_idx" ON "Entree"("creeLe");

-- CreateIndex
CREATE UNIQUE INDEX "LigneEntree_entreeId_articleId_key" ON "LigneEntree"("entreeId", "articleId");

-- CreateIndex
CREATE INDEX "Mouvement_articleId_creeLe_idx" ON "Mouvement"("articleId", "creeLe");

-- CreateIndex
CREATE INDEX "Mouvement_creeLe_idx" ON "Mouvement"("creeLe");

-- CreateIndex
CREATE INDEX "Mouvement_demandeId_idx" ON "Mouvement"("demandeId");

-- CreateIndex
CREATE INDEX "Commande_menuisierId_avancement_idx" ON "Commande"("menuisierId", "avancement");

-- CreateIndex
CREATE INDEX "SuiviAvancement_commandeId_idx" ON "SuiviAvancement"("commandeId");

-- CreateIndex
CREATE INDEX "Demande_etat_idx" ON "Demande"("etat");

-- CreateIndex
CREATE INDEX "Demande_menuisierId_idx" ON "Demande"("menuisierId");

-- CreateIndex
CREATE INDEX "LigneDemande_articleId_idx" ON "LigneDemande"("articleId");

-- CreateIndex
CREATE UNIQUE INDEX "LigneDemande_demandeId_articleId_key" ON "LigneDemande"("demandeId", "articleId");

-- CreateIndex
CREATE UNIQUE INDEX "LigneInventaire_inventaireId_articleId_key" ON "LigneInventaire"("inventaireId", "articleId");

-- AddForeignKey
ALTER TABLE "Session" ADD CONSTRAINT "Session_userId_fkey" FOREIGN KEY ("userId") REFERENCES "Utilisateur"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Compte" ADD CONSTRAINT "Compte_userId_fkey" FOREIGN KEY ("userId") REFERENCES "Utilisateur"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Article" ADD CONSTRAINT "Article_categorieId_fkey" FOREIGN KEY ("categorieId") REFERENCES "Categorie"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Entree" ADD CONSTRAINT "Entree_fournisseurId_fkey" FOREIGN KEY ("fournisseurId") REFERENCES "Fournisseur"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Entree" ADD CONSTRAINT "Entree_auteurId_fkey" FOREIGN KEY ("auteurId") REFERENCES "Utilisateur"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "LigneEntree" ADD CONSTRAINT "LigneEntree_entreeId_fkey" FOREIGN KEY ("entreeId") REFERENCES "Entree"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "LigneEntree" ADD CONSTRAINT "LigneEntree_articleId_fkey" FOREIGN KEY ("articleId") REFERENCES "Article"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Mouvement" ADD CONSTRAINT "Mouvement_articleId_fkey" FOREIGN KEY ("articleId") REFERENCES "Article"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Mouvement" ADD CONSTRAINT "Mouvement_auteurId_fkey" FOREIGN KEY ("auteurId") REFERENCES "Utilisateur"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Mouvement" ADD CONSTRAINT "Mouvement_entreeId_fkey" FOREIGN KEY ("entreeId") REFERENCES "Entree"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Mouvement" ADD CONSTRAINT "Mouvement_demandeId_fkey" FOREIGN KEY ("demandeId") REFERENCES "Demande"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Mouvement" ADD CONSTRAINT "Mouvement_inventaireId_fkey" FOREIGN KEY ("inventaireId") REFERENCES "Inventaire"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Commande" ADD CONSTRAINT "Commande_menuisierId_fkey" FOREIGN KEY ("menuisierId") REFERENCES "Utilisateur"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Commande" ADD CONSTRAINT "Commande_auteurId_fkey" FOREIGN KEY ("auteurId") REFERENCES "Utilisateur"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "SuiviAvancement" ADD CONSTRAINT "SuiviAvancement_commandeId_fkey" FOREIGN KEY ("commandeId") REFERENCES "Commande"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "SuiviAvancement" ADD CONSTRAINT "SuiviAvancement_auteurId_fkey" FOREIGN KEY ("auteurId") REFERENCES "Utilisateur"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Demande" ADD CONSTRAINT "Demande_menuisierId_fkey" FOREIGN KEY ("menuisierId") REFERENCES "Utilisateur"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Demande" ADD CONSTRAINT "Demande_commandeId_fkey" FOREIGN KEY ("commandeId") REFERENCES "Commande"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Demande" ADD CONSTRAINT "Demande_auteurId_fkey" FOREIGN KEY ("auteurId") REFERENCES "Utilisateur"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "LigneDemande" ADD CONSTRAINT "LigneDemande_demandeId_fkey" FOREIGN KEY ("demandeId") REFERENCES "Demande"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "LigneDemande" ADD CONSTRAINT "LigneDemande_articleId_fkey" FOREIGN KEY ("articleId") REFERENCES "Article"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Inventaire" ADD CONSTRAINT "Inventaire_auteurId_fkey" FOREIGN KEY ("auteurId") REFERENCES "Utilisateur"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "LigneInventaire" ADD CONSTRAINT "LigneInventaire_inventaireId_fkey" FOREIGN KEY ("inventaireId") REFERENCES "Inventaire"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "LigneInventaire" ADD CONSTRAINT "LigneInventaire_articleId_fkey" FOREIGN KEY ("articleId") REFERENCES "Article"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- Garde-fous : la base refuse elle-même un stock négatif ou une remise trop grande
ALTER TABLE "Article" ADD CONSTRAINT "stock_positif" CHECK ("stock" >= 0);
ALTER TABLE "LigneDemande" ADD CONSTRAINT "remise_possible" CHECK ("quantite" > 0 AND "remis" >= 0 AND "remis" <= "quantite" AND "rendu" >= 0 AND "rendu" <= "remis");
ALTER TABLE "LigneEntree" ADD CONSTRAINT "entree_positive" CHECK ("quantite" > 0);
