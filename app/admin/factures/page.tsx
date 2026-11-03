import { prisma } from "@/lib/prisma";
import FacturesTable from "@/components/admin/FacturesTable";

export default async function FacturesPage() {
  const factures = await prisma.facture.findMany({
    orderBy: { createdAt: "desc" },
    include: { client: { select: { name: true } } }
  });

  // On récupère aussi les commandes qui n'ont pas encore de facture
  const commandesSansFacture = await prisma.commande.findMany({
    where: { facture: null, statut: "LIVREE" }, // Seulement les commandes livrées
    include: { client: { select: { name: true } } }
  });

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold text-gray-900">Gestion des factures</h2>
        <p className="mt-1 text-sm text-gray-600">Générez et consultez les factures définitives.</p>
      </div>

      <FacturesTable factures={factures} commandesSansFacture={commandesSansFacture} />
    </div>
  );
}