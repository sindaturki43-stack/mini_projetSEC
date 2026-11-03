import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireAdmin } from "@/lib/auth-helpers";

// GET : Lister tous les clients
export async function GET() {
  try {
    await requireAdmin();
    const clients = await prisma.user.findMany({
      where: { role: "CLIENT" }, // On ne veut pas voir les admins ici
      orderBy: { createdAt: "desc" },
      select: {
        id: true,
        name: true,
        email: true,
        phone: true,
        address: true,
        createdAt: true,
      }
    });
    return NextResponse.json(clients);
  } catch {
    return NextResponse.json({ error: "Non autorisé" }, { status: 401 });
  }
}