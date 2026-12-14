"use client";

import { Suspense, useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { toast } from "sonner";
import {
  ArrowRight,
  Check,
  Eye,
  EyeOff,
  Loader2,
  Lock,
  Mail,
  Store,
  Upload,
  User,
  Users,
} from "lucide-react";
import { signIn, signUp } from "@/lib/auth-client";
import { uploadImageToImgBB } from "@/lib/imgbb";
import type { PublicRole } from "@/lib/types/user";
import { AuthSidePanel } from "@/components/shared/auth-side-panel";
import { AuthCardHeader } from "@/components/shared/auth-card-header";
import { GoogleIcon } from "@/components/google-icon";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { cn } from "@/lib/utils";

const panelPoints = [
  "Order from local restaurants",
  "Become a vendor & manage your menu",
  "Get featured with a Premium plan",
].map((text) => ({
  icon: <Check className="size-3" strokeWidth={3} />,
  text,
}));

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

function SignUpForm() {
  const router = useRouter();
  const searchParams = useSearchParams();

  // "Become a Vendor" links here with ?role=vendor to preselect the card.
  const initialRole: PublicRole =
    searchParams.get("role") === "vendor" ? "vendor" : "customer";

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [role, setRole] = useState<PublicRole>(initialRole);
  const [imageFile, setImageFile] = useState<File | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  function handleImageChange(file: File | null) {
    if (previewUrl) URL.revokeObjectURL(previewUrl);
    setImageFile(file);
    setPreviewUrl(file ? URL.createObjectURL(file) : null);
  }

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
      router.push(role === "vendor" ? "/dashboard/vendor" : "/");
      router.refresh();
    } catch {
      setError("Something went wrong. Please try again.");
      toast.error("Something went wrong. Please try again.");
    } finally {
      setLoading(false);
    }
  }

  async function handleGoogle() {
    await signIn.social({
      provider: "google",
      callbackURL: "/dashboard?from=login",
    });
  }

  return (
    <div className="overflow-hidden rounded-[2rem] border border-border bg-card shadow-xl">
      <div className="px-3 pt-3 sm:px-5 sm:pt-4">
        <AuthCardHeader
          actionLabel="Sign In"
          actionHref="/sign-in"
          actionVariant="default"
        />
      </div>

      <div className="grid gap-4 p-3 pt-2 sm:p-5 sm:pt-2 md:grid-cols-5">
        <div className="md:col-span-2">
          <AuthSidePanel
            badge="Customers & Local Kitchens"
            badgeIcon={<Users className="size-3.5" />}
            title={
              <>
                Join the <span className="text-amber-400">PizzaHub</span>
                <br />
                Community
              </>
            }
            description="Create a Customer account to order from local pizzerias or join as a Vendor to publish your own menu and grow your business."
            points={panelPoints}
            imageSrc="/images/PizzaHub_Pepperoni_Pizza.jpg"
            imageAlt="A freshly baked pepperoni pizza with basil"
            imageClassName="object-cover scale-[1.8]"
          />
        </div>

        <div className="p-4 sm:p-6 md:col-span-3">
          <h1 className="font-heading text-3xl font-bold">Create Your Account</h1>
          <p className="mt-2 text-sm text-muted-foreground">
            Choose your role and register with email or Google.
          </p>

          <Button
            type="button"
            variant="outline"
            className="mt-5 h-10 w-full rounded-xl"
            onClick={handleGoogle}
          >
            <GoogleIcon />
            Sign Up with Google
          </Button>

          <div className="my-4 flex items-center gap-3 text-[11px] font-medium uppercase tracking-wider text-muted-foreground">
            <span className="h-px flex-1 bg-border" />
            Or register with email
            <span className="h-px flex-1 bg-border" />
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="space-y-2">
              <Label>Account Role</Label>
              <div className="grid grid-cols-2 gap-3">
                {roleOptions.map(({ value, label, hint, Icon }) => {
                  const selected = role === value;
                  return (
                    <button
                      key={value}
                      type="button"
                      aria-pressed={selected}
                      onClick={() => setRole(value)}
                      className={cn(
                        "flex items-center gap-3 rounded-xl border px-4 py-3 text-left transition-colors",
                        selected
                          ? "border-primary bg-primary/5 ring-1 ring-primary"
                          : "border-input hover:border-primary/50"
                      )}
                    >
                      <Icon
                        className={cn(
                          "size-5 shrink-0",
                          selected ? "text-primary" : "text-orange-500"
                        )}
                      />
                      <span>
                        <span className="block text-sm font-semibold">
                          {label}
                        </span>
                        <span className="block text-xs text-muted-foreground">
                          {hint}
                        </span>
                      </span>
                      <span
                        className={cn(
                          "ml-auto flex size-5 shrink-0 items-center justify-center rounded-full border",
                          selected
                            ? "border-primary bg-primary"
                            : "border-input bg-background"
                        )}
                      >
                        {selected && <span className="size-2 rounded-full bg-white" />}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <div className="space-y-2">
                <Label htmlFor="name" className="flex items-center gap-1.5">
                  <User className="size-3.5 text-orange-500" />
                  Full Name
                </Label>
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
                <Label htmlFor="email" className="flex items-center gap-1.5">
                  <Mail className="size-3.5 text-orange-500" />
                  Email Address
                </Label>
                <Input
                  id="email"
                  type="email"
                  className="h-10 rounded-xl"
                  placeholder="Enter your email address"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  required
                />
              </div>
            </div>

            <div className="space-y-2">
              <Label htmlFor="password" className="flex items-center gap-1.5">
                <Lock className="size-3.5 text-orange-500" />
                Password
              </Label>
              <div className="relative">
                <Input
                  id="password"
                  type={showPassword ? "text" : "password"}
                  className="h-10 rounded-xl pr-11"
                  placeholder="Create a strong password"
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
                At least 6 characters, with uppercase and lowercase letters.
              </p>
            </div>

            <div className="space-y-2">
              <Label htmlFor="image">Profile Photo (Optional)</Label>
              <label
                htmlFor="image"
                className="flex cursor-pointer items-center gap-4 rounded-xl border border-dashed border-input bg-muted/40 px-4 py-3 transition-colors hover:border-primary/50"
              >
                {previewUrl ? (
                  // Object URL preview of the just-picked file, so next/image can't optimize it.
                  // eslint-disable-next-line @next/next/no-img-element
                  <img
                    src={previewUrl}
                    alt="Profile photo preview"
                    className="size-11 shrink-0 rounded-full object-cover ring-2 ring-primary/30"
                  />
                ) : (
                  <span className="flex size-11 shrink-0 items-center justify-center rounded-full bg-primary/10 text-primary">
                    <Upload className="size-4.5" />
                  </span>
                )}
                <span className="min-w-0 flex-1">
                  <span className="block truncate text-sm font-medium">
                    {imageFile ? imageFile.name : "Upload from computer or phone"}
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

            {error && (
              <p className="rounded-md bg-destructive/10 px-3 py-2 text-sm text-destructive">
                {error}
              </p>
            )}

            <Button
              type="submit"
              disabled={loading}
              className="group h-11 w-full rounded-xl bg-gradient-to-r from-red-800 to-red-600 text-base text-white hover:from-red-800 hover:to-red-600 hover:opacity-90"
            >
              {loading ? (
                <Loader2 className="size-4 animate-spin" />
              ) : (
                <>
                  Create Account
                  <ArrowRight className="size-4 transition-transform group-hover:translate-x-0.5" />
                </>
              )}
            </Button>
          </form>

          <p className="mt-4 text-center text-sm text-muted-foreground">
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
    </div>
  );
}

export default function SignUpPage() {
  return (
    <Suspense
      fallback={
        <p className="flex items-center justify-center gap-2 py-16 text-sm text-muted-foreground">
          <Loader2 className="size-4 animate-spin" /> Loading…
        </p>
      }
    >
      <SignUpForm />
    </Suspense>
  );
}
