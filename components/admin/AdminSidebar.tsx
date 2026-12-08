"use client";
import { useState } from "react";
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
  const [isOpen, setIsOpen] = useState(false); //  État pour mobile

  return (
    <>
      {/*  BOUTON BURGER (visible uniquement sur mobile) */}
      <button 
        onClick={() => setIsOpen(true)}
        className="md:hidden fixed top-3 left-3 z-50 p-2 bg-white rounded-md shadow-md text-gray-700"
      >
        ☰
      </button>

      {/*  OVERLAY SOMBRE (quand le menu est ouvert sur mobile) */}
      {isOpen && (
        <div 
          className="fixed inset-0 bg-black/50 z-40 md:hidden" 
          onClick={() => setIsOpen(false)}
        />
      )}

      {/*  LA SIDEBAR */}
      <aside className={`
        fixed inset-y-0 left-0 z-50 w-64 flex flex-col border-r border-gray-200 bg-white transform transition-transform duration-300 ease-in-out
        ${isOpen ? "translate-x-0" : "-translate-x-full"} 
        md:relative md:translate-x-0
      `}>
        {/* Bouton de fermeture (visible uniquement sur mobile) */}
        <button 
          onClick={() => setIsOpen(false)}
          className="md:hidden absolute top-4 right-4 p-2 text-gray-500 hover:text-gray-900 text-xl"
        >
          ✕
        </button>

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
                onClick={() => setIsOpen(false)} //  Ferme le menu au clic sur mobile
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
    </>
  );
}