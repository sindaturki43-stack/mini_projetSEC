"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";

type Facture = { id: number; numero: string; total: number; createdAt: Date; client: { name: string } };
type Commande = { id: number; numero: string; total: number; client: { name: string } };

export default function FacturesTable({ factures, commandesSansFacture }: { factures: Facture[], commandesSansFacture: Commande[] }) {
  const router = useRouter();
  const [loading, setLoading] = useState(false);

  async function genererFacture(commandeId: number) {
    setLoading(true);
    const res = await fetch("/api/factures", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ commandeId }),
    });
    setLoading(false);
    if (res.ok) router.refresh();
    else alert("Erreur lors de la génération");
  }

  return (
    <div className="space-y-8">
      {/* Section : Commandes à facturer */}
      {commandesSansFacture.length > 0 && (
        <div className="rounded-xl border border-orange-200 bg-orange-50 p-6">
          <h3 className="font-semibold text-orange-800 mb-4">Commandes livrées en attente de facturation</h3>
          <div className="space-y-3">
            {commandesSansFacture.map(cmd => (
              <div key={cmd.id} className="flex items-center justify-between bg-white p-4 rounded-lg shadow-sm">
                <div>
                  <p className="font-bold">{cmd.numero}</p>
                  <p className="text-sm text-gray-500">Client : {cmd.client.name} - {cmd.total.toFixed(2)} DT</p>
                </div>
                <button 
                  onClick={() => genererFacture(cmd.id)}
                  disabled={loading}
                  className="rounded-lg bg-blue-600 px-4 py-2 text-sm font-medium text-white hover:bg-blue-700"
                >
                  Générer la facture
                </button>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Section : Liste des factures */}
      <div className="overflow-hidden rounded-xl border border-gray-200 bg-white shadow-sm">
        <table className="w-full">
          <thead className="border-b border-gray-200 bg-gray-50">
            <tr>
              <th className="px-4 py-3 text-left text-xs font-semibold uppercase text-gray-600">N° Facture</th>
              <th className="px-4 py-3 text-left text-xs font-semibold uppercase text-gray-600">Client</th>
              <th className="px-4 py-3 text-left text-xs font-semibold uppercase text-gray-600">Total</th>
              <th className="px-4 py-3 text-right text-xs font-semibold uppercase text-gray-600">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-100">
            {factures.map(f => (
              <tr key={f.id} className="hover:bg-gray-50">
                <td className="px-4 py-4 font-bold text-gray-900">{f.numero}</td>
                <td className="px-4 py-4 text-gray-700">{f.client.name}</td>
                <td className="px-4 py-4 font-bold text-green-600">{f.total.toFixed(2)} DT</td>
                <td className="px-4 py-4 text-right">
                  <Link href={`/admin/factures/${f.id}`} className="text-sm font-medium text-blue-600 hover:underline">
                    Voir / Imprimer
                  </Link>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        {factures.length === 0 && <p className="p-8 text-center text-gray-500">Aucune facture générée.</p>}
      </div>
    </div>
  );
}