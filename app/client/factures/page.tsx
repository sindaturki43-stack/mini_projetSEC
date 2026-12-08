
import { getSession } from "@/lib/session";
import { prisma } from "@/lib/prisma";
import Link from "next/link";
export const dynamic = 'force-dynamic';
export default async function ClientFacturesPage() {
  const session = await getSession();
  if (!session) return null;

  // Récupère les factures du client connecté
  const factures = await prisma.facture.findMany({
    where: { clientId: session.userId },
    orderBy: { createdAt: "desc" },
    include: {
      commande: {
        include: {
          lignes: {
            include: { produit: { select: { nom: true, reference: true } } }
          }
        }
      }
    }
  });

  return (
    <div className="space-y-6 max-w-5xl">
      <div>
        <h2 className="text-2xl font-bold text-gray-900">Mes Factures</h2>
        <p className="mt-1 text-sm text-gray-600">
          Consultez et téléchargez vos factures définitives.
        </p>
      </div>

      {factures.length === 0 ? (
        <div className="rounded-xl border-2 border-dashed border-gray-200 bg-white p-12 text-center">
          <p className="text-4xl mb-2">🧾</p>
          <p className="text-gray-500 mb-4">Aucune facture définitive disponible pour le moment.</p>
          <Link href="/client/commandes" className="rounded-lg bg-blue-600 px-5 py-2.5 text-sm font-medium text-white hover:bg-blue-700">
            Voir mes commandes
          </Link>
        </div>
      ) : (
        <div className="space-y-4">
          {factures.map((f) => (
            <div key={f.id} className="rounded-xl border border-gray-200 bg-white p-6 shadow-sm">
              <div className="flex flex-col gap-4 border-b border-gray-100 pb-4 sm:flex-row sm:items-center sm:justify-between">
                <div>
                  <p className="font-bold text-gray-900">Facture {f.numero}</p>
                  <p className="text-sm text-gray-500">
                    Émise le {new Date(f.createdAt).toLocaleDateString("fr-FR")}
                  </p>
                  <p className="text-xs text-gray-400 mt-1">Commande : {f.commande.numero}</p>
                </div>
                <div className="flex items-center gap-4">
                  <div className="text-right">
                    <p className="text-sm text-gray-500">Total TTC</p>
                    <p className="text-lg font-bold text-blue-600">{f.total.toFixed(2)} DT</p>
                  </div>
                  <span className={`rounded-full px-3 py-1 text-xs font-bold ${
                    f.statut === "PAYEE" ? "bg-green-100 text-green-700" : "bg-orange-100 text-orange-700"
                  }`}>
                    {f.statut}
                  </span> 
                  <Link 
                    href={`/client/factures/${f.id}`} 
                    className="rounded-lg bg-blue-600 px-4 py-2 text-sm font-medium text-white hover:bg-blue-700 transition"
                  >
                    📄 Voir / Télécharger PDF
                  </Link>
                </div>
              </div>

              {/* Aperçu des articles */}
              <div className="mt-4">
                <ul className="divide-y divide-gray-100 text-sm">
                  {f.commande.lignes.map((ligne) => (
                    <li key={ligne.id} className="flex justify-between py-2">
                      <div>
                        <span className="font-medium text-gray-900">{ligne.produit.nom}</span>
                        <span className="text-gray-500"> (Réf: {ligne.produit.reference})</span>
                      </div>
                      <div className="text-right">
                        <span className="text-gray-500">x{ligne.quantite}</span>
                        <span className="ml-4 font-semibold text-gray-900">{(ligne.quantite * ligne.prixUnitaire).toFixed(2)} DT</span>
                      </div>
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}