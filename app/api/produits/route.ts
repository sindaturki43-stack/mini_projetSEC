import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireAdmin } from "@/lib/auth-helpers";
import { produitSchema } from "@/lib/validation-produit";

// GET /api/produits — liste tous les produits
export async function GET() {
  const produits = await prisma.produit.findMany({
    orderBy: { createdAt: "desc" },
  });
  return NextResponse.json(produits);
}

// POST /api/produits — créer un produit (ADMIN uniquement)
export async function POST(req: Request) {
  await requireAdmin();

  const body = await req.json().catch(() => null);
  const parsed = produitSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0].message },
      { status: 400 }
    );
  }

  const data = parsed.data;

  // Vérifier que la référence est unique
  const existing = await prisma.produit.findUnique({
    where: { reference: data.reference },
  });
  if (existing) {
    return NextResponse.json(
      { error: "Cette référence existe déjà" },
      { status: 409 }
    );
  }

  const produit = await prisma.produit.create({
    data: {
      nom: data.nom,
      reference: data.reference,
      code: data.code || null,
      description: data.description || null,
      prix: data.prix,
      image: data.image || null,
      images: data.images || null,
      couleurs: data.couleurs || null,
      dimensions: data.dimensions || null,
      stock: data.stock || 0, 
      disponible: data.disponible,
      actif: data.actif,
      categorieId: data.categorieId ? Number(data.categorieId) : null, 
    },
  });

  return NextResponse.json(produit, { status: 201 });
}