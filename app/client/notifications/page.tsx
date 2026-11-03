import { getSession } from "@/lib/session";
import { prisma } from "@/lib/prisma";
import Link from "next/link";

export default async function NotificationsPage() {
  const session = await getSession();
  if (!session) return null;

  // Récupérer les événements récents du client
  const [commandes, devis, factures] = await Promise.all([
    prisma.commande.findMany({
      where: { clientId: session.userId },
      orderBy: { createdAt: "desc" },
      take: 5,
    }),
    prisma.devis.findMany({
      where: { clientId: session.userId },
      orderBy: { createdAt: "desc" },
      take: 5,
    }),
    prisma.facture.findMany({
      where: { clientId: session.userId },
      orderBy: { createdAt: "desc" },
      take: 5,
    }),
  ]);

  // Construire la liste des notifications
  const notifications = [
    ...commandes.map((cmd) => ({
      id: `cmd-${cmd.id}`,
      type: "commande",
      title: `Commande ${cmd.numero}`,
      message: `Votre commande a été enregistrée. Statut actuel : ${cmd.statut.replace("_", " ")}.`,
      date: cmd.createdAt,
      icon: "📦",
      color: "bg-blue-100 text-blue-700",
      link: `/client/commandes`,
    })),
    ...devis.map((d) => ({
      id: `dev-${d.id}`,
      type: "devis",
      title: `Facture Pro forma ${d.numero}`,
      message: `Votre devis a été généré. Montant estimé : ${d.total.toFixed(2)} DT.`,
      date: d.createdAt,
      icon: "📄",
      color: "bg-orange-100 text-orange-700",
      link: `/client/devis/${d.id}`,
    })),
    ...factures.map((f) => ({
      id: `fac-${f.id}`,
      type: "facture",
      title: `Facture définitive ${f.numero}`,
      message: `Votre facture définitive est disponible. Montant : ${f.total.toFixed(2)} DT.`,
      date: f.createdAt,
      icon: "🧾",
      color: "bg-green-100 text-green-700",
      link: `/client/factures/${f.id}`,
    })),
  ].sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());

  return (
    <div className="space-y-6 max-w-4xl">
      <div>
        <h2 className="text-2xl font-bold text-gray-900">Notifications</h2>
        <p className="mt-1 text-sm text-gray-600">
          Suivez l'état de vos commandes, devis et factures.
        </p>
      </div>

      {notifications.length === 0 ? (
        <div className="rounded-xl border-2 border-dashed border-gray-200 bg-white p-12 text-center">
          <p className="text-4xl mb-2">🔔</p>
          <p className="text-gray-500 mb-4">Aucune notification pour le moment.</p>
          <Link href="/client/catalogue" className="rounded-lg bg-blue-600 px-5 py-2.5 text-sm font-medium text-white hover:bg-blue-700">
            Parcourir le catalogue
          </Link>
        </div>
      ) : (
        <div className="space-y-3">
          {notifications.map((notif) => (
            <Link
              key={notif.id}
              href={notif.link}
              className="flex items-start gap-4 rounded-xl border border-gray-200 bg-white p-4 shadow-sm transition hover:border-blue-500 hover:shadow-md"
            >
              <div className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-lg text-lg ${notif.color}`}>
                {notif.icon}
              </div>
              <div className="flex-1">
                <p className="font-semibold text-gray-900">{notif.title}</p>
                <p className="mt-1 text-sm text-gray-600">{notif.message}</p>
                <p className="mt-1 text-xs text-gray-400">
                  {new Date(notif.date).toLocaleDateString("fr-FR", { 
                    day: "numeric", 
                    month: "long", 
                    year: "numeric",
                    hour: "2-digit",
                    minute: "2-digit"
                  })}
                </p>
              </div>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}