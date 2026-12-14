"use client";

import { useState } from "react";
import { Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";

// Posting this form hits /api/checkout_sessions, which creates the
// Stripe Checkout Session and redirects the browser to Stripe.
export function UpgradeButton() {
  const [busy, setBusy] = useState(false);

  return (
    <form
      action="/api/checkout_sessions"
      method="post"
      onSubmit={() => setBusy(true)}
      className="w-full"
    >
      <Button
        type="submit"
        disabled={busy}
        className="h-11 w-full rounded-xl text-base"
      >
        {busy && <Loader2 className="size-4 animate-spin" />}
        {busy ? "Starting checkout…" : "Upgrade to Premium"}
      </Button>
    </form>
  );
}
