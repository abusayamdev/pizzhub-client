import { NextResponse } from "next/server";
import { headers } from "next/headers";
import { getSession } from "@/lib/core/server";
import { stripe } from "@/lib/stripe";

// Creates a Stripe Checkout Session for the signed-in vendor and sends
// the browser straight to Stripe's hosted payment page (303 redirect).
// Errors redirect back to the subscription page with a ?checkout= flag
// instead of dumping raw JSON in the browser (the button posts a form).
export async function POST() {
  const headersList = await headers();
  const origin =
    headersList.get("origin") ||
    process.env.BETTER_AUTH_URL ||
    "http://localhost:3000";

  const session = await getSession();

  if (!session) {
    return NextResponse.redirect(`${origin}/sign-in`, 303);
  }

  const user = session.user;
  const role = user?.role as string | undefined;

  // Checkout is vendor-only, and the vendor id comes from the
  // session — never from anything sent by the client.
  if (role !== "vendor") {
    return NextResponse.redirect(`${origin}/unauthorized`, 303);
  }

  const expiresAt = user?.subscriptionExpiresAt
    ? new Date(user.subscriptionExpiresAt)
    : null;
  const alreadyPremium =
    user?.subscriptionPlan === "premium" &&
    expiresAt !== null &&
    expiresAt > new Date();
  if (alreadyPremium) {
    return NextResponse.redirect(
      `${origin}/dashboard/vendor/subscription?checkout=already-premium`,
      303
    );
  }

  if (!stripe) {
    return NextResponse.redirect(
      `${origin}/dashboard/vendor/subscription?checkout=error`,
      303
    );
  }

  try {
    // Use the configured price when there is one, otherwise build
    // the one-time Premium price on the fly.
    const checkoutSession = await stripe.checkout.sessions.create({
      mode: "payment",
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
    return NextResponse.redirect(
      `${origin}/dashboard/vendor/subscription?checkout=error`,
      303
    );
  }
}
