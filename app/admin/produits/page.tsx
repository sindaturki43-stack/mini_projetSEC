import Link from "next/link";
import { prisma } from "@/lib/prisma";
import ProduitsTable from "@/components/admin/ProduitsTable";

export default async function ProduitsPage() {
  // 📊 Lecture des produits depuis la base de données
  const produits = await prisma.produit.findMany({
    orderBy: { createdAt: "desc" },
  });

  return (
    <div className="space-y-6">
      {/* En-tête */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold text-gray-900">
            Catalogue des produits
          </h2>
          <p className="mt-1 text-sm text-gray-600">
            {produits.length} produit{produits.length > 1 ? "s" : ""} dans le catalogue
          </p>
        </div>
        <Link
          href="/admin/produits/nouveau"
          className="rounded-lg bg-blue-600 px-5 py-2.5 text-sm font-medium text-white transition hover:bg-blue-700"
        >
          + Ajouter un produit
        </Link>
      </div>

      {/* Tableau — reçoit les produits depuis la BDD */}
      <ProduitsTable produits={produits} />
    </div>
  );
}