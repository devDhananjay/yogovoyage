import Image from "next/image";
import Link from "next/link";
import { ArrowUpRight } from "lucide-react";

const diaries = [
  { slug: "kerala", title: "Kerala Backwaters", photo: "1602216056096-3b40cc0c9944" },
  { slug: "rajasthan", title: "Rajasthan’s Royal Circuit", photo: "1477587458883-47145ed94245" },
  { slug: "dubai", title: "A City Break in Dubai", photo: "1512453979798-5ea266f8880c" },
  { slug: "maldives", title: "Maldives Island Escapes", photo: "1514282401047-d79a71a590e8" },
  { slug: "bali", title: "Bali’s Temples and Rice Terraces", photo: "1537996194471-e657df975ab4" },
  { slug: "manali", title: "A Snow Escape in Manali", photo: "1506905925346-21bda4d32df4" },
];

export default function VideoReviews() {
  return (
    <section aria-labelledby="travel-diaries" className="bg-white pb-10 pt-4 md:pb-14">
      <div className="container-page">
        <h2 id="travel-diaries" className="mb-3 text-2xl text-navy sm:text-3xl">
          Our Vlogger Diaries
        </h2>
        <ul className="flex snap-x gap-3 overflow-x-auto pb-3 md:grid md:grid-cols-3 md:gap-4 md:overflow-visible">
          {diaries.map(({ slug, title, photo }) => (
            <li key={slug} className="w-[74%] max-w-xs shrink-0 snap-start md:w-auto md:max-w-none">
              <Link
                href={`/packages?destination=${slug}`}
                className="group relative flex aspect-video items-end overflow-hidden rounded-xl bg-navy p-3 text-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand"
              >
                <Image
                  src={`https://images.unsplash.com/photo-${photo}?w=900&q=80`}
                  alt=""
                  fill
                  sizes="(max-width: 767px) 75vw, (max-width: 1212px) 33vw, 390px"
                  className="object-cover transition duration-300 group-hover:scale-105 motion-reduce:transition-none"
                />
                <span className="absolute inset-0 bg-linear-to-t from-navy via-navy/25 to-transparent" />
                <span className="relative flex w-full items-end justify-between gap-2 font-semibold">
                  {title}
                  <ArrowUpRight className="h-5 w-5 shrink-0" aria-hidden="true" />
                </span>
              </Link>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
