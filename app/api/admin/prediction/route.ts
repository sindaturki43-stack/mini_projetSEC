import { NextResponse } from "next/server";
import fs from "fs";
import path from "path";

export const dynamic = 'force-dynamic'; 

export async function GET() {
  try {
    const filePath = path.join(process.cwd(), "prediction/resultats.json");
    const fileContent = fs.readFileSync(filePath, "utf-8");
    return NextResponse.json(JSON.parse(fileContent));
  } catch (error) {
    console.error("Erreur lecture resultats.json :", error);
    return NextResponse.json({ error: "Impossible de lire les prédictions" }, { status: 500 });
  }
}