import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireAdmin } from "@/lib/auth-helpers";
import { produitSchema } from "@/lib/validation-produit";

type Params = { params: Promise<{ id: string }> };

// PUT /api/produits/[id] — modifier un produit
export async function PUT(req: Request, { params }: Params) {
  await requireAdmin();

  const { id } = await params;
  const produitId = parseInt(id, 10);
  if (isNaN(produitId)) {
    return NextResponse.json({ error: "ID invalide" }, { status: 400 });
  }

  const body = await req.json().catch(() => null);
  const parsed = produitSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0].message },
      { status: 400 }
    );
  }

  const data = parsed.data;

  // Vérifier que la référence n'est pas déjà prise par un AUTRE produit
  const conflict = await prisma.produit.findFirst({
    where: {
      reference: data.reference,
      NOT: { id: produitId },
    },
  });
  if (conflict) {
    return NextResponse.json(
      { error: "Cette référence est déjà utilisée" },
      { status: 409 }
    );
  }

  const produit = await prisma.produit.update({
    where: { id: produitId },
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

  return NextResponse.json(produit);
}

// DELETE /api/produits/[id] — supprimer un produit
export async function DELETE(_req: Request, { params }: Params) {
  await requireAdmin();

  const { id } = await params;
  const produitId = parseInt(id, 10);
  if (isNaN(produitId)) {
    return NextResponse.json({ error: "ID invalide" }, { status: 400 });
  }

  await prisma.produit.delete({ where: { id: produitId } });
  return NextResponse.json({ ok: true });
}