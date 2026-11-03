"use client";
import { useState, useEffect } from "react";
import Link from "next/link";
import Image from "next/image";
import { useRouter } from "next/navigation";

type PanierItem = {
  id: number;
  nom: string;
  prix: number | null;
  image: string | null;
  quantite: number;
};

export default function PanierPage() {
  const router = useRouter();
  const [panier, setPanier] = useState<PanierItem[]>([]);
  const [selectedIds, setSelectedIds] = useState<number[]>([]);
  const [error, setError] = useState("");

  const FRAIS_LIVRAISON = 7.00;

  useEffect(() => {
    function loadPanier() {
      const saved = localStorage.getItem("panier_sec");
      if (saved) {
        const items = JSON.parse(saved);
        setPanier(items);
        setSelectedIds(items.map((item: PanierItem) => item.id));
      }
    }
    loadPanier();
    window.addEventListener("panierUpdated", loadPanier);
    return () => window.removeEventListener("panierUpdated", loadPanier);
  }, []);

  function toggleSelection(id: number) {
    setSelectedIds(prev => prev.includes(id) ? prev.filter(i => i !== id) : [...prev, id]);
  }

  function updateQuantite(id: number, newQte: number) {
    if (newQte < 1) return;
    const newPanier = panier.map(item => item.id === id ? { ...item, quantite: newQte } : item);
    setPanier(newPanier);
    localStorage.setItem("panier_sec", JSON.stringify(newPanier));
  }

  function removeItem(id: number) {
    const newPanier = panier.filter(item => item.id !== id);
    setPanier(newPanier);
    setSelectedIds(prev => prev.filter(i => i !== id));
    localStorage.setItem("panier_sec", JSON.stringify(newPanier));
  }

  const articlesSelectionnes = panier.filter(item => selectedIds.includes(item.id));
  const sousTotal = articlesSelectionnes.reduce((acc, item) => acc + ((item.prix || 0) * item.quantite), 0);
  const totalGeneral = sousTotal + (articlesSelectionnes.length > 0 ? FRAIS_LIVRAISON : 0);

  // 👇 REDIRECTION VERS LE FORMULAIRE STRIPE
  function passerAuPaiement() {
    if (articlesSelectionnes.length === 0) {
      setError("Veuillez sélectionner au moins un article.");
      return;
    }
    localStorage.setItem("panier_a_payer", JSON.stringify(articlesSelectionnes));
    router.push("/client/paiement"); // 👈 SANS "s"
  }

  return (
    <div className="space-y-6 max-w-4xl">
      <div>
        <h2 className="text-2xl font-bold text-gray-900">Mon Panier</h2>
        <p className="mt-1 text-sm text-gray-600">Cochez les articles que vous souhaitez commander.</p>
      </div>

      {panier.length === 0 ? (
        <div className="rounded-xl border-2 border-dashed border-gray-200 bg-white p-12 text-center">
          <p className="text-4xl mb-2">🛒</p>
          <p className="text-gray-500 mb-4">Votre panier est vide.</p>
          <Link href="/client/catalogue" className="rounded-lg bg-blue-600 px-5 py-2.5 text-sm font-medium text-white hover:bg-blue-700">
            Parcourir le catalogue
          </Link>
        </div>
      ) : (
        <div className="grid gap-6 lg:grid-cols-3">
          <div className="lg:col-span-2 space-y-4">
            {panier.map((item) => {
              const isSelected = selectedIds.includes(item.id);
              return (
                <div key={item.id} className={`flex items-center gap-4 rounded-xl border p-4 shadow-sm transition ${
                  isSelected ? "border-blue-500 bg-blue-50/30" : "border-gray-200 bg-white opacity-70"
                }`}>
                  <input type="checkbox" checked={isSelected} onChange={() => toggleSelection(item.id)} className="h-5 w-5 rounded border-gray-300 text-blue-600 cursor-pointer" />
                  <div className="relative h-20 w-20 shrink-0 overflow-hidden rounded-lg bg-gray-100">
                    {item.image ? <Image src={item.image} alt={item.nom} fill className="object-cover" /> : <div className="flex h-full items-center justify-center text-2xl">📦</div>}
                  </div>
                  <div className="flex-1">
                    <p className="font-medium text-gray-900">{item.nom}</p>
                    <p className="text-sm text-gray-500">{item.prix?.toFixed(2)} DT / unité</p>
                  </div>
                  <div className="flex items-center gap-3">
                    <input type="number" min="1" value={item.quantite} onChange={(e) => updateQuantite(item.id, parseInt(e.target.value))} className="w-16 rounded border border-gray-300 p-1.5 text-center text-sm text-gray-900" />
                    <button onClick={() => removeItem(item.id)} className="text-sm text-red-600 hover:underline">Suppr.</button>
                  </div>
                  <div className="w-24 text-right font-bold text-blue-600">
                    {((item.prix || 0) * item.quantite).toFixed(2)} DT
                  </div>
                </div>
              );
            })}
          </div>

          <div className="rounded-xl border border-gray-200 bg-white p-6 shadow-sm h-fit">
            <h3 className="text-lg font-semibold text-gray-900 mb-4">Résumé</h3>
            <p className="text-xs text-gray-500 mb-4">{articlesSelectionnes.length} article(s) sélectionné(s)</p>
            <div className="flex justify-between text-sm mb-2">
              <span className="text-gray-700 font-medium">Sous-total</span>
              <span className="font-semibold text-gray-900">{sousTotal.toFixed(2)} DT</span>
            </div>
            <div className="flex justify-between text-sm mb-4">
              <span className="text-gray-700 font-medium">Frais de livraison</span>
              <span className="font-semibold text-gray-900">{FRAIS_LIVRAISON.toFixed(2)} DT</span>
            </div>
            <div className="border-t border-gray-200 pt-4 flex justify-between text-lg font-bold">
              <span className="text-gray-900">Total</span>
              <span className="text-blue-600">{totalGeneral.toFixed(2)} DT</span>
            </div>
            {error && <p className="mt-3 text-sm text-red-600 font-medium">{error}</p>}
            <div className="mt-6 flex flex-col gap-3">
              <button onClick={passerAuPaiement} disabled={articlesSelectionnes.length === 0} className="w-full rounded-lg bg-blue-600 py-3 text-sm font-medium text-white hover:bg-blue-700 disabled:opacity-50">
                Commander la sélection
              </button>
              <button onClick={() => router.push("/client/devis/nouveau")} disabled={articlesSelectionnes.length === 0} className="w-full rounded-lg border border-blue-600 bg-white py-3 text-sm font-medium text-blue-600 hover:bg-blue-50 transition disabled:opacity-50">
                📄 Demander un devis
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}