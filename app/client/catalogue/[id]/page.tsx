import Link from "next/link";
import Image from "next/image";
import { notFound } from "next/navigation";
import { prisma } from "@/lib/prisma";
import AddToCartButton from "@/components/client/PanierForm";
import PanierForm from "@/components/client/PanierForm";

type Params = { params: Promise<{ id: string }> };

export default async function ProduitDetailPage({ params }: Params) {
  const { id } = await params;
  const produitId = parseInt(id, 10);
  if (isNaN(produitId)) notFound();

  // Récupérer le produit depuis la base de données
  const produit = await prisma.produit.findFirst({
    where: { id: produitId, actif: true },
    include: { categorie: true }
  });
  
  if (!produit) notFound();

  // Découper les couleurs et dimensions (ex: "Blanc, Noir" -> ["Blanc", "Noir"])
  const couleurs = produit.couleurs?.split(",").map((c) => c.trim()).filter(Boolean) ?? [];
  const dimensions = produit.dimensions?.split(",").map((d) => d.trim()).filter(Boolean) ?? [];

  return (
    <div className="space-y-6 max-w-5xl">
      {/* Fil d'Ariane */}
      <nav className="text-sm text-gray-500">
        <Link href="/client/catalogue" className="hover:text-blue-600">Catalogue</Link>
        {produit.categorie && (
          <>
            <span className="mx-2">/</span>
            <span className="text-gray-700">{produit.categorie.nom}</span>
          </>
        )}
        <span className="mx-2">/</span>
        <span className="text-gray-900 font-medium">{produit.nom}</span>
      </nav>

      <div className="grid gap-8 lg:grid-cols-2">
        {/* Image à gauche */}
        <div className="relative aspect-square w-full overflow-hidden rounded-2xl bg-white border border-gray-200 shadow-sm">
          {produit.image ? (
            <Image src={produit.image} alt={produit.nom} fill className="object-cover" priority />
          ) : (
            <div className="flex h-full items-center justify-center text-6xl text-gray-300">📦</div>
          )}
        </div>

        {/* Détails à droite */}
        <div className="flex flex-col justify-center">
          <p className="text-sm font-semibold uppercase tracking-wider text-blue-600">
            {produit.categorie?.nom || "Produit"}
          </p>
          <h1 className="mt-2 text-3xl font-bold text-gray-900">{produit.nom}</h1>
          <p className="mt-2 text-sm text-gray-500">Réf : {produit.reference} | Code : {produit.code || "N/A"}</p>

          <div className="mt-6 border-y border-gray-200 py-6">
            <p className="text-3xl font-bold text-gray-900">
              {produit.prix != null ? `${produit.prix.toFixed(2)} DT` : "Prix sur demande"}
            </p>
            <p className="mt-1 text-xs text-gray-500">Prix unitaire HT</p>
            
            <div className="mt-4">
              {produit.disponible && produit.stock > 0 ? (
                <span className="inline-flex items-center gap-2 rounded-full bg-green-50 px-3 py-1 text-sm font-medium text-green-700">
                  <span className="h-2 w-2 rounded-full bg-green-600"></span> En stock ({produit.stock} unités)
                </span>
              ) : (
                <span className="inline-flex items-center gap-2 rounded-full bg-red-50 px-3 py-1 text-sm font-medium text-red-700">
                  <span className="h-2 w-2 rounded-full bg-red-600"></span> Rupture de stock
                </span>
              )}
            </div>
          </div>

          {/* Description */}
          {produit.description && (
            <div className="mt-6">
              <h2 className="text-lg font-semibold text-gray-900">Description</h2>
              <p className="mt-2 whitespace-pre-line text-gray-600 leading-relaxed">{produit.description}</p>
            </div>
          )}

          {/* Caractéristiques */}
          <div className="mt-6 grid gap-6 sm:grid-cols-2">
            {couleurs.length > 0 && (
              <div>
                <h3 className="text-sm font-semibold text-gray-900">Couleurs disponibles</h3>
                <div className="mt-2 flex flex-wrap gap-2">
                  {couleurs.map((c) => (
                    <span key={c} className="rounded border border-gray-200 bg-gray-50 px-3 py-1 text-sm text-gray-700">{c}</span>
                  ))}
                </div>
              </div>
            )}

            {dimensions.length > 0 && (
              <div>
                <h3 className="text-sm font-semibold text-gray-900">Dimensions</h3>
                <div className="mt-2 flex flex-wrap gap-2">
                  {dimensions.map((d) => (
                    <span key={d} className="rounded border border-gray-200 bg-gray-50 px-3 py-1 text-sm text-gray-700">{d}</span>
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* Bouton Ajouter au panier */}
          <div className="mt-8 flex flex-col gap-3 sm:flex-row">
            <PanierForm produit={produit} />
            <Link href="/client/catalogue" className="flex-1 rounded-lg border border-gray-300 bg-white px-6 py-3.5 text-center text-sm font-medium text-gray-700 transition hover:bg-gray-50">
              Retour au catalogue
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}