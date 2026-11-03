"use client";
import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";

export default function BoutonActionProduit({ 
  produit, 
  isLoggedIn 
}: { 
  produit: { id: number; nom: string; prix: number | null; image: string | null }, 
  isLoggedIn: boolean 
}) {
  const router = useRouter();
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

  // Si le client n'est pas connecté, on affiche le bouton "Se connecter"
  if (!isLoggedIn) {
    return (
      <div className="flex flex-col gap-3 sm:flex-row w-full">
        <Link
          href="/login"
          className="flex-1 rounded-lg bg-blue-600 px-6 py-3.5 text-center text-sm font-medium text-white transition hover:bg-blue-700"
        >
          Se connecter pour commander
        </Link>
        <Link
          href="/contact"
          className="flex-1 rounded-lg border border-gray-300 bg-white px-6 py-3.5 text-center text-sm font-medium text-gray-700 transition hover:bg-gray-50"
        >
          Nous contacter
        </Link>
      </div>
    );
  }

  // Si le client est connecté, on affiche le bouton d'ajout au panier
  return (
    <div className="flex flex-col gap-3 sm:flex-row w-full">
      <button
        onClick={addToCart}
        disabled={added}
        className={`flex-1 rounded-lg px-6 py-3.5 text-center text-sm font-medium text-white transition ${
          added ? "bg-green-600" : "bg-blue-600 hover:bg-blue-700"
        }`}
      >
        {added ? "✓ Ajouté au panier !" : "🛒 Ajouter au panier"}
      </button>
      
      {added && (
        <button
          onClick={() => router.push("/client/panier")}
          className="flex-1 rounded-lg border border-blue-600 text-blue-600 px-6 py-3.5 text-center text-sm font-medium hover:bg-blue-50 transition"
        >
          Voir mon panier
        </button>
      )}
    </div>
  );
}