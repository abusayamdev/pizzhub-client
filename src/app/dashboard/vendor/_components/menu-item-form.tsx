"use client";

import { useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { Loader2, Upload, X } from "lucide-react";
import { createMenuItem, updateMenuItem } from "@/lib/api/menu";
import { uploadImageToImgBB } from "@/lib/imgbb";
import { MENU_CATEGORIES, type MenuItem } from "@/lib/types/menu";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";

type MenuItemFormProps = {
  mode: "create" | "edit";
  itemId?: string;
  initial?: MenuItem | null;
};

type NewImage = { file: File; preview: string };

export function MenuItemForm({ mode, itemId, initial }: MenuItemFormProps) {
  const router = useRouter();
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [itemName, setItemName] = useState(initial?.itemName ?? "");
  const [category, setCategory] = useState(initial?.category ?? "");
  const [description, setDescription] = useState(initial?.description ?? "");
  const [price, setPrice] = useState(
    initial?.price !== undefined ? String(initial.price) : "",
  );
  const [location, setLocation] = useState(initial?.location ?? "");
  const [existingUrls, setExistingUrls] = useState<string[]>(
    initial?.images ?? [],
  );
  const [newImages, setNewImages] = useState<NewImage[]>([]);
  const [error, setError] = useState("");
  const [busyText, setBusyText] = useState("");

  function handleFiles(files: FileList | null) {
    if (!files) return;
    const picked = [...files]
      .filter((file) => file.type.startsWith("image/"))
      .map((file) => ({ file, preview: URL.createObjectURL(file) }));
    if (picked.length > 0) setNewImages((prev) => [...prev, ...picked]);
  }

  function removeExisting(url: string) {
    setExistingUrls((prev) => prev.filter((u) => u !== url));
  }

  function removeNew(index: number) {
    setNewImages((prev) => {
      URL.revokeObjectURL(prev[index].preview);
      return prev.filter((_, i) => i !== index);
    });
  }

  // Clears everything back to a blank form. Needed after creating an
  // item, otherwise revisiting the add page shows the previous data.
  function resetForm() {
    setItemName("");
    setCategory("");
    setDescription("");
    setPrice("");
    setLocation("");
    setExistingUrls([]);
    newImages.forEach((image) => URL.revokeObjectURL(image.preview));
    setNewImages([]);
    setError("");
    if (fileInputRef.current) fileInputRef.current.value = "";
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError("");

    const priceValue = Number(price);
    if (!itemName.trim()) return setError("Item name is required.");
 
    if (!category) return setError("Please select a category.");

    if (!description.trim()) return setError("Description is required.");

    if (!Number.isFinite(priceValue) || priceValue <= 0)
      return setError("Price must be greater than 0.");

    if (!location.trim()) return setError("Location is required.");
    if (existingUrls.length + newImages.length === 0)
      return setError("Please add at least one image.");

    setBusyText("Uploading images…");
    try {
      const uploadedUrls: string[] = [];
      for (const image of newImages) {
        const url = await uploadImageToImgBB(image.file);
        if (url) uploadedUrls.push(url);
      }
      if (newImages.length > 0 && uploadedUrls.length !== newImages.length) {
        toast.error("Some images could not be uploaded. Please try again.");
        return;
      }

      setBusyText("Saving item…");
      const data = {
        itemName: itemName.trim(),
        category,
        description: description.trim(),
        price: priceValue,
        location: location.trim(),
        images: [...existingUrls, ...uploadedUrls],
      };

      const result =
        mode === "create"
          ? await createMenuItem(data)
          : await updateMenuItem(itemId as string, data);

      if (result?.insertedId || result?.acknowledged) {
        toast.success(
          mode === "create"
            ? "Menu item added. It is now pending admin approval."
            : "Menu item updated successfully!",
        );
        if (mode === "create") resetForm();
        router.push("/dashboard/vendor/menu-items");
        router.refresh();
      } else {
        const message =
          result?.message || "Could not save this item. Please try again.";
        setError(message);
        toast.error(message);

        // Free-plan limit reached — take the vendor to the
        // subscription page so they can upgrade straight away.
        if (mode === "create" && message.toLowerCase().includes("free plan")) {
          setTimeout(() => router.push("/dashboard/vendor/subscription"), 1200);
        }
      }
    } catch {
      toast.error("Something went wrong. Please try again.");
    } finally {
      setBusyText("");
    }
  }

  const busy = busyText !== "";

  return (
    <form onSubmit={handleSubmit} className="space-y-5">
      <div className="space-y-2">
        <Label htmlFor="itemName">Item Name</Label>
        <Input
          id="itemName"
          className="h-10 rounded-xl"
          placeholder="e.g. Pepperoni Cheese Blast"
          value={itemName}
          onChange={(e) => setItemName(e.target.value)}
          required
        />
      </div>

      <div className="grid gap-5 sm:grid-cols-2">
        <div className="space-y-2">
          <Label htmlFor="category">Category</Label>
          <Select value={category} onValueChange={(v) => v && setCategory(v)}>
            <SelectTrigger id="category" className="h-10 w-full rounded-xl">
              <SelectValue placeholder="Select category" />
            </SelectTrigger>
            <SelectContent>
              {MENU_CATEGORIES.map((c) => (
                <SelectItem key={c} value={c}>
                  {c}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        <div className="space-y-2">
          <Label htmlFor="price">Price (৳)</Label>
          <Input
            id="price"
            type="number"
            min="0"
            step="1"
            className="h-10 rounded-xl"
            placeholder="499"
            value={price}
            onChange={(e) => setPrice(e.target.value)}
            required
          />
        </div>
      </div>

      <div className="space-y-2">
        <Label htmlFor="location">Location (area / city)</Label>
        <Input
          id="location"
          className="h-10 rounded-xl"
          placeholder="e.g. Dhanmondi, Dhaka"
          value={location}
          onChange={(e) => setLocation(e.target.value)}
          required
        />
      </div>

      <div className="space-y-2">
        <Label htmlFor="description">Description</Label>
        <Textarea
          id="description"
          className="rounded-xl"
          rows={4}
          placeholder="What makes this pizza special?"
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          required
        />
      </div>

      <div className="space-y-2">
        <Label htmlFor="images">Images (at least one)</Label>
        <label
          htmlFor="images"
          className="flex cursor-pointer items-center gap-4 rounded-xl border border-dashed border-input bg-muted/40 px-4 py-3.5 transition-colors hover:border-primary/50"
        >
          <span className="flex size-11 shrink-0 items-center justify-center rounded-full bg-primary/10 text-primary">
            <Upload className="size-5" />
          </span>
          <span className="min-w-0 flex-1">
            <span className="block text-sm font-medium">
              Upload from computer or phone
            </span>
            <span className="block text-xs text-muted-foreground">
              .JPG, PNG or WebP — you can add more than one
            </span>
          </span>
          <span className="shrink-0 rounded-full border border-input bg-background px-3.5 py-1.5 text-xs font-medium">
            Choose Files
          </span>
        </label>
        <Input
          id="images"
          ref={fileInputRef}
          type="file"
          accept="image/*"
          multiple
          className="hidden"
          onChange={(e) => handleFiles(e.target.files)}
        />

        {(existingUrls.length > 0 || newImages.length > 0) && (
          <div className="flex flex-wrap gap-3 pt-1">
            {existingUrls.map((url) => (
              <div key={url} className="group relative">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={url}
                  alt="Menu item"
                  className="h-20 w-24 rounded-lg object-cover ring-1 ring-border"
                />
                <button
                  type="button"
                  aria-label="Remove image"
                  onClick={() => removeExisting(url)}
                  className="absolute -right-2 -top-2 flex size-6 items-center justify-center rounded-full bg-destructive text-white shadow"
                >
                  <X className="size-3.5" />
                </button>
              </div>
            ))}
            {newImages.map((image, index) => (
              <div key={image.preview} className="group relative">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={image.preview}
                  alt="New menu item upload"
                  className="h-20 w-24 rounded-lg object-cover ring-1 ring-primary/40"
                />
                <button
                  type="button"
                  aria-label="Remove image"
                  onClick={() => removeNew(index)}
                  className="absolute -right-2 -top-2 flex size-6 items-center justify-center rounded-full bg-destructive text-white shadow"
                >
                  <X className="size-3.5" />
                </button>
              </div>
            ))}
          </div>
        )}
      </div>

      {error && (
        <p className="rounded-md bg-destructive/10 px-3 py-2 text-sm text-destructive">
          {error}
        </p>
      )}

      <Button type="submit" disabled={busy} className="h-11 px-7">
        {busy && <Loader2 className="size-4 animate-spin" />}
        {busy ? busyText : mode === "create" ? "Add Item" : "Save Changes"}
      </Button>
    </form>
  );
}
