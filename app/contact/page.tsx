import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";

export default function ContactPage() {
  return (
    <div className="min-h-screen bg-gray-50">
      <Navbar />

      <div className="mx-auto max-w-7xl px-6 py-16">
        {/* Titre */}
        <div className="text-center mb-12">
          <h1 className="text-4xl font-bold text-gray-900 md:text-5xl">
            Contactez <span className="text-blue-600">S.E.C.</span>
          </h1>
          <p className="mt-4 text-lg text-gray-600">
            Une question ? Un projet ? Notre équipe est à votre écoute.
          </p>
        </div>

        {/* Contenu centré (sans le formulaire) */}
        <div className="mx-auto max-w-4xl grid gap-8 lg:grid-cols-2">
          
          {/* Coordonnées */}
          <div className="rounded-2xl border border-gray-200 bg-white p-8 shadow-sm">
            <h2 className="text-2xl font-bold text-gray-900 mb-6">Nos coordonnées</h2>
            
            <div className="space-y-6">
              <div className="flex items-start gap-4">
                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-blue-50 text-xl">📍</div>
                <div>
                  <p className="font-semibold text-gray-900">Adresse</p>
                  <p className="text-sm text-gray-600">Avenue Ennasr, Bir Challouf, El Assouak<br />Nabeul 8000, Tunisie</p>
                </div>
              </div>

              <div className="flex items-start gap-4">
                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-blue-50 text-xl">📞</div>
                <div>
                  <p className="font-semibold text-gray-900">Téléphone</p>
                  <p className="text-sm text-gray-600">72 271 791</p>
                  <p className="text-sm text-gray-600">98 309 756 (Samir Boumaila)</p>
                </div>
              </div>

              <div className="flex items-start gap-4">
                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-blue-50 text-xl">✉️</div>
                <div>
                  <p className="font-semibold text-gray-900">Email</p>
                  <p className="text-sm text-gray-600">contact@sec.tn</p>
                </div>
              </div>

              <div className="flex items-start gap-4">
                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-blue-50 text-xl">🕒</div>
                <div>
                  <p className="font-semibold text-gray-900">Horaires</p>
                  <p className="text-sm text-gray-600">Lundi - Vendredi : 8h00 - 17h00</p>
                  <p className="text-sm text-gray-600">Samedi : 8h00 - 12h00</p>
                </div>
              </div>
            </div>
          </div>

          {/* Carte / Localisation */}
          <div className="rounded-2xl border border-gray-200 bg-white p-8 shadow-sm">
            <h2 className="text-2xl font-bold text-gray-900 mb-4">Notre localisation</h2>
            
            {/* Carte visuelle cliquable */}
            <a 
              href="https://www.google.com/maps/search/?api=1&query=Avenue+Ennasr+Bir+Challouf+El+Assouak+Nabeul+8000+Tunisie"
              target="_blank"
              rel="noopener noreferrer"
              className="group block overflow-hidden rounded-xl transition hover:shadow-lg"
            >
              <div className="relative aspect-video w-full overflow-hidden rounded-xl bg-gray-100">
                <iframe
                  src="https://www.openstreetmap.org/export/embed.html?bbox=10.700%2C36.420%2C10.780%2C36.480&layer=mapnik&marker=36.4513%2C10.7357"
                  width="100%"
                  height="100%"
                  style={{ border: 0, pointerEvents: "none" }}
                  loading="lazy"
                />
                <div className="absolute inset-0 flex items-center justify-center bg-black/20 opacity-0 transition group-hover:opacity-100">
                  <div className="rounded-lg bg-white px-4 py-2 shadow-lg font-medium text-gray-900 text-sm">
                    🗺️ Ouvrir dans Google Maps
                  </div>
                </div>
              </div>
            </a>

            <div className="mt-4">
              <a
                href="https://www.google.com/maps/search/?api=1&query=Avenue+Ennasr+Bir+Challouf+El+Assouak+Nabeul+8000+Tunisie"
                target="_blank"
                rel="noopener noreferrer"
                className="flex w-full items-center justify-center gap-2 rounded-lg bg-blue-600 py-3 text-sm font-medium text-white transition hover:bg-blue-700"
              >
                🗺️ Ouvrir dans Google Maps
              </a>
            </div>
          </div>
        </div>
      </div>

      <Footer />
    </div>
  );
}