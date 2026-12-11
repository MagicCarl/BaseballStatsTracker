import { NextRequest, NextResponse } from "next/server";
import { getAuthUser, unauthorized } from "@/lib/auth";
import { enforceRateLimit } from "@/lib/rate-limit";
import { stripe } from "@/lib/stripe";

export const runtime = "nodejs";

// One-time price for lifetime access, in cents.
const PRICE_CENTS = 3900;

export async function POST(req: NextRequest) {
  const user = await getAuthUser(req);
  if (!user) return unauthorized();

  // Limit Stripe session creation per account to prevent abuse.
  const limited = await enforceRateLimit(req, {
    name: "checkout",
    limit: 5,
    window: "1 m",
    identifier: user.id,
  });
  if (limited) return limited;

  if (user.isPaid) {
    return NextResponse.json(
      { error: "You already have full access.", code: "ALREADY_PAID" },
      { status: 400 },
    );
  }

  const origin =
    req.headers.get("origin") || "https://www.baseballstatstracker.com";

  const session = await stripe.checkout.sessions.create({
    mode: "payment",
    line_items: [
      {
        quantity: 1,
        price_data: {
          currency: "usd",
          unit_amount: PRICE_CENTS,
          product_data: {
            name: "Baseball Stats Tracker — Lifetime Access",
            description:
              "One-time purchase. Unlimited games, teams, and seasons. No subscription, ever.",
          },
        },
      },
    ],
    // Tie the payment to this user so the webhook can flag the right account.
    customer_email: user.email,
    client_reference_id: user.id,
    metadata: { userId: user.id },
    // Also stamp the PaymentIntent so refund webhooks (charge.refunded) can
    // map back to this user and revoke access.
    payment_intent_data: { metadata: { userId: user.id } },
    // Stripe fills in the session id; GA uses it to count each purchase once.
    success_url: `${origin}/dashboard?purchase=success&session_id={CHECKOUT_SESSION_ID}`,
    cancel_url: `${origin}/pricing?purchase=cancelled`,
  });

  return NextResponse.json({ url: session.url });
}
