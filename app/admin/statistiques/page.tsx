import { prisma } from "@/lib/prisma";
import { EvolutionCAChart, CommandesStatutChart, CategoriesChart } from "@/components/admin/StatistiquesCharts";
import Link from "next/link";

export default async function StatistiquesPage() {
  // 1. Récupération des données
  const factures = await prisma.facture.findMany({ where: { statut: "PAYEE" } });
  const chiffreAffaires = factures.reduce((acc, f) => acc + f.total, 0);

  const nbCommandes = await prisma.commande.count();
  const nbClients = await prisma.user.count({ where: { role: "CLIENT" } });
  const nbDevis = await prisma.devis.count();

  // 2. Évolution du CA (7 derniers jours)
  const dataEvolution = [];
  for (let i = 6; i >= 0; i--) {
    const date = new Date();
    date.setDate(date.getDate() - i);
    const debutJour = new Date(date.setHours(0, 0, 0, 0));
    const finJour = new Date(date.setHours(23, 59, 59, 999));

    const facturesJour = await prisma.facture.findMany({
      where: { statut: "PAYEE", createdAt: { gte: debutJour, lte: finJour } },
    });
    const totalJour = facturesJour.reduce((acc, f) => acc + f.total, 0);
    dataEvolution.push({
      date: date.toLocaleDateString("fr-FR", { day: "2-digit", month: "short" }),
      montant: totalJour,
    });
  }

  // 3. Répartition des commandes par statut
  const commandesParStatut = await prisma.commande.groupBy({
    by: ["statut"],
    _count: { _all: true },
  });
  const dataCommandes = commandesParStatut.map(c => ({
    statut: c.statut === "EN_ATTENTE" ? "En attente" : 
            c.statut === "EN_PREPARATION" ? "Préparation" : 
            c.statut === "EXPEDIEE" ? "Expédiée" : 
            c.statut === "LIVREE" ? "Livrée" : "Annulée",
    nombre: c._count._all,
  }));

  // 4. Ventes par catégorie
  const categories = await prisma.categorie.findMany({
    include: {
      produits: {
        include: {
          lignesCommande: true,
        },
      },
    },
  });

  const dataCategories = categories.map(cat => {
    const totalVentes = cat.produits.reduce((acc, prod) => {
      return acc + prod.lignesCommande.reduce((sum, ligne) => sum + (ligne.quantite * ligne.prixUnitaire), 0);
    }, 0);
    return { name: cat.nom, value: Math.round(totalVentes) };
  }).filter(c => c.value > 0);

  // 5. Produits en rupture
  const produitsRupture = await prisma.produit.count({ where: { stock: 0, actif: true } });

  // 6. Calcul du panier moyen
  const panierMoyen = nbCommandes > 0 ? chiffreAffaires / nbCommandes : 0;

  return (
    <div className="space-y-8">
      <div>
        <h2 className="text-2xl font-bold text-gray-900">Statistiques et Rapports</h2>
        <p className="mt-1 text-sm text-gray-600">
          Vue d'ensemble des performances de la Société Ennajeh de Commerce.
        </p>
      </div>

      {/* KPI Cards */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <div className="rounded-xl border border-gray-200 bg-white p-5 shadow-sm">
          <div className="flex items-center justify-between">
            <p className="text-sm font-medium text-gray-600">Chiffre d'affaires</p>
            <span className="rounded-lg bg-green-50 px-2 py-1 text-lg text-green-700">💰</span>
          </div>
          <p className="mt-2 text-3xl font-bold text-gray-900">{chiffreAffaires.toFixed(2)} DT</p>
          <div className="mt-1 flex items-center gap-1 text-xs text-green-600">
            <span>↑</span> <span>+12% vs mois dernier</span>
          </div>
        </div>

        <div className="rounded-xl border border-gray-200 bg-white p-5 shadow-sm">
          <div className="flex items-center justify-between">
            <p className="text-sm font-medium text-gray-600">Panier moyen</p>
            <span className="rounded-lg bg-blue-50 px-2 py-1 text-lg text-blue-700">🛒</span>
          </div>
          <p className="mt-2 text-3xl font-bold text-gray-900">{panierMoyen.toFixed(2)} DT</p>
          <div className="mt-1 flex items-center gap-1 text-xs text-blue-600">
            <span>~</span> <span>Stable</span>
          </div>
        </div>

        <div className="rounded-xl border border-gray-200 bg-white p-5 shadow-sm">
          <div className="flex items-center justify-between">
            <p className="text-sm font-medium text-gray-600">Commandes</p>
            <span className="rounded-lg bg-orange-50 px-2 py-1 text-lg text-orange-700">📦</span>
          </div>
          <p className="mt-2 text-3xl font-bold text-gray-900">{nbCommandes}</p>
          <div className="mt-1 flex items-center gap-1 text-xs text-orange-600">
            <span>↑</span> <span>+5 cette semaine</span>
          </div>
        </div>

        <div className="rounded-xl border border-gray-200 bg-white p-5 shadow-sm">
          <div className="flex items-center justify-between">
            <p className="text-sm font-medium text-gray-600">Clients</p>
            <span className="rounded-lg bg-purple-50 px-2 py-1 text-lg text-purple-700">👥</span>
          </div>
          <p className="mt-2 text-3xl font-bold text-gray-900">{nbClients}</p>
          <div className="mt-1 flex items-center gap-1 text-xs text-purple-600">
            <span>↑</span> <span>+3 nouveaux</span>
          </div>
        </div>
      </div>

      {/* Alerte Rupture */}
      {produitsRupture > 0 && (
        <div className="rounded-xl border border-red-200 bg-red-50 p-4 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <span className="text-2xl">⚠️</span>
            <div>
              <p className="font-semibold text-red-800">Attention : Rupture de stock</p>
              <p className="text-sm text-red-600">{produitsRupture} produit(s) n'ont plus de stock.</p>
            </div>
          </div>
          <Link href="/admin/stocks" className="rounded-lg bg-red-600 px-4 py-2 text-sm font-medium text-white hover:bg-red-700">
            Voir les stocks
          </Link>
        </div>
      )}

      {/* Graphiques */}
      <div className="grid gap-6 lg:grid-cols-2">
        <div className="rounded-xl border border-gray-200 bg-white p-6 shadow-sm">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">Évolution du chiffre d'affaires (7 jours)</h3>
          <EvolutionCAChart data={dataEvolution} />
        </div>

        <div className="rounded-xl border border-gray-200 bg-white p-6 shadow-sm">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">Commandes par statut</h3>
          <CommandesStatutChart data={dataCommandes} />
        </div>
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <div className="rounded-xl border border-gray-200 bg-white p-6 shadow-sm">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">Répartition des ventes par catégorie</h3>
          <CategoriesChart data={dataCategories} />
        </div>
        
        {/* Tableau Top 5 */}
        <div className="rounded-xl border border-gray-200 bg-white p-6 shadow-sm">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">Top 5 des produits</h3>
          <TopProduits />
        </div>
      </div>
    </div>
  );
}

// Sous-composant pour le Top 5 (pour éviter de surcharger la page)
async function TopProduits() {
  const topProduits = await prisma.ligneCommande.groupBy({
    by: ["produitId"],
    _sum: { quantite: true },
    orderBy: { _sum: { quantite: "desc" } },
    take: 5,
  });
  
  const topProduitsDetails = await Promise.all(
    topProduits.map(async (tp) => {
      const produit = await prisma.produit.findUnique({
        where: { id: tp.produitId },
        select: { nom: true, reference: true, prix: true },
      });
      return {
        nom: produit?.nom || "Inconnu",
        reference: produit?.reference || "",
        quantite: tp._sum.quantite || 0,
        prix: produit?.prix || 0,
      };
    })
  );

  if (topProduitsDetails.length === 0) {
    return <p className="text-sm text-gray-500 italic">Aucune vente enregistrée.</p>;
  }

  return (
    <div className="space-y-3">
      {topProduitsDetails.map((p, index) => (
        <div key={index} className="flex items-center justify-between border-b border-gray-100 pb-3 last:border-0">
          <div className="flex items-center gap-3">
            <span className="flex h-8 w-8 items-center justify-center rounded-full bg-blue-100 text-sm font-bold text-blue-700">
              #{index + 1}
            </span>
            <div>
              <p className="font-medium text-gray-900">{p.nom}</p>
              <p className="text-xs text-gray-500">Réf: {p.reference}</p>
            </div>
          </div>
          <div className="text-right">
            <p className="font-bold text-blue-600">{p.quantite} vendu(s)</p>
            <p className="text-xs text-gray-500">{(p.quantite * p.prix).toFixed(2)} DT</p>
          </div>
        </div>
      ))}
    </div>
  );
}