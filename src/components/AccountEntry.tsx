import Image from "next/image";

export default function AccountEntry({ children }: { children: React.ReactNode }) {
  return (
    <section className="travel-surface py-8 md:py-14">
      <div className="container-page travel-panel grid max-w-5xl overflow-hidden md:grid-cols-[1.05fr_1fr]">
        <div className="relative hidden bg-navy md:block">
          <Image
            src="https://images.unsplash.com/photo-1514282401047-d79a71a590e8?w=1200&q=80"
            alt=""
            fill
            sizes="(min-width: 1056px) 520px, (min-width: 768px) 50vw, 1px"
            className="object-cover"
          />
        </div>
        <div className="grid min-w-0 items-center p-6 sm:p-9 lg:p-12">
          {children}
        </div>
      </div>
    </section>
  );
}
