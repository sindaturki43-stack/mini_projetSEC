import Link from "next/link";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";

export default function Home() {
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

      {/* NOS CATÉGORIES */}
      <section className="py-20">
        <div className="mx-auto max-w-7xl px-6">
          <div className="mb-12 text-center">
            <h2 className="text-3xl font-bold text-gray-900 md:text-4xl">
              Nos catégories de produits
            </h2>
            <p className="mt-4 text-gray-600">
              Découvrez notre gamme complète de solutions en aluminium
            </p>
          </div>

          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {[
              { title: "Menuiserie battante", desc: "Portes et fenêtres classiques" },
              { title: "Menuiserie coulissante", desc: "Baies vitrées et portes coulissantes" },
              { title: "Cloisons intérieures", desc: "Séparations élégantes et modernes" },
              { title: "Volets roulants", desc: "Protection et isolation" },
              { title: "Garde-corps", desc: "Sécurité et design" },
              { title: "Façades et brise-soleil", desc: "Architecture contemporaine" },
              { title: "Pergolas", desc: "Espaces extérieurs ombragés" },
              { title: "Autres produits", desc: "Solutions sur mesure" },
            ].map((cat) => (
              <Link
                key={cat.title}
                href="/produits"
                className="group rounded-xl border border-gray-200 bg-white p-6 transition hover:border-blue-600 hover:shadow-lg"
              >
                <div className="mb-4 h-32 rounded-lg bg-gradient-to-br from-gray-100 to-gray-200" />
                <h3 className="font-semibold text-gray-900 group-hover:text-blue-600">
                  {cat.title}
                </h3>
                <p className="mt-1 text-sm text-gray-500">{cat.desc}</p>
                <p className="mt-3 text-sm font-medium text-blue-600">
                  Explorer →
                </p>
              </Link>
            ))}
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