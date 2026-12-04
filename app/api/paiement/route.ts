import { NextResponse } from "next/server";
import Stripe from "stripe";

const stripe = new Stripe(process.env.STRIPE_SECRET_KEY!, {
  //apiVersion: "2024-06-20",
  apiVersion: "2026-10-28.endive",
});

export async function POST(req: Request) {
  try {
    const { total } = await req.json();

    // Stripe utilise les centimes
    const amount = Math.round(total * 100);

    const paymentIntent = await stripe.paymentIntents.create({
      amount,
      currency: "eur", // On utilise EUR pour tester (Stripe ne supporte pas toujours DT)
      automatic_payment_methods: { enabled: true },
    });

    return NextResponse.json({ clientSecret: paymentIntent.client_secret });
  } catch (error) {
    console.error(error);
    return NextResponse.json({ error: "Erreur de paiement" }, { status: 500 });
  }
}