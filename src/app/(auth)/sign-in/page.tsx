"use client";

import { Suspense, useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { toast } from "sonner";
import {
  ArrowRight,
  Eye,
  EyeOff,
  Gem,
  Loader2,
  Lock,
  Mail,
  ShieldCheck,
  Users,
  Zap,
} from "lucide-react";
import { authClient, signIn } from "@/lib/auth-client";
import { AuthSidePanel } from "@/components/shared/auth-side-panel";
import { AuthCardHeader } from "@/components/shared/auth-card-header";
import { GoogleIcon } from "@/components/google-icon";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

const panelPoints = [
  {
    icon: <Users className="size-3" strokeWidth={3} />,
    text: "Role-based access (Customer, Vendor, Admin)",
  },
  {
    icon: <Zap className="size-3" strokeWidth={3} />,
    text: "Real-time order tracking",
  },
  {
    icon: <ShieldCheck className="size-3" strokeWidth={3} />,
    text: "Secured with Better Auth & Google OAuth",
  },
];

function SignInContent() {
  const router = useRouter();
  const searchParams = useSearchParams();

  // Where to go after login when the user arrived from a protected
  // page (e.g. an item's View Details). Only same-site paths count.
  const redirectParam = searchParams.get("redirectTo");
  const redirectTo =
    redirectParam &&
    redirectParam.startsWith("/") &&
    !redirectParam.startsWith("//")
      ? redirectParam
      : null;
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    setLoading(true);

    try {
      const result = await signIn.email({
        email: email.trim(),
        password,
      });

      if (result.error) {
        setError(result.error.message || "Sign in failed. Please try again.");
        toast.error("Sign in failed");
        return;
      }

      toast.success("Welcome back!");

      // Redirect by role — fetch the fresh session so the role is certain.
      // The client type only knows vendor/customer (signup enum), but the
      // DB can also hold "admin", so widen to string for the comparison.
      const { data: session } = await authClient.getSession();
      const role = session?.user?.role as string | undefined;
      // Customers land back on the homepage to keep browsing;
      // vendor/admin go straight to their dashboards.
      router.push(
        redirectTo ??
          (role === "vendor"
            ? "/dashboard/vendor"
            : role === "admin"
              ? "/dashboard/admin"
              : "/")
      );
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
      callbackURL: redirectTo ?? "/dashboard?from=login",
    });
  }

  async function handleForgotPassword() {
    if (!email.includes("@")) {
      toast.error("Enter your email address above first.");
      return;
    }
    const result = await authClient.requestPasswordReset({
      email: email.trim(),
      redirectTo: `${window.location.origin}/reset-password`,
    });
    if (result.error) {
      toast.error(result.error.message || "Could not send reset link.");
      return;
    }
    toast.success("If an account exists, a password reset link was sent.");
  }

  return (
    <div className="overflow-hidden rounded-[2rem] border border-border bg-card shadow-xl">
      <div className="px-3 pt-3 sm:px-5 sm:pt-4">
        <AuthCardHeader actionLabel="Sign Up" actionHref="/sign-up" />
      </div>

      <div className="grid gap-4 p-3 pt-2 sm:p-5 sm:pt-2 md:grid-cols-5">
        <div className="md:col-span-2">
          <AuthSidePanel
            badge="Fresh From Local Ovens"
            badgeIcon={<Gem className="size-3.5" />}
            title={
              <>
                One Account,
                <br />
                <span className="text-amber-400">Every Slice</span>
              </>
            }
            description="Sign in to track your orders, manage your favorite restaurants, and enjoy a faster food experience."
            points={panelPoints}
            imageSrc="/images/PizzaHub_Hero_Cheese_Pull_Pizza.jpg"
            imageAlt="A slice of pizza being lifted with stretching melted cheese"
          />
        </div>

        <div className="p-4 sm:p-6 md:col-span-3">
          <h1 className="font-heading text-3xl font-bold">Welcome Back</h1>
          <p className="mt-2 text-sm text-muted-foreground">
            Sign in with your email and password or continue with Google.
          </p>

          <Button
            type="button"
            variant="outline"
            className="mt-5 h-10 w-full rounded-xl"
            onClick={handleGoogle}
          >
            <GoogleIcon />
            Continue with Google
          </Button>

          <div className="my-4 flex items-center gap-3 text-[11px] font-medium uppercase tracking-wider text-muted-foreground">
            <span className="h-px flex-1 bg-border" />
            Or sign in with email
            <span className="h-px flex-1 bg-border" />
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="email" className="flex items-center gap-1.5">
                <Mail className="size-3.5 text-orange-500" />
                Email Address
              </Label>
              <Input
                id="email"
                type="email"
                className="h-10 rounded-xl"
                placeholder="Enter your email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
              />
            </div>

            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <Label htmlFor="password" className="flex items-center gap-1.5">
                  <Lock className="size-3.5 text-orange-500" />
                  Password
                </Label>
                <button
                  type="button"
                  onClick={handleForgotPassword}
                  className="text-xs font-semibold text-primary hover:underline"
                >
                  Forgot password?
                </button>
              </div>
              <div className="relative">
                <Input
                  id="password"
                  type={showPassword ? "text" : "password"}
                  className="h-10 rounded-xl pr-11"
                  placeholder="Enter your password"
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
                  Sign In
                  <ArrowRight className="size-4 transition-transform group-hover:translate-x-0.5" />
                </>
              )}
            </Button>
          </form>

          <p className="mt-4 text-center text-sm text-muted-foreground">
            New to PizzaHub?{" "}
            <Link
              href="/sign-up"
              className="font-semibold text-primary hover:underline"
            >
              Create an account
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
}

export default function SignInPage() {
  return (
    <Suspense
      fallback={
        <p className="py-16 text-center text-muted-foreground">
          Loading sign in…
        </p>
      }
    >
      <SignInContent />
    </Suspense>
  );
}
