"use client";
import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import Image from "next/image";

type PanierItem = {
  id: number;
  nom: string;
  prix: number | null;
  image: string | null;
  quantite: number;
  couleur?: string;
  dimensions?: string;
};

export default function NouveauDevisPage() {
  const router = useRouter();
  const [panier, setPanier] = useState<PanierItem[]>([]);
  const [notes, setNotes] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    const saved = localStorage.getItem("panier_sec");
    if (saved) setPanier(JSON.parse(saved));
  }, []);

  const total = panier.reduce((acc, item) => acc + ((item.prix || 0) * item.quantite), 0);

  async function genererDevis(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    setError("");

    const lignes = panier.map(item => ({
      produitId: item.id,
      quantite: item.quantite,
      prixUnitaire: item.prix || 0,
      couleur: item.couleur || null,
      dimensions: item.dimensions || null,
    }));

    const res = await fetch("/api/devis", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ lignes, notes }),
    });

    if (res.ok) {
      localStorage.removeItem("panier_sec");
      router.push("/client/devis");
    } else {
      const data = await res.json();
      setError(data.error || "Erreur lors de la génération");
    }
    setLoading(false);
  }

  return (
    <div className="space-y-6 max-w-3xl">
      <div>
        <h2 className="text-2xl font-bold text-gray-900">Demande de Devis (Pro forma)</h2>
        <p className="mt-1 text-sm text-gray-600">
          Précisez les caractéristiques de votre projet. Cette demande générera une facture pro forma non payée.
        </p>
      </div>

      {panier.length === 0 ? (
        <div className="rounded-xl border-2 border-dashed border-gray-200 bg-white p-12 text-center">
          <p className="text-4xl mb-2">📄</p>
          <p className="text-gray-500">Votre panier est vide.</p>
        </div>
      ) : (
        <form onSubmit={genererDevis} className="space-y-6">
          <div className="rounded-xl border border-gray-200 bg-white p-6 shadow-sm space-y-4">
            <h3 className="text-lg font-semibold text-gray-900">Articles demandés</h3>
            
            {panier.map((item, index) => (
              <div key={item.id} className="border-b border-gray-100 pb-4 last:border-0">
                <div className="flex items-center gap-4">
                  {item.image && (
                    <div className="relative h-16 w-16 shrink-0 overflow-hidden rounded bg-gray-100">
                      <Image src={item.image} alt={item.nom} fill className="object-cover" />
                    </div>
                  )}
                  <div className="flex-1">
                    <p className="font-medium text-gray-900">{item.nom}</p>
                    <p className="text-sm text-gray-500">Qté : {item.quantite} | Prix : {item.prix?.toFixed(2)} DT</p>
                  </div>
                </div>
                
                <div className="mt-3 grid gap-3 sm:grid-cols-2">
                  <div>
                    <label className="text-xs text-gray-500">Couleur souhaitée</label>
                    <input 
                      placeholder="Ex: Noir, Blanc..."
                      className="mt-1 block w-full rounded-md border border-gray-300 px-3 py-2 text-gray-900 focus:border-blue-500 focus:outline-none"
                      onChange={(e) => {
                        const newPanier = [...panier];
                        newPanier[index].couleur = e.target.value;
                        setPanier(newPanier);
                      }}
                    />
                  </div>
                  <div>
                    <label className="text-xs text-gray-500">Dimensions / Longueur</label>
                    <input 
                      placeholder="Ex: 2m, 3m..."
                      className="mt-1 block w-full rounded-md border border-gray-300 px-3 py-2 text-gray-900 focus:border-blue-500 focus:outline-none"
                      onChange={(e) => {
                        const newPanier = [...panier];
                        newPanier[index].dimensions = e.target.value;
                        setPanier(newPanier);
                      }}
                    />
                  </div>
                </div>
              </div>
            ))}
          </div>

          <div className="rounded-xl border border-gray-200 bg-white p-6 shadow-sm">
            <h3 className="text-lg font-semibold text-gray-900 mb-2">Remarques complémentaires</h3>
            <textarea 
              value={notes} 
              onChange={(e) => setNotes(e.target.value)}
              rows={3}
              className="mt-1 block w-full rounded-md border border-gray-300 px-3 py-2 text-gray-900 focus:border-blue-500 focus:outline-none"
              placeholder="Précisions sur votre projet..."
            />
          </div>

          <div className="rounded-xl border border-gray-200 bg-white p-6 shadow-sm">
            <div className="flex items-center justify-between text-lg font-bold border-b pb-4 mb-4">
              <span className="text-gray-900">Total estimé</span>
              <span className="text-blue-600">{total.toFixed(2)} DT</span>
            </div>
            
            {error && <p className="text-sm text-red-600 mb-4">{error}</p>}

            <button 
              type="submit" 
              disabled={loading}
              className="w-full rounded-lg bg-blue-600 py-3 text-sm font-medium text-white hover:bg-blue-700 disabled:opacity-50"
            >
              {loading ? "Génération..." : "Générer ma facture pro forma"}
            </button>
          </div>
        </form>
      )}
    </div>
  );
}