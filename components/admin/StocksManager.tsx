"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";

type Produit = { 
  id: number; 
  nom: string; 
  reference: string; 
  stock: number; 
  categorie: { nom: string } | null 
};

type Historique = { 
  id: number; 
  type: string; 
  quantite: number; 
  motif: string | null; 
  createdAt: Date; 
  produit: { nom: string } 
};

export default function StocksManager({ 
  produits, 
  historiques 
}: { 
  produits: Produit[], 
  historiques: Historique[] 
}) {
  const router = useRouter();
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(false);
  
  // État pour le formulaire de mouvement (à gauche)
  const [selectedProduit, setSelectedProduit] = useState<string>("");
  const [type, setType] = useState<"ENTREE" | "SORTIE">("ENTREE");
  const [quantite, setQuantite] = useState("");
  const [motif, setMotif] = useState("");

  // 👇 NOUVEAU : État pour stocker les quantités saisies dans le tableau
  const [quantitesRapides, setQuantitesRapides] = useState<{ [key: number]: string }>({});

  // Filtrer les produits selon la recherche
  const filteredProduits = produits.filter(p => 
    p.nom.toLowerCase().includes(search.toLowerCase()) || 
    p.reference.toLowerCase().includes(search.toLowerCase())
  );

  // Fonction pour envoyer un mouvement
  async function envoyerMouvement(produitId: number, typeMouvement: "ENTREE" | "SORTIE", qte: number, motifMouvement?: string) {
    setLoading(true);
    const res = await fetch("/api/stocks", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        produitId,
        type: typeMouvement,
        quantite: qte,
        motif: motifMouvement || (typeMouvement === "ENTREE" ? "Ajout rapide" : "Retrait rapide"),
      }),
    });

    setLoading(false);

    if (res.ok) {
      router.refresh();
    } else {
      const j = await res.json();
      alert(j.error || "Erreur lors du mouvement");
    }
  }

  // Fonction du formulaire de gauche
  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!selectedProduit || !quantite) return alert("Veuillez remplir les champs obligatoires");
    await envoyerMouvement(parseInt(selectedProduit), type, parseInt(quantite), motif);
    setQuantite("");
    setMotif("");
  }

  // 👇 NOUVELLE FONCTION : Ajout rapide avec quantité saisie
  async function handleAjoutRapide(produitId: number) {
    const qteStr = quantitesRapides[produitId];
    const qte = parseInt(qteStr);
    
    if (!qteStr || isNaN(qte) || qte <= 0) {
      alert("Veuillez saisir une quantité valide (supérieure à 0).");
      return;
    }

    await envoyerMouvement(produitId, "ENTREE", qte, "Ajout rapide");
    
    // Vider le champ après ajout
    setQuantitesRapides(prev => ({ ...prev, [produitId]: "" }));
  }

  return (
    <div className="grid gap-6 lg:grid-cols-3">
      {/* Colonne de gauche : Formulaire de mouvement manuel */}
      <div className="lg:col-span-1 space-y-6">
        <form onSubmit={handleSubmit} className="rounded-xl border border-gray-200 bg-white p-6 shadow-sm space-y-4">
          <h3 className="font-semibold text-gray-900">Nouveau mouvement</h3>
          
          <div>
            <label className="mb-1 block text-sm font-medium text-gray-700">Produit *</label>
            <select 
              value={selectedProduit} 
              onChange={(e) => setSelectedProduit(e.target.value)}
              required
              className="w-full rounded-lg border border-gray-300 bg-white p-2.5 text-sm text-gray-900"
            >
              <option value="">Sélectionner un produit</option>
              {produits.map(p => (
                <option key={p.id} value={p.id}>{p.nom} (Stock: {p.stock})</option>
              ))}
            </select>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="mb-1 block text-sm font-medium text-gray-700">Type *</label>
              <select 
                value={type} 
                onChange={(e) => setType(e.target.value as "ENTREE" | "SORTIE")}
                className="w-full rounded-lg border border-gray-300 bg-white p-2.5 text-sm text-gray-900"
              >
                <option value="ENTREE">Entrée (Ajouter)</option>
                <option value="SORTIE">Sortie (Retirer)</option>
              </select>
            </div>
            <div>
              <label className="mb-1 block text-sm font-medium text-gray-700">Quantité *</label>
              <input 
                type="number" 
                min="1"
                value={quantite} 
                onChange={(e) => setQuantite(e.target.value)}
                required
                className="w-full rounded-lg border border-gray-300 bg-white p-2.5 text-sm text-gray-900" 
              />
            </div>
          </div>

          <div>
            <label className="mb-1 block text-sm font-medium text-gray-700">Motif (optionnel)</label>
            <input 
              value={motif} 
              onChange={(e) => setMotif(e.target.value)}
              placeholder="Ex: Livraison fournisseur, Vente..."
              className="w-full rounded-lg border border-gray-300 bg-white p-2.5 text-sm text-gray-900" 
            />
          </div>

          <button 
            type="submit" 
            disabled={loading} 
            className={`w-full rounded-lg py-2.5 text-sm font-medium text-white ${type === "ENTREE" ? "bg-green-600 hover:bg-green-700" : "bg-orange-600 hover:bg-orange-700"} disabled:opacity-50`}
          >
            {loading ? "Enregistrement..." : type === "ENTREE" ? "Valider l'entrée" : "Valider la sortie"}
          </button>
        </form>

        {/* Historique récent */}
        <div className="rounded-xl border border-gray-200 bg-white p-6 shadow-sm">
          <h3 className="font-semibold text-gray-900 mb-4">Derniers mouvements</h3>
          <div className="space-y-3">
            {historiques.map(h => (
              <div key={h.id} className="flex items-center justify-between text-sm border-b pb-2 last:border-0">
                <div>
                  <p className="font-medium text-gray-800">{h.produit.nom}</p>
                  <p className="text-xs text-gray-500">{h.motif || "Sans motif"}</p>
                </div>
                <span className={`font-bold ${h.type === "ENTREE" ? "text-green-600" : "text-orange-600"}`}>
                  {h.type === "ENTREE" ? "+" : "-"}{h.quantite}
                </span>
              </div>
            ))}
            {historiques.length === 0 && <p className="text-sm text-gray-500 italic">Aucun mouvement enregistré.</p>}
          </div>
        </div>
      </div>

      {/* Colonne de droite : Tableau des stocks avec saisie de quantité */}
      <div className="lg:col-span-2 space-y-4">
        <input 
          type="text" 
          placeholder="Rechercher un produit dans le stock..." 
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="w-full rounded-lg border border-gray-300 bg-white px-4 py-2.5 text-sm text-gray-900"
        />

        <div className="overflow-hidden rounded-xl border border-gray-200 bg-white shadow-sm">
          <table className="w-full">
            <thead className="border-b border-gray-200 bg-gray-50">
              <tr>
                <th className="px-4 py-3 text-left text-xs font-semibold uppercase text-gray-600">Produit</th>
                <th className="px-4 py-3 text-center text-xs font-semibold uppercase text-gray-600">Stock</th>
                <th className="px-4 py-3 text-center text-xs font-semibold uppercase text-gray-600">État</th>
                <th className="px-4 py-3 text-center text-xs font-semibold uppercase text-gray-600">Ajouter du stock</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {filteredProduits.map(p => (
                <tr key={p.id} className="hover:bg-gray-50">
                  <td className="px-4 py-3">
                    <p className="font-medium text-gray-900">{p.nom}</p>
                    <p className="text-xs text-gray-500">Réf: {p.reference}</p>
                  </td>
                  <td className="px-4 py-3 text-center font-bold text-gray-900">{p.stock}</td>
                  <td className="px-4 py-3 text-center">
                    {p.stock === 0 ? (
                      <span className="inline-flex items-center gap-1 rounded-full bg-red-50 px-2.5 py-1 text-xs font-medium text-red-700">
                        Rupture
                      </span>
                    ) : p.stock < 5 ? (
                      <span className="inline-flex items-center gap-1 rounded-full bg-orange-50 px-2.5 py-1 text-xs font-medium text-orange-700">
                        Stock faible
                      </span>
                    ) : (
                      <span className="inline-flex items-center gap-1 rounded-full bg-green-50 px-2.5 py-1 text-xs font-medium text-green-700">
                        En stock
                      </span>
                    )}
                  </td>
                  <td className="px-4 py-3">
                    <div className="flex items-center justify-center gap-2">
                      {/* 👇 CHAMP DE SAISIE DE LA QUANTITÉ */}
                      <input
                        type="number"
                        min="1"
                        placeholder="Qté"
                        value={quantitesRapides[p.id] || ""}
                        onChange={(e) => setQuantitesRapides(prev => ({ ...prev, [p.id]: e.target.value }))}
                        className="w-16 rounded border border-gray-300 p-1.5 text-center text-sm text-gray-900"
                      />
                      
                      {/* 👇 BOUTON AJOUTER (avec la quantité saisie) */}
                      <button
                        onClick={() => handleAjoutRapide(p.id)}
                        disabled={loading}
                        className="rounded-lg bg-green-600 px-3 py-1.5 text-xs font-medium text-white hover:bg-green-700 disabled:opacity-50"
                      >
                        Ajouter
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}