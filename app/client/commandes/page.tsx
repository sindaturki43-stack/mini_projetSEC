import { getSession } from "@/lib/session";
import { prisma } from "@/lib/prisma";
import Link from "next/link";

export default async function ClientCommandesPage() {
  const session = await getSession();
  if (!session) return null;

  // On récupère les commandes du client connecté, avec le détail des articles
  const commandes = await prisma.commande.findMany({
    where: { clientId: session.userId },
    orderBy: { createdAt: "desc" },
    include: {
      lignes: {
        include: {
          produit: { select: { nom: true, reference: true } }
        }
      }
    }
  });

  return (
    <div className="space-y-6 max-w-5xl">
      <div>
        <h2 className="text-2xl font-bold text-gray-900">Mes Commandes</h2>
        <p className="mt-1 text-sm text-gray-600">
          Consultez l'historique de vos achats et suivez leur état.
        </p>
      </div>

      {commandes.length === 0 ? (
        <div className="rounded-xl border-2 border-dashed border-gray-200 bg-white p-12 text-center">
          <p className="text-4xl mb-2">🛒</p>
          <p className="text-gray-500 mb-4">Vous n'avez pas encore passé de commande.</p>
          <Link href="/client/catalogue" className="rounded-lg bg-blue-600 px-5 py-2.5 text-sm font-medium text-white hover:bg-blue-700">
            Parcourir le catalogue
          </Link>
        </div>
      ) : (
        <div className="space-y-4">
          {commandes.map((cmd) => (
            <div key={cmd.id} className="rounded-xl border border-gray-200 bg-white p-6 shadow-sm">
              {/* En-tête de la commande */}
              <div className="flex flex-col gap-4 border-b border-gray-100 pb-4 sm:flex-row sm:items-center sm:justify-between">
                <div>
                  <p className="font-bold text-gray-900">Commande {cmd.numero}</p>
                  <p className="text-sm text-gray-500">
                    Passée le {new Date(cmd.createdAt).toLocaleDateString("fr-FR")}
                  </p>
                  {/*   LA DATE PRÉVISIONNELLE ICI */}
                  {cmd.dateLivraisonPrevue && (
                    <p className="text-sm text-green-700 font-medium mt-1">
                      Livraison prévue le {new Date(cmd.dateLivraisonPrevue).toLocaleDateString("fr-FR")}
                    </p>
                  )}
                </div>
                <div className="flex items-center gap-4">
                  <div className="text-right">
                    <p className="text-sm text-gray-500">Total</p>
                    <p className="text-lg font-bold text-blue-600">{cmd.total.toFixed(2)} DT</p>
                  </div>
                  {/* Statut de la commande */}
                  <span className={`rounded-full px-3 py-1 text-xs font-bold ${
                    cmd.statut === "LIVREE" ? "bg-green-100 text-green-700" :
                    cmd.statut === "ANNULEE" ? "bg-red-100 text-red-700" :
                    cmd.statut === "EXPEDIEE" ? "bg-purple-100 text-purple-700" :
                    "bg-orange-100 text-orange-700"
                  }`}>
                    {cmd.statut.replace("_", " ")}
                  </span>
                </div>
              </div>

              {/* Détail des produits */}
              <div className="mt-4">
                <h3 className="text-sm font-semibold text-gray-900 mb-2">Articles commandés</h3>
                <ul className="divide-y divide-gray-100">
                  {cmd.lignes.map((ligne) => (
                    <li key={ligne.id} className="flex justify-between py-2 text-sm">
                      <div>
                        <span className="font-medium text-gray-900">{ligne.produit.nom}</span>
                        <span className="text-gray-500"> (Réf: {ligne.produit.reference})</span>
                      </div>
                      <div className="text-right">
                        <span className="text-gray-500">x{ligne.quantite}</span>
                        <span className="ml-4 font-medium text-gray-900">{(ligne.quantite * ligne.prixUnitaire).toFixed(2)} DT</span>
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