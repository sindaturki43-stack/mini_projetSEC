import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getSession } from "@/lib/session";

export async function POST(req: Request) {
  try {
    const session = await getSession();
    if (!session) return NextResponse.json({ error: "Non connecté" }, { status: 401 });

    const { lignes, notes } = await req.json();

    if (!lignes || lignes.length === 0) {
      return NextResponse.json({ error: "Panier vide" }, { status: 400 });
    }

    // Générer un numéro unique
    const numero = `DEV-${Date.now()}`;

    // Calculer le total
    const total = lignes.reduce((acc: number, l: any) => acc + (l.prixUnitaire * l.quantite), 0);

    // Créer le devis en base de données
    const devis = await prisma.devis.create({
      data: {
        numero,
        clientId: session.userId,
        total,
        notes,
        lignes: {
          create: lignes.map((l: any) => ({
            produitId: l.produitId,
            quantite: l.quantite,
            prixUnitaire: l.prixUnitaire,
            couleur: l.couleur || null,
            dimensions: l.dimensions || null,
          })),
        },
      },
    });

    return NextResponse.json(devis);
  } catch (error) {
    console.error("Erreur API Devis:", error);
    return NextResponse.json({ error: "Erreur serveur" }, { status: 500 });
  }
}