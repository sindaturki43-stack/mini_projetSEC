import { prisma } from "@/lib/prisma";
import CategorieManager from "@/components/admin/CategorieManager";

export default async function CategoriesPage() {
  // Récupération des catégories avec le nombre de produits associés
  const categories = await prisma.categorie.findMany({
    include: { _count: { select: { produits: true } } },
    orderBy: { nom: "asc" },
  });

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold text-gray-900">Gestion des catégories</h2>
        <p className="mt-1 text-sm text-gray-600">
          Organisez votre catalogue par familles de produits.
        </p>
      </div>
      
      {/* On passe les données au composant client */}
      <CategorieManager initialCategories={categories} />
    </div>
  );
}   