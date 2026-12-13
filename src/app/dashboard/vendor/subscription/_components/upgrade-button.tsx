"use client";

import { useState } from "react";
import { toast } from "sonner";
import { Loader2 } from "lucide-react";
import { createCheckoutSession } from "@/lib/api/payments";
import { Button } from "@/components/ui/button";

// Starts Stripe Checkout on the server, then sends the vendor
// to the hosted Stripe page. Premium is only activated later by
// the Stripe webhook — never from the browser redirect.
export function UpgradeButton() {
  const [busy, setBusy] = useState(false);

  async function handleUpgrade() {
    setBusy(true);
    try {
      const result = await createCheckoutSession();
      if (result?.url) {
        window.location.href = result.url;
        return;
      }
      toast.error(result?.message || "Could not start checkout. Please try again.");
    } catch {
      toast.error("Something went wrong. Please try again.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <Button
      type="button"
      onClick={handleUpgrade}
      disabled={busy}
      className="h-11 w-full rounded-xl text-base"
    >
      {busy && <Loader2 className="size-4 animate-spin" />}
      {busy ? "Starting checkout…" : "Upgrade to Premium"}
    </Button>
  );
}
