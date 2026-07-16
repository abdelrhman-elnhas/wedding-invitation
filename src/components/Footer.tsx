import { weddingConfig } from "@/lib/weddingConfig";
import { KnotDivider } from "@/components/KnotDivider";
import Link from "next/link";

export function Footer() {
  return (
    <footer className="bg-ink px-6 py-16 text-center text-ivory">
      <p className="font-display text-3xl italic">{weddingConfig.coupleName}</p>
      <KnotDivider className="my-6" />
      {/* <p className="text-sm text-ivory/70">
        Any questions? Reach us at{" "}
        <a href={`mailto:${weddingConfig.contactEmail}`} className="text-gold-light hover:underline">
          {weddingConfig.contactEmail}
        </a>
      </p> */}
      <p className="mt-8 text-xs uppercase tracking-[0.3em] text-ivory/40">
        Made by{" "}
        <Link
          className="text-blush font-bold"
          href={"https://abdelrhman-elnhas.com/"}
        >
          AE Studio
        </Link>{" "}
        with love for our guests
      </p>
    </footer>
  );
}
