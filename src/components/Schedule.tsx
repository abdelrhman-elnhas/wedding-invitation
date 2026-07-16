import { weddingConfig } from "@/lib/weddingConfig";
import { Reveal } from "@/components/Reveal";

export function Schedule() {
  return (
    <section id="schedule" className="bg-ivory px-6 py-24 sm:py-32">
      <div className="mx-auto max-w-2xl">
        <Reveal className="text-center">
          <p className="text-xs uppercase tracking-[0.35em] text-gold">The day</p>
          <h2 className="mt-3 font-display text-4xl sm:text-5xl text-ink">Schedule</h2>
        </Reveal>

        <ol className="mt-16 relative border-l border-gold-light/60 pl-8 sm:pl-10">
          {weddingConfig.schedule.map((item, i) => (
            <li key={item.time} className="relative pb-10 last:pb-0">
              <Reveal delayMs={i * 70}>
                <span className="absolute -left-[calc(2rem+5px)] sm:-left-[calc(2.5rem+5px)] top-1.5 h-2.5 w-2.5 rounded-full bg-gold" />
                <p className="text-xs uppercase tracking-[0.25em] text-gold">{item.time}</p>
                <h3 className="mt-1 font-display text-2xl text-ink">{item.title}</h3>
                <p className="mt-1 text-sm text-ink-light">{item.note}</p>
              </Reveal>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}
