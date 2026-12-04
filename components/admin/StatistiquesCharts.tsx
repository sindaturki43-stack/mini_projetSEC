"use client";
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  LineChart,
  Line,
  Legend,
} from "recharts";

const COLORS = ["#3b82f6", "#10b981", "#f59e0b", "#8b5cf6", "#ef4444", "#ec4899"];

// Graphique en courbe (évolution du CA)
export function EvolutionCAChart({ data }: { data: { date: string; montant: number }[] }) {
  return (
    <ResponsiveContainer width="100%" height={300}>
      <LineChart data={data}>
        <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e5e7eb" />
        <XAxis dataKey="date" axisLine={false} tickLine={false} tick={{ fill: "#6b7280", fontSize: 12 }} />
        <YAxis axisLine={false} tickLine={false} tick={{ fill: "#6b7280", fontSize: 12 }} />
        <Tooltip
          contentStyle={{ borderRadius: "8px", border: "1px solid #e5e7eb" }}
          //formatter={(value: number) => [`${value.toFixed(2)} DT`, "CA"]}
          formatter={(value: any) => [`${value} DT`, "CA"]}
        />
        <Line type="monotone" dataKey="montant" stroke="#3b82f6" strokeWidth={3} dot={{ r: 4 }} activeDot={{ r: 8 }} />
      </LineChart>
    </ResponsiveContainer>
  );
}

// Graphique en barres (Commandes par statut)
export function CommandesStatutChart({ data }: { data: { statut: string; nombre: number }[] }) {
  return (
    <ResponsiveContainer width="100%" height={300}>
      <BarChart data={data}>
        <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e5e7eb" />
        <XAxis dataKey="statut" axisLine={false} tickLine={false} tick={{ fill: "#6b7280", fontSize: 12 }} />
        <YAxis axisLine={false} tickLine={false} tick={{ fill: "#6b7280", fontSize: 12 }} />
        <Tooltip contentStyle={{ borderRadius: "8px", border: "1px solid #e5e7eb" }} />
        <Bar dataKey="nombre" fill="#3b82f6" radius={[4, 4, 0, 0]}>
          {data.map((entry, index) => (
            <Cell key={`cell-${index}`} fill={
              entry.statut === "Livrée" ? "#10b981" : 
              entry.statut === "Annulée" ? "#ef4444" : "#f59e0b"
            } />
          ))}
        </Bar>
      </BarChart>
    </ResponsiveContainer>
  );
}

// Graphique circulaire (Ventes par catégorie)
export function CategoriesChart({ data }: { data: { name: string; value: number }[] }) {
  return (
    <ResponsiveContainer width="100%" height={300}>
      <PieChart>
        <Pie
          data={data}
          cx="50%"
          cy="50%"
          innerRadius={60}
          outerRadius={100}
          paddingAngle={2}
          dataKey="value"
        >
          {data.map((entry, index) => (
            <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
          ))}
        </Pie>
        <Tooltip />
        <Legend />
      </PieChart>
    </ResponsiveContainer>
  );
}