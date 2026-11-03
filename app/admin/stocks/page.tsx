import { prisma } from "@/lib/prisma";
import StocksManager from "@/components/admin/StocksManager";

export default async function StocksPage() {
  // On récupère les produits avec leur catégorie pour l'affichage
  const produits = await prisma.produit.findMany({
    include: { categorie: true },
    orderBy: { stock: "asc" }, // Les ruptures de stock en premier
  });

  // On récupère les 10 derniers mouvements pour l'historique
  const historiques = await prisma.mouvementStock.findMany({
    take: 10,
    orderBy: { createdAt: "desc" },
    include: { produit: { select: { nom: true, reference: true } } },
  });

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold text-gray-900">Gestion du stock</h2>
        <p className="mt-1 text-sm text-gray-600">
          Suivez les entrées et sorties de votre catalogue.
        </p>
      </div>
      
      <StocksManager produits={produits} historiques={historiques} />
    </div>
  );
}