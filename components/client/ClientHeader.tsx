"use client";
import { useRouter } from "next/navigation";
import { useState, useEffect } from "react";
import { Bell } from "lucide-react";
import Link from "next/link";

export default function ClientHeader({ userName }: { userName: string }) {
  const router = useRouter();
  const [unreadCount, setUnreadCount] = useState(0);

  const fetchCount = async () => {
    try {
      // 1. On appelle l'API qui renvoie TOUS les IDs
      const res = await fetch("/api/notifications/count");
      if (res.ok) {
        const data = await res.json();
        const allIds = data.ids || [];
        
        // 2. On récupère les IDs déjà lus par le client
        const readIds = JSON.parse(localStorage.getItem("readNotifications") || "[]");
        
        // 3. On ne compte que ceux qui ne sont pas lus
        const unread = allIds.filter((id: string) => !readIds.includes(id)).length;
        
        setUnreadCount(unread);
      }
    } catch (error) {
      console.error("Erreur compteur", error);
    }
  };

  useEffect(() => {
    fetchCount();

    // 4. On écoute l'événement pour mettre à jour le badge en temps réel
    const handleUpdate = () => fetchCount();
    window.addEventListener("notificationsUpdated", handleUpdate);
    return () => window.removeEventListener("notificationsUpdated", handleUpdate);
  }, []);

  async function logout() {
    await fetch("/api/auth/logout", { method: "POST" });
    router.push("/login");
    router.refresh();
  }

  return (
    <header className="flex h-16 items-center justify-between border-b border-gray-200 bg-white px-6">
      <div>
        <h1 className="text-lg font-semibold text-gray-900">Espace Client</h1>
        <p className="text-xs text-gray-500">Société Ennajeh de Commerce</p>
      </div>

      <div className="flex items-center gap-4">
        {/* --- ICÔNE DE NOTIFICATION --- */}
        <Link 
          href="/client/notifications" 
          className="relative flex items-center justify-center p-2 rounded-full hover:bg-gray-100 transition-colors"
          title="Voir mes notifications"
        >
          <Bell className="h-6 w-6 text-gray-600" />
          
          {/* Le badge rouge (s'affiche seulement s'il y a des non-lus) */}
          {unreadCount > 0 && (
            <span className="absolute top-0 right-0 flex h-5 w-5 items-center justify-center rounded-full bg-red-600 text-[10px] font-bold text-white ring-2 ring-white transform translate-x-1/4 -translate-y-1/4">
              {unreadCount > 99 ? "99+" : unreadCount}
            </span>
          )}
        </Link>

        <div className="hidden text-right sm:block">
          <p className="text-sm font-medium text-gray-900">{userName}</p>
          <p className="text-xs text-gray-500">Client</p>
        </div>
        <div className="flex h-10 w-10 items-center justify-center rounded-full bg-blue-600 text-sm font-bold text-white">
          {userName.charAt(0).toUpperCase()}
        </div>
        <button
          onClick={logout}
          className="rounded-lg border border-gray-200 px-4 py-2 text-sm font-medium text-gray-700 transition hover:border-red-300 hover:bg-red-50 hover:text-red-600"
        >
          Déconnexion
        </button>
      </div>
    </header>
  );
}