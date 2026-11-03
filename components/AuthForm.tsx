"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import dynamic from "next/dynamic";

// 👇 Import dynamique de la carte (chemin corrigé : ./client/MapSelector)
const MapSelector = dynamic(() => import("./client/MapSelector"), { 
  ssr: false,
  loading: () => <div className="h-64 w-full animate-pulse rounded-lg bg-gray-100"></div>
});

export default function AuthForm({ mode }: { mode: "login" | "register" }) {
  const router = useRouter();
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [address, setAddress] = useState("");

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError("");
    setLoading(true);
  
    const data = Object.fromEntries(new FormData(e.currentTarget));
    // 👇 On ajoute l'adresse sélectionnée sur la carte
    if (mode === "register") {
      data.address = address;
    }
    
    const res = await fetch(`/api/auth/${mode}`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(data),
    });
  
    setLoading(false);
  
    if (!res.ok) {
      const j = await res.json().catch(() => ({}));
      setError(j.error ?? "Une erreur est survenue");
      return;
    }
  
    const result = await res.json().catch(() => ({}));
    if (result.role === "ADMIN") {
      router.push("/admin");
    } else {
      router.push("/client");
    }
    router.refresh();
  }

  const inputCls =
    "w-full rounded-lg border border-gray-200 bg-gray-50 px-4 py-3 text-sm text-gray-900 placeholder-gray-400 transition focus:border-blue-500 focus:bg-white focus:outline-none focus:ring-2 focus:ring-blue-100";

  return (
    <form onSubmit={onSubmit} className="flex flex-col gap-5">
      {/* CHAMPS SPÉCIFIQUES À L'INSCRIPTION */}
      {mode === "register" && (
        <>
          <div>
            <label className="mb-1.5 block text-sm font-medium text-gray-700">
              Nom complet
            </label>
            <input name="name" placeholder="Ex : Ahmed Ben Ali" required className={inputCls} />
          </div>

          <div>
            <label className="mb-1.5 block text-sm font-medium text-gray-700">
              Numéro de téléphone
            </label>
            <input name="phone" type="tel" placeholder="Ex : 98 123 456" className={inputCls} />
          </div>

          {/* 👇 CARTE INTERACTIVE POUR L'ADRESSE */}
          <div>
            <label className="mb-1.5 block text-sm font-medium text-gray-700">
              Adresse de livraison
            </label>
            <div className="mb-2">
              <MapSelector onAddressChange={setAddress} />
            </div>
            <input
              type="text"
              value={address}
              onChange={(e) => setAddress(e.target.value)}
              placeholder="Cliquez sur la carte ou tapez votre adresse"
              className={inputCls}
            />
            <p className="mt-1 text-xs text-gray-500">
              Cliquez sur la carte pour sélectionner votre position exacte.
            </p>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="mb-1.5 block text-sm font-medium text-gray-700">CIN</label>
              <input name="cin" placeholder="Ex : 12345678" className={inputCls} />
            </div>
            <div>
              <label className="mb-1.5 block text-sm font-medium text-gray-700">Date de naissance</label>
              <input name="birthDate" type="date" className={inputCls} />
            </div>
          </div>
        </>
      )}

      {/* CHAMPS COMMUNS (LOGIN ET REGISTER) */}
      <div>
        <label className="mb-1.5 block text-sm font-medium text-gray-700">Adresse email</label>
        <input name="email" type="email" placeholder="vous@exemple.com" required className={inputCls} />
      </div>

      <div>
        <div className="flex items-center justify-between">
          <label className="mb-1.5 block text-sm font-medium text-gray-700">Mot de passe</label>
          {mode === "login" && (
            <Link href="/forgot-password" className="text-xs font-medium text-blue-600 hover:underline">
              Mot de passe oublié ?
            </Link>
          )}
        </div>
        <input name="password" type="password" placeholder="••••••••" required className={inputCls} />
        {mode === "register" && (
          <p className="mt-1 text-xs text-gray-500">Au moins 8 caractères</p>
        )}
      </div>

      {error && (
        <div className="rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
          {error}
        </div>
      )}

      <button
        type="submit"
        disabled={loading}
        className="mt-1 rounded-lg bg-blue-600 py-3 text-sm font-semibold text-white shadow-sm transition hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-60"
      >
        {loading ? "Patientez..." : mode === "login" ? "Se connecter" : "Créer mon compte"}
      </button>

      <p className="text-center text-sm text-gray-600">
        {mode === "login" ? (
          <>
            Pas encore de compte ?{" "}
            <Link href="/register" className="font-semibold text-blue-600 hover:underline">S'inscrire</Link>
          </>
        ) : (
          <>
            Déjà un compte ?{" "}
            <Link href="/login" className="font-semibold text-blue-600 hover:underline">Se connecter</Link>
          </>
        )}
      </p>
    </form>
  );
}