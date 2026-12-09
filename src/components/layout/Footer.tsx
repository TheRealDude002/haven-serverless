"use client";

import * as React from "react";
import Link from "next/link";
import {
  Clock,
  Facebook,
  Home,
  Instagram,
  Linkedin,
  Mail,
  Phone,
  Twitter,
} from "lucide-react";

interface NavLink {
  label: string;
  href: string;
}

const PRIMARY_LINKS: NavLink[] = [
  { label: "Properties", href: "/properties" },
  { label: "Developments", href: "/developments" },
  { label: "Neighbourhoods", href: "/neighborhoods" },
  { label: "Agents", href: "/agents" },
  { label: "Services", href: "/services" },
  { label: "About", href: "/about" },
  { label: "Blog", href: "/blog" },
  { label: "FAQ", href: "/faq" },
  { label: "Contact", href: "/contact" },
];

const PROPERTY_LINKS: NavLink[] = [
  { label: "Featured Listings", href: "/properties" },
  { label: "New Developments", href: "/developments" },
  { label: "Luxury Collection", href: "/properties" },
  { label: "Apartments", href: "/properties" },
  { label: "Houses", href: "/properties" },
  { label: "Commercial", href: "/properties" },
];

const LEGAL_LINKS: NavLink[] = [
  { label: "Privacy Policy", href: "/about" },
  { label: "Terms of Service", href: "/about" },
  { label: "Careers", href: "/about" },
];

const OFFICES: { city: string; phone: string }[] = [
  { city: "Lagos", phone: "+234 1 270 0001" },
  { city: "New York", phone: "+1 212 555 0100" },
  { city: "London", phone: "+44 20 7946 0200" },
  { city: "Dubai", phone: "+971 4 555 0100" },
  { city: "Paris", phone: "+33 1 55 00 0100" },
];

const SOCIALS: { label: string; Icon: React.ComponentType<{ className?: string }> }[] = [
  { label: "Instagram", Icon: Instagram },
  { label: "LinkedIn", Icon: Linkedin },
  { label: "Twitter", Icon: Twitter },
  { label: "Facebook", Icon: Facebook },
];

export function Footer() {
  return (
    <footer className="bg-haven-slate-900 text-haven-warm-neutral">
      <div className="mx-auto max-w-7xl px-6 py-16">
        <div className="grid grid-cols-2 gap-10 md:grid-cols-4 lg:grid-cols-5">
          {/* Col 1 — brand + socials (spans 2 on lg) */}
          <div className="col-span-2 flex flex-col gap-5">
            <div className="flex items-center gap-2">
              <Home className="h-5 w-5 text-gold" />
              <span className="font-display text-3xl font-light tracking-tight text-white">
                Haven
              </span>
            </div>
            <p className="font-display text-base italic text-haven-warm-neutral">
              Find Your Haven
            </p>
            <p className="text-sm leading-relaxed text-haven-warm-neutral/80 max-w-xs">
              Premium real estate across eight global cities — Lagos, Abuja, Port Harcourt, New York, Los Angeles, London, Dubai and Paris.
              curated by advisers who know their postcodes intimately.
            </p>
            <div className="flex items-center gap-3 pt-1">
              {SOCIALS.map(({ label, Icon }) => (
                <a
                  key={label}
                  href="#"
                  onClick={(e) => e.preventDefault()}
                  aria-label={label}
                  className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-haven-slate-700 text-haven-warm-neutral transition-colors duration-200 hover:border-gold hover:bg-gold hover:text-white focus:outline-none focus-visible:ring-2 focus-visible:ring-gold/50"
                >
                  <Icon className="h-4 w-4" />
                </a>
              ))}
            </div>
          </div>

          {/* Col 2 — explore */}
          <nav aria-label="Explore" className="flex flex-col gap-4">
            <h3 className="text-xs font-medium uppercase tracking-[0.12em] text-white">
              Explore
            </h3>
            <ul className="flex flex-col gap-2.5">
              {PRIMARY_LINKS.map((link) => (
                <li key={link.label}>
                  <Link
                    href={link.href}
                    className="text-sm text-haven-warm-neutral transition-colors duration-200 hover:text-gold"
                  >
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>

          {/* Col 3 — properties */}
          <nav aria-label="Property types" className="flex flex-col gap-4">
            <h3 className="text-xs font-medium uppercase tracking-[0.12em] text-white">
              Properties
            </h3>
            <ul className="flex flex-col gap-2.5">
              {PROPERTY_LINKS.map((link) => (
                <li key={link.label}>
                  <Link
                    href={link.href}
                    className="text-sm text-haven-warm-neutral transition-colors duration-200 hover:text-gold"
                  >
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>

          {/* Col 4 — contact */}
          <div className="flex flex-col gap-4">
            <h3 className="text-xs font-medium uppercase tracking-[0.12em] text-white">
              Contact
            </h3>
            <ul className="flex flex-col gap-3">
              {OFFICES.map((office) => (
                <li key={office.city} className="flex items-start gap-2.5 text-sm">
                  <Phone className="mt-0.5 h-4 w-4 shrink-0 text-gold" />
                  <span>
                    <span className="block text-white">{office.city}</span>
                    <a
                      href={`tel:${office.phone.replace(/\s+/g, "")}`}
                      className="text-haven-warm-neutral transition-colors duration-200 hover:text-gold"
                    >
                      {office.phone}
                    </a>
                  </span>
                </li>
              ))}
              <li className="flex items-start gap-2.5 text-sm">
                <Mail className="mt-0.5 h-4 w-4 shrink-0 text-gold" />
                <a
                  href="mailto:hello@haven.com"
                  className="text-haven-warm-neutral transition-colors duration-200 hover:text-gold"
                >
                  hello@haven.com
                </a>
              </li>
              <li className="flex items-start gap-2.5 text-sm">
                <Clock className="mt-0.5 h-4 w-4 shrink-0 text-gold" />
                <span className="text-haven-warm-neutral">Mon–Fri 9am–7pm</span>
              </li>
            </ul>
          </div>
        </div>
      </div>

      {/* Bottom bar */}
      <div className="border-t border-haven-slate-700">
        <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-4 px-6 py-6 sm:flex-row">
          <p className="text-xs text-haven-warm-neutral">
            © 2025 Haven. All rights reserved.
          </p>
          <div className="flex items-center gap-6">
            {LEGAL_LINKS.map((link) => (
              <Link
                key={link.label}
                href={link.href}
                className="text-xs text-haven-warm-neutral transition-colors duration-200 hover:text-gold"
              >
                {link.label}
              </Link>
            ))}
          </div>
        </div>
      </div>
    </footer>
  );
}

export default Footer;
