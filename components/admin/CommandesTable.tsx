"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";

type Commande = {
  id: number;
  numero: string;
  total: number;
  statut: string;
  adresseLivraison: string;
  createdAt: Date;
  client: { name: string; email: string };
  lignes: { quantite: number; produit: { nom: string } }[];
};

export default function CommandesTable({ commandes }: { commandes: Commande[] }) {
  const router = useRouter();
  const [loadingId, setLoadingId] = useState<number | null>(null);

  // Liste des statuts possibles
  const statuts = ["EN_ATTENTE", "EN_PREPARATION", "EXPEDIEE", "LIVREE", "ANNULEE"];

  // Traduction et couleurs des statuts
  const getStatutBadge = (statut: string) => {
    switch (statut) {
      case "EN_ATTENTE": return <span className="rounded-full bg-orange-100 px-2.5 py-1 text-xs font-bold text-orange-700">En attente</span>;
      case "EN_PREPARATION": return <span className="rounded-full bg-blue-100 px-2.5 py-1 text-xs font-bold text-blue-700">En préparation</span>;
      case "EXPEDIEE": return <span className="rounded-full bg-purple-100 px-2.5 py-1 text-xs font-bold text-purple-700">Expédiée</span>;
      case "LIVREE": return <span className="rounded-full bg-green-100 px-2.5 py-1 text-xs font-bold text-green-700">Livrée</span>;
      case "ANNULEE": return <span className="rounded-full bg-red-100 px-2.5 py-1 text-xs font-bold text-red-700">Annulée</span>;
      default: return null;
    }
  };

  async function changerStatut(id: number, nouveauStatut: string) {
    setLoadingId(id);
    await fetch(`/api/commandes/${id}`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ statut: nouveauStatut }),
    });
    setLoadingId(null);
    router.refresh();
  }

  return (
    <div className="space-y-6">
      {commandes.length === 0 ? (
        <div className="rounded-xl border-2 border-dashed border-gray-200 bg-white p-12 text-center">
          <p className="text-4xl">🛒</p>
          <p className="mt-3 text-gray-600">Aucune commande pour le moment.</p>
        </div>
      ) : (
        <div className="overflow-hidden rounded-xl border border-gray-200 bg-white shadow-sm">
          <table className="w-full">
            <thead className="border-b border-gray-200 bg-gray-50">
              <tr>
                <th className="px-4 py-3 text-left text-xs font-semibold uppercase text-gray-600">Commande</th>
                <th className="px-4 py-3 text-left text-xs font-semibold uppercase text-gray-600">Client</th>
                <th className="px-4 py-3 text-left text-xs font-semibold uppercase text-gray-600">Total</th>
                <th className="px-4 py-3 text-left text-xs font-semibold uppercase text-gray-600">Statut</th>
                <th className="px-4 py-3 text-right text-xs font-semibold uppercase text-gray-600">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {commandes.map((cmd) => (
                <tr key={cmd.id} className="hover:bg-gray-50">
                  <td className="px-4 py-4">
                    <p className="font-bold text-gray-900">{cmd.numero}</p>
                    <p className="text-xs text-gray-500">{new Date(cmd.createdAt).toLocaleDateString("fr-FR")}</p>
                  </td>
                  <td className="px-4 py-4">
                    <p className="font-medium text-gray-900">{cmd.client.name}</p>
                    <p className="text-xs text-gray-500">{cmd.client.email}</p>
                  </td>
                  <td className="px-4 py-4 font-bold text-blue-600">
                    {cmd.total.toFixed(2)} DT
                  </td>
                  <td className="px-4 py-4">
                    {getStatutBadge(cmd.statut)}
                  </td>
                  <td className="px-4 py-4 text-right">
                    <select
                      value={cmd.statut}
                      onChange={(e) => changerStatut(cmd.id, e.target.value)}
                      disabled={loadingId === cmd.id}
                      className="rounded-lg border border-gray-300 bg-white px-2 py-1 text-sm font-medium text-gray-900"
                    >
                      {statuts.map(s => (
                        <option key={s} value={s}>{s.replace("_", " ")}</option>
                      ))}
                    </select>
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