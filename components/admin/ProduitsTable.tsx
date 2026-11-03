"use client";
import Link from "next/link";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { useState } from "react";

type Produit = {
  id: number;
  nom: string;
  reference: string;
  code: string | null;
  prix: number | null;
  image: string | null;
  couleurs: string | null;
  dimensions: string | null;
  disponible: boolean;
  actif: boolean;
  createdAt: Date | string;
};

export default function ProduitsTable({ produits }: { produits: Produit[] }) {
  const router = useRouter();
  const [loadingId, setLoadingId] = useState<number | null>(null);

  async function supprimer(id: number, nom: string) {
    if (!confirm(`Supprimer le produit "${nom}" ?`)) return;

    setLoadingId(id);
    const res = await fetch(`/api/produits/${id}`, { method: "DELETE" });
    setLoadingId(null);

    if (res.ok) {
      router.refresh();
    } else {
      alert("Erreur lors de la suppression");
    }
  }

  if (produits.length === 0) {
    return (
      <div className="rounded-xl border-2 border-dashed border-gray-200 bg-white p-12 text-center">
        <p className="text-4xl">📦</p>
        <p className="mt-3 text-gray-600">Aucun produit pour le moment.</p>
        <Link
          href="/admin/produits/nouveau"
          className="mt-4 inline-block rounded-lg bg-blue-600 px-5 py-2.5 text-sm font-medium text-white hover:bg-blue-700"
        >
          + Ajouter le premier produit
        </Link>
      </div>
    );
  }

  return (
    <div className="overflow-hidden rounded-xl border border-gray-200 bg-white shadow-sm">
      <table className="w-full">
        <thead className="border-b border-gray-200 bg-gray-50">
          <tr>
            <th className="px-4 py-3 text-left text-xs font-semibold uppercase text-gray-600">
              Image
            </th>
            <th className="px-4 py-3 text-left text-xs font-semibold uppercase text-gray-600">
              Produit
            </th>
            <th className="px-4 py-3 text-left text-xs font-semibold uppercase text-gray-600">
              Référence
            </th>
            <th className="px-4 py-3 text-left text-xs font-semibold uppercase text-gray-600">
              Prix
            </th>
            <th className="px-4 py-3 text-left text-xs font-semibold uppercase text-gray-600">
              Statut
            </th>
            <th className="px-4 py-3 text-right text-xs font-semibold uppercase text-gray-600">
              Actions
            </th>
          </tr>
        </thead>
        <tbody className="divide-y divide-gray-100">
          {produits.map((p) => (
            <tr key={p.id} className="hover:bg-gray-50">
              <td className="px-4 py-3">
                {p.image ? (
                  <div className="relative h-12 w-12 overflow-hidden rounded-lg bg-gray-100">
                    <Image
                      src={p.image}
                      alt={p.nom}
                      fill
                      className="object-cover"
                    />
                  </div>
                ) : (
                  <div className="flex h-12 w-12 items-center justify-center rounded-lg bg-gray-100 text-xl">
                    📦
                  </div>
                )}
              </td>
              <td className="px-4 py-3">
                <p className="font-medium text-gray-900">{p.nom}</p>
                {p.code && (
                  <p className="text-xs text-gray-500">Code : {p.code}</p>
                )}
              </td>
              <td className="px-4 py-3 text-sm text-gray-700">
                {p.reference}
              </td>
              <td className="px-4 py-3 text-sm text-gray-700">
                {p.prix != null ? `${p.prix.toFixed(2)} DT` : "À confirmer"}
              </td>
              <td className="px-4 py-3">
                <div className="flex flex-wrap gap-1">
                  {p.actif ? (
                    <span className="rounded-full bg-green-50 px-2 py-0.5 text-xs font-medium text-green-700">
                      Actif
                    </span>
                  ) : (
                    <span className="rounded-full bg-gray-100 px-2 py-0.5 text-xs font-medium text-gray-600">
                      Inactif
                    </span>
                  )}
                  {p.disponible ? (
                    <span className="rounded-full bg-blue-50 px-2 py-0.5 text-xs font-medium text-blue-700">
                      Dispo
                    </span>
                  ) : (
                    <span className="rounded-full bg-red-50 px-2 py-0.5 text-xs font-medium text-red-700">
                      Rupture
                    </span>
                  )}
                </div>
              </td>
              <td className="px-4 py-3 text-right">
                <div className="flex justify-end gap-2">
                  <Link
                    href={`/admin/produits/${p.id}`}
                    className="rounded-lg border border-gray-200 px-3 py-1.5 text-xs font-medium text-gray-700 hover:border-blue-500 hover:text-blue-600"
                  >
                    Modifier
                  </Link>
                  <button
                    onClick={() => supprimer(p.id, p.nom)}
                    disabled={loadingId === p.id}
                    className="rounded-lg border border-red-200 px-3 py-1.5 text-xs font-medium text-red-600 hover:bg-red-50 disabled:opacity-50"
                  >
                    {loadingId === p.id ? "..." : "Supprimer"}
                  </button>
                </div>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}