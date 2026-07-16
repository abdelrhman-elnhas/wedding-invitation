"use client";

import { useEffect, useState } from "react";
import { weddingConfig } from "@/lib/weddingConfig";

function getRemaining(targetIso: string) {
  const total = Math.max(0, new Date(targetIso).getTime() - Date.now());
  const days = Math.floor(total / (1000 * 60 * 60 * 24));
  const hours = Math.floor((total / (1000 * 60 * 60)) % 24);
  const minutes = Math.floor((total / (1000 * 60)) % 60);
  const seconds = Math.floor((total / 1000) % 60);
  return { days, hours, minutes, seconds };
}

export function Countdown() {
  // Lazy initializer avoids a synchronous setState-in-effect on mount; the
  // effect below only needs to subscribe to the ticking interval.
  const [remaining, setRemaining] = useState(() => getRemaining(weddingConfig.weddingDateISO));

  useEffect(() => {
    const interval = setInterval(() => {
      setRemaining(getRemaining(weddingConfig.weddingDateISO));
    }, 1000);
    return () => clearInterval(interval);
  }, []);

  const values = remaining;

  const units: { label: string; value: number }[] = [
    { label: "Days", value: values.days },
    { label: "Hours", value: values.hours },
    { label: "Minutes", value: values.minutes },
    { label: "Seconds", value: values.seconds },
  ];

  return (
    <div className="flex items-center gap-4 sm:gap-8">
      {units.map((unit) => (
        <div key={unit.label} className="flex flex-col items-center">
          <span
            className="font-display text-3xl sm:text-4xl tabular-nums text-gold-light"
            suppressHydrationWarning
          >
            {String(unit.value).padStart(2, "0")}
          </span>
          <span className="text-[10px] sm:text-xs uppercase tracking-[0.2em] text-ivory/60">
            {unit.label}
          </span>
        </div>
      ))}
    </div>
  );
}
