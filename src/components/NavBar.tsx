"use client";

import { useEffect, useState } from "react";
import { weddingConfig } from "@/lib/weddingConfig";

const LINKS = [
  { href: "#venue", label: "Venue" },
  { href: "#details", label: "Details" },
  { href: "#schedule", label: "Schedule" },
  { href: "#guestbook", label: "Guestbook" },
  { href: "#photos", label: "Photos" },
  { href: "#faq", label: "FAQ" },
];

export function NavBar() {
  const [scrolled, setScrolled] = useState(false);
  const [open, setOpen] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 40);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  return (
    <header
      className={`fixed inset-x-0 top-0 z-50 transition-colors duration-500 ${
        scrolled ? "bg-ivory/90 backdrop-blur-sm shadow-[0_1px_0_var(--color-gold-light)]" : "bg-transparent"
      }`}
    >
      <nav className="mx-auto flex max-w-6xl items-center justify-between px-6 py-4">
        <a
          href="#top"
          className={`font-display text-xl tracking-wide transition-colors ${
            scrolled ? "text-ink" : "text-ivory"
          }`}
        >
          {weddingConfig.coupleName}
        </a>

        <button
          className={`sm:hidden text-sm tracking-widest uppercase ${scrolled ? "text-ink" : "text-ivory"}`}
          onClick={() => setOpen((o) => !o)}
          aria-expanded={open}
          aria-label="Toggle navigation menu"
        >
          {open ? "Close" : "Menu"}
        </button>

        <ul
          className={`hidden sm:flex items-center gap-8 text-sm uppercase tracking-widest ${
            scrolled ? "text-ink-light" : "text-ivory"
          }`}
        >
          {LINKS.map((link) => (
            <li key={link.href}>
              <a href={link.href} className="hover:text-gold transition-colors">
                {link.label}
              </a>
            </li>
          ))}
        </ul>
      </nav>

      {open && (
        <ul className="sm:hidden flex flex-col gap-1 bg-ivory px-6 pb-4 text-ink-light text-sm uppercase tracking-widest">
          {LINKS.map((link) => (
            <li key={link.href}>
              <a href={link.href} className="block py-2" onClick={() => setOpen(false)}>
                {link.label}
              </a>
            </li>
          ))}
        </ul>
      )}
    </header>
  );
}
