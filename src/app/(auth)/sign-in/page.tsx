"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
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

export default function SignInPage() {
  const router = useRouter();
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
      router.push(
        role === "vendor"
          ? "/dashboard/vendor"
          : role === "admin"
            ? "/dashboard/admin"
            : "/dashboard/customer"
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
    await signIn.social({ provider: "google", callbackURL: "/dashboard" });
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
      <div className="px-4 pt-4 sm:px-6 sm:pt-5">
        <AuthCardHeader actionLabel="Sign Up" actionHref="/sign-up" />
      </div>

      <div className="grid gap-4 p-4 pt-2 sm:p-6 sm:pt-2 md:grid-cols-5">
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

        <div className="p-4 sm:p-8 md:col-span-3">
          <h1 className="font-heading text-3xl font-bold">Welcome Back</h1>
          <p className="mt-2 text-sm text-muted-foreground">
            Sign in with your email and password or continue with Google.
          </p>

          <Button
            type="button"
            variant="outline"
            className="mt-7 h-11 w-full rounded-xl"
            onClick={handleGoogle}
          >
            <GoogleIcon />
            Continue with Google
          </Button>

          <div className="my-6 flex items-center gap-3 text-[11px] font-medium uppercase tracking-wider text-muted-foreground">
            <span className="h-px flex-1 bg-border" />
            Or sign in with email
            <span className="h-px flex-1 bg-border" />
          </div>

          <form onSubmit={handleSubmit} className="space-y-5">
            <div className="space-y-2">
              <Label htmlFor="email" className="flex items-center gap-1.5">
                <Mail className="size-3.5 text-orange-500" />
                Email Address
              </Label>
              <Input
                id="email"
                type="email"
                className="h-11 rounded-xl"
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
                  className="h-11 rounded-xl pr-11"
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
              className="group h-12 w-full rounded-xl bg-gradient-to-r from-red-800 to-red-600 text-base text-white hover:from-red-800 hover:to-red-600 hover:opacity-90"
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

          <p className="mt-6 text-center text-sm text-muted-foreground">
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
