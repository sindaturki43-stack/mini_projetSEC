import { NextResponse } from "next/server";
import { writeFile, mkdir } from "fs/promises";
import { join } from "path";
import { requireAdmin } from "@/lib/auth-helpers";

export async function POST(req: Request) {
  try {
    await requireAdmin();

    const formData = await req.formData();
    const files = formData.getAll("file") as File[];

    if (!files || files.length === 0) {
      return NextResponse.json(
        { error: "Aucun fichier fourni" },
        { status: 400 }
      );
    }

    const allowedTypes = ["image/jpeg", "image/png", "image/webp", "image/jpg"];
    const urls: string[] = [];
    const uploadDir = join(process.cwd(), "public", "images", "produits");
    await mkdir(uploadDir, { recursive: true });

    for (const file of files) {
      if (!allowedTypes.includes(file.type)) {
        continue; // On ignore les fichiers non valides
      }
      if (file.size > 5 * 1024 * 1024) {
        continue; // On ignore les fichiers trop lourds
      }

      const ext = file.name.split(".").pop() || "jpg";
      const timestamp = Date.now();
      const randomStr = Math.random().toString(36).substring(2, 8);
      const filename = `${timestamp}-${randomStr}.${ext}`;

      const bytes = await file.arrayBuffer();
      const buffer = Buffer.from(bytes);
      await writeFile(join(uploadDir, filename), buffer);

      urls.push(`/images/produits/${filename}`);
    }

    if (urls.length === 0) {
      return NextResponse.json(
        { error: "Aucune image valide n'a pu être uploadée" },
        { status: 400 }
      );
    }

    return NextResponse.json({ urls });
  } catch (error) {
    console.error("Erreur upload:", error);
    return NextResponse.json(
      { error: "Erreur lors de l'upload" },
      { status: 500 }
    );
  }
}