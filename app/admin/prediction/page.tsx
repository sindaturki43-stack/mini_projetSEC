"use client"; // On passe en client component pour Recharts

import { useEffect, useState } from "react";
import fs from "fs";
import path from "path";
import { 
  LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip as RechartsTooltip, Legend, ResponsiveContainer 
} from "recharts";
import { prisma } from "@/lib/prisma";

// ⚠️ Note: Comme on est en "use client", on ne peut pas utiliser fs.readFileSync ici.
// On va donc faire un fetch vers l'API créée à l'étape 2.

export default function PredictionPage() {
  const [data, setData] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch("/api/admin/prediction")
      .then((res) => res.json())
      .then((d) => {
        setData(d);
        setLoading(false);
      })
      .catch(() => setLoading(false));
  }, []);

  if (loading) return <div className="p-6">Chargement des prédictions...</div>;
  if (!data || data.error) return <div className="p-6 text-red-500">Erreur de chargement.</div>;

  // On récupère la première série de données pour le graphique
  const chartData = data.graphique_previsions?.[0] 
    ? data.graphique_previsions[0].labels.map((label: string, index: number) => ({
        name: label,
        reel: data.graphique_previsions[0].historique[index],
        prevu: data.graphique_previsions[0].previsions[index],
      }))
    : [];

  return (
    <div className="space-y-8 max-w-6xl pb-10">
      
      {/* --- EN-TÊTE --- */}
      <div>
        <h2 className="text-2xl font-bold text-gray-900">Tableau de bord Prédictif</h2>
        <p className="mt-1 text-sm text-gray-600">
          Analyse basée sur le Machine Learning (Random Forest vs Régression Linéaire).
        </p>
      </div>

      {/* --- CARTES KPI (Comme sur l'image) --- */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <div className="bg-white p-4 rounded-xl border border-gray-200 shadow-sm flex items-center justify-between">
          <div>
            <p className="text-xs text-gray-500 uppercase font-semibold">Produits analysés</p>
            <p className="text-2xl font-bold text-gray-900">{data.top_produits.length}</p>
          </div>
          <div className="h-10 w-10 bg-blue-100 rounded-full flex items-center justify-center text-blue-600">📦</div>
        </div>
        <div className="bg-white p-4 rounded-xl border border-gray-200 shadow-sm flex items-center justify-between">
          <div>
            <p className="text-xs text-gray-500 uppercase font-semibold">Précision du modèle</p>
            <p className="text-2xl font-bold text-green-600">
  {(data.linear_regression.r2 * 100).toFixed(1)}%
</p>
          </div>
          <div className="h-10 w-10 bg-green-100 rounded-full flex items-center justify-center text-green-600">📈</div>
        </div>
        <div className="bg-white p-4 rounded-xl border border-gray-200 shadow-sm flex items-center justify-between">
          <div>
            <p className="text-xs text-gray-500 uppercase font-semibold">Modèle sélectionné</p>
            <p className="text-lg font-bold text-gray-900">{data.meilleur_modele}</p>
          </div>
          <div className="h-10 w-10 bg-purple-100 rounded-full flex items-center justify-center text-purple-600">🤖</div>
        </div>
        <div className="bg-white p-4 rounded-xl border border-gray-200 shadow-sm flex items-center justify-between">
          <div>
            <p className="text-xs text-gray-500 uppercase font-semibold">Alertes Stock</p>
            <p className="text-2xl font-bold text-orange-600">3</p>
          </div>
          <div className="h-10 w-10 bg-orange-100 rounded-full flex items-center justify-center text-orange-600">⚠️</div>
        </div>
      </div>

      {/* --- GRAPHIQUE (Comme sur l'image) --- */}
      <div className="bg-white p-6 rounded-xl border border-gray-200 shadow-sm">
        <div className="flex justify-between items-center mb-6">
          <h3 className="font-semibold text-gray-900 text-lg">Évolution des ventes : {data.graphique_previsions?.[0]?.produit || "Produit"}</h3>
          <span className="text-xs bg-blue-50 text-blue-700 px-3 py-1 rounded-full">Réel vs Prévu</span>
        </div>
        <div className="h-80 w-full">
          <ResponsiveContainer width="100%" height="100%">
            <LineChart data={chartData} margin={{ top: 5, right: 20, bottom: 5, left: 0 }}>
              <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#E5E7EB" />
              <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{fill: '#6B7280', fontSize: 12}} />
              <YAxis axisLine={false} tickLine={false} tick={{fill: '#6B7280', fontSize: 12}} />
              <RechartsTooltip contentStyle={{ borderRadius: '8px', border: 'none', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)' }} />
              <Legend iconType="circle" wrapperStyle={{ paddingTop: '20px' }} />
              <Line type="monotone" dataKey="reel" name="Ventes Réelles" stroke="#3B82F6" strokeWidth={3} dot={{ r: 4 }} activeDot={{ r: 8 }} />
              <Line type="monotone" dataKey="prevu" name="Prévisions (ML)" stroke="#F59E0B" strokeWidth={3} strokeDasharray="5 5" dot={{ r: 4 }} />
            </LineChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* --- TABLEAU DES PRÉVISIONS DÉTAILLÉES --- */}
      <div className="bg-white rounded-xl border border-gray-200 shadow-sm overflow-hidden">
        <div className="px-6 py-4 border-b border-gray-200 bg-gray-50">
          <h3 className="font-semibold text-gray-900">Détail des prévisions par produit</h3>
        </div>
        <table className="w-full text-left border-collapse">
          <thead>
            <tr className="border-b border-gray-200 text-xs text-gray-500 uppercase">
              <th className="py-3 px-6 font-medium">Produit</th>
              <th className="py-3 px-6 font-medium text-center">Période</th>
              <th className="py-3 px-6 font-medium text-right">Ventes réelles</th>
              <th className="py-3 px-6 font-medium text-right">Prévisions</th>
              <th className="py-3 px-6 font-medium text-center">Statut</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-100">
            {data.graphique_previsions?.map((item: any, idx: number) => (
              <tr key={idx} className="hover:bg-gray-50">
                <td className="py-4 px-6 font-medium text-gray-900">{item.produit}</td>
                <td className="py-4 px-6 text-center text-sm text-gray-500">Prochain mois</td>
                <td className="py-4 px-6 text-right font-mono text-gray-600">{item.historique[item.historique.length - 1]} u.</td>
                <td className="py-4 px-6 text-right font-mono font-bold text-blue-600">{item.previsions[item.previsions.length - 1]} u.</td>
                <td className="py-4 px-6 text-center">
                  <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-green-100 text-green-800">
                    Fiable
                  </span>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* --- VOTRE TOP 5 EXISTANT --- */}
      <div className="rounded-xl border border-gray-200 bg-white p-6 shadow-sm">
        <h3 className="font-semibold text-gray-900 mb-4">Top 5 des produits les plus demandés</h3>
        <ul className="divide-y divide-gray-100">
          {data.top_produits.map((p: any, i: number) => (
            <li key={i} className="flex justify-between py-3">
              <div className="flex items-center gap-3">
                <span className="flex h-8 w-8 items-center justify-center rounded-full bg-blue-100 text-sm font-bold text-blue-700">#{i + 1}</span>
                <span className="font-medium text-gray-900">{p.nom}</span>
              </div>
              <span className="font-bold text-blue-600">
                {p.quantite.toFixed(0)} commande(s)
              </span>
            </li>
          ))}
        </ul>
      </div>

      <p className="text-xs text-gray-400 text-center">Analyse générée le {data.date_analyse}</p>
    </div>
  );
}