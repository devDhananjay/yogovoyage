import { cn } from "@/lib/utils";

type SectionHeadingProps = {
  eyebrow?: string;
  title: string;
  description?: string;
  align?: "left" | "center";
  className?: string;
};

export default function SectionHeading({
  eyebrow,
  title,
  description,
  align = "center",
  className,
}: SectionHeadingProps) {
  return (
    <div
      className={cn(
        "mb-10 max-w-2xl",
        align === "center" ? "mx-auto text-center" : "text-left",
        className,
      )}
    >
      {eyebrow ? (
        <p className="mb-3 inline-flex items-center gap-2.5 text-sm font-semibold uppercase tracking-[0.15em] text-brand before:h-px before:w-5 before:bg-accent">
          {eyebrow}
        </p>
      ) : null}
      <h2 className="text-3xl leading-tight text-balance text-navy md:text-[2.75rem]">
        {title}
      </h2>
      {description ? (
        <p className="mt-3 text-base leading-relaxed text-muted md:text-lg">
          {description}
        </p>
      ) : null}
    </div>
  );
}
