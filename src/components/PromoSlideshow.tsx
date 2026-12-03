"use client";

import Image from "next/image";
import { useEffect, useState } from "react";
import { cn } from "@/lib/utils";
import type { PromoSlide } from "@/lib/site-settings";

export default function PromoSlideshow({ slides }: { slides: PromoSlide[] }) {
  const [index, setIndex] = useState(0);
  const total = slides.length;

  useEffect(() => {
    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
    if (total < 2 || reducedMotion.matches) return;

    const timer = window.setInterval(() => {
      if (!reducedMotion.matches && !document.hidden) {
        setIndex((current) => (current + 1) % total);
      }
    }, 5000);
    return () => window.clearInterval(timer);
  }, [total]);

  return (
    <div aria-hidden="true" className="pointer-events-none absolute inset-0">
      {slides.map((slide, slideIndex) => (
        <Image
          key={slide.id}
          src={slide.image}
          alt=""
          fill
          preload={slideIndex === 0}
          sizes="100vw"
          className={cn(
            "object-cover object-center transition-opacity duration-700 motion-reduce:transition-none",
            slideIndex === index % total ? "opacity-100" : "opacity-0",
          )}
        />
      ))}
    </div>
  );
}
