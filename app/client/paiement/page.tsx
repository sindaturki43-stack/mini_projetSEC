"use client";
import { useState, useEffect, useRef } from "react";
import { useRouter } from "next/navigation";
import { loadStripe } from "@stripe/stripe-js";
import { Elements, PaymentElement, useStripe, useElements } from "@stripe/react-stripe-js";
import SignaturePad from "signature_pad";

const stripePromise = loadStripe(process.env.NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY!);

function CheckoutForm({ onSuccess }: { onSuccess: (signature: string) => void }) {
  const stripe = useStripe();
  const elements = useElements();
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const signaturePadRef = useRef<SignaturePad | null>(null);

  useEffect(() => {
    if (canvasRef.current) {
      signaturePadRef.current = new SignaturePad(canvasRef.current, {
        backgroundColor: "rgba(255, 255, 255, 0)",
        penColor: "rgb(0, 0, 0)",
      });
    }
  }, []);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!stripe || !elements) return;

    if (signaturePadRef.current?.isEmpty()) {
      setError("Veuillez signer avant de payer.");
      return;
    }

    setLoading(true);
    setError("");

    const { error: submitError, paymentIntent } = await stripe.confirmPayment({
      elements,
      confirmParams: {
        return_url: `${window.location.origin}/client/paiement/confirmation`,
      },
      redirect: "if_required",
    });

    if (submitError) {
      setError(submitError.message || "Erreur de paiement");
      setLoading(false);
      return;
    }

    if (paymentIntent && paymentIntent.status === "succeeded") {
      const signatureData = signaturePadRef.current!.toDataURL("image/png");
      onSuccess(signatureData);
    } else {
      window.location.href = "/client/paiement/confirmation?redirect_status=failed";
    }
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-6 max-w-md mx-auto">
      <div className="rounded-xl border border-gray-200 bg-white p-6 shadow-sm">
        <h3 className="text-lg font-semibold text-gray-900 mb-4">Paiement sécurisé</h3>
        <PaymentElement />
      </div>

      <div className="rounded-xl border border-gray-200 bg-white p-6 shadow-sm">
        <h3 className="text-lg font-semibold text-gray-900 mb-2">Signature</h3>
        <p className="text-sm text-gray-500 mb-2">Signez dans le cadre ci-dessous :</p>
        <canvas ref={canvasRef} className="w-full h-40 rounded-lg border-2 border-dashed border-gray-300 bg-gray-50 cursor-crosshair" />
        <button type="button" onClick={() => signaturePadRef.current?.clear()} className="mt-2 text-sm text-red-600 hover:underline">Effacer</button>
      </div>

      {error && <div className="rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm font-medium text-red-700">⚠️ {error}</div>}

      <button type="submit" disabled={loading} className="w-full rounded-lg bg-blue-600 py-3 text-white font-medium hover:bg-blue-700 disabled:opacity-50">
        {loading ? "Traitement..." : "Payer et commander"}
      </button>
    </form>
  );
}

export default function PaiementPage() {
  const router = useRouter();
  const [clientSecret, setClientSecret] = useState("");
  const [total, setTotal] = useState(0);

  useEffect(() => {
    const panier = JSON.parse(localStorage.getItem("panier_a_payer") || "[]");
    const totalCalc = panier.reduce((acc: number, item: any) => acc + ((item.prix || 0) * item.quantite), 0) + 7;
    setTotal(totalCalc);

    if (panier.length === 0) {
      router.push("/client/panier");
      return;
    }

    fetch("/api/paiement", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ total: totalCalc }),
    })
      .then((res) => res.json())
      .then((data) => setClientSecret(data.clientSecret));
  }, [router]);

  async function handleSuccess(signature: string) {
    const panier = JSON.parse(localStorage.getItem("panier_a_payer") || "[]");
    
    const res = await fetch("/api/client/commande", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ panier, total, signature }),
    });

    if (res.ok) {
      localStorage.removeItem("panier_sec");
      localStorage.removeItem("panier_a_payer");
      router.push("/client/paiement/confirmation?redirect_status=succeeded");
    } else {
      const errorData = await res.json();
      alert(`❌ ${errorData.error || "Erreur inconnue"}`);
      router.push("/client/paiement/confirmation?redirect_status=failed");
    }
  }

  if (!clientSecret) return <div className="p-12 text-center">Chargement du paiement...</div>;

  return (
    <div className="min-h-screen bg-gray-50 py-12 px-6">
      <h1 className="text-2xl font-bold text-gray-900 text-center mb-8">Finaliser la commande</h1>
      <Elements stripe={stripePromise} options={{ clientSecret }}>
        <CheckoutForm onSuccess={handleSuccess} />
      </Elements>
      <p className="mt-6 text-center text-sm text-gray-500">
        Total à payer : <span className="font-bold text-blue-600">{total.toFixed(2)} DT</span>
      </p>
    </div>
  );
}