import Link from "next/link";
import { notFound } from "next/navigation";
import Image from "next/image";
import { prisma } from "@/lib/prisma";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import BoutonActionProduit from "@/components/public/BoutonActionProduit";
import { getSession } from "@/lib/session";

type Params = { params: Promise<{ id: string }> };

export default async function ProduitDetailPage({ params }: Params) {
  const { id } = await params;
  const produitId = parseInt(id, 10);
  if (isNaN(produitId)) notFound();

  // Vérification de connexion
  const session = await getSession();
  const isLoggedIn = !!session;

  const produit = await prisma.produit.findFirst({
    where: { id: produitId, actif: true },
    include: { categorie: true }
  });
  
  if (!produit) notFound();

  const couleurs = produit.couleurs?.split(",").map((c) => c.trim()).filter(Boolean) ?? [];
  const dimensions = produit.dimensions?.split(",").map((d) => d.trim()).filter(Boolean) ?? [];

  return (
    // 👇 backgroundColor forcé en blanc
    <div style={{ backgroundColor: "#f9fafb", color: "#111827" }} className="min-h-screen">
      <Navbar />

      <div className="mx-auto max-w-7xl px-6 py-12">
        
        {/* Bouton Retour + Fil d'Ariane */}
        <div className="mb-8 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <nav className="text-sm text-gray-500">
            <Link href="/" className="hover:text-blue-600">Accueil</Link>
            <span className="mx-2">/</span>
            <Link href="/produits" className="hover:text-blue-600">Catalogue</Link>
            {produit.categorie && (
              <>
                <span className="mx-2">/</span>
                <span className="text-gray-700">{produit.categorie.nom}</span>
              </>
            )}
            <span className="mx-2">/</span>
            <span className="font-medium" style={{ color: "#111827" }}>{produit.nom}</span>
          </nav>

          {isLoggedIn && (
            <Link 
              href="/client" 
              className="self-start rounded-lg border border-blue-200 bg-blue-50 px-4 py-2 text-sm font-medium text-blue-700 transition hover:bg-blue-100"
            >
              ← Retour à mon espace
            </Link>
          )}
        </div>

        <div className="grid gap-10 lg:grid-cols-2">
          {/* Image */}
          <div className="relative aspect-square w-full overflow-hidden rounded-2xl border border-gray-200 shadow-sm" style={{ backgroundColor: "#ffffff" }}>
            {produit.image ? (
              <Image src={produit.image} alt={produit.nom} fill className="object-cover" priority />
            ) : (
              <div className="flex h-full items-center justify-center text-6xl text-gray-300">📦</div>
            )}
          </div>

          {/* Détails */}
          <div className="flex flex-col justify-center">
            <p className="text-sm font-semibold uppercase tracking-wider text-blue-600">
              {produit.categorie?.nom || "Produit"}
            </p>
            <h1 className="mt-2 text-3xl font-bold md:text-4xl" style={{ color: "#111827" }}>{produit.nom}</h1>
            <p className="mt-2 text-sm text-gray-500">Référence : {produit.reference}</p>

            <div className="mt-6 border-y border-gray-200 py-6">
              <p className="text-3xl font-bold" style={{ color: "#111827" }}>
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
                <h2 className="text-lg font-semibold" style={{ color: "#111827" }}>Description</h2>
                <p className="mt-2 whitespace-pre-line text-gray-600 leading-relaxed">
                  {produit.description}
                </p>
              </div>
            )}

            {/* Caractéristiques */}
            <div className="mt-6 grid gap-6 sm:grid-cols-2">
              {couleurs.length > 0 && (
                <div>
                  <h3 className="text-sm font-semibold" style={{ color: "#111827" }}>Couleurs disponibles</h3>
                  <div className="mt-2 flex flex-wrap gap-2">
                    {couleurs.map((c) => (
                      <span key={c} className="rounded border border-gray-200 px-3 py-1 text-sm text-gray-700" style={{ backgroundColor: "#f9fafb" }}>{c}</span>
                    ))}
                  </div>
                </div>
              )}

              {dimensions.length > 0 && (
                <div>
                  <h3 className="text-sm font-semibold" style={{ color: "#111827" }}>Dimensions</h3>
                  <div className="mt-2 flex flex-wrap gap-2">
                    {dimensions.map((d) => (
                      <span key={d} className="rounded border border-gray-200 px-3 py-1 text-sm text-gray-700" style={{ backgroundColor: "#f9fafb" }}>{d}</span>
                    ))}
                  </div>
                </div>
              )}
            </div>

            {/* Boutons d'action */}
            <div className="mt-8">
              <BoutonActionProduit produit={produit} isLoggedIn={isLoggedIn} />
            </div>
          </div>
        </div>
      </div>

      <Footer />
    </div>
  );
}