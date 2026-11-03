import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireAdmin } from "@/lib/auth-helpers";

export async function POST(req: Request) {
  try {
    await requireAdmin();
    const { produitId, type, quantite, motif } = await req.json();

    if (!produitId || !type || !quantite || quantite <= 0) {
      return NextResponse.json({ error: "Données invalides" }, { status: 400 });
    }

    // Récupérer le produit actuel
    const produit = await prisma.produit.findUnique({ where: { id: produitId } });
    if (!produit) return NextResponse.json({ error: "Produit introuvable" }, { status: 404 });

    // Calculer le nouveau stock
    let nouveauStock = produit.stock;
    if (type === "ENTREE") {
      nouveauStock += quantite;
    } else if (type === "SORTIE") {
      nouveauStock -= quantite;
      if (nouveauStock < 0) {
        return NextResponse.json({ error: "Stock insuffisant pour cette sortie" }, { status: 400 });
      }
    }

    // Mettre à jour le stock ET enregistrer le mouvement en même temps
    const [produitModifie] = await prisma.$transaction([
      prisma.produit.update({
        where: { id: produitId },
        data: { 
          stock: nouveauStock,
          // Si le stock repasse au-dessus de 0, on le remet en "disponible"
          disponible: nouveauStock > 0 ? true : false 
        },
      }),
      prisma.mouvementStock.create({
        data: { produitId, type, quantite, motif },
      }),
    ]);

    return NextResponse.json(produitModifie);
  } catch (error) {
    console.error(error);
    return NextResponse.json({ error: "Erreur serveur" }, { status: 500 });
  }
}