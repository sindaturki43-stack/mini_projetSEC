import { NextResponse } from "next/server";
import fs from "fs";
import path from "path";

export async function GET() {
  try {
    const filePath = path.join(process.cwd(), "prediction/resultats.json");
    const fileContent = fs.readFileSync(filePath, "utf-8");
    return NextResponse.json(JSON.parse(fileContent));
  } catch (error) {
    return NextResponse.json({ error: "Impossible de lire les prédictions" }, { status: 500 });
  }
}