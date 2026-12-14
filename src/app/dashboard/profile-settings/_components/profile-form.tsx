"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { Loader2, Upload } from "lucide-react";
import { updateUserProfile } from "@/lib/api/user";
import { uploadImageToImgBB } from "@/lib/imgbb";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

import type { ProfileFormUser } from "@/lib/types/user";

// Re-exported so existing imports from this file keep working;
// the type itself lives with the other user types.
export type { ProfileFormUser } from "@/lib/types/user";

export function ProfileForm({ user }: { user: ProfileFormUser }) {
  const router = useRouter();
  const [name, setName] = useState(user.name ?? "");
  const [businessName, setBusinessName] = useState(user.businessName ?? "");
  const [imageFile, setImageFile] = useState<File | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const isVendor = user.role === "vendor";
  const shownImage = previewUrl ?? user.image ?? null;

  function handleImageChange(file: File | null) {
    if (previewUrl) URL.revokeObjectURL(previewUrl);
    setImageFile(file);
    setPreviewUrl(file ? URL.createObjectURL(file) : null);
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError("");

    if (!name.trim()) {
      setError("Name cannot be empty.");
      return;
    }

    setLoading(true);
    try {
      const data: { name: string; image?: string; businessName?: string } = {
        name: name.trim(),
      };

      if (imageFile) {
        try {
          const imageUrl = await uploadImageToImgBB(imageFile);
          if (imageUrl) data.image = imageUrl;
        } catch {
          toast.error("Image upload failed. Please try again.");
          return;
        }
      }

      if (isVendor && businessName.trim()) {
        data.businessName = businessName.trim();
      }

      const result = await updateUserProfile(data);

      if (result?.acknowledged) {
        toast.success("Profile updated successfully!");
        setImageFile(null);
        setPreviewUrl(null);
        router.refresh();
      } else {
        toast.error("Could not update profile. Please try again.");
      }
    } catch {
      toast.error("Something went wrong. Please try again.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-5">
      <div className="space-y-2">
        <Label>Profile Photo</Label>
        <label
          htmlFor="image"
          className="flex cursor-pointer items-center gap-4 rounded-xl border border-dashed border-input bg-muted/40 px-4 py-3 transition-colors hover:border-primary/50"
        >
          {shownImage ? (
            // Object URL / external URL preview, so a plain img is used here.
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={shownImage}
              alt="Profile photo preview"
              className="size-12 shrink-0 rounded-full object-cover ring-2 ring-primary/30"
            />
          ) : (
            <span className="flex size-12 shrink-0 items-center justify-center rounded-full bg-primary/10 text-primary">
              <Upload className="size-5" />
            </span>
          )}
          <span className="min-w-0 flex-1">
            <span className="block truncate text-sm font-medium">
              {imageFile ? imageFile.name : "Upload a new photo"}
            </span>
            <span className="block text-xs text-muted-foreground">
              .JPG, PNG or WebP — Max 5 MB
            </span>
          </span>
          <span className="shrink-0 rounded-full border border-input bg-background px-3.5 py-1.5 text-xs font-medium">
            Choose File
          </span>
        </label>
        <Input
          id="image"
          type="file"
          accept="image/*"
          className="hidden"
          onChange={(e) => handleImageChange(e.target.files?.[0] ?? null)}
        />
      </div>

      <div className="space-y-2">
        <Label htmlFor="name">Full Name</Label>
        <Input
          id="name"
          className="h-10 rounded-xl"
          placeholder="Enter your full name"
          value={name}
          onChange={(e) => setName(e.target.value)}
          required
        />
      </div>

      <div className="space-y-2">
        <Label htmlFor="email">Email Address</Label>
        <Input
          id="email"
          type="email"
          className="h-10 rounded-xl"
          value={user.email ?? ""}
          disabled
        />
        <p className="text-xs text-muted-foreground">
          Email can&apos;t be changed.
        </p>
      </div>

      {isVendor && (
        <div className="space-y-2">
          <Label htmlFor="businessName">Business Name</Label>
          <Input
            id="businessName"
            className="h-10 rounded-xl"
            placeholder="Your restaurant name"
            value={businessName}
            onChange={(e) => setBusinessName(e.target.value)}
          />
        </div>
      )}

      {error && (
        <p className="rounded-md bg-destructive/10 px-3 py-2 text-sm text-destructive">
          {error}
        </p>
      )}

      <Button type="submit" disabled={loading} className="h-11">
        {loading && <Loader2 className="size-4 animate-spin" />}
        Save Changes
      </Button>
    </form>
  );
}
