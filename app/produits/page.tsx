import { prisma } from "@/lib/prisma";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import CatalogueClient from "@/components/public/CatalogueClient";
export const dynamic = 'force-dynamic';
export default async function ProduitsPublicPage() {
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
    <div className="min-h-screen bg-gray-50">
      <Navbar />

      {/* Hero */}
      <section className="border-b border-gray-200 bg-white py-16">
        <div className="mx-auto max-w-7xl px-6 text-center">
          <h1 className="text-4xl font-bold text-gray-900 md:text-5xl">
            Notre <span className="text-blue-600">Catalogue</span>
          </h1>
          <p className="mx-auto mt-4 max-w-2xl text-gray-600">
            Découvrez notre gamme de produits en aluminium de qualité professionnelle.
          </p>
        </div>
      </section>

      {/* Contenu (Recherche + Grille) */}
      <section className="py-12">
        <div className="mx-auto max-w-7xl px-6">
          <CatalogueClient initialProduits={produits} categories={categories} />
        </div>
      </section>

      <Footer />
    </div>
  );
}