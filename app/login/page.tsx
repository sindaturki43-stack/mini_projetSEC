import Image from "next/image";
import Link from "next/link";
import AuthForm from "@/components/AuthForm";

export default function LoginPage() {
  return (
    <div className="flex min-h-screen bg-white">
      <div className="flex w-full flex-col justify-center bg-white px-6 py-12 md:w-1/2 lg:px-16">
        <div className="mx-auto w-full max-w-md">
          <Link href="/" className="mb-8 flex items-center gap-3">
            <Image src="/logo.png" alt="S.E.C." width={45} height={45} className="h-11 w-auto" />
            <div>
              <p className="text-lg font-bold text-gray-900">S.E.C.</p>
              <p className="text-xs text-gray-500">Société Ennajeh de Commerce</p>
            </div>
          </Link>

          <h1 className="text-3xl font-bold text-gray-900">Bon retour 👋</h1>
          <p className="mt-2 text-sm text-gray-600">
            Connectez-vous à votre espace pour gérer vos commandes et devis.
          </p>

          <div className="mt-8">
            <AuthForm mode="login" />
          </div>
        </div>
      </div>

      <div className="relative hidden w-1/2 bg-gradient-to-br from-blue-600 to-blue-800 md:block">
        <div className="absolute inset-0 flex flex-col items-center justify-center p-12 text-center text-white">
          <div className="mb-6 h-1 w-16 rounded bg-white/40" />
          <h2 className="text-3xl font-bold">
            L'aluminium de qualité, à portée de clic
          </h2>
          <p className="mt-4 max-w-md text-blue-100">
            Accédez à votre catalogue personnalisé, demandez des devis et suivez
            vos commandes en toute simplicité.
          </p>
          <div className="mt-10 grid grid-cols-3 gap-6 text-center">
            <div>
              <p className="text-2xl font-bold">1000+</p>
              <p className="text-xs text-blue-100">Produits</p>
            </div>
            <div>
              <p className="text-2xl font-bold">500+</p>
              <p className="text-xs text-blue-100">Clients</p>
            </div>
            <div>
              <p className="text-2xl font-bold">24h</p>
              <p className="text-xs text-blue-100">Réponse</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}