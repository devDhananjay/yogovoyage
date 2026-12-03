import Image from "next/image";
import type { LucideIcon } from "lucide-react";
import { cn } from "@/lib/utils";

type PageHeroProps = {
  title: string;
  description?: string;
  image: string;
  icon?: LucideIcon;
  className?: string;
  children?: React.ReactNode;
};

export default function PageHero({
  title,
  description,
  image,
  icon: Icon,
  className,
  children,
}: PageHeroProps) {
  return (
    <section className={cn("relative isolate overflow-hidden border-b border-accent/25 bg-navy", className)}>
      <div className="absolute inset-0">
        <Image
          src={image}
          alt=""
          fill
          preload
          className="object-cover"
          sizes="100vw"
        />
        <div className="absolute inset-0 bg-[linear-gradient(90deg,rgba(6,16,38,0.96),rgba(6,16,38,0.7)_52%,rgba(6,16,38,0.18)),linear-gradient(0deg,rgba(6,16,38,0.4),transparent_65%)]" />
      </div>
      <div className="container-page relative py-[clamp(2.75rem,7vw,6.25rem)]">
        {Icon && (
          <span className="mb-4 inline-flex size-10 items-center justify-center rounded-xl border border-accent-soft/40 bg-navy/60 text-accent-soft">
            <Icon className="size-5" aria-hidden="true" />
          </span>
        )}
        <h1 className={cn(
          "max-w-3xl text-[clamp(2.35rem,6vw,4.25rem)] leading-[1.08] text-balance text-white",
          !Icon && "before:mb-4 before:block before:h-0.5 before:w-10 before:bg-accent",
        )}>
          {title}
        </h1>
        {description ? (
          <p className="mt-4 max-w-[54ch] text-base leading-relaxed text-slate-100 md:text-lg">
            {description}
          </p>
        ) : null}
        {children ? <div className="mt-6 flex flex-wrap gap-3">{children}</div> : null}
      </div>
    </section>
  );
}
