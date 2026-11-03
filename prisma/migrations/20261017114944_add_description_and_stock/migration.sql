/*
  Warnings:

  - You are about to drop the column `image` on the `Categorie` table. All the data in the column will be lost.

*/
-- RedefineTables
PRAGMA defer_foreign_keys=ON;
PRAGMA foreign_keys=OFF;
CREATE TABLE "new_Categorie" (
    "id" INTEGER NOT NULL PRIMARY KEY AUTOINCREMENT,
    "nom" TEXT NOT NULL,
    "slug" TEXT NOT NULL,
    "description" TEXT,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP
);
INSERT INTO "new_Categorie" ("createdAt", "id", "nom", "slug") SELECT "createdAt", "id", "nom", "slug" FROM "Categorie";
DROP TABLE "Categorie";
ALTER TABLE "new_Categorie" RENAME TO "Categorie";
CREATE UNIQUE INDEX "Categorie_nom_key" ON "Categorie"("nom");
CREATE UNIQUE INDEX "Categorie_slug_key" ON "Categorie"("slug");
CREATE TABLE "new_Produit" (
    "id" INTEGER NOT NULL PRIMARY KEY AUTOINCREMENT,
    "nom" TEXT NOT NULL,
    "reference" TEXT NOT NULL,
    "code" TEXT,
    "description" TEXT,
    "prix" REAL,
    "image" TEXT,
    "couleurs" TEXT,
    "dimensions" TEXT,
    "stock" INTEGER NOT NULL DEFAULT 0,
    "disponible" BOOLEAN NOT NULL DEFAULT true,
    "actif" BOOLEAN NOT NULL DEFAULT true,
    "categorieId" INTEGER,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" DATETIME NOT NULL,
    CONSTRAINT "Produit_categorieId_fkey" FOREIGN KEY ("categorieId") REFERENCES "Categorie" ("id") ON DELETE SET NULL ON UPDATE CASCADE
);
INSERT INTO "new_Produit" ("actif", "categorieId", "code", "couleurs", "createdAt", "description", "dimensions", "disponible", "id", "image", "nom", "prix", "reference", "updatedAt") SELECT "actif", "categorieId", "code", "couleurs", "createdAt", "description", "dimensions", "disponible", "id", "image", "nom", "prix", "reference", "updatedAt" FROM "Produit";
DROP TABLE "Produit";
ALTER TABLE "new_Produit" RENAME TO "Produit";
CREATE UNIQUE INDEX "Produit_reference_key" ON "Produit"("reference");
PRAGMA foreign_keys=ON;
PRAGMA defer_foreign_keys=OFF;
