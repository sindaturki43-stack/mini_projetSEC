"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";

type Devis = {
  id: number;
  numero: string;
  total: number;
  statut: string;
  notes: string | null;
  createdAt: Date;
  client: { name: string; email: string };
  lignes: { quantite: number; produit: { nom: string } }[];
};

export default function DevisTable({ devis }: { devis: Devis[] }) {
  const router = useRouter();
  const [loadingId, setLoadingId] = useState<number | null>(null);

  const getStatutBadge = (statut: string) => {
    switch (statut) {
      case "EN_ATTENTE": return <span className="rounded-full bg-orange-100 px-2.5 py-1 text-xs font-bold text-orange-700">En attente</span>;
      case "VALIDE": return <span className="rounded-full bg-green-100 px-2.5 py-1 text-xs font-bold text-green-700">Validé</span>;
      case "REFUSE": return <span className="rounded-full bg-red-100 px-2.5 py-1 text-xs font-bold text-red-700">Refusé</span>;
      default: return null;
    }
  };

  return (
    <div className="overflow-hidden rounded-xl border border-gray-200 bg-white shadow-sm">
      <table className="w-full">
        <thead className="border-b border-gray-200 bg-gray-50">
          <tr>
            <th className="px-4 py-3 text-left text-xs font-semibold uppercase text-gray-600">N° Devis</th>
            <th className="px-4 py-3 text-left text-xs font-semibold uppercase text-gray-600">Client</th>
            <th className="px-4 py-3 text-left text-xs font-semibold uppercase text-gray-600">Total</th>
            <th className="px-4 py-3 text-left text-xs font-semibold uppercase text-gray-600">Statut</th>
            <th className="px-4 py-3 text-right text-xs font-semibold uppercase text-gray-600">Actions</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-gray-100">
          {devis.map((d) => (
            <tr key={d.id} className="hover:bg-gray-50">
              <td className="px-4 py-4">
                <p className="font-bold text-gray-900">{d.numero}</p>
                <p className="text-xs text-gray-500">{new Date(d.createdAt).toLocaleDateString("fr-FR")}</p>
              </td>
              <td className="px-4 py-4">
                <p className="font-medium text-gray-900">{d.client.name}</p>
                <p className="text-xs text-gray-500">{d.client.email}</p>
              </td>
              <td className="px-4 py-4 font-bold text-blue-600">{d.total.toFixed(2)} DT</td>
              <td className="px-4 py-4">{getStatutBadge(d.statut)}</td>
              <td className="px-4 py-4 text-right">
                <Link href={`/admin/devis/${d.id}`} className="text-sm font-medium text-blue-600 hover:underline">
                  Voir le document
                </Link>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
      {devis.length === 0 && <p className="p-8 text-center text-gray-500">Aucun devis pour le moment.</p>}
    </div>
  );
}