import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getSession } from "@/lib/session";

export async function POST(req: Request) {
  try {
    const session = await getSession();
    if (!session) return NextResponse.json({ error: "Non connecté" }, { status: 401 });

    const { panier, total, signature } = await req.json();
    
    if (!panier || panier.length === 0) {
      return NextResponse.json({ error: "Panier vide" }, { status: 400 });
    }

    // 1. Vérification du stock
    for (const item of panier) {
      const produit = await prisma.produit.findUnique({
        where: { id: item.id },
        select: { nom: true, stock: true },
      });

      if (!produit) {
        return NextResponse.json({ error: `Le produit "${item.nom}" n'existe plus.` }, { status: 400 });
      }

      if (produit.stock < item.quantite) {
        return NextResponse.json(
          { error: `Stock insuffisant pour "${produit.nom}". Stock disponible : ${produit.stock}.` },
          { status: 400 }
        );
      }
    }

    // 2. Vérification de l'adresse
    const user = await prisma.user.findUnique({ where: { id: session.userId } });
    if (!user?.address) {
      return NextResponse.json(
        { error: "Veuillez renseigner votre adresse dans votre profil avant de commander." },
        { status: 400 }
      );
    }

    const numero = `CMD-${Date.now()}`;

    // 👇 3. Calcul de la date prévisionnelle (par exemple, 3 jours après)
    const datePrevue = new Date();
    datePrevue.setDate(datePrevue.getDate() + 3);

    // 4. Création de la commande
    const commande = await prisma.commande.create({
      data: {
        numero,
        clientId: session.userId,
        total,
        statut: "EN_ATTENTE",
        adresseLivraison: user.address,
        fraisLivraison: 7.00, 
        signature: signature || null,
        dateLivraisonPrevue: datePrevue, // 👈 AJOUTER CETTE LIGNE
        lignes: {
          create: panier.map((item: any) => ({
            produitId: item.id,
            quantite: item.quantite,
            prixUnitaire: item.prix || 0,
          })),
        },
      },
    });

    // 5. Mise à jour du stock (soustraction)
    for (const item of panier) {
      await prisma.produit.update({
        where: { id: item.id },
        data: { stock: { decrement: item.quantite } },
      });
    }

    return NextResponse.json(commande, { status: 201 });
  } catch (error) {
    console.error("Erreur API Commande:", error);
    return NextResponse.json({ error: "Erreur serveur" }, { status: 500 });
  }
}