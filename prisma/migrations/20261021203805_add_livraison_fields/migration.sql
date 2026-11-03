-- RedefineTables
PRAGMA defer_foreign_keys=ON;
PRAGMA foreign_keys=OFF;
CREATE TABLE "new_Commande" (
    "id" INTEGER NOT NULL PRIMARY KEY AUTOINCREMENT,
    "numero" TEXT NOT NULL,
    "clientId" INTEGER NOT NULL,
    "total" REAL NOT NULL,
    "statut" TEXT NOT NULL DEFAULT 'EN_ATTENTE',
    "adresseLivraison" TEXT NOT NULL,
    "fraisLivraison" REAL NOT NULL DEFAULT 0,
    "dateLivraisonPrevue" DATETIME,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT "Commande_clientId_fkey" FOREIGN KEY ("clientId") REFERENCES "User" ("id") ON DELETE RESTRICT ON UPDATE CASCADE
);
INSERT INTO "new_Commande" ("adresseLivraison", "clientId", "createdAt", "id", "numero", "statut", "total") SELECT "adresseLivraison", "clientId", "createdAt", "id", "numero", "statut", "total" FROM "Commande";
DROP TABLE "Commande";
ALTER TABLE "new_Commande" RENAME TO "Commande";
CREATE UNIQUE INDEX "Commande_numero_key" ON "Commande"("numero");
PRAGMA foreign_keys=ON;
PRAGMA defer_foreign_keys=OFF;
