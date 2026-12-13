"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { Eye, EyeOff, Loader2, Store, Upload, User } from "lucide-react";
import { signIn, signUp } from "@/lib/auth-client";
import { uploadImageToImgBB } from "@/lib/imgbb";
import type { PublicRole } from "@/lib/types/user";
import { AuthSidePanel } from "@/components/shared/auth-side-panel";
import { GoogleIcon } from "@/components/google-icon";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { cn } from "@/lib/utils";

const panelPoints = [
  "Customers: browse, order & cancel pending requests",
  "Vendors: 3 free menu items or unlimited with Premium",
  "Admin accounts are provisioned securely by staff",
];

function validatePassword(password: string): string | null {
  if (password.length < 6) return "Password must be at least 6 characters.";
  if (!/[A-Z]/.test(password))
    return "Password must contain at least one uppercase letter.";
  if (!/[a-z]/.test(password))
    return "Password must contain at least one lowercase letter.";
  return null;
}

const roleOptions: {
  value: PublicRole;
  label: string;
  hint: string;
  Icon: typeof User;
}[] = [
  { value: "customer", label: "Customer", hint: "Order & track pizza", Icon: User },
  { value: "vendor", label: "Vendor", hint: "Restaurant owner", Icon: Store },
];

export default function SignUpPage() {
  const router = useRouter();
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [role, setRole] = useState<PublicRole>("customer");
  const [imageFile, setImageFile] = useState<File | null>(null);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError("");

    if (!name.trim()) return setError("Please enter your full name.");
    if (!email.includes("@")) return setError("Please enter a valid email.");
    const passwordError = validatePassword(password);
    if (passwordError) return setError(passwordError);

    setLoading(true);
    try {
      // Profile image is optional — a failed upload must not block signup.
      let imageUrl: string | undefined;
      if (imageFile) {
        try {
          imageUrl = (await uploadImageToImgBB(imageFile)) ?? undefined;
        } catch {
          toast.warning("Profile image upload failed — signing up without it.");
        }
      }

      const result = await signUp.email({
        name: name.trim(),
        email: email.trim(),
        password,
        image: imageUrl,
        role,
      });

      if (result.error) {
        setError(result.error.message || "Sign up failed. Please try again.");
        toast.error("Sign up failed");
        return;
      }

      toast.success("Account created successfully!");
      router.push(role === "vendor" ? "/dashboard/vendor" : "/dashboard/customer");
      router.refresh();
    } catch {
      setError("Something went wrong. Please try again.");
      toast.error("Something went wrong. Please try again.");
    } finally {
      setLoading(false);
    }
  }

  async function handleGoogle() {
    await signIn.social({ provider: "google", callbackURL: "/dashboard" });
  }

  return (
    <div className="grid overflow-hidden rounded-3xl border border-border bg-card shadow-xl md:grid-cols-5">
      <div className="md:col-span-2">
        <AuthSidePanel
          badge="Customers & Local Kitchens"
          title="Join the PizzaHub Community"
          description="Create a Customer account to order from neighborhood pizzerias, or register as a Vendor to publish your menu."
          points={panelPoints}
        />
      </div>

      <div className="p-6 sm:p-10 md:col-span-3">
        <h1 className="font-heading text-3xl font-bold">Create Your Account</h1>
        <p className="mt-2 text-sm text-muted-foreground">
          Choose your role and register with email or Google.
        </p>

        <Button
          type="button"
          variant="outline"
          className="mt-7 h-11 w-full"
          onClick={handleGoogle}
        >
          <GoogleIcon />
          Sign Up with Google
        </Button>

        <div className="my-6 flex items-center gap-3 text-[11px] font-medium uppercase tracking-wider text-muted-foreground">
          <span className="h-px flex-1 bg-border" />
          Or register with email
          <span className="h-px flex-1 bg-border" />
        </div>

        <form onSubmit={handleSubmit} className="space-y-5">
          <div className="space-y-2">
            <Label>Account Role</Label>
            <div className="grid grid-cols-2 gap-3">
              {roleOptions.map(({ value, label, hint, Icon }) => (
                <button
                  key={value}
                  type="button"
                  aria-pressed={role === value}
                  onClick={() => setRole(value)}
                  className={cn(
                    "flex items-center gap-3 rounded-xl border px-4 py-3 text-left transition-colors",
                    role === value
                      ? "border-primary bg-primary/5 ring-1 ring-primary"
                      : "border-input hover:border-primary/50"
                  )}
                >
                  <Icon
                    className={cn(
                      "size-5 shrink-0",
                      role === value ? "text-primary" : "text-muted-foreground"
                    )}
                  />
                  <span>
                    <span className="block text-sm font-semibold">{label}</span>
                    <span className="block text-xs text-muted-foreground">
                      {hint}
                    </span>
                  </span>
                </button>
              ))}
            </div>
          </div>

          <div className="grid gap-5 sm:grid-cols-2">
            <div className="space-y-2">
              <Label htmlFor="name">Full Name</Label>
              <Input
                id="name"
                className="h-11"
                placeholder="Your name"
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
                className="h-11"
                placeholder="you@example.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
              />
            </div>
          </div>

          <div className="space-y-2">
            <Label htmlFor="password">Password</Label>
            <div className="relative">
              <Input
                id="password"
                type={showPassword ? "text" : "password"}
                className="h-11 pr-11"
                placeholder="Min 6 chars, 1 uppercase, 1 lowercase"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
              />
              <button
                type="button"
                aria-label={showPassword ? "Hide password" : "Show password"}
                onClick={() => setShowPassword((show) => !show)}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground"
              >
                {showPassword ? (
                  <EyeOff className="size-4.5" />
                ) : (
                  <Eye className="size-4.5" />
                )}
              </button>
            </div>
            <p className="text-xs text-muted-foreground">
              Must be at least 6 characters with one uppercase and one
              lowercase letter.
            </p>
          </div>

          <div className="space-y-2">
            <Label htmlFor="image">Profile Photo (Optional)</Label>
            <label
              htmlFor="image"
              className="flex cursor-pointer items-center gap-4 rounded-xl border border-dashed border-input bg-muted/40 px-4 py-3.5 transition-colors hover:border-primary/50"
            >
              <span className="flex size-10 shrink-0 items-center justify-center rounded-full bg-primary/10 text-primary">
                <Upload className="size-4.5" />
              </span>
              <span className="min-w-0 flex-1">
                <span className="block truncate text-sm font-medium">
                  {imageFile ? imageFile.name : "Upload from computer or phone"}
                </span>
                <span className="block text-xs text-muted-foreground">
                  .JPG, PNG or WebP · Can be skipped
                </span>
              </span>
              <span className="shrink-0 rounded-md border border-input bg-background px-3 py-1.5 text-xs font-medium">
                Choose
              </span>
            </label>
            <Input
              id="image"
              type="file"
              accept="image/*"
              className="hidden"
              onChange={(e) => setImageFile(e.target.files?.[0] ?? null)}
            />
          </div>

          {error && (
            <p className="rounded-md bg-destructive/10 px-3 py-2 text-sm text-destructive">
              {error}
            </p>
          )}

          <Button
            type="submit"
            disabled={loading}
            className="h-11 w-full bg-gradient-to-r from-red-800 to-red-600 text-white hover:from-red-800 hover:to-red-600 hover:opacity-90"
          >
            {loading && <Loader2 className="size-4 animate-spin" />}
            Create Account
          </Button>
        </form>

        <p className="mt-6 text-center text-sm text-muted-foreground">
          Already have an account?{" "}
          <Link
            href="/sign-in"
            className="font-semibold text-primary hover:underline"
          >
            Sign In
          </Link>
        </p>
      </div>
    </div>
  );
}
