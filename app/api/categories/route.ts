import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireAdmin } from "@/lib/auth-helpers";

export async function POST(req: Request) {
  try {
    await requireAdmin();
    const { nom, description } = await req.json();

    if (!nom) return NextResponse.json({ error: "Le nom est requis" }, { status: 400 });

    const slug = nom.toLowerCase().trim().replace(/[^a-z0-9]+/g, "-").replace(/(^-|-$)/g, "");

    const existing = await prisma.categorie.findFirst({
      where: { OR: [{ nom }, { slug }] }
    });

    if (existing) return NextResponse.json({ error: "Cette catégorie existe déjà" }, { status: 409 });

    const categorie = await prisma.categorie.create({
      data: { nom, slug, description },
    });
    return NextResponse.json(categorie, { status: 201 });
  } catch {
    return NextResponse.json({ error: "Erreur serveur" }, { status: 500 });
  }
}