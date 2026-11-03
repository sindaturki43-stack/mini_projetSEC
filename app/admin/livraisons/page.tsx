import { prisma } from "@/lib/prisma";
import LivraisonsTable from "@/components/admin/LivraisonsTable";

export default async function LivraisonsPage() {
  const toutesCommandes = await prisma.commande.findMany({
    orderBy: { createdAt: "desc" },
    include: {
      client: { select: { name: true, phone: true, address: true } },
      lignes: { include: { produit: { select: { nom: true } } } }
    }
  });

  const enCours = toutesCommandes.filter(cmd => 
    ["EN_ATTENTE", "EN_PREPARATION", "EXPEDIEE"].includes(cmd.statut)
  );
  
  const historique = toutesCommandes.filter(cmd => 
    ["LIVREE", "ANNULEE"].includes(cmd.statut)
  );

  return (
    <div className="space-y-8">
      <div>
        <h2 className="text-2xl font-bold text-gray-900">Gestion des livraisons</h2>
        <p className="mt-1 text-sm text-gray-600">
          Suivez l'acheminement de vos commandes clients.
        </p>
      </div>

      <div>
        <h3 className="mb-4 text-lg font-semibold text-gray-900">🚚 Livraisons en cours</h3>
        <LivraisonsTable commandes={enCours} mode="en_cours" />
      </div>

      <div>
        <h3 className="mb-4 text-lg font-semibold text-gray-900">📜 Historique des livraisons</h3>
        <LivraisonsTable commandes={historique} mode="historique" />
      </div>
    </div>
  );
}