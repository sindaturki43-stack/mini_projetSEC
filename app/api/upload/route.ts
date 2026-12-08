import { NextResponse } from "next/server";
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

    for (const file of files) {
      // On ignore les fichiers non valides
      if (!allowedTypes.includes(file.type)) {
        continue; 
      }
      // On ignore les fichiers trop lourds (> 5Mo)
      if (file.size > 5 * 1024 * 1024) {
        continue; 
      }

      // CONVERSION EN BASE64 (plus de writeFile)
      const bytes = await file.arrayBuffer();
      const buffer = Buffer.from(bytes);
      const base64 = buffer.toString("base64");
      
      // On crée une URL "data:image/..." qui contient l'image
      const dataUrl = `data:${file.type};base64,${base64}`;
      
      urls.push(dataUrl);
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