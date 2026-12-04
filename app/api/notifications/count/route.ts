import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getSession } from "@/lib/session";

export async function GET() {
  try {
    const session = await getSession();
    if (!session) return NextResponse.json({ ids: [] }, { status: 401 });

    //const userId = session.userId || (session.user && session.user.id);
    const userId = session.userId;
    if (!userId) return NextResponse.json({ ids: [] });

    const [commandes, devis, factures] = await Promise.all([
      prisma.commande.findMany({ where: { clientId: userId }, select: { id: true } }),
      prisma.devis.findMany({ where: { clientId: userId }, select: { id: true } }),
      prisma.facture.findMany({ where: { clientId: userId }, select: { id: true } }),
    ]);

    // On renvoie la liste de tous les IDs sous forme de chaînes (ex: "cmd-1", "fac-1")
    const allIds = [
      ...commandes.map(c => `cmd-${c.id}`),
      ...devis.map(d => `dev-${d.id}`),
      ...factures.map(f => `fac-${f.id}`)
    ];

    return NextResponse.json({ ids: allIds });
  } catch (error) {
    return NextResponse.json({ ids: [] }, { status: 500 });
  }
}