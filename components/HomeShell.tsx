"use client";

import { useEffect, useState } from "react";
import { studio } from "@/lib/content";
import { HorizontalSite } from "@/components/HorizontalSite";
import { VerticalSite } from "@/components/VerticalSite";

type Mode = "vertical" | "horizontal";

export function HomeShell() {
  const [mode, setMode] = useState<Mode | null>(null);

  useEffect(() => {
    const mq = window.matchMedia("(min-width: 1024px) and (pointer: fine)");
    const apply = () => setMode(mq.matches ? "horizontal" : "vertical");
    apply();
    mq.addEventListener("change", apply);
    return () => mq.removeEventListener("change", apply);
  }, []);

  if (!mode) {
    return (
      <div className="grid min-h-svh place-items-center bg-bone">
        <p className="mono text-stone-ink">{studio.wordmark}</p>
      </div>
    );
  }

  return mode === "horizontal" ? <HorizontalSite /> : <VerticalSite />;
}
