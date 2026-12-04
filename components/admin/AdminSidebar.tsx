"use client";
import Link from "next/link";
import Image from "next/image";
import { usePathname } from "next/navigation";

const menu = [
  { href: "/admin", label: "Tableau de bord", icon: "📊" },
  { href: "/admin/produits", label: "Catalogue des produits", icon: "📦" },
  { href: "/admin/categories", label: "Catégories", icon: "🏷️" },
  { href: "/admin/stocks", label: "Stocks", icon: "📥" },
  { href: "/admin/clients", label: "Clients", icon: "👥" },
  { href: "/admin/commandes", label: "Commandes", icon: "🛒" },
  { href: "/admin/devis", label: "Devis / Pro forma", icon: "📄" },
  { href: "/admin/factures", label: "Factures", icon: "🧾" },
  { href: "/admin/livraisons", label: "Livraisons", icon: "🚚" },
  { href: "/admin/statistiques", label: "Statistiques", icon: "📈" },
  { href: "/admin/prediction", label: "Prédiction des ventes", icon: "🔮" },
];

export default function AdminSidebar() {
  const pathname = usePathname();

  return (
    <aside className="flex w-64 flex-col border-r border-gray-200 bg-white">
      {/* Logo */}
      <div className="flex items-center gap-3 border-b border-gray-200 px-6 py-5">
      <Image
  src="/logo.png"
  alt="S.E.C."
  width={40}
  height={40}
  className="h-10 w-auto"
  style={{ width: "auto", height: "auto" }}
/>
        <div>
          <p className="text-sm font-bold text-gray-900">S.E.C.</p>
          <p className="text-[10px] uppercase tracking-wide text-gray-500">Admin</p>
        </div>
      </div>

      {/* Menu */}
      <nav className="flex-1 space-y-1 overflow-y-auto px-3 py-4">
        {menu.map((item) => {
          const active =
            pathname === item.href ||
            (item.href !== "/admin" && pathname.startsWith(item.href));

          return (
            <Link
              key={item.href}
              href={item.href}
              className={`flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition ${
                active
                  ? "bg-blue-50 text-blue-700"
                  : "text-gray-700 hover:bg-gray-50 hover:text-gray-900"
              }`}
            >
              <span className="text-base">{item.icon}</span>
              <span>{item.label}</span>
            </Link>
          );
        })}
      </nav>

      {/* Retour au site */}
      <div className="border-t border-gray-200 p-3">
        <Link
          href="/"
          className="flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium text-gray-600 hover:bg-gray-50"
        >
          <span>🌐</span>
          <span>Voir le site</span>
        </Link>
      </div>
    </aside>
  );
}