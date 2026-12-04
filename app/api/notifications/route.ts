import { NextResponse } from "next/server";
import { getSession } from "@/lib/session";
import { prisma } from "@/lib/prisma";

export async function GET() {
  try {
    const session = await getSession();
    if (!session) return NextResponse.json({ notifications: [] }, { status: 401 });

    const [commandes, devis, factures] = await Promise.all([
      prisma.commande.findMany({ where: { clientId: session.userId }, orderBy: { createdAt: "desc" }, take: 5 }),
      prisma.devis.findMany({ where: { clientId: session.userId }, orderBy: { createdAt: "desc" }, take: 5 }),
      prisma.facture.findMany({ where: { clientId: session.userId }, orderBy: { createdAt: "desc" }, take: 5 }),
    ]);

    const notifications = [
      ...commandes.map((cmd) => ({
        id: `cmd-${cmd.id}`, type: "commande", title: `Commande ${cmd.numero}`,
        message: `Votre commande a été enregistrée. Statut actuel : ${cmd.statut.replace("_", " ")}.`,
        date: cmd.createdAt, icon: "📦", color: "bg-blue-100 text-blue-700", link: `/client/commandes`,
      })),
      ...devis.map((d) => ({
        id: `dev-${d.id}`, type: "devis", title: `Facture Pro forma ${d.numero}`,
        message: `Votre devis a été généré. Montant estimé : ${d.total.toFixed(2)} DT.`,
        date: d.createdAt, icon: "📄", color: "bg-orange-100 text-orange-700", link: `/client/devis/${d.id}`,
      })),
      ...factures.map((f) => ({
        id: `fac-${f.id}`, type: "facture", title: `Facture définitive ${f.numero}`,
        message: `Votre facture définitive est disponible. Montant : ${f.total.toFixed(2)} DT.`,
        date: f.createdAt, icon: "🧾", color: "bg-green-100 text-green-700", link: `/client/factures/${f.id}`,
      })),
    ].sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());

    return NextResponse.json({ notifications });
  } catch (error) {
    return NextResponse.json({ error: "Erreur serveur" }, { status: 500 });
  }
}