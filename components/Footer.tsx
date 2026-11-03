import Link from "next/link";

export default function Footer() {
  return (
    <footer className="border-t border-gray-200 bg-gray-50">
      <div className="mx-auto grid max-w-7xl gap-8 px-6 py-12 md:grid-cols-4">
        <div>
          <h3 className="text-lg font-bold text-gray-900">S.E.C.</h3>
          <p className="mt-2 text-sm text-gray-600">
            Société Ennajeh de Commerce
            <br />
            Commerce de l'aluminium et produits métallurgiques
          </p>
        </div>

        <div>
          <h4 className="text-sm font-semibold text-gray-900">Navigation</h4>
          <ul className="mt-3 space-y-2 text-sm text-gray-600">
            <li><Link href="/" className="hover:text-blue-600">Accueil</Link></li>
            <li><Link href="/produits" className="hover:text-blue-600">Produits</Link></li>
            {/* 👇 "Réalisations" SUPPRIMÉ */}
            <li><Link href="/contact" className="hover:text-blue-600">Contact</Link></li>
          </ul>
        </div>

        <div>
          <h4 className="text-sm font-semibold text-gray-900">Mon compte</h4>
          <ul className="mt-3 space-y-2 text-sm text-gray-600">
            <li><Link href="/login" className="hover:text-blue-600">Connexion</Link></li>
            <li><Link href="/register" className="hover:text-blue-600">Inscription</Link></li>
            {/* 👇 "Mon espace" SUPPRIMÉ */}
          </ul>
        </div>

        <div>
          <h4 className="text-sm font-semibold text-gray-900">Contact</h4>
          <ul className="mt-3 space-y-2 text-sm text-gray-600">
            <li>Avenue Ennasr, Bir Challouf</li>
            <li>El Assouak, Nabeul 8000</li>
            <li>📞 72 271 791</li>
            <li>📱 98 309 756</li>
          </ul>
        </div>
      </div>

      <div className="border-t border-gray-200 py-4 text-center text-xs text-gray-500">
        © {new Date().getFullYear()} Société Ennajeh de Commerce. Tous droits réservés.
      </div>
    </footer>
  );
}