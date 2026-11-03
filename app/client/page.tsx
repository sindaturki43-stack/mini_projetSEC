import Link from "next/link";
import { getSession } from "@/lib/session";
import { prisma } from "@/lib/prisma";

export default async function ClientDashboardPage() {
  const session = await getSession();
  if (!session) return null;

  const user = await prisma.user.findUnique({
    where: { id: session.userId },
    select: { name: true },
  });

  // 📊 Récupération des vraies statistiques
  const [
    nbCommandes,
    nbDevis,
    nbFactures,
  ] = await Promise.all([
    prisma.commande.count({ where: { clientId: session.userId } }),
    prisma.devis.count({ where: { clientId: session.userId } }),
    prisma.facture.count({ where: { clientId: session.userId } }),
  ]);

  // 🔔 Calcul du nombre de notifications (total des actions récentes)
  const nbNotifications = nbCommandes + nbDevis + nbFactures;

  return (
    <div className="space-y-8">
      <div>
        <h2 className="text-2xl font-bold text-gray-900">Tableau de bord</h2>
        <p className="mt-1 text-sm text-gray-600">
          Bienvenue {user?.name}, voici votre résumé.
        </p>
      </div>

      {/* Statistiques */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <Link href="/client/commandes" className="rounded-xl border border-gray-200 bg-white p-5 shadow-sm transition hover:border-blue-500">
          <div className="flex items-center justify-between">
            <p className="text-sm font-medium text-gray-600">Commandes</p>
            <span className="rounded-lg bg-blue-50 px-2 py-1 text-lg text-blue-700">📦</span>
          </div>
          <p className="mt-2 text-3xl font-bold text-gray-900">{nbCommandes}</p>
        </Link>

        <Link href="/client/devis" className="rounded-xl border border-gray-200 bg-white p-5 shadow-sm transition hover:border-blue-500">
          <div className="flex items-center justify-between">
            <p className="text-sm font-medium text-gray-600">Devis</p>
            <span className="rounded-lg bg-orange-50 px-2 py-1 text-lg text-orange-700">📄</span>
          </div>
          <p className="mt-2 text-3xl font-bold text-gray-900">{nbDevis}</p>
        </Link>

        <Link href="/client/factures" className="rounded-xl border border-gray-200 bg-white p-5 shadow-sm transition hover:border-blue-500">
          <div className="flex items-center justify-between">
            <p className="text-sm font-medium text-gray-600">Factures</p>
            <span className="rounded-lg bg-green-50 px-2 py-1 text-lg text-green-700">🧾</span>
          </div>
          <p className="mt-2 text-3xl font-bold text-gray-900">{nbFactures}</p>
        </Link>

        {/* 👇 CARTE NOTIFICATIONS DYNAMIQUE */}
        <Link href="/client/notifications" className="rounded-xl border border-gray-200 bg-white p-5 shadow-sm transition hover:border-blue-500">
          <div className="flex items-center justify-between">
            <p className="text-sm font-medium text-gray-600">Notifications</p>
            <span className="rounded-lg bg-purple-50 px-2 py-1 text-lg text-purple-700">🔔</span>
          </div>
          <p className="mt-2 text-3xl font-bold text-gray-900">{nbNotifications}</p>
        </Link>
      </div>

      {/* Actions rapides */}
      <div className="grid gap-6 lg:grid-cols-2">
        <div className="rounded-xl border border-gray-200 bg-white p-6 shadow-sm">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">Actions rapides</h3>
          <div className="space-y-3">
            <Link href="/client/catalogue" className="block rounded-lg border border-gray-200 p-3 text-sm font-medium text-gray-700 hover:bg-gray-50">🛍️ Parcourir le catalogue</Link>
            <Link href="/client/panier" className="block rounded-lg border border-gray-200 p-3 text-sm font-medium text-gray-700 hover:bg-gray-50">🛒 Voir mon panier</Link>
            <Link href="/client/profil" className="block rounded-lg border border-gray-200 p-3 text-sm font-medium text-gray-700 hover:bg-gray-50">👤 Mettre à jour mon profil</Link>
          </div>
        </div>
        
        <div className="rounded-xl border border-gray-200 bg-white p-6 shadow-sm flex flex-col justify-center items-center text-center bg-blue-50">
          <p className="text-4xl mb-3">🛍️</p>
          <h3 className="font-semibold text-gray-900">Besoin d'un devis ?</h3>
          <p className="mt-2 text-sm text-gray-600 mb-4">Sélectionnez des produits et générez votre devis.</p>
          <Link href="/client/catalogue" className="rounded-lg bg-blue-600 px-5 py-2.5 text-sm font-medium text-white hover:bg-blue-700 w-full">Voir le catalogue</Link>
        </div>
      </div>
    </div>
  );
}