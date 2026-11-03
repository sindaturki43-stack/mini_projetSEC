"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";

type Categorie = { 
  id: number; 
  nom: string; 
  description: string | null; 
  _count: { produits: number } 
};

export default function CategorieManager({ initialCategories }: { initialCategories: Categorie[] }) {
  const router = useRouter();
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  
  // État pour le formulaire
  const [isEditing, setIsEditing] = useState<number | null>(null);
  const [nom, setNom] = useState("");
  const [description, setDescription] = useState("");

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setLoading(true);

    const url = isEditing ? `/api/categories/${isEditing}` : "/api/categories";
    const method = isEditing ? "PUT" : "POST";

    const res = await fetch(url, {
      method,
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ nom, description }),
    });

    setLoading(false);

    if (res.ok) {
      setNom("");
      setDescription("");
      setIsEditing(null);
      router.refresh(); // Recharge les données depuis la base
    } else {
      const j = await res.json();
      setError(j.error || "Une erreur est survenue");
    }
  };

  const handleEdit = (cat: Categorie) => {
    setIsEditing(cat.id);
    setNom(cat.nom);
    setDescription(cat.description || "");
  };

  const handleDelete = async (id: number) => {
    if (!confirm("Voulez-vous vraiment supprimer cette catégorie ? Les produits associés ne seront pas supprimés mais n'auront plus de catégorie.")) return;
    
    setLoading(true);
    const res = await fetch(`/api/categories/${id}`, { method: "DELETE" });
    setLoading(false);

    if (res.ok) router.refresh();
    else alert("Erreur lors de la suppression");
  };

  return (
    <div className="grid gap-6 lg:grid-cols-3">
      {/* Formulaire à gauche */}
      <div className="lg:col-span-1">
        <form onSubmit={handleSubmit} className="rounded-xl border border-gray-200 bg-white p-6 shadow-sm space-y-4">
          <h3 className="font-semibold text-gray-900">
            {isEditing ? "Modifier la catégorie" : "Nouvelle catégorie"}
          </h3>
          
          <div>
            <label className="mb-1 block text-sm font-medium text-gray-700">Nom *</label>
            <input 
              value={nom} 
              onChange={(e) => setNom(e.target.value)} 
              required 
              placeholder="Ex: Profilés en aluminium" 
              className="w-full rounded-lg border border-gray-300 bg-white p-2.5 text-sm text-gray-900 font-medium"
            />
          </div>

          <div>
            <label className="mb-1 block text-sm font-medium text-gray-700">Description (optionnel)</label>
            <textarea 
              value={description} 
              onChange={(e) => setDescription(e.target.value)} 
              rows={3}
              placeholder="Décrivez les produits de cette catégorie..."
              className="w-full rounded-lg border border-gray-300 bg-white p-2.5 text-sm text-gray-900 font-medium"
            />
          </div>

          {error && <p className="text-sm text-red-600">{error}</p>}

          <div className="flex gap-2">
            {isEditing && (
              <button 
                type="button" 
                onClick={() => { setIsEditing(null); setNom(""); setDescription(""); }} 
                className="flex-1 rounded-lg border border-gray-300 py-2 text-sm font-medium"
              >
                Annuler
              </button>
            )}
            <button 
              type="submit" 
              disabled={loading} 
              className="flex-1 rounded-lg bg-blue-600 py-2 text-sm font-medium text-white hover:bg-blue-700 disabled:opacity-50"
            >
              {loading ? "Enregistrement..." : isEditing ? "Mettre à jour" : "Créer"}
            </button>
          </div>
        </form>
      </div>

      {/* Liste à droite */}
      <div className="lg:col-span-2 space-y-3">
        {initialCategories.map((cat) => (
          <div key={cat.id} className="flex items-start justify-between rounded-xl border border-gray-200 bg-white p-5 shadow-sm">
            <div>
              <h4 className="font-semibold text-gray-900">{cat.nom}</h4>
              <p className="text-sm text-gray-500 mt-1">{cat.description || "Aucune description"}</p>
              <span className="mt-2 inline-block rounded-full bg-blue-50 px-2.5 py-0.5 text-xs font-medium text-blue-700">
                {cat._count.produits} produit(s)
              </span>
            </div>
            <div className="flex gap-2">
              <button onClick={() => handleEdit(cat)} className="text-sm font-medium text-blue-600 hover:underline">Modifier</button>
              <button onClick={() => handleDelete(cat.id)} className="text-sm font-medium text-red-600 hover:underline">Supprimer</button>
            </div>
          </div>
        ))}
        {initialCategories.length === 0 && (
          <p className="text-gray-500 italic">Aucune catégorie pour le moment.</p>
        )}
      </div>
    </div>
  );
}