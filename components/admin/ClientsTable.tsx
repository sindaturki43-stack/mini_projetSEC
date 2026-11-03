"use client";
import { useRouter } from "next/navigation";
import { useState } from "react";
import Link from "next/link"; // 👈 C'EST CETTE LIGNE QUI MANQUAIT !

type Client = {
  id: number;
  name: string;
  email: string;
  phone: string | null;
  address: string | null;
  createdAt: Date;
};

export default function ClientsTable({ clients }: { clients: Client[] }) {
  const router = useRouter();
  const [loadingId, setLoadingId] = useState<number | null>(null);
  const [search, setSearch] = useState("");

  // Filtrer les clients par nom ou email
  const filteredClients = clients.filter(c => 
    c.name.toLowerCase().includes(search.toLowerCase()) || 
    c.email.toLowerCase().includes(search.toLowerCase())
  );

  async function supprimer(id: number, nom: string) {
    if (!confirm(`Voulez-vous vraiment supprimer le compte de "${nom}" ? Cette action est irréversible.`)) return;
    
    setLoadingId(id);
    const res = await fetch(`/api/clients/${id}`, { method: "DELETE" });
    setLoadingId(null);

    if (res.ok) {
      router.refresh();
    } else {
      alert("Erreur lors de la suppression");
    }
  }

  return (
    <div className="space-y-4">
      {/* Barre de recherche */}
      <input 
        type="text" 
        placeholder="Rechercher un client par nom ou email..." 
        value={search}
        onChange={(e) => setSearch(e.target.value)}
        className="w-full rounded-lg border border-gray-300 bg-white px-4 py-2.5 text-sm text-gray-900 sm:w-1/2"
      />

      {filteredClients.length === 0 ? (
        <div className="rounded-xl border-2 border-dashed border-gray-200 bg-white p-12 text-center">
          <p className="text-4xl">👥</p>
          <p className="mt-3 text-gray-600">Aucun client trouvé.</p>
        </div>
      ) : (
        <div className="overflow-hidden rounded-xl border border-gray-200 bg-white shadow-sm">
          <table className="w-full">
            <thead className="border-b border-gray-200 bg-gray-50">
              <tr>
                <th className="px-4 py-3 text-left text-xs font-semibold uppercase text-gray-600">Client</th>
                <th className="px-4 py-3 text-left text-xs font-semibold uppercase text-gray-600">Contact</th>
                <th className="px-4 py-3 text-left text-xs font-semibold uppercase text-gray-600">Inscription</th>
                <th className="px-4 py-3 text-right text-xs font-semibold uppercase text-gray-600">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {filteredClients.map((client) => (
                <tr key={client.id} className="hover:bg-gray-50">
                  {/* Colonne Client */}
                  <td className="px-4 py-4">
                    <div className="flex items-center gap-3">
                      <div className="flex h-10 w-10 items-center justify-center rounded-full bg-blue-100 font-bold text-blue-700">
                        {client.name.charAt(0).toUpperCase()}
                      </div>
                      <div>
                        <p className="font-medium text-gray-900">{client.name}</p>
                        <p className="text-xs text-gray-500">ID: #{client.id}</p>
                      </div>
                    </div>
                  </td>
                  
                  {/* Colonne Contact */}
                  <td className="px-4 py-4">
                    <p className="text-sm text-gray-900">{client.email}</p>
                    <p className="text-sm text-gray-500">{client.phone || "Pas de téléphone"}</p>
                  </td>

                  {/* Colonne Inscription (qui avait disparu) */}
                  <td className="px-4 py-4 text-sm text-gray-600">
                    {new Date(client.createdAt).toLocaleDateString("fr-FR")}
                  </td>

                  {/* Colonne Actions (Détails + Supprimer) */}
                  <td className="px-4 py-4 text-right">
                    <div className="flex justify-end gap-2">
                      <Link
                        href={`/admin/clients/${client.id}`}
                        className="rounded-lg border border-gray-200 px-3 py-1.5 text-xs font-medium text-gray-700 hover:border-blue-500 hover:text-blue-600"
                      >
                        Détails
                      </Link>
                      
                      <button
                        onClick={() => supprimer(client.id, client.name)}
                        disabled={loadingId === client.id}
                        className="rounded-lg border border-red-200 px-3 py-1.5 text-xs font-medium text-red-600 hover:bg-red-50 disabled:opacity-50"
                      >
                        {loadingId === client.id ? "..." : "Supprimer"}
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}