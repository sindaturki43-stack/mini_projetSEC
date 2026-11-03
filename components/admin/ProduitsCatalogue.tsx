"use client";
import { useState } from "react";
import Link from "next/link";
import Image from "next/image";

// Types
type Produit = { 
  id: number; 
  nom: string; 
  reference: string; 
  prix: number | null; 
  image: string | null; 
  stock: number;
  disponible: boolean;
  actif: boolean;
};

type Categorie = { 
  id: number; 
  nom: string; 
  produits: Produit[]; 
};

export default function ProduitsCatalogue({ 
  initialCategories, 
  initialSansCategorie 
}: { 
  initialCategories: Categorie[], 
  initialSansCategorie: Produit[] 
}) {
  const [search, setSearch] = useState("");
  const [selectedCat, setSelectedCat] = useState<string>("tous");

  // Filtrage des produits par recherche
  const filteredCategories = initialCategories.map(cat => ({
    ...cat,
    produits: cat.produits.filter(p => 
      p.nom.toLowerCase().includes(search.toLowerCase()) || 
      p.reference.toLowerCase().includes(search.toLowerCase())
    )
  })).filter(cat => {
    // Si on filtre par catégorie, on ne garde que celle choisie
    if (selectedCat !== "tous" && cat.id.toString() !== selectedCat) return false;
    // Si on a tapé une recherche, on masque les catégories vides
    if (search && cat.produits.length === 0) return false;
    return true;
  });

  const filteredSansCategorie = initialSansCategorie.filter(p => 
    p.nom.toLowerCase().includes(search.toLowerCase()) || 
    p.reference.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="space-y-6">
      {/* Barre de recherche et filtre */}
      <div className="flex flex-col gap-4 sm:flex-row">
        <input 
          type="text" 
          placeholder="Rechercher un produit ou une référence..." 
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="w-full rounded-lg border border-gray-200 px-4 py-2.5 sm:w-1/2"
        />
        <select 
          value={selectedCat}
          onChange={(e) => setSelectedCat(e.target.value)}
          className="w-full rounded-lg border border-gray-200 px-4 py-2.5 sm:w-1/4"
        >
          <option value="tous">Toutes les catégories</option>
          {initialCategories.map(c => <option key={c.id} value={c.id}>{c.nom}</option>)}
        </select>
      </div>

      {/* Affichage des catégories et de leurs produits */}
      {filteredCategories.map(cat => (
        <div key={cat.id} className="space-y-4">
          {/* En-tête de la catégorie (le fameux rectangle) */}
          <div className="flex items-center gap-3 rounded-lg border border-gray-200 bg-gray-50 p-4">
            <h3 className="text-lg font-bold text-gray-900">{cat.nom}</h3>
            <span className="rounded-full bg-blue-100 px-2.5 py-0.5 text-xs font-semibold text-blue-700">
              {cat.produits.length} produit(s)
            </span>
          </div>
          
          {cat.produits.length === 0 ? (
            <p className="text-sm text-gray-400 italic px-4">Aucun produit dans cette catégorie.</p>
          ) : (
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
              {cat.produits.map(p => <CarteProduit key={p.id} produit={p} />)}
            </div>
          )}
        </div>
      ))}

      {/* Affichage des produits sans catégorie (si on n'a pas filtré) */}
      {selectedCat === "tous" && filteredSansCategorie.length > 0 && (
        <div className="space-y-4 pt-6">
          <div className="flex items-center gap-3 rounded-lg border border-gray-200 bg-gray-50 p-4">
            <h3 className="text-lg font-bold text-gray-500">Sans catégorie</h3>
            <span className="rounded-full bg-gray-200 px-2.5 py-0.5 text-xs font-semibold text-gray-600">
              {filteredSansCategorie.length} produit(s)
            </span>
          </div>
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
            {filteredSansCategorie.map(p => <CarteProduit key={p.id} produit={p} />)}
          </div>
        </div>
      )}

      {/* Message si aucun résultat */}
      {filteredCategories.length === 0 && filteredSansCategorie.length === 0 && (
        <div className="rounded-xl border-2 border-dashed border-gray-200 p-12 text-center">
          <p className="text-4xl">🔍</p>
          <p className="mt-3 text-gray-600">Aucun résultat pour votre recherche.</p>
        </div>
      )}
    </div>
  );
}

// Composant pour afficher une carte produit
function CarteProduit({ produit }: { produit: Produit }) {
  return (
    <div className="flex flex-col overflow-hidden rounded-xl border border-gray-200 bg-white shadow-sm transition hover:shadow-md">
      <div className="relative h-40 w-full bg-gray-100">
        {produit.image ? (
          <Image src={produit.image} alt={produit.nom} fill className="object-cover" />
        ) : (
          <div className="flex h-full items-center justify-center text-4xl text-gray-300">📦</div>
        )}
      </div>
      <div className="flex flex-1 flex-col justify-between p-4">
        <div>
          <p className="font-semibold text-gray-900 line-clamp-2">{produit.nom}</p>
          <p className="mt-1 text-xs text-gray-500">Réf: {produit.reference}</p>
          <div className="mt-2 flex gap-1">
            {produit.stock === 0 ? (
               <span className="rounded-full bg-red-50 px-2 py-0.5 text-[10px] font-bold text-red-600">RUPTURE</span>
            ) : (
               <span className="rounded-full bg-green-50 px-2 py-0.5 text-[10px] font-bold text-green-600">STOCK: {produit.stock}</span>
            )}
            {!produit.actif && (
              <span className="rounded-full bg-gray-100 px-2 py-0.5 text-[10px] font-bold text-gray-600">INACTIF</span>
            )}
          </div>
        </div>
        <div className="mt-4 flex items-center justify-between border-t border-gray-100 pt-3">
          <p className="text-sm font-bold text-blue-600">
            {produit.prix != null ? `${produit.prix.toFixed(2)} DT` : "—"}
          </p>
          <Link href={`/admin/produits/${produit.id}`} className="text-xs font-medium text-gray-600 hover:text-blue-600 hover:underline">
            Modifier
          </Link>
        </div>
      </div>
    </div>
  );
}