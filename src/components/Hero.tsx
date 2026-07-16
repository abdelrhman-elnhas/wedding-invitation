import { weddingConfig } from "@/lib/weddingConfig";
import { Countdown } from "@/components/Countdown";

export function Hero() {
  return (
    <section
      id="top"
      className="relative flex min-h-[100svh] flex-col items-center justify-center overflow-hidden bg-ink px-6 text-center text-ivory"
    >
      {/* Ambient texture: soft radial glow + fine vignette, no photography required */}
      <div
        className="pointer-events-none absolute inset-0"
        style={{
          background:
            "radial-gradient(60% 60% at 50% 30%, rgba(211,180,127,0.18), transparent 70%), radial-gradient(120% 80% at 50% 100%, rgba(0,0,0,0.35), transparent 60%)",
        }}
      />
      <div
        className="pointer-events-none absolute inset-0 opacity-[0.06]"
        style={{
          backgroundImage:
            "repeating-linear-gradient(0deg, #fbf7f0 0px, transparent 1px, transparent 3px)",
        }}
      />

      <div className="relative z-10 flex flex-col items-center gap-6">
        <p className="text-xs sm:text-sm uppercase tracking-[0.35em] text-gold-light">
          {weddingConfig.tagline}
        </p>

        <h1 className="font-display text-6xl sm:text-8xl italic leading-none">
          {weddingConfig.coupleName}
        </h1>

        <div className="hairline w-40" />

        <p className="max-w-md text-sm sm:text-base text-ivory/80">{weddingConfig.intro}</p>

        <div className="mt-4">
          <Countdown />
        </div>
      </div>

      <a
        href="#venue"
        className="absolute bottom-8 z-10 flex flex-col items-center gap-2 text-xs uppercase tracking-[0.3em] text-ivory/70 hover:text-gold-light transition-colors"
      >
        Scroll
        <span className="block h-8 w-px bg-current" />
      </a>
    </section>
  );
}
