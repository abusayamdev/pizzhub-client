import Stripe from "stripe";

// Server-only Stripe client. The secret key lives in env vars on
// the server and is never sent to the browser.
export const stripe = process.env.STRIPE_SECRET_KEY
  ? new Stripe(process.env.STRIPE_SECRET_KEY)
  : null;
