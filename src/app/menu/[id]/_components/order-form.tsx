"use client";

import { useState } from "react";
import Link from "next/link";
import { toast } from "sonner";
import { CheckCircle2, Loader2 } from "lucide-react";
import { createOrder } from "@/lib/api/orders";
import { Button, buttonVariants } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { cn } from "@/lib/utils";

type OrderFormProps = {
  itemId: string;
  itemName: string;
  price: number;
};

function todayString() {
  const today = new Date();
  const month = String(today.getMonth() + 1).padStart(2, "0");
  const day = String(today.getDate()).padStart(2, "0");
  return `${today.getFullYear()}-${month}-${day}`;
}

export function OrderForm({ itemId, itemName, price }: OrderFormProps) {
  const [deliveryDate, setDeliveryDate] = useState("");
  const [deliveryAddress, setDeliveryAddress] = useState("");
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const [placed, setPlaced] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError("");

    if (!deliveryDate) return setError("Please choose a delivery date.");
    if (!deliveryAddress.trim())
      return setError("Delivery address is required.");

    setBusy(true);
    try {
      const result = await createOrder({
        itemId,
        deliveryDate,
        deliveryAddress: deliveryAddress.trim(),
        message: message.trim() || undefined,
      });

      if (result?.insertedId) {
        setPlaced(true);
        toast.success("Order placed successfully!");
      } else {
        const text =
          result?.message || "Could not place this order. Please try again.";
        setError(text);
        toast.error(text);
      }
    } catch {
      toast.error("Something went wrong. Please try again.");
    } finally {
      setBusy(false);
    }
  }

  if (placed) {
    return (
      <div className="rounded-2xl border border-primary/20 bg-primary/5 p-6 text-center">
        <CheckCircle2 className="mx-auto size-12 text-green-600" />
        <h3 className="mt-3 font-heading text-xl font-bold">
          Order placed successfully!
        </h3>
        <p className="mx-auto mt-2 max-w-sm text-sm leading-relaxed text-muted-foreground">
          Your order for <span className="font-medium">{itemName}</span> is
          now pending. The vendor will accept or reject it shortly — you can
          follow it from your orders page.
        </p>
        <Link
          href="/browse-menu"
          className={cn(
            buttonVariants({ variant: "outline" }),
            "mt-5 h-10 rounded-xl px-5"
          )}
        >
          Browse More Items
        </Link>
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div className="space-y-2">
        <Label htmlFor="deliveryDate">Delivery Date</Label>
        <Input
          id="deliveryDate"
          type="date"
          min={todayString()}
          className="h-10 rounded-xl bg-card"
          value={deliveryDate}
          onChange={(e) => setDeliveryDate(e.target.value)}
          required
        />
      </div>

      <div className="space-y-2">
        <Label htmlFor="deliveryAddress">Delivery Address</Label>
        <Textarea
          id="deliveryAddress"
          rows={3}
          className="rounded-xl bg-card"
          placeholder="House, road, area…"
          value={deliveryAddress}
          onChange={(e) => setDeliveryAddress(e.target.value)}
          required
        />
      </div>

      <div className="space-y-2">
        <Label htmlFor="message">
          Special instructions{" "}
          <span className="font-normal text-muted-foreground">(optional)</span>
        </Label>
        <Textarea
          id="message"
          rows={2}
          className="rounded-xl bg-card"
          placeholder="Less spicy, extra cheese…"
          value={message}
          onChange={(e) => setMessage(e.target.value)}
        />
      </div>

      {error && (
        <p className="rounded-md bg-destructive/10 px-3 py-2 text-sm text-destructive">
          {error}
        </p>
      )}

      <Button type="submit" disabled={busy} className="h-11 w-full rounded-xl text-base">
        {busy && <Loader2 className="size-4 animate-spin" />}
        Place Order · ৳{price}
      </Button>
    </form>
  );
}
