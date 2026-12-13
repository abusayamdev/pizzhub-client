import Link from "next/link";
import Image from "next/image";
import { buttonVariants } from "@/components/ui/button";
import { cn } from "@/lib/utils";

type AuthCardHeaderProps = {
  actionLabel: string;
  actionHref: string;
  actionVariant?: "outline" | "default";
};

// Mini navbar that sits inside the auth card (elevated design) —
// shown on Sign In / Sign Up / Reset Password instead of the global one.
export function AuthCardHeader({
  actionLabel,
  actionHref,
  actionVariant = "outline",
}: AuthCardHeaderProps) {
  return (
    <div className="flex items-center justify-between px-2 pb-3 pt-1 sm:px-3">
      <Link href="/" className="flex items-center gap-2">
        <span className="relative block size-9 shrink-0 overflow-hidden rounded-lg bg-black">
          <Image
            src="/images/logo.png"
            alt=""
            fill
            sizes="36px"
            className="scale-[2.2] object-cover object-[50%_32%]"
          />
        </span>
        <span className="font-heading text-xl font-bold tracking-tight">
          Pizza<span className="text-primary">Hub</span>
        </span>
      </Link>

      <nav className="hidden items-center gap-8 text-sm font-medium text-foreground/80 md:flex">
        <Link href="/" className="transition-colors hover:text-primary">
          Home
        </Link>
        <Link
          href="/browse-menu"
          className="transition-colors hover:text-primary"
        >
          Browse Menu
        </Link>
        <Link
          href="/sign-up?role=vendor"
          className="transition-colors hover:text-primary"
        >
          Become a Vendor
        </Link>
      </nav>

      <Link
        href={actionHref}
        className={cn(
          buttonVariants({ variant: actionVariant }),
          "h-9 rounded-full px-5",
          actionVariant === "outline" &&
            "border-primary text-primary hover:bg-primary/5 hover:text-primary"
        )}
      >
        {actionLabel}
      </Link>
    </div>
  );
}
