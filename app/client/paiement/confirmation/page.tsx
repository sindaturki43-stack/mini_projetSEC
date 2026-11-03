"use client";
import { useEffect, useState, Suspense } from "react";
import { useSearchParams } from "next/navigation";
import Link from "next/link";

function ConfirmationContent() {
  const searchParams = useSearchParams();
  const [status, setStatus] = useState<"success" | "error" | "loading">("loading");
  const [message, setMessage] = useState("");

  useEffect(() => {
    const redirectStatus = searchParams.get("redirect_status");
    const reason = searchParams.get("reason");

    if (redirectStatus === "succeeded") {
      setStatus("success");
      setMessage("Votre paiement a été effectué avec succès. Votre commande est enregistrée.");
    } else if (redirectStatus === "failed" || redirectStatus === "canceled") {
      setStatus("error");
      setMessage(reason ? `Erreur : ${reason}` : "Le paiement a échoué. Aucun montant n'a été débité.");
    } else {
      setStatus("error");
      setMessage("Une erreur est survenue lors du paiement.");
    }
  }, [searchParams]);

  if (status === "loading") return <div className="p-12 text-center">Vérification du paiement...</div>;

  return (
    <div className="min-h-screen bg-gray-50 py-12 px-6">
      <div className="mx-auto max-w-md">
        <div className="rounded-xl border border-gray-200 bg-white p-8 shadow-sm text-center">
          <div className={`mb-4 inline-flex h-20 w-20 items-center justify-center rounded-full text-5xl ${
            status === "success" ? "bg-green-100" : "bg-red-100"
          }`}>
            {status === "success" ? "✅" : "❌"}
          </div>
          <h1 className={`text-2xl font-bold ${status === "success" ? "text-green-700" : "text-red-700"}`}>
            {status === "success" ? "Paiement réussi !" : "Paiement échoué"}
          </h1>
          <p className="mt-3 text-sm text-gray-600">{message}</p>

          <div className="mt-8 flex flex-col gap-3">
            {status === "success" ? (
              <>
                <Link href="/client/commandes" className="w-full rounded-lg bg-blue-600 py-3 text-sm font-medium text-white hover:bg-blue-700">Voir mes commandes</Link>
                <Link href="/client/catalogue" className="w-full rounded-lg border border-gray-300 py-3 text-sm font-medium text-gray-700 hover:bg-gray-50">Continuer mes achats</Link>
              </>
            ) : (
              <>
                <Link href="/client/panier" className="w-full rounded-lg bg-blue-600 py-3 text-sm font-medium text-white hover:bg-blue-700">Réessayer le paiement</Link>
                <Link href="/client" className="w-full rounded-lg border border-gray-300 py-3 text-sm font-medium text-gray-700 hover:bg-gray-50">Retour à mon espace</Link>
              </>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

export default function ConfirmationPage() {
  return (
    <Suspense fallback={<div className="p-12 text-center">Chargement...</div>}>
      <ConfirmationContent />
    </Suspense>
  );
}