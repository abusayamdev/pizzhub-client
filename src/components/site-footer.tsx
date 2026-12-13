"use client";

import { Suspense } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Mail, MapPin, Phone, Pizza } from "lucide-react";

// Latest lucide-react removed brand icons, so socials are text pills.
const socialLinks = [
  { label: "Facebook", href: "https://facebook.com" },
  { label: "Instagram", href: "https://instagram.com" },
  { label: "YouTube", href: "https://youtube.com" },
];

const quickLinks = [
  { label: "Home", href: "/" },
  { label: "Browse Menu", href: "/browse-menu" },
  { label: "Sign In", href: "/sign-in" },
  { label: "Sign Up", href: "/sign-up" },
];

function SiteFooterInner() {
  const pathname = usePathname();

  // Auth pages end with the red wave design instead of the site footer.
  if (
    pathname === "/sign-in" ||
    pathname === "/sign-up" ||
    pathname === "/reset-password"
  ) {
    return null;
  }

  return (
    <footer className="bg-foreground text-background">
      <div className="mx-auto grid max-w-7xl gap-10 px-4 py-12 sm:grid-cols-2 sm:px-6 lg:grid-cols-4 lg:px-8">
        <div>
          <Link href="/" className="flex items-center gap-2">
            <span className="flex size-9 items-center justify-center rounded-lg bg-primary text-primary-foreground">
              <Pizza className="size-5" />
            </span>
            <span className="font-heading text-xl font-bold">
              Pizza<span className="text-primary">Hub</span>
            </span>
          </Link>
          <p className="mt-4 text-sm leading-relaxed text-background/70">
            Discover local pizza shops, browse their menus, and get hot &amp;
            fresh pizzas, sides and drinks delivered to your door.
          </p>
          <div className="mt-5 flex flex-wrap gap-2">
            {socialLinks.map((social) => (
              <a
                key={social.label}
                href={social.href}
                target="_blank"
                rel="noreferrer"
                className="rounded-full border border-background/20 px-3 py-1.5 text-xs font-medium transition-colors hover:border-primary hover:bg-primary"
              >
                {social.label}
              </a>
            ))}
          </div>
        </div>

        <div>
          <h3 className="font-heading text-base font-semibold">Quick Links</h3>
          <ul className="mt-4 space-y-2.5 text-sm">
            {quickLinks.map((link) => (
              <li key={link.href}>
                <Link
                  href={link.href}
                  className="text-background/70 transition-colors hover:text-background"
                >
                  {link.label}
                </Link>
              </li>
            ))}
          </ul>
        </div>

        <div>
          <h3 className="font-heading text-base font-semibold">Contact Us</h3>
          <ul className="mt-4 space-y-3 text-sm text-background/70">
            <li className="flex items-start gap-2.5">
              <MapPin className="mt-0.5 size-4 shrink-0 text-primary" />
              <span>House 12, Road 5, Dhanmondi, Dhaka 1205</span>
            </li>
            <li className="flex items-center gap-2.5">
              <Phone className="size-4 shrink-0 text-primary" />
              <span>+880 1234-567890</span>
            </li>
            <li className="flex items-center gap-2.5">
              <Mail className="size-4 shrink-0 text-primary" />
              <span>hello@pizzahub.com</span>
            </li>
          </ul>
        </div>

        <div>
          <h3 className="font-heading text-base font-semibold">Opening Hours</h3>
          <ul className="mt-4 space-y-2.5 text-sm text-background/70">
            <li className="flex justify-between gap-4">
              <span>Sat – Thu</span>
              <span>11:00 AM – 11:00 PM</span>
            </li>
            <li className="flex justify-between gap-4">
              <span>Friday</span>
              <span>3:00 PM – 11:00 PM</span>
            </li>
          </ul>
        </div>
      </div>

      <div className="border-t border-background/10">
        <p className="mx-auto max-w-7xl px-4 py-5 text-center text-sm text-background/60 sm:px-6 lg:px-8">
          © 2026 PizzaHub. All rights reserved.
        </p>
      </div>
    </footer>
  );
}

// usePathname only resolves at request time, so the inner footer
// streams in inside a Suspense boundary.
export function SiteFooter() {
  return (
    <Suspense fallback={null}>
      <SiteFooterInner />
    </Suspense>
  );
}
