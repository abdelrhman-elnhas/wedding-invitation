import { weddingConfig } from "@/lib/weddingConfig";
import { KnotDivider } from "@/components/KnotDivider";
import { Reveal } from "@/components/Reveal";

export function Venue() {
  const { venue } = weddingConfig;
  return (
    <section id="venue" className="bg-ivory px-6 py-24 sm:py-32">
      <div className="mx-auto max-w-3xl text-center">
        <Reveal>
          <p className="text-xs uppercase tracking-[0.35em] text-gold">Where</p>
          <h2 className="mt-3 font-display text-4xl sm:text-5xl text-ink">Our venue</h2>
        </Reveal>

        <Reveal delayMs={100} className="mt-6">
          <p className="text-ink-light leading-relaxed">{venue.blurb}</p>
        </Reveal>

        <Reveal delayMs={150}>
          <KnotDivider className="my-10" />
        </Reveal>

        <Reveal delayMs={200} className="flex flex-col items-center gap-4">
          <p className="font-display text-2xl text-ink">{venue.name}</p>
          <p className="text-sm text-ink-light">{venue.address}</p>
          <a
            href={venue.mapsUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="mt-2 inline-block border border-gold px-6 py-2 text-xs uppercase tracking-[0.2em] text-ink hover:bg-gold hover:text-ivory transition-colors"
          >
            Open in Google Maps
          </a>
        </Reveal>
      </div>
    </section>
  );
}
