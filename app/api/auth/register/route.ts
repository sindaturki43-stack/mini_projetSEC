import { NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import { prisma } from "@/lib/prisma";
import { registerSchema } from "@/lib/validation";
import { createSession } from "@/lib/session";

export async function POST(req: Request) {
  try {
    const body = await req.json().catch(() => null);
    const parsed = registerSchema.safeParse(body);

    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0].message },
        { status: 400 }
      );
    }

    const { name, email, password, phone, address, cin, birthDate } = parsed.data;

    // Vérifier si l'email existe déjà
    const existing = await prisma.user.findUnique({ where: { email } });
    if (existing) {
      return NextResponse.json(
        { error: "Cet email est déjà utilisé" },
        { status: 409 }
      );
    }

    // Vérifier si le CIN existe déjà (si fourni)
    if (cin) {
      const existingCin = await prisma.user.findUnique({ where: { cin } });
      if (existingCin) {
        return NextResponse.json(
          { error: "Ce CIN est déjà utilisé" },
          { status: 409 }
        );
      }
    }

    // Hacher le mot de passe
    const hash = await bcrypt.hash(password, 10);

    // Créer l'utilisateur avec tous les champs
    const user = await prisma.user.create({
      data: {
        name,
        email,
        password: hash,
        phone: phone || null,
        address: address || null,  // 👈 L'adresse de la carte est enregistrée
        cin: cin || null,
        birthDate: birthDate ? new Date(birthDate) : null,
      },
    });

    await createSession(user.id);

    return NextResponse.json(
      {
        id: user.id,
        name: user.name,
        email: user.email,
        role: user.role,
      },
      { status: 201 }
    );
  } catch (error) {
    console.error("Erreur register:", error);
    return NextResponse.json(
      { error: "Erreur serveur" },
      { status: 500 }
    );
  }
}