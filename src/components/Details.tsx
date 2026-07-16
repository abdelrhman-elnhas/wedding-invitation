import { weddingConfig } from "@/lib/weddingConfig";
import { Reveal } from "@/components/Reveal";

export function Details() {
  return (
    <section id="details" className="bg-ink px-6 py-24 sm:py-32 text-ivory">
      <div className="mx-auto max-w-5xl">
        <Reveal className="text-center">
          <p className="text-xs uppercase tracking-[0.35em] text-gold-light">Good to know</p>
          <h2 className="mt-3 font-display text-4xl sm:text-5xl">Details</h2>
        </Reveal>

        <div className="mt-16 grid grid-cols-1 gap-x-10 gap-y-12 sm:grid-cols-2 lg:grid-cols-3">
          {weddingConfig.details.map((detail, i) => (
            <Reveal key={detail.label} delayMs={i * 60}>
              <h3 className="text-xs uppercase tracking-[0.25em] text-gold-light">{detail.label}</h3>
              <div className="hairline my-3 w-10" />
              <p className="text-sm leading-relaxed text-ivory/85">{detail.text}</p>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}
