"use client";
import Link from "next/link";
import Image from "next/image";
import { useEffect, useState } from "react";
import { useRouter, usePathname } from "next/navigation";

export default function Navbar() {
  const router = useRouter();
  const pathname = usePathname();
  const [user, setUser] = useState<{ name: string; role: string } | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function checkSession() {
      try {
        const res = await fetch("/api/auth/me", { cache: "no-store" });
        if (res.ok) {
          const data = await res.json();
          setUser(data);
        } else {
          setUser(null);
        }
      } catch {
        setUser(null);
      } finally {
        setLoading(false);
      }
    }
    checkSession();
  }, [pathname]);

  async function logout() {
    await fetch("/api/auth/logout", { method: "POST" });
    setUser(null);
    router.push("/");
    router.refresh();
  }

  return (
    <nav className="sticky top-0 z-50 w-full border-b border-gray-200 bg-white/95 backdrop-blur-sm">
      <div className="mx-auto flex max-w-7xl items-center justify-between px-6 py-4">
        
        {/* Logo */}
        <Link href="/" className="flex items-center gap-3">
          <Image src="/logo.png" alt="S.E.C." width={50} height={50} className="h-12 w-auto" />
          <div className="hidden sm:block">
            <p className="text-lg font-bold text-gray-900">S.E.C.</p>
            <p className="text-xs text-gray-500">Société Ennajeh de Commerce</p>
          </div>
        </Link>

        {/* Menu central (sans "Réalisations") */}
        <div className="hidden items-center gap-8 md:flex">
          <Link href="/" className="text-sm font-medium text-gray-700 transition hover:text-blue-600">Accueil</Link>
          <Link href="/produits" className="text-sm font-medium text-gray-700 transition hover:text-blue-600">Produits</Link>
          {/* 👇 "Réalisations" SUPPRIMÉ */}
          <Link href="/contact" className="text-sm font-medium text-gray-700 transition hover:text-blue-600">Contact</Link>
        </div>

        {/* Boutons à droite */}
        <div className="flex items-center gap-3">
          {loading ? (
            <div className="h-9 w-24 animate-pulse rounded-full bg-gray-100"></div>
          ) : user ? (
            <>
              <Link
                href={user.role === "ADMIN" ? "/admin" : "/client"}
                className="flex items-center gap-2 rounded-full border border-gray-300 px-4 py-2 text-sm font-medium text-gray-700 transition hover:border-blue-600 hover:text-blue-600"
              >
                <div className="flex h-6 w-6 items-center justify-center rounded-full bg-blue-100 text-xs font-bold text-blue-700">
                  {user.name.charAt(0).toUpperCase()}
                </div>
                <span className="hidden sm:inline">Bonjour, {user.name.split(" ")[0]}</span>
              </Link>
              <button
                onClick={logout}
                className="rounded-full bg-gray-100 px-4 py-2 text-sm font-medium text-gray-700 transition hover:bg-gray-200"
              >
                Déconnexion
              </button>
            </>
          ) : (
            <>
              <Link
                href="/login"
                className="rounded-full border border-gray-300 px-5 py-2 text-sm font-medium text-gray-700 transition hover:border-blue-600 hover:text-blue-600"
              >
                Connexion
              </Link>
              <Link
                href="/register"
                className="rounded-full bg-blue-600 px-5 py-2 text-sm font-medium text-white transition hover:bg-blue-700"
              >
                S'inscrire
              </Link>
            </>
          )}
        </div>
      </div>
    </nav>
  );
}