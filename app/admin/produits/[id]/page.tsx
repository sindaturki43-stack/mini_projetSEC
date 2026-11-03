import Link from "next/link";
import { notFound } from "next/navigation";
import { prisma } from "@/lib/prisma";
import ProduitForm from "@/components/admin/ProduitForm";

type Params = { params: Promise<{ id: string }> };

export default async function ModifierProduitPage({ params }: Params) {
  const { id } = await params;
  const produitId = parseInt(id, 10);
  if (isNaN(produitId)) notFound();

  // 🔑 Récupérer le produit + les catégories
  const [produit, categories] = await Promise.all([
    prisma.produit.findUnique({ where: { id: produitId } }),
    prisma.categorie.findMany({
      orderBy: { nom: "asc" },
      select: { id: true, nom: true },
    }),
  ]);

  if (!produit) notFound();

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
          Modifier le produit
        </h2>
        <p className="mt-1 text-sm text-gray-600">{produit.nom}</p>
      </div>

      {/* ⚡ Passer le produit ET les catégories en props */}
      <ProduitForm initial={produit} categories={categories} />
    </div>
  );
}