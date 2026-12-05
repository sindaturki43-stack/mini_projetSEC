"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";

type Commande = {
  id: number;
  numero: string;
  statut: string;
  adresseLivraison: string;
  fraisLivraison: number;
  dateLivraisonPrevue: Date | null;
  client: { name: string; phone: string | null };
  lignes: { quantite: number; produit: { nom: string } }[];
};

export default function LivraisonsTable({ 
  commandes, 
  mode 
}: { 
  commandes: Commande[], 
  mode: "en_cours" | "historique" 
}) {
  const router = useRouter();
  const [loadingId, setLoadingId] = useState<number | null>(null);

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

  // Badge de statut
  const getStatutBadge = (statut: string) => {
    switch (statut) {
      case "EN_ATTENTE": return <span className="rounded-full bg-orange-100 px-2 py-1 text-xs font-bold text-orange-700">À préparer</span>;
      case "EN_PREPARATION": return <span className="rounded-full bg-blue-100 px-2 py-1 text-xs font-bold text-blue-700">En préparation</span>;
      case "EXPEDIEE": return <span className="rounded-full bg-purple-100 px-2 py-1 text-xs font-bold text-purple-700">En cours de livraison</span>;
      case "LIVREE": return <span className="rounded-full bg-green-100 px-2 py-1 text-xs font-bold text-green-700">Livrée</span>;
      case "ANNULEE": return <span className="rounded-full bg-red-100 px-2 py-1 text-xs font-bold text-red-700">Annulée</span>;
      default: return null;
    }
  };

  return (
    <div className="overflow-hidden rounded-xl border border-gray-200 bg-white shadow-sm">
      {commandes.length === 0 ? (
        <div className="p-12 text-center">
          <p className="text-4xl mb-2">{mode === "en_cours" ? "🚚" : "📜"}</p>
          <p className="text-gray-500">
            {mode === "en_cours" ? "Aucune livraison en cours." : "Aucun historique de livraison."}
          </p>
        </div>
      ) : (
        <table className="w-full">
          <thead className="border-b border-gray-200 bg-gray-50">
            <tr>
              <th className="px-4 py-3 text-left text-xs font-semibold uppercase text-gray-600">Commande</th>
              <th className="px-4 py-3 text-left text-xs font-semibold uppercase text-gray-600">Client & Adresse</th>
              {/* 👇 NOUVELLE COLONNE */}
              <th className="px-4 py-3 text-left text-xs font-semibold uppercase text-gray-600">Date prévue</th>
              <th className="px-4 py-3 text-left text-xs font-semibold uppercase text-gray-600">Statut</th>
              <th className="px-4 py-3 text-right text-xs font-semibold uppercase text-gray-600">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-100">
            {commandes.map((cmd) => (
              <tr key={cmd.id} className="hover:bg-gray-50">
                <td className="px-4 py-4">
                  <p className="font-bold text-gray-900">{cmd.numero}</p>
                  <p className="text-xs text-gray-500">{cmd.lignes.length} article(s)</p>
                </td>
                <td className="px-4 py-4">
                  <p className="font-medium text-gray-900">{cmd.client.name}</p>
                  <p className="text-sm text-gray-600">{cmd.adresseLivraison}</p>
                  <p className="text-xs text-gray-500">Tél: {cmd.client.phone || "Non renseigné"}</p>
                </td>
                {/* 👇 NOUVELLE CELLULE POUR LA DATE */}
                <td className="px-4 py-4 text-sm text-gray-700">
                  {cmd.dateLivraisonPrevue 
                    ? new Date(cmd.dateLivraisonPrevue).toLocaleDateString("fr-FR") 
                    : "Non définie"}
                </td>
                <td className="px-4 py-4">{getStatutBadge(cmd.statut)}</td>
                <td className="px-4 py-4 text-right">
                  <div className="flex flex-col items-end gap-2">
                    
                    {/* 👇 BOUTON DÉTAILS (toujours visible) */}
                    <Link 
                      href={`/admin/livraisons/${cmd.id}`}
                      className="rounded-lg border border-gray-200 px-3 py-1.5 text-xs font-medium text-gray-700 hover:border-blue-500 hover:text-blue-600"
                    >
                      Détails
                    </Link>

                    {/* Boutons d'action (uniquement pour les livraisons en cours) */}
                    {mode === "en_cours" && (
                      <>
                        {cmd.statut === "EN_ATTENTE" && (
                          <button 
                            onClick={() => changerStatut(cmd.id, "EN_PREPARATION")} 
                            disabled={loadingId === cmd.id} 
                            className="text-xs font-medium text-blue-600 hover:underline"
                          >
                            Marquer en préparation
                          </button>
                        )}
                        {cmd.statut === "EN_PREPARATION" && (
                          <button 
                            onClick={() => changerStatut(cmd.id, "EXPEDIEE")} 
                            disabled={loadingId === cmd.id} 
                            className="text-xs font-medium text-purple-600 hover:underline"
                          >
                            Marquer comme expédiée
                          </button>
                        )}
                        {cmd.statut === "EXPEDIEE" && (
                          <button 
                            onClick={() => changerStatut(cmd.id, "LIVREE")} 
                            disabled={loadingId === cmd.id} 
                            className="text-xs font-bold text-green-600 hover:underline"
                          >
                            ✓ Confirmer la livraison
                          </button>
                        )}
                      </>
                    )}
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </div>
  );
}