import Link from "next/link";
import { prisma } from "@/lib/prisma";

export default async function AdminDashboardPage() {
  // 📊 Récupération des VRAIES données depuis la base
  const [
    nbProduits,
    nbProduitsActifs,
    nbCategories,
    nbClients,
    nbAdmins,
    produitsRecents,
    produitsEnRupture,
    chiffreAffaires,
    nbCommandes,
  ] = await Promise.all([
    prisma.produit.count(),
    prisma.produit.count({ where: { actif: true } }),
    prisma.categorie.count(),
    prisma.user.count({ where: { role: "CLIENT" } }),
    prisma.user.count({ where: { role: "ADMIN" } }),
    prisma.produit.findMany({
      take: 5,
      orderBy: { createdAt: "desc" },
      select: { id: true, nom: true, reference: true, prix: true, createdAt: true },
    }),
    prisma.produit.count({ where: { stock: 0 } }),
    // 👇 Calcul du chiffre d'affaires (somme de toutes les commandes non annulées)
    prisma.commande.aggregate({
      _sum: { total: true },
      where: { statut: { not: "ANNULEE" } },
    }),
    prisma.commande.count(),
  ]);

  // 👇 Récupérer le total du chiffre d'affaires
  const totalCA = chiffreAffaires._sum.total || 0;

  const stats = [
    {
      label: "Produits au catalogue",
      value: nbProduits,
      sub: `${nbProduitsActifs} actif${nbProduitsActifs > 1 ? "s" : ""}`,
      icon: "📦",
      color: "bg-blue-50 text-blue-700",
    },
    {
      label: "Catégories",
      value: nbCategories,
      sub: "Familles de produits",
      icon: "🏷️",
      color: "bg-orange-50 text-orange-700",
    },
    {
      label: "Clients enregistrés",
      value: nbClients,
      sub: `${nbAdmins} admin${nbAdmins > 1 ? "s" : ""}`,
      icon: "👥",
      color: "bg-green-50 text-green-700",
    },
    {
      label: "Commandes",
      value: nbCommandes,
      sub: "Total des commandes",
      icon: "🛒",
      color: "bg-purple-50 text-purple-700",
    },
  ];

  const modules = [
    { href: "/admin/produits", label: "Catalogue des produits", desc: "Ajouter, modifier, supprimer", icon: "📦" },
    { href: "/admin/categories", label: "Gérer les catégories", desc: "Organiser le catalogue", icon: "🏷️" },
    { href: "/admin/stocks", label: "Gérer le stock", desc: "Entrées et sorties", icon: "📥" },
    { href: "/admin/clients", label: "Gérer les clients", desc: "Comptes et historique", icon: "👥" },
    { href: "/admin/commandes", label: "Gérer les commandes", desc: "Suivi et préparation", icon: "🛒" },
    { href: "/admin/devis", label: "Devis / Pro forma", desc: "Documents commerciaux", icon: "📄" },
    { href: "/admin/factures", label: "Gérer les factures", desc: "Factures définitives", icon: "🧾" },
    { href: "/admin/livraisons", label: "Gérer les livraisons", desc: "Adresses et suivi", icon: "🚚" },
    { href: "/admin/statistiques", label: "Statistiques", desc: "Rapports et analyses", icon: "📈" },
  ];

  return (
    <div className="space-y-8">
      <div>
        <h2 className="text-2xl font-bold text-gray-900">Tableau de bord</h2>
        <p className="mt-1 text-sm text-gray-600">
          Vue d'ensemble de l'activité de la Société Ennajeh de Commerce.
        </p>
      </div>

      {/* Statistiques */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {stats.map((s) => (
          <div key={s.label} className="rounded-xl border border-gray-200 bg-white p-5 shadow-sm">
            <div className="flex items-center justify-between">
              <p className="text-sm font-medium text-gray-600">{s.label}</p>
              <span className={`rounded-lg px-2 py-1 text-lg ${s.color}`}>{s.icon}</span>
            </div>
            <p className="mt-2 text-3xl font-bold text-gray-900">{s.value}</p>
            <p className="mt-1 text-xs text-gray-500">{s.sub}</p>
          </div>
        ))}
      </div>

      {/* Alerte Stock bas */}
      {produitsEnRupture > 0 && (
        <div className="rounded-xl border border-red-200 bg-red-50 p-4 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <span className="text-2xl">⚠️</span>
            <div>
              <p className="font-semibold text-red-800">Attention : Rupture de stock</p>
              <p className="text-sm text-red-600">{produitsEnRupture} produit(s) n'ont plus de stock.</p>
            </div>
          </div>
          <Link href="/admin/stocks" className="rounded-lg bg-red-600 px-4 py-2 text-sm font-medium text-white hover:bg-red-700">
            Voir les stocks
          </Link>
        </div>
      )}

      {/* Derniers produits + Chiffre d'affaires */}
      <div className="grid gap-6 lg:grid-cols-3">
        <div className="rounded-xl border border-gray-200 bg-white p-6 lg:col-span-2">
          <div className="flex items-center justify-between">
            <h3 className="text-lg font-semibold text-gray-900">Derniers produits ajoutés</h3>
            <Link href="/admin/produits" className="text-sm font-medium text-blue-600 hover:underline">Voir tout →</Link>
          </div>

          {produitsRecents.length === 0 ? (
            <div className="mt-6 rounded-lg border-2 border-dashed border-gray-200 p-8 text-center">
              <p className="text-3xl">📦</p>
              <p className="mt-2 text-sm text-gray-500">Aucun produit dans le catalogue.</p>
              <Link href="/admin/produits/nouveau" className="mt-3 inline-block text-sm font-medium text-blue-600 hover:underline">+ Ajouter le premier produit</Link>
            </div>
          ) : (
            <ul className="mt-4 divide-y divide-gray-100">
              {produitsRecents.map((p) => (
                <li key={p.id} className="flex items-center justify-between py-3">
                  <div>
                    <p className="font-medium text-gray-900">{p.nom}</p>
                    <p className="text-xs text-gray-500">Réf. {p.reference} · Ajouté le {new Date(p.createdAt).toLocaleDateString("fr-FR")}</p>
                  </div>
                  <p className="text-sm font-semibold text-blue-600">{p.prix != null ? `${p.prix.toFixed(2)} DT` : "—"}</p>
                </li>
              ))}
            </ul>
          )}
        </div>

        {/* 👇 CARTE CHIFFRE D'AFFAIRES DYNAMIQUE */}
        <div className="rounded-xl border border-gray-200 bg-white p-6">
          <h3 className="text-lg font-semibold text-gray-900">Chiffre d'affaires</h3>
          <p className="mt-4 text-3xl font-bold text-gray-900">{totalCA.toFixed(2)} DT</p>
          <p className="mt-1 text-xs text-gray-500">Total des commandes (hors annulées)</p>
          <div className="mt-4 rounded-lg bg-blue-50 p-3">
            <p className="text-xs text-blue-700">
              💡 Calculé à partir de {nbCommandes} commande{nbCommandes > 1 ? "s" : ""}.
            </p>
          </div>
        </div>
      </div>

      {/* Actions rapides */}
      <div>
        <h3 className="mb-4 text-lg font-semibold text-gray-900">Actions rapides</h3>
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {modules.map((m) => (
            <Link key={m.href} href={m.href} className="group rounded-xl border border-gray-200 bg-white p-5 transition hover:border-blue-500 hover:shadow-md">
              <div className="mb-3 flex h-10 w-10 items-center justify-center rounded-lg bg-blue-50 text-xl">{m.icon}</div>
              <h4 className="font-semibold text-gray-900 group-hover:text-blue-600">{m.label}</h4>
              <p className="mt-1 text-sm text-gray-500">{m.desc}</p>
            </Link>
          ))}
        </div>
      </div>
    </div>
  );
}