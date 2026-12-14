import { NextResponse } from "next/server";
import { headers } from "next/headers";
import { getSession } from "@/lib/core/server";
import { stripe } from "@/lib/stripe";

// Creates a Stripe Checkout Session for the signed-in vendor and sends
// the browser straight to Stripe's hosted payment page (303 redirect,
// the way the Stripe Next.js quickstart does it).
export async function POST() {
  const session = await getSession();

  if (!session) {
    return NextResponse.json({ message: "Unauthorized" }, { status: 401 });
  }

  const user = session.user;
  const role = user?.role as string | undefined;

  // Checkout is vendor-only, and the vendor id comes from the
  // session — never from anything sent by the client.
  if (role !== "vendor") {
    return NextResponse.json({ message: "Forbidden" }, { status: 403 });
  }

  const expiresAt = user?.subscriptionExpiresAt
    ? new Date(user.subscriptionExpiresAt)
    : null;
  const alreadyPremium =
    user?.subscriptionPlan === "premium" &&
    expiresAt !== null &&
    expiresAt > new Date();
  if (alreadyPremium) {
    return NextResponse.json(
      { message: "You already have an active Premium subscription." },
      { status: 400 }
    );
  }

  if (!stripe) {
    return NextResponse.json(
      { message: "Premium checkout is not configured on the server." },
      { status: 500 }
    );
  }

  try {
    const origin =
      (await headers()).get("origin") ||
      process.env.BETTER_AUTH_URL ||
      "http://localhost:3000";

    const checkoutSession = await stripe.checkout.sessions.create({
      mode: "payment",
      // Use the configured price when there is one, otherwise build
      // the one-time Premium price on the fly.
      line_items: [
        process.env.STRIPE_PREMIUM_PRICE_ID
          ? { price: process.env.STRIPE_PREMIUM_PRICE_ID, quantity: 1 }
          : {
              price_data: {
                currency: "usd",
                product_data: { name: "PizzaHub Premium" },
                unit_amount: 999,
              },
              quantity: 1,
            },
      ],
      customer_email: user?.email,
      metadata: { vendorId: user?.id },
      success_url: `${origin}/payment/success?session_id={CHECKOUT_SESSION_ID}`,
      cancel_url: `${origin}/payment/cancel`,
    });

    return NextResponse.redirect(checkoutSession.url as string, 303);
  } catch (error) {
    console.error("Create checkout session failed:", error);
    return NextResponse.json(
      { message: "Could not start checkout. Please try again." },
      { status: 500 }
    );
  }
}
