import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireAdmin } from "@/lib/auth-helpers";

type Params = { params: Promise<{ id: string }> };

export async function PUT(req: Request, { params }: Params) {
  try {
    await requireAdmin();
    const { id } = await params;
    const { nom, description } = await req.json();

    if (!nom) return NextResponse.json({ error: "Le nom est requis" }, { status: 400 });

    const categorie = await prisma.categorie.update({
      where: { id: parseInt(id) },
      data: { nom, description },
    });
    return NextResponse.json(categorie);
  } catch {
    return NextResponse.json({ error: "Erreur lors de la modification" }, { status: 500 });
  }
}

export async function DELETE(_req: Request, { params }: Params) {
  try {
    await requireAdmin();
    const { id } = await params;
    
    // Grâce à onDelete: SetNull, les produits ne sont pas supprimés, ils passent en "Sans catégorie"
    await prisma.categorie.delete({ where: { id: parseInt(id) } });
    return NextResponse.json({ ok: true });
  } catch {
    return NextResponse.json({ error: "Erreur lors de la suppression" }, { status: 500 });
  }
}