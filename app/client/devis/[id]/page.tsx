import { prisma } from "@/lib/prisma";
import { notFound, redirect } from "next/navigation";
import Image from "next/image";
import { getSession } from "@/lib/session";
import Link from "next/link";
import PrintButton from "@/components/client/PrintButton";

type Params = { params: Promise<{ id: string }> };

export default async function DevisDocumentPage({ params }: Params) {
  const { id } = await params;
  const session = await getSession();
  if (!session) redirect("/login");

  const devis = await prisma.devis.findUnique({
    where: { id: parseInt(id) },
    include: {
      client: true,
      lignes: { include: { produit: true } },
    },
  });

  if (!devis || devis.clientId !== session.userId) notFound();

  return (
    <div className="min-h-screen bg-gray-100 p-8 print:bg-white print:p-0">
      
      {/* Boutons d'action (Retour + Imprimer) */}
      <div className="mx-auto mb-4 flex max-w-4xl justify-between print:hidden">
        <Link 
          href="/client/devis" 
          className="rounded-lg border border-gray-300 bg-white px-4 py-2 text-sm font-medium text-gray-700 hover:bg-gray-50"
        >
          ← Retour à mes devis
        </Link>
        <PrintButton />
      </div>

      {/* Document A4 */}
      <div className="mx-auto max-w-4xl bg-white p-12 shadow-lg print:shadow-none">
        
        {/* En-tête */}
        <div className="flex justify-between border-b pb-6">
          <div>
            <Image src="/logo.png" alt="S.E.C." width={80} height={80} className="h-20 w-auto" />
            <h2 className="mt-2 text-xl font-bold text-gray-900">SOCIÉTÉ ENNAJEH DE COMMERCE</h2>
            <p className="text-sm text-gray-600">Avenue Ennasr, Bir Challouf, Nabeul 8000</p>
            <p className="text-sm text-gray-600">Tél : 72 271 791</p>
          </div>
          <div className="text-right">
            <h1 className="text-3xl font-bold text-gray-900">FACTURE PRO FORMA</h1>
            <p className="mt-2 font-medium text-red-600">*** Non payée ***</p>
            <p className="mt-4 text-sm"><strong>N° :</strong> {devis.numero}</p>
            <p className="text-sm"><strong>Date :</strong> {new Date(devis.createdAt).toLocaleDateString("fr-FR")}</p>
          </div>
        </div>

        {/* Infos client */}
        <div className="mt-8">
          <h3 className="text-sm font-bold uppercase text-gray-500">Informations client</h3>
          <p className="mt-1 font-medium text-gray-900">{devis.client.name}</p>
          <p className="text-sm text-gray-600">{devis.client.email}</p>
          <p className="text-sm text-gray-600">{devis.client.phone || ""}</p>
          <p className="text-sm text-gray-600">{devis.client.address || ""}</p>
        </div>

        {/* Tableau des produits */}
        <table className="mt-8 w-full text-sm">
          <thead className="border-b-2 border-gray-300 text-left">
            <tr>
              <th className="py-2">Désignation</th>
              <th className="py-2 text-center">Couleur / Dim.</th>
              <th className="py-2 text-center">Qté</th>
              <th className="py-2 text-right">P.U. (DT)</th>
              <th className="py-2 text-right">Total HT</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-200">
            {devis.lignes.map((ligne) => (
              <tr key={ligne.id}>
                <td className="py-3">
                  <p className="font-medium text-gray-900">{ligne.produit.nom}</p>
                  <p className="text-xs text-gray-500">Réf: {ligne.produit.reference}</p>
                </td>
                <td className="py-3 text-center text-xs text-gray-700">
                  {ligne.couleur && <div>{ligne.couleur}</div>}
                  {ligne.dimensions && <div>{ligne.dimensions}</div>}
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
            <div className="flex justify-between">
              <span className="text-gray-600">Total HT :</span>
              <span className="font-medium text-gray-900">{devis.total.toFixed(2)} DT</span>
            </div>
            <div className="flex justify-between">
              <span className="text-gray-600">TVA (0%) :</span>
              <span className="font-medium text-gray-900">0.00 DT</span>
            </div>
            <div className="flex justify-between border-t border-gray-300 pt-2 text-lg font-bold">
              <span className="text-gray-900">Total TTC :</span>
              <span className="text-blue-600">{devis.total.toFixed(2)} DT</span>
            </div>
          </div>
        </div>

        {/* Notes */}
        {devis.notes && (
          <div className="mt-8 rounded-lg bg-gray-50 p-4 text-sm print:border print:bg-transparent">
            <p className="font-medium text-gray-700">Remarques :</p>
            <p className="text-gray-600">{devis.notes}</p>
          </div>
        )}

        <div className="mt-16 text-center text-xs text-gray-400 print:mt-24">
          <p>Ce document est une facture pro forma. Il ne constitue pas une preuve de paiement.</p>
          <p>Les prix sont susceptibles d'être modifiés selon les conditions de l'entreprise.</p>
        </div>
      </div>
    </div>
  );
}