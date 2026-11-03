import { prisma } from "@/lib/prisma";
import CatalogueClient from "@/components/public/CatalogueClient";

export default async function ClientCataloguePage() {
  // 1. Récupérer les catégories
  const categories = await prisma.categorie.findMany({
    orderBy: { nom: "asc" },
  });

  // 2. Récupérer les produits actifs
  const produits = await prisma.produit.findMany({
    where: { actif: true },
    orderBy: { createdAt: "desc" },
  });

  return (
    <div className="space-y-6">
      {/* Titre */}
      <div>
        <h2 className="text-2xl font-bold text-gray-900">Catalogue</h2>
        <p className="mt-1 text-sm text-gray-600">
          Parcourez nos produits et ajoutez-les à votre panier.
        </p>
      </div>

      {/* Le catalogue (réutilise le composant public) */}
      <CatalogueClient initialProduits={produits} categories={categories} />
    </div>
  );
}