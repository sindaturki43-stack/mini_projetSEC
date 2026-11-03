import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireAdmin } from "@/lib/auth-helpers";

type Params = { params: Promise<{ id: string }> };

export async function PUT(req: Request, { params }: Params) {
  try {
    await requireAdmin();
    const { id } = await params;
    const { statut } = await req.json();

    const commande = await prisma.commande.update({
      where: { id: parseInt(id) },
      data: { statut },
    });

    return NextResponse.json(commande);
  } catch {
    return NextResponse.json({ error: "Erreur lors de la modification" }, { status: 500 });
  }
}