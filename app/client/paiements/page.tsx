import { getSession } from "@/lib/session";
import { prisma } from "@/lib/prisma";
import Link from "next/link";

export default async function PaiementsPage() {
  const session = await getSession();
  if (!session) return null;

  const commandes = await prisma.commande.findMany({
    where: { clientId: session.userId },
    orderBy: { createdAt: "desc" },
    include: { facture: true }
  });

  return (
    <div className="space-y-6 max-w-5xl">
      <div>
        <h2 className="text-2xl font-bold text-gray-900">Mes Paiements</h2>
        <p className="mt-1 text-sm text-gray-600">Historique de vos transactions.</p>
      </div>

      {commandes.length === 0 ? (
        <div className="rounded-xl border-2 border-dashed border-gray-200 bg-white p-12 text-center">
          <p className="text-4xl mb-2">💳</p>
          <p className="text-gray-500 mb-4">Aucun paiement enregistré.</p>
          <Link href="/client/catalogue" className="rounded-lg bg-blue-600 px-5 py-2.5 text-sm font-medium text-white hover:bg-blue-700">
            Parcourir le catalogue
          </Link>
        </div>
      ) : (
        <div className="overflow-hidden rounded-xl border border-gray-200 bg-white shadow-sm">
          <table className="w-full">
            <thead className="border-b border-gray-200 bg-gray-50">
              <tr>
                <th className="px-4 py-3 text-left text-xs font-semibold uppercase text-gray-600">Date</th>
                <th className="px-4 py-3 text-left text-xs font-semibold uppercase text-gray-600">Commande</th>
                <th className="px-4 py-3 text-left text-xs font-semibold uppercase text-gray-600">Montant</th>
                <th className="px-4 py-3 text-left text-xs font-semibold uppercase text-gray-600">Statut</th>
                <th className="px-4 py-3 text-right text-xs font-semibold uppercase text-gray-600">Facture</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {commandes.map((cmd) => (
                <tr key={cmd.id} className="hover:bg-gray-50">
                  <td className="px-4 py-4 text-sm text-gray-700">
                    {new Date(cmd.createdAt).toLocaleDateString("fr-FR")}
                  </td>
                  <td className="px-4 py-4 font-bold text-gray-900">{cmd.numero}</td>
                  <td className="px-4 py-4 font-bold text-blue-600">{cmd.total.toFixed(2)} DT</td>
                  <td className="px-4 py-4">
                    <span className="rounded-full bg-green-100 px-3 py-1 text-xs font-bold text-green-700">
                      Payé
                    </span>
                  </td>
                  <td className="px-4 py-4 text-right">
                    {cmd.facture ? (
                      <Link href={`/client/factures/${cmd.facture.id}`} className="text-sm font-medium text-blue-600 hover:underline">
                        Voir la facture
                      </Link>
                    ) : (
                      <span className="text-xs text-gray-400">En attente</span>
                    )}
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