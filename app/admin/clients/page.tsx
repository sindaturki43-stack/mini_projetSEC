import { prisma } from "@/lib/prisma";
import ClientsTable from "@/components/admin/ClientsTable";

export default async function ClientsPage() {
  const clients = await prisma.user.findMany({
    where: { role: "CLIENT" },
    orderBy: { createdAt: "desc" },
  });

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold text-gray-900">Gestion des clients</h2>
        <p className="mt-1 text-sm text-gray-600">
          {clients.length} client(s) enregistré(s) sur la plateforme.
        </p>
      </div>

      <ClientsTable clients={clients} />
    </div>
  );
}