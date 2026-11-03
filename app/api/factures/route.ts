import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireAdmin } from "@/lib/auth-helpers";

export async function POST(req: Request) {
  try {
    await requireAdmin();
    const { commandeId } = await req.json();

    // Vérifier si la commande existe et n'a pas déjà de facture
    const commande = await prisma.commande.findUnique({
      where: { id: commandeId },
      include: { facture: true }
    });

    if (!commande) return NextResponse.json({ error: "Commande introuvable" }, { status: 404 });
    if (commande.facture) return NextResponse.json({ error: "Facture déjà générée" }, { status: 400 });

    // Générer un numéro de facture unique
    const numero = `FAC-${Date.now()}`;

    const facture = await prisma.facture.create({
      data: {
        numero,
        commandeId,
        clientId: commande.clientId,
        total: commande.total,
        statut: "PAYEE", // On suppose qu'elle est payée à la création
      },
    });

    return NextResponse.json(facture);
  } catch {
    return NextResponse.json({ error: "Erreur serveur" }, { status: 500 });
  }
}