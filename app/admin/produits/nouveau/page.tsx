import Link from "next/link";
import { prisma } from "@/lib/prisma";
import ProduitForm from "@/components/admin/ProduitForm";

export default async function NouveauProduitPage() {
  // 🔑 Récupérer les catégories depuis la base
  const categories = await prisma.categorie.findMany({
    orderBy: { nom: "asc" },
    select: { id: true, nom: true },
  });

  return (
    <div className="space-y-6">
      <div>
        <Link
          href="/admin/produits"
          className="text-sm text-gray-500 hover:text-blue-600"
        >
          ← Retour aux produits
        </Link>
        <h2 className="mt-2 text-2xl font-bold text-gray-900">
          Ajouter un produit
        </h2>
        <p className="mt-1 text-sm text-gray-600">
          Remplissez les informations du nouveau produit.
        </p>
      </div>

      {/* ⚡ Passer les catégories en props */}
      <ProduitForm categories={categories} />
    </div>
  );
}