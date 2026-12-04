import Link from "next/link";
import { notFound } from "next/navigation";
import { prisma } from "@/lib/prisma";

type Params = { params: Promise<{ id: string }> };

export default async function ClientDetailPage({ params }: Params) {
  const { id } = await params;
  const clientId = parseInt(id, 10);
  if (isNaN(clientId)) notFound();

  // On récupère le client, sans jamais sélectionner le mot de passe
  const client = await prisma.user.findUnique({
    where: { id: clientId },
    select: {
      id: true,
      name: true,
      email: true,
      phone: true,
      address: true,
      birthDate: true,
      cin: true,
      role: true,
      createdAt: true,
    },
  });

  if (!client) notFound();

  return (
    <div className="space-y-6 max-w-4xl">
      {/* Bouton retour et titre */}g
      <div>
        <Link href="/admin/clients" className="text-sm text-gray-500 hover:text-blue-600">
          ← Retour aux clients
        </Link>
        <h2 className="mt-2 text-2xl font-bold text-gray-900">Fiche client</h2>
      </div>

      {/* Carte d'identité du client */}
      <div className="rounded-xl border border-gray-200 bg-white p-8 shadow-sm">
        <div className="flex items-center gap-6 border-b border-gray-100 pb-6">
          <div className="flex h-20 w-20 items-center justify-center rounded-full bg-blue-100 text-3xl font-bold text-blue-700">
            {client.name.charAt(0).toUpperCase()}
          </div>
          <div>
            <h3 className="text-2xl font-bold text-gray-900">{client.name}</h3>
            <p className="text-gray-500">{client.email}</p>
            <span className="mt-2 inline-block rounded-full bg-gray-100 px-3 py-1 text-xs font-medium text-gray-600">
              Client #{client.id}
            </span>
          </div>
        </div>

        {/* Grille d'informations */}
        <div className="mt-6 grid gap-6 sm:grid-cols-2">
          <div>
            <p className="text-sm font-medium text-gray-500">Téléphone</p>
            <p className="mt-1 text-base text-gray-900">{client.phone || "Non renseigné"}</p>
          </div>
          <div>
            <p className="text-sm font-medium text-gray-500">CIN (Carte d'identité)</p>
            <p className="mt-1 text-base text-gray-900">{client.cin || "Non renseigné"}</p>
          </div>
          <div>
            <p className="text-sm font-medium text-gray-500">Date de naissance</p>
            <p className="mt-1 text-base text-gray-900">
              {client.birthDate ? new Date(client.birthDate).toLocaleDateString("fr-FR") : "Non renseignée"}
            </p>
          </div>
          <div>
            <p className="text-sm font-medium text-gray-500">Date d'inscription</p>
            <p className="mt-1 text-base text-gray-900">
              {new Date(client.createdAt).toLocaleDateString("fr-FR")}
            </p>
          </div>
          <div className="sm:col-span-2">
            <p className="text-sm font-medium text-gray-500">Adresse</p>
            <p className="mt-1 text-base text-gray-900">{client.address || "Non renseignée"}</p>
          </div>
        </div>
      </div>
    </div>
  );
}