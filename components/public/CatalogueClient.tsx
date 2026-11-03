"use client";
import { useState } from "react";
import Link from "next/link";
import Image from "next/image";

type Produit = {
  id: number;
  nom: string;
  reference: string;
  prix: number | null;
  image: string | null;
  disponible: boolean;
  stock: number;
  categorieId: number | null;
};

type Categorie = { id: number; nom: string };

export default function CatalogueClient({ 
  initialProduits, 
  categories,
  isClient = false // 👈 Par défaut, on est sur le site public
}: { 
  initialProduits: Produit[], 
  categories: Categorie[],
  isClient?: boolean 
}) {
  const [search, setSearch] = useState("");
  const [selectedCat, setSelectedCat] = useState<number | "tous">("tous");

  // Filtrage des produits en temps réel
  const filteredProduits = initialProduits.filter((p) => {
    const matchSearch = p.nom.toLowerCase().includes(search.toLowerCase()) || 
                        p.reference.toLowerCase().includes(search.toLowerCase());
    const matchCat = selectedCat === "tous" || p.categorieId === selectedCat;
    return matchSearch && matchCat;
  });

  return (
    <div className="space-y-8">
      {/* Barre de recherche et filtres */}
      <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
        <input
          type="text"
          placeholder="Rechercher un produit (nom ou référence)..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="w-full rounded-lg border border-gray-300 bg-white px-4 py-3 text-sm text-gray-900 placeholder-gray-400 focus:border-blue-500 focus:outline-none md:w-1/2"
        />

        <div className="flex gap-2 overflow-x-auto pb-2 md:pb-0">
          <button
            onClick={() => setSelectedCat("tous")}
            className={`whitespace-nowrap rounded-full px-4 py-2 text-sm font-medium transition ${
              selectedCat === "tous" ? "bg-blue-600 text-white" : "bg-white border border-gray-300 text-gray-700 hover:bg-gray-50"
            }`}
          >
            Tous
          </button>
          {categories.map((cat) => (
            <button
              key={cat.id}
              onClick={() => setSelectedCat(cat.id)}
              className={`whitespace-nowrap rounded-full px-4 py-2 text-sm font-medium transition ${
                selectedCat === cat.id ? "bg-blue-600 text-white" : "bg-white border border-gray-300 text-gray-700 hover:bg-gray-50"
              }`}
            >
              {cat.nom}
            </button>
          ))}
        </div>
      </div>

      {/* Grille de produits */}
      {filteredProduits.length === 0 ? (
        <div className="rounded-xl border-2 border-dashed border-gray-200 bg-white p-12 text-center">
          <p className="text-4xl mb-2">🔍</p>
          <p className="text-gray-500">Aucun produit ne correspond à votre recherche.</p>
        </div>
      ) : (
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {filteredProduits.map((p) => (
            <Link
              key={p.id}
              // 👇 CONDITION ICI : redirige vers /client ou /produits
              href={isClient ? `/client/catalogue/${p.id}` : `/produits/${p.id}`}
              className="group flex flex-col overflow-hidden rounded-xl border border-gray-200 bg-white transition hover:border-blue-500 hover:shadow-lg"
            >
              <div className="relative h-56 w-full overflow-hidden bg-gray-100">
                {p.image ? (
                  <Image src={p.image} alt={p.nom} fill className="object-cover transition group-hover:scale-105" />
                ) : (
                  <div className="flex h-full items-center justify-center text-4xl text-gray-300">📦</div>
                )}
              </div>
              <div className="flex flex-1 flex-col justify-between p-5">
                <div>
                  <h3 className="font-semibold text-gray-900 group-hover:text-blue-600 line-clamp-2">
                    {p.nom}
                  </h3>
                  <p className="mt-1 text-xs text-gray-500">Réf. {p.reference}</p>
                </div>
                <div className="mt-4 flex items-center justify-between">
                  <span className="text-lg font-bold text-blue-600">
                    {p.prix != null ? `${p.prix.toFixed(2)} DT` : "Prix à confirmer"}
                  </span>
                  {!p.disponible && (
                    <span className="text-xs font-semibold text-red-600 bg-red-50 px-2 py-1 rounded-full">Rupture</span>
                  )}
                </div>
              </div>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}