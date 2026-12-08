"use client";
import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import dynamic from "next/dynamic";

// On importe la carte dynamiquement pour éviter les erreurs SSR
const MapSelector = dynamic(() => import("./MapSelector"), { 
  ssr: false,
  loading: () => <div className="h-64 w-full animate-pulse rounded-lg bg-gray-100"></div>
});

type User = {
  name: string;
  email: string;
  phone: string | null;
  address: string | null;
  cin: string | null;
  birthDate: Date | null;
};

export default function ProfilForm({ initialUser }: { initialUser: User }) {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);
  const [error, setError] = useState("");
  const [address, setAddress] = useState(initialUser.address || "");

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setLoading(true);
    setSuccess(false);
    setError("");

    const formData = new FormData(e.currentTarget);
    const data = {
      name: formData.get("name"),
      phone: formData.get("phone"),
      address: address, // On utilise l'adresse sélectionnée sur la carte
      cin: formData.get("cin"),
      birthDate: formData.get("birthDate"),
    };

    const res = await fetch("/api/client/profil", {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(data),
    });

    setLoading(false);

    if (res.ok) {
      setSuccess(true);
      router.refresh();
    } else {
      setError("Une erreur est survenue lors de l'enregistrement.");
    }
  }

  const inputCls = "w-full rounded-lg border border-gray-200 bg-gray-50 px-4 py-2.5 text-sm text-gray-900 focus:border-blue-500 focus:bg-white focus:outline-none";

  return (
    <form onSubmit={onSubmit} className="space-y-6">
      <div className="rounded-xl border border-gray-200 bg-white p-6 shadow-sm">
        <h3 className="mb-4 text-lg font-semibold text-gray-900">Informations personnelles</h3>
        
        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label className="mb-1.5 block text-sm font-medium text-gray-700">Nom complet</label>
            <input name="name" required defaultValue={initialUser.name} className={inputCls} />
          </div>
          
          <div>
            <label className="mb-1.5 block text-sm font-medium text-gray-700">Email (non modifiable)</label>
            <input disabled defaultValue={initialUser.email} className={`${inputCls} opacity-60 cursor-not-allowed`} />
          </div>

          <div>
            <label className="mb-1.5 block text-sm font-medium text-gray-700">Téléphone</label>
            <input name="phone" defaultValue={initialUser.phone || ""} placeholder="Ex: 98 123 456" className={inputCls} />
          </div>

          <div>
            <label className="mb-1.5 block text-sm font-medium text-gray-700">CIN</label>
            <input name="cin" defaultValue={initialUser.cin || ""} placeholder="Ex: 12345678" className={inputCls} />
          </div>

          <div>
            <label className="mb-1.5 block text-sm font-medium text-gray-700">Date de naissance</label>
            <input name="birthDate" type="date" defaultValue={initialUser.birthDate ? new Date(initialUser.birthDate).toISOString().split('T')[0] : ""} className={inputCls} />
          </div>
        </div>
      </div>

      <div className="rounded-xl border border-gray-200 bg-white p-6 shadow-sm">
        <h3 className="mb-4 text-lg font-semibold text-gray-900">Adresse de livraison</h3>
        
        {/* Carte interactive */}
        <div className="mb-4">
        <MapSelector 
  initialPosition={[36.450536, 10.7207387]} 
  onAddressChange={setAddress} 
/>
        </div>

        <div>
          <label className="mb-1.5 block text-sm font-medium text-gray-700">Adresse complète (modifiable)</label>
          <textarea 
            name="address" 
            rows={3} 
            value={address} 
            onChange={(e) => setAddress(e.target.value)}
            placeholder="Ex: Avenue Ennasr, Bir Challouf, Nabeul 8000" 
            className={inputCls} 
          />
        </div>
      </div>

      {success && <p className="text-sm font-medium text-green-600">✓ Profil mis à jour avec succès !</p>}
      {error && <p className="text-sm font-medium text-red-600">{error}</p>}

      <div className="flex justify-end">
        <button type="submit" disabled={loading} className="rounded-lg bg-blue-600 px-6 py-2.5 text-sm font-medium text-white hover:bg-blue-700 disabled:opacity-50">
          {loading ? "Enregistrement..." : "Enregistrer les modifications"}
        </button>
      </div>
    </form>
  );
}