"use client";
import { useState } from "react";

type Produit = {
  id: number;
  nom: string;
  prix: number | null;
  image: string | null;
};

export default function PanierForm({ produit }: { produit: Produit }) {
  const [added, setAdded] = useState(false);

  function addToCart() {
    const panier = JSON.parse(localStorage.getItem("panier_sec") || "[]");
    const existing = panier.find((p: any) => p.id === produit.id);

    if (existing) {
      existing.quantite += 1;
    } else {
      panier.push({
        id: produit.id,
        nom: produit.nom,
        prix: produit.prix,
        image: produit.image,
        quantite: 1
      });
    }

    localStorage.setItem("panier_sec", JSON.stringify(panier));
    setAdded(true);
    setTimeout(() => setAdded(false), 2000);
  }

  return (
    <button
      onClick={addToCart}
      disabled={added}
      className={`flex-1 rounded-lg px-6 py-3.5 text-center text-sm font-medium text-white transition ${
        added ? "bg-green-600" : "bg-blue-600 hover:bg-blue-700"
      }`}
    >
      {added ? "✓ Ajouté au panier !" : "🛒 Ajouter au panier"}
    </button>
  );
}