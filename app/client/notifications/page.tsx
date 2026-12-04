"use client"; // 👈 On ajoute ça pour utiliser le localStorage et les clics

import { useState, useEffect } from "react";
import Link from "next/link";

export default function NotificationsPage() {
  const [notifications, setNotifications] = useState<any[]>([]);
  const [readIds, setReadIds] = useState<string[]>([]);
  const [loading, setLoading] = useState(true);

  // 1. Charger les données depuis l'API et le localStorage
  useEffect(() => {
    const loadData = async () => {
      const storedRead = JSON.parse(localStorage.getItem("readNotifications") || "[]");
      setReadIds(storedRead);

      const res = await fetch("/api/notifications");
      if (res.ok) {
        const data = await res.json();
        setNotifications(data.notifications);
      }
      setLoading(false);
    };
    loadData();
  }, []);

  // 2. Fonction pour marquer comme lu
  const markAsRead = (id: string) => {
    if (!readIds.includes(id)) {
      const newReadIds = [...readIds, id];
      setReadIds(newReadIds);
      localStorage.setItem("readNotifications", JSON.stringify(newReadIds));
      
      // Mettre à jour la cloche du Header instantanément
      window.dispatchEvent(new Event("notificationsUpdated"));
    }
  };

  // 3. Fonction pour tout marquer comme lu
  const markAllAsRead = () => {
    const allIds = notifications.map(n => n.id);
    setReadIds(allIds);
    localStorage.setItem("readNotifications", JSON.stringify(allIds));
    window.dispatchEvent(new Event("notificationsUpdated"));
  };

  const unreadCount = notifications.filter(n => !readIds.includes(n.id)).length;

  if (loading) return <div className="p-6">Chargement...</div>;

  return (
    <div className="space-y-6 max-w-4xl">
      <div className="flex justify-between items-center">
        <div>
          <h2 className="text-2xl font-bold text-gray-900">Notifications</h2>
          <p className="mt-1 text-sm text-gray-600">
            {unreadCount} non lue(s) sur {notifications.length}
          </p>
        </div>
        {unreadCount > 0 && (
          <button onClick={markAllAsRead} className="text-sm font-medium text-blue-600 hover:text-blue-800 flex items-center gap-1">
            ✔ Tout marquer comme lu
          </button>
        )}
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
          {notifications.map((notif) => {
            const isRead = readIds.includes(notif.id);

            return (
              <Link
                key={notif.id}
                href={notif.link}
                onClick={() => markAsRead(notif.id)}
                className={`flex items-start gap-4 rounded-xl border p-4 shadow-sm transition hover:border-blue-500 hover:shadow-md ${
                  isRead ? "border-gray-200 bg-white" : "border-blue-200 bg-blue-50/30"
                }`}
              >
                <div className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-lg text-lg ${notif.color}`}>
                  {notif.icon}
                </div>
                <div className="flex-1">
                  <div className="flex items-center justify-between">
                    <p className={`font-semibold ${isRead ? "text-gray-700" : "text-gray-900"}`}>
                      {notif.title}
                    </p>
                    {!isRead && <span className="h-2 w-2 rounded-full bg-blue-600"></span>}
                  </div>
                  <p className={`mt-1 text-sm ${isRead ? "text-gray-500" : "text-gray-600"}`}>
                    {notif.message}
                  </p>
                  <p className="mt-1 text-xs text-gray-400">
                    {new Date(notif.date).toLocaleDateString("fr-FR", { 
                      day: "numeric", month: "long", year: "numeric", hour: "2-digit", minute: "2-digit"
                    })}
                  </p>
                </div>
              </Link>
            );
          })}
        </div>
      )}
    </div>
  );
}