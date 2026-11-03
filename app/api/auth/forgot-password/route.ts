import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import nodemailer from "nodemailer";

const transporter = nodemailer.createTransport({
  service: "gmail",
  auth: {
    user: process.env.EMAIL_USER,
    pass: process.env.EMAIL_PASS,
  },
  tls: {
    rejectUnauthorized: false, // 👈 CRUCIAL
  },
});

export async function POST(req: Request) {
  try {
    const { email } = await req.json();

    if (!email) {
      return NextResponse.json({ error: "Email requis" }, { status: 400 });
    }

    const user = await prisma.user.findUnique({ where: { email } });

    if (!user) {
      return NextResponse.json({ 
        message: "Si cet email existe, un code vous a été envoyé." 
      });
    }

    const code = Math.floor(100000 + Math.random() * 900000).toString();
    const expiry = new Date(Date.now() + 15 * 60 * 1000);

    await prisma.user.update({
      where: { id: user.id },
      data: { resetCode: code, resetCodeExpiry: expiry },
    });

    await transporter.sendMail({
      from: `"S.E.C." <${process.env.EMAIL_USER}>`,
      to: user.email,
      subject: "Réinitialisation de votre mot de passe - S.E.C.",
      html: `
        <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 20px; background-color: #f9fafb;">
          <div style="background-color: #ffffff; padding: 30px; border-radius: 12px; border: 1px solid #e5e7eb;">
            <h1 style="color: #2563eb; margin-bottom: 10px;">S.E.C. - Réinitialisation</h1>
            <p style="color: #374151;">Bonjour <strong>${user.name}</strong>,</p>
            <p style="color: #374151;">Voici votre code de vérification :</p>
            
            <div style="background-color: #f3f4f6; padding: 20px; text-align: center; font-size: 32px; font-weight: bold; letter-spacing: 8px; border-radius: 8px; margin: 20px 0; color: #111827;">
              ${code}
            </div>
            
            <p style="color: #374151;">Ce code expirera dans <strong>15 minutes</strong>.</p>
            <p style="color: #6b7280; font-size: 12px;">Si vous n'avez pas demandé cette réinitialisation, ignorez cet email.</p>
          </div>
        </div>
      `,
    });

    return NextResponse.json({ 
      message: "Si cet email existe, un code vous a été envoyé." 
    });
  } catch (error: any) {
    console.error("❌ ERREUR FORGOT PASSWORD:", error.message);
    return NextResponse.json({ 
      error: "Erreur serveur", 
      detail: error.message 
    }, { status: 500 });
  }
}