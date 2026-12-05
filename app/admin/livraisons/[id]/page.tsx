import { prisma } from "@/lib/prisma";
import { notFound } from "next/navigation";
import Link from "next/link";

type Params = { params: Promise<{ id: string }> };

export default async function LivraisonDetailPage({ params }: Params) {
  const { id } = await params;
  const commandeId = parseInt(id, 10);
  if (isNaN(commandeId)) notFound();

  const commande = await prisma.commande.findUnique({
    where: { id: commandeId },
    include: {
      client: true,
      lignes: { include: { produit: true } },
    },
  });

  if (!commande) notFound();

  return (
    <div className="space-y-6 max-w-4xl">
      {/* Fil d'Ariane */}
      <div>
        <Link href="/admin/livraisons" className="text-sm text-gray-500 hover:text-blue-600">
          ← Retour aux livraisons
        </Link>
        <h2 className="mt-2 text-2xl font-bold text-gray-900">
          Détails de la livraison
        </h2>
        <p className="mt-1 text-sm text-gray-600">Commande {commande.numero}</p>
      </div>

      {/* Statut */}
      <div className="rounded-xl border border-gray-200 bg-white p-6 shadow-sm">
        <h3 className="text-lg font-semibold text-gray-900 mb-4">Statut de la livraison</h3>
        <div className="flex items-center gap-3">
          <span className={`rounded-full px-3 py-1 text-sm font-bold ${
            commande.statut === "LIVREE" ? "bg-green-100 text-green-700" :
            commande.statut === "EXPEDIEE" ? "bg-purple-100 text-purple-700" :
            commande.statut === "EN_PREPARATION" ? "bg-blue-100 text-blue-700" :
            commande.statut === "ANNULEE" ? "bg-red-100 text-red-700" :
            "bg-orange-100 text-orange-700"
          }`}>
            {commande.statut.replace("_", " ")}
          </span>
        </div>
      </div>

      {/* Infos Client & Adresse */}
      <div className="grid gap-6 lg:grid-cols-2">
        <div className="rounded-xl border border-gray-200 bg-white p-6 shadow-sm">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">Client</h3>
          <p className="font-medium text-gray-900">{commande.client.name}</p>
          <p className="text-sm text-gray-600">{commande.client.email}</p>
          <p className="text-sm text-gray-600">Tél : {commande.client.phone || "Non renseigné"}</p>
        </div>

        <div className="rounded-xl border border-gray-200 bg-white p-6 shadow-sm">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">Adresse de livraison</h3>
          <p className="text-sm text-gray-600">{commande.adresseLivraison}</p>
          <p className="mt-4 text-sm text-gray-500">
            Date prévisionnelle :{" "}
            {commande.dateLivraisonPrevue 
              ? new Date(commande.dateLivraisonPrevue).toLocaleDateString("fr-FR") 
              : "Non définie"}
          </p>
        </div>
      </div>

      {/* Produits concernés */}
      <div className="rounded-xl border border-gray-200 bg-white p-6 shadow-sm">
        <h3 className="text-lg font-semibold text-gray-900 mb-4">Produits concernés</h3>
        <ul className="divide-y divide-gray-100">
          {commande.lignes.map((ligne) => (
            <li key={ligne.id} className="flex justify-between py-3 text-sm">
              <div>
                <p className="font-medium text-gray-900">{ligne.produit.nom}</p>
                <p className="text-xs text-gray-700">Réf: {ligne.produit.reference}</p>
              </div>
              <div className="text-right">
                <p className="text-sm text-gray-700">Quantité : {ligne.quantite}</p>
                <p className="text-sm font-medium text-gray-900">{(ligne.quantite * ligne.prixUnitaire).toFixed(2)} DT</p>
              </div>
            </li>
          ))}
        </ul>
      </div>

      {/* Frais de livraison et Total */}
      <div className="rounded-xl border border-gray-200 bg-white p-6 shadow-sm">
        <div className="flex justify-between text-sm mb-2">
          <span className="text-gray-600">Frais de livraison</span>
          <span className="text-gray-900 font-medium">{commande.fraisLivraison.toFixed(2)} DT</span>
        </div>
        <div className="flex justify-between border-t border-gray-200 pt-4 text-lg font-bold">
          <span className="text-gray-900">Total</span>
          <span className="text-blue-600">{commande.total.toFixed(2)} DT</span>
        </div>
      </div>
    </div>
  );
}