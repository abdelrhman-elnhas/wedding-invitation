import { weddingConfig } from "@/lib/weddingConfig";
import { Reveal } from "@/components/Reveal";

export function FAQ() {
  return (
    <section id="faq" className="bg-ivory px-6 py-24 sm:py-32">
      <div className="mx-auto max-w-2xl">
        <Reveal className="text-center">
          <p className="text-xs uppercase tracking-[0.35em] text-gold">Questions</p>
          <h2 className="mt-3 font-display text-4xl sm:text-5xl text-ink">FAQ</h2>
        </Reveal>

        <div className="mt-14 divide-y divide-gold-light/40">
          {weddingConfig.faq.map((item, i) => (
            <Reveal key={item.q} delayMs={i * 40}>
              <details className="group py-5">
                <summary className="flex cursor-pointer list-none items-center justify-between gap-4 font-display text-lg text-ink">
                  {item.q}
                  <span className="shrink-0 text-gold transition-transform group-open:rotate-45">+</span>
                </summary>
                <p className="mt-3 text-sm leading-relaxed text-ink-light">{item.a}</p>
              </details>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}
