import { prisma } from "@/lib/prisma";
import DevisTable from "@/components/admin/DevisTable";

export default async function DevisPage() {
  const devis = await prisma.devis.findMany({
    orderBy: { createdAt: "desc" },
    include: {
      client: { select: { name: true, email: true } },
      lignes: { include: { produit: { select: { nom: true, reference: true } } } }
    }
  });

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold text-gray-900">Devis / Pro forma</h2>
        <p className="mt-1 text-sm text-gray-600">
          Gérez les demandes de devis de vos clients.
        </p>
      </div>

      <DevisTable devis={devis} />
    </div>
  );
}