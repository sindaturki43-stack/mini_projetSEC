import Link from "next/link";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import { prisma } from "@/lib/prisma";

export default async function Home() {
  // 👇 Récupérer les 4 derniers produits actifs pour les afficher
  const produits = await prisma.produit.findMany({
    where: { actif: true },
    orderBy: { createdAt: "desc" },
    take: 4, // On affiche les 4 premiers
  });

  return (
    <div className="min-h-screen bg-white">
      <Navbar />

      {/* HERO SECTION */}
      <section className="relative overflow-hidden bg-gradient-to-b from-gray-50 to-white py-20 md:py-32">
        <div className="mx-auto max-w-7xl px-6">
          <div className="mx-auto max-w-3xl text-center">
            <span className="mb-4 inline-block rounded-full bg-blue-50 px-4 py-1 text-sm font-medium text-blue-600">
              Depuis 2026 · Nabeul, Tunisie
            </span>
            <h1 className="text-4xl font-bold leading-tight text-gray-900 md:text-6xl">
              Construisons ensemble
              <br />
              <span className="text-blue-600">l'aluminium</span> de demain
            </h1>
            <p className="mt-6 text-lg text-gray-600">
              Société Ennajeh de Commerce conçoit et fabrique des solutions en aluminium
              sur mesure pour le bâtiment, l'industrie et bien plus encore.
              Découvrez des produits techniques et esthétiques adaptés à vos besoins.
            </p>
            <div className="mt-10 flex flex-col items-center justify-center gap-4 sm:flex-row">
              <Link
                href="/produits"
                className="rounded-full bg-blue-600 px-8 py-3 text-sm font-medium text-white transition hover:bg-blue-700"
              >
                Découvrir nos produits
              </Link>
              <Link
                href="/contact"
                className="rounded-full border border-gray-300 px-8 py-3 text-sm font-medium text-gray-700 transition hover:border-blue-600 hover:text-blue-600"
              >
                Nous contacter
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* CHIFFRES CLÉS */}
      <section className="border-y border-gray-100 bg-white py-16">
        <div className="mx-auto grid max-w-7xl grid-cols-2 gap-8 px-6 md:grid-cols-4">
          {[
            { number: "15+", label: "Années d'expertise" },
            { number: "500+", label: "Clients satisfaits" },
            { number: "1000+", label: "Produits disponibles" },
            { number: "24h", label: "Délai de réponse" },
          ].map((item) => (
            <div key={item.label} className="text-center">
              <p className="text-3xl font-bold text-blue-600 md:text-4xl">{item.number}</p>
              <p className="mt-2 text-sm text-gray-600">{item.label}</p>
            </div>
          ))}
        </div>
      </section>

      {/* 👇 NOS PRODUITS (remplace les catégories) */}
      <section className="py-20 bg-gray-50">
        <div className="mx-auto max-w-7xl px-6">
          <div className="mb-12 text-center">
            <h2 className="text-3xl font-bold text-gray-900 md:text-4xl">
              Nos produits 
            </h2>
            <p className="mt-4 text-gray-600">
              Découvrez une sélection de nos meilleurs produits en aluminium
            </p>
          </div>

          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {produits.map((produit) => (
              <Link
                key={produit.id}
                href={`/produits/${produit.id}`}
                className="group rounded-xl border border-gray-200 bg-white overflow-hidden transition hover:border-blue-600 hover:shadow-lg"
              >
                <div className="relative h-48 w-full overflow-hidden bg-gray-100">
                  {produit.image ? (
                    <img 
                      src={produit.image} 
                      alt={produit.nom} 
                      className="h-full w-full object-cover transition group-hover:scale-105" 
                    />
                  ) : (
                    <div className="flex h-full items-center justify-center text-4xl text-gray-300">📦</div>
                  )}
                </div>
                <div className="p-5">
                  <h3 className="font-semibold text-gray-900 group-hover:text-blue-600 line-clamp-1">
                    {produit.nom}
                  </h3>
                  <p className="mt-1 text-xs text-gray-500">Réf. {produit.reference}</p>
                  <p className="mt-3 text-lg font-bold text-blue-600">
                    {produit.prix ? `${produit.prix.toFixed(2)} DT` : "Prix à confirmer"}
                  </p>
                </div>
              </Link>
            ))}
          </div>

          <div className="mt-10 text-center">
            <Link 
              href="/produits" 
              className="inline-block rounded-full border border-blue-600 px-8 py-3 text-sm font-medium text-blue-600 transition hover:bg-blue-50"
            >
              Voir tout le catalogue →
            </Link>
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="bg-blue-600 py-16">
        <div className="mx-auto max-w-4xl px-6 text-center">
          <h2 className="text-3xl font-bold text-white md:text-4xl">
            Prêt à démarrer votre projet ?
          </h2>
          <p className="mt-4 text-blue-100">
            Créez votre compte et demandez un devis gratuit en quelques minutes.
          </p>
          <div className="mt-8 flex flex-col items-center justify-center gap-4 sm:flex-row">
            <Link
              href="/register"
              className="rounded-full bg-white px-8 py-3 text-sm font-medium text-blue-600 transition hover:bg-gray-100"
            >
              Créer un compte
            </Link> 
            <Link
              href="/login"
              className="rounded-full border border-blue-300 px-8 py-3 text-sm font-medium text-white transition hover:bg-blue-700"
            >
              Se connecter
            </Link>
          </div>
        </div>
      </section>

      <Footer />
    </div>
  );
}