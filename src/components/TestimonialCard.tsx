import Image from "next/image";
import { Star } from "lucide-react";
import type { Testimonial } from "@/types";
import Reveal from "./Reveal";

export default function TestimonialCard({
  testimonial,
  delay = 0,
}: {
  testimonial: Testimonial;
  delay?: number;
}) {
  return (
    <Reveal as="article" delay={delay} className="h-full">
      <div className="travel-panel flex h-full flex-col p-5 sm:p-6">
        <div className="mb-3 flex items-center justify-between gap-2">
          <div className="flex gap-0.5 text-accent-dark" role="img" aria-label={`${testimonial.rating} out of 5 stars`}>
            {Array.from({ length: 5 }).map((_, i) => (
              <Star
                key={i}
                aria-hidden="true"
                className={`h-3.5 w-3.5 ${i < testimonial.rating ? "fill-current" : "text-stone-300"}`}
              />
            ))}
          </div>
          <span className="rounded-full bg-accent-soft px-2 py-1 text-xs font-semibold text-navy">
            {testimonial.trip}
          </span>
        </div>
        <p className="flex-1 text-base leading-relaxed text-muted">
          “{testimonial.review}”
        </p>
        <div className="mt-5 flex items-center gap-3 border-t border-stone-100 pt-4">
          <div className="relative h-11 w-11 shrink-0 overflow-hidden rounded-full bg-brand-soft">
            {testimonial.image ? (
              <Image
                src={testimonial.image}
                alt={testimonial.name}
                fill
                className="object-cover"
                sizes="44px"
              />
            ) : (
              <span className="flex h-full w-full items-center justify-center text-sm font-bold text-brand">
                {testimonial.name
                  .split(" ")
                  .slice(0, 2)
                  .map((p) => p[0])
                  .join("")}
              </span>
            )}
          </div>
          <div>
            <p className="font-bold text-[#09163a]">{testimonial.name}</p>
            <p className="text-xs text-muted">{testimonial.location}</p>
          </div>
        </div>
      </div>
    </Reveal>
  );
}
