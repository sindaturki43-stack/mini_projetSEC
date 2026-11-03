"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import Image from "next/image";

type Categorie = { id: number; nom: string };

type Produit = {
  id?: number;
  nom: string;
  reference: string;
  code: string | null;
  description: string | null;
  prix: number | null;
  image: string | null;
  images?: string | null;
  couleurs: string | null;
  dimensions: string | null;
  stock: number;
  disponible: boolean;
  actif: boolean;
  categorieId: number | null;
};

export default function ProduitForm({ 
  initial, 
  categories 
}: { 
  initial?: Produit; 
  categories: Categorie[] 
}) {
  const router = useRouter();
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  
  // 👇 On stocke un tableau d'URLs d'images
  const initialImages = initial?.images 
    ? initial.images.split(",") 
    : (initial?.image ? [initial.image] : []);
  const [imageUrls, setImageUrls] = useState<string[]>(initialImages);
  const [imageUploading, setImageUploading] = useState(false);

  const isEdit = !!initial?.id;

  async function handleImageUpload(e: React.ChangeEvent<HTMLInputElement>) {
    const files = e.target.files;
    if (!files || files.length === 0) return;

    setImageUploading(true);
    setError("");

    const formData = new FormData();
    for (let i = 0; i < files.length; i++) {
      formData.append("file", files[i]);
    }

    try {
      const res = await fetch("/api/upload", { method: "POST", body: formData });
      if (!res.ok) {
        const j = await res.json().catch(() => ({}));
        setError(j.error ?? "Erreur lors de l'upload");
        setImageUploading(false);
        return;
      }
      const { urls } = await res.json();
      // 👇 On ajoute les nouvelles URLs à la liste
      setImageUrls(prev => [...prev, ...urls]);
    } catch {
      setError("Erreur lors de l'upload");
    }
    setImageUploading(false);
  }

  function removeImage(index: number) {
    setImageUrls(prev => prev.filter((_, i) => i !== index));
  }

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError("");
    setLoading(true);

    const formData = new FormData(e.currentTarget);
    const data = {
      nom: formData.get("nom"),
      reference: formData.get("reference"),
      code: formData.get("code"),
      description: formData.get("description"),
      prix: formData.get("prix"),
      image: imageUrls[0] || null, // 👈 La 1ère image sert de couverture
      images: imageUrls.join(","), // 👈 Toutes les images
      couleurs: formData.get("couleurs"),
      dimensions: formData.get("dimensions"),
      stock: parseInt(formData.get("stock") as string) || 0,
      categorieId: formData.get("categorieId") ? parseInt(formData.get("categorieId") as string) : null,
      disponible: formData.get("disponible") === "on",
      actif: formData.get("actif") === "on",
    };

    const url = isEdit ? `/api/produits/${initial!.id}` : "/api/produits";
    const method = isEdit ? "PUT" : "POST";

    const res = await fetch(url, {
      method,
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(data),
    });

    setLoading(false);

    if (!res.ok) {
      const j = await res.json().catch(() => ({}));
      setError(j.error ?? "Une erreur est survenue");
      return;
    }

    router.push("/admin/produits");
    router.refresh();
  }

  const inputCls =
    "w-full rounded-lg border border-gray-200 bg-gray-50 px-4 py-2.5 text-sm text-gray-900 placeholder-gray-400 transition focus:border-blue-500 focus:bg-white focus:outline-none focus:ring-2 focus:ring-blue-100";

  return (
    <form onSubmit={onSubmit} className="space-y-6">
      <div className="grid gap-6 lg:grid-cols-3">
        {/* Colonne principale */}
        <div className="space-y-5 lg:col-span-2">
          <div className="rounded-xl border border-gray-200 bg-white p-6">
            <h3 className="mb-4 text-sm font-semibold text-gray-900">
              Informations générales
            </h3>

            <div className="space-y-4">
              <div>
                <label className="mb-1.5 block text-sm font-medium text-gray-700">
                  Nom du produit *
                </label>
                <input name="nom" required defaultValue={initial?.nom ?? ""} placeholder="Ex : Fenêtre coulissante EX60" className={inputCls} />
              </div>

              <div>
                <label className="mb-1.5 block text-sm font-medium text-gray-700">Catégorie</label>
                <select name="categorieId" defaultValue={initial?.categorieId ?? ""} className={inputCls}>
                  <option value="">-- Sans catégorie --</option>
                  {categories.map((c) => (
                    <option key={c.id} value={c.id}>{c.nom}</option>
                  ))}
                </select>
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label className="mb-1.5 block text-sm font-medium text-gray-700">Référence *</label>
                  <input name="reference" required defaultValue={initial?.reference ?? ""} placeholder="Ex : EX60-PRESTIGE" className={inputCls} />
                </div>
                <div>
                  <label className="mb-1.5 block text-sm font-medium text-gray-700">Code article</label>
                  <input name="code" defaultValue={initial?.code ?? ""} placeholder="Ex : TPR-EX60-01" className={inputCls} />
                </div>
              </div>

              <div>
                <label className="mb-1.5 block text-sm font-medium text-gray-700">Description</label>
                <textarea name="description" rows={4} defaultValue={initial?.description ?? ""} placeholder="Description technique du produit..." className={inputCls} />
              </div>
            </div>
          </div>

          <div className="rounded-xl border border-gray-200 bg-white p-6">
            <h3 className="mb-4 text-sm font-semibold text-gray-900">Caractéristiques</h3>

            <div className="space-y-4">
              <div>
                <label className="mb-1.5 block text-sm font-medium text-gray-700">Couleurs disponibles</label>
                <input name="couleurs" defaultValue={initial?.couleurs ?? ""} placeholder="Blanc, Noir, Gris anthracite" className={inputCls} />
              </div>

              <div>
                <label className="mb-1.5 block text-sm font-medium text-gray-700">Dimensions / Longueurs disponibles</label>
                <input name="dimensions" defaultValue={initial?.dimensions ?? ""} placeholder="2m, 2.5m, 3m" className={inputCls} />
              </div>
            </div>
          </div>
        </div>

        {/* Colonne latérale */}
        <div className="space-y-5">
          <div className="rounded-xl border border-gray-200 bg-white p-6">
            <h3 className="mb-4 text-sm font-semibold text-gray-900">Prix et Stock</h3>
            <div className="space-y-4">
              <div>
                <label className="mb-1.5 block text-sm font-medium text-gray-700">Prix unitaire (DT)</label>
                <input name="prix" type="number" step="0.01" min="0" defaultValue={initial?.prix ?? ""} placeholder="Laissez vide si à confirmer" className={inputCls} />
              </div>
              <div>
                <label className="mb-1.5 block text-sm font-medium text-gray-700">Quantité en stock</label>
                <input name="stock" type="number" min="0" defaultValue={initial?.stock ?? 0} className={inputCls} />
              </div>
            </div>
          </div>

          {/* 👇 CHAMP IMAGES MULTIPLES */}
          <div className="rounded-xl border border-gray-200 bg-white p-6">
            <h3 className="mb-4 text-sm font-semibold text-gray-900">Images (multiples)</h3>
            <div className="space-y-3">
              <label
                htmlFor="image-input"
                className="flex cursor-pointer flex-col items-center justify-center rounded-lg border-2 border-dashed border-gray-300 bg-gray-50 px-4 py-6 transition hover:border-blue-500 hover:bg-blue-50"
              >
                <p className="text-2xl">📷</p>
                <p className="mt-2 text-sm font-medium text-gray-700">
                  {imageUploading ? "Upload en cours..." : "Cliquer pour choisir des images"}
                </p>
                <p className="mt-1 text-xs text-gray-500">Sélectionnez plusieurs fichiers (JPG, PNG)</p>
                <input
                  id="image-input"
                  type="file"
                  accept="image/*"
                  multiple
                  onChange={handleImageUpload}
                  disabled={imageUploading}
                  className="hidden"
                />
              </label>

              {imageUrls.length > 0 && (
                <div className="grid grid-cols-3 gap-2 mt-4">
                  {imageUrls.map((url, index) => (
                    <div key={index} className="relative aspect-square rounded-lg overflow-hidden bg-gray-100 group">
                      <Image src={url} alt={`Image ${index + 1}`} fill className="object-cover" />
                      <button
                        type="button"
                        onClick={() => removeImage(index)}
                        className="absolute top-1 right-1 bg-red-500 text-white rounded-full w-6 h-6 flex items-center justify-center text-xs opacity-0 group-hover:opacity-100 transition"
                      >
                        ✕
                      </button>
                      {index === 0 && (
                        <span className="absolute bottom-1 left-1 bg-blue-600 text-white text-[10px] px-1.5 py-0.5 rounded">
                          Couverture
                        </span>
                      )}
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>

          <div className="rounded-xl border border-gray-200 bg-white p-6">
            <h3 className="mb-4 text-sm font-semibold text-gray-900">Statut</h3>
            <div className="space-y-3">
              <label className="flex items-center gap-3">
                <input type="checkbox" name="actif" defaultChecked={initial?.actif ?? true} className="h-4 w-4 rounded border-gray-300 text-blue-600" />
                <span className="text-sm text-gray-700">Produit actif</span>
              </label>
              <label className="flex items-center gap-3">
                <input type="checkbox" name="disponible" defaultChecked={initial?.disponible ?? true} className="h-4 w-4 rounded border-gray-300 text-blue-600" />
                <span className="text-sm text-gray-700">En stock</span>
              </label>
            </div>
          </div>
        </div>
      </div>

      {error && (
        <div className="rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
          {error}
        </div>
      )}

      <div className="flex items-center justify-end gap-3">
        <button type="button" onClick={() => router.push("/admin/produits")} className="rounded-lg border border-gray-200 px-5 py-2.5 text-sm font-medium text-gray-700 hover:bg-gray-50">
          Annuler
        </button>
        <button type="submit" disabled={loading || imageUploading} className="rounded-lg bg-blue-600 px-5 py-2.5 text-sm font-medium text-white hover:bg-blue-700 disabled:opacity-60">
          {loading ? "Enregistrement..." : isEdit ? "Enregistrer les modifications" : "Créer le produit"}
        </button>
      </div>
    </form>
  );
}