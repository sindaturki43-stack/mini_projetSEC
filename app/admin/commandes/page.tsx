import { prisma } from "@/lib/prisma";
import CommandesTable from "@/components/admin/CommandesTable";

export default async function CommandesPage() {
  const commandes = await prisma.commande.findMany({
    orderBy: { createdAt: "desc" },
    include: {
      client: { select: { name: true, email: true } },
      lignes: { include: { produit: { select: { nom: true } } } }
    }
  });

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold text-gray-900">Gestion des commandes</h2>
        <p className="mt-1 text-sm text-gray-600">
          Suivez et gérez les commandes de vos clients.
        </p>
      </div>

      <CommandesTable commandes={commandes} />
    </div>
  );
}