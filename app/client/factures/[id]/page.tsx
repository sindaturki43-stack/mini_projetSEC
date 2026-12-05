import { prisma } from "@/lib/prisma";
import { notFound, redirect } from "next/navigation";
import Image from "next/image";
import { getSession } from "@/lib/session";
import Link from "next/link";
import PrintButton from "@/components/client/PrintButton";

type Params = { params: Promise<{ id: string }> };

export default async function FactureDocumentPage({ params }: Params) {
  const { id } = await params;
  const session = await getSession();
  if (!session) redirect("/login");

  const facture = await prisma.facture.findUnique({
    where: { id: parseInt(id) },
    include: {
      client: true,
      commande: { include: { lignes: { include: { produit: true } } } },
    },
  });

  if (!facture || facture.clientId !== session.userId) notFound();

  const signature = facture.commande.signature;

  return (
    <div className="min-h-screen bg-gray-100 p-8 print:bg-white print:p-0">
      
      {/* 👇 AJOUTER CE BLOC STYLE ICI */}
      <style>{`
        @media print {
          aside, header, nav, .no-print { display: none !important; }
          body, main { margin: 0 !important; padding: 0 !important; background: white !important; }
          .print-content { width: 100% !important; max-width: 100% !important; box-shadow: none !important; border: none !important; }
        }
      `}</style>
      {/* 👆 FIN DU BLOC STYLE */}

      {/* Boutons Retour et Imprimer */}
      <div className="mx-auto mb-4 flex max-w-4xl justify-between print:hidden">
        <Link 
          href="/client/factures" 
          className="rounded-lg border border-gray-300 bg-white px-4 py-2 text-sm font-medium text-gray-700 hover:bg-gray-50"
        >
          ← Retour à mes factures
        </Link>
        <PrintButton />
      </div>

      {/* Document A4 (ajout de la classe print-content) */}
      <div className="mx-auto max-w-4xl bg-white p-12 shadow-lg print:shadow-none print-content">
        
        {/* En-tête */}
        <div className="flex justify-between border-b pb-6">
          <div>
            <Image src="/logo.png" alt="S.E.C." width={80} height={80} className="h-20 w-auto" />
            <h2 className="mt-2 text-xl font-bold text-gray-900">SOCIÉTÉ ENNAJEH DE COMMERCE</h2>
            <p className="text-sm text-gray-600">Avenue Ennasr, Bir Challouf, Nabeul 8000</p>
            <p className="text-sm text-gray-600">Tél : 72 271 791</p>
          </div>
          <div className="text-right">
            <h1 className="text-3xl font-bold text-gray-900">FACTURE</h1>
            <p className="mt-2 text-sm font-medium text-green-600">Statut : {facture.statut}</p>
            <p className="text-sm text-gray-900"><strong>N° :</strong> {facture.numero}</p>
            <p className="mt-4 text-sm text-gray-900"><strong>Date :</strong> {new Date(facture.createdAt).toLocaleDateString("fr-FR")}</p>
            <p className="text-sm text-gray-900">Commande : {facture.commande.numero}</p>
          </div>
        </div>

        {/* Infos client */}
        <div className="mt-8">
          <h3 className="text-sm font-bold uppercase text-gray-500">Facturé à</h3>
          <p className="mt-1 font-medium text-gray-900">{facture.client.name}</p>
          <p className="text-sm text-gray-600">{facture.client.email}</p>
          <p className="text-sm text-gray-600">{facture.client.phone || ""}</p>
          <p className="text-sm text-gray-600">{facture.client.address || ""}</p>
        </div>

        {/* Tableau des produits */}
        <table className="mt-8 w-full text-sm">
          <thead className="border-b-2 border-gray-300 text-left text-gray-900">
            <tr>
              <th className="py-2">Désignation</th>
              <th className="py-2 text-center">Qté</th>
              <th className="py-2 text-right">P.U. (DT)</th>
              <th className="py-2 text-right">Total HT</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-200">
            {facture.commande.lignes.map((ligne) => (
              <tr key={ligne.id}>
                <td className="py-3">
                  <p className="font-medium text-gray-900">{ligne.produit.nom}</p>
                  <p className="text-xs text-gray-500">Réf: {ligne.produit.reference}</p>
                </td>
                <td className="py-3 text-center text-gray-900">{ligne.quantite}</td>
                <td className="py-3 text-right text-gray-900">{ligne.prixUnitaire.toFixed(2)}</td>
                <td className="py-3 text-right text-gray-900">{(ligne.quantite * ligne.prixUnitaire).toFixed(2)}</td>
              </tr>
            ))}
          </tbody>
        </table>

        {/* Totaux */}
        <div className="mt-6 flex justify-end">
          <div className="w-64 space-y-2 text-sm">
            <div className="flex justify-between border-t border-gray-300 pt-2 text-lg font-bold">
              <span className="text-gray-900">Total TTC :</span>
              <span className="text-blue-600">{facture.total.toFixed(2)} DT</span>
            </div>
          </div>
        </div>

        {/* 👇 SIGNATURE DU CLIENT */}
        {signature && (
          <div className="mt-16 flex justify-end pr-8">
            <div className="text-center">
              <p className="mb-2 text-sm font-bold text-gray-700">Signature du client</p>
              <div className="rounded-lg border border-gray-200 bg-white p-2">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img 
                  src={signature} 
                  alt="Signature du client" 
                  className="h-24 w-auto object-contain"
                />
              </div>
              <p className="mt-2 text-xs text-gray-500">{facture.client.name}</p>
            </div>
          </div>
        )}

        {/* Mentions légales */}
        <div className="mt-16 border-t border-gray-300 pt-4 text-xs text-gray-500">
          <p className="font-bold">SOCIÉTÉ ENNAJEH DE COMMERCE SUARL</p>
          <p>Capital social : [Montant] DT | Matricule Fiscal : [Numéro] | R.C : [Numéro]</p>
          <p>Avenue Ennasr, Bir Challouf, El Assouak, Nabeul 8000, Tunisie</p>
          <p>Tél : 72 271 791 | Email : contact@sec.tn</p>
        </div>

        <div className="mt-8 text-center text-xs text-gray-400">
          <p>Merci de votre confiance.</p>
        </div>
      </div>
    </div>
  );
}