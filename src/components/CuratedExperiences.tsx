import { getSiteSettings } from "@/lib/site-settings.server";
import Image from "next/image";
import Link from "next/link";
import { ArrowUpRight, MessageSquare } from "lucide-react";
import { getPublishedDestinations } from "@/lib/content";
import { getDestinationCategory } from "@/app/packages/package-search";
import styles from "./CuratedExperiences.module.css";

export default async function CuratedExperiences() {
  const copy = (await getSiteSettings()).home.editorial.curated;
  const destinations = await getPublishedDestinations();
  const featuredDestinations = [...new Set(copy.destinationSlugs.split(",").map((slug) => slug.trim()).filter(Boolean))];
  return (
    <section
      id="curated-experiences"
      aria-labelledby="curated-experiences-title"
      className={styles.section}
    >
      <div className={styles.intro}>
        <h2 id="curated-experiences-title" className={styles.heading}>
          {copy.headingCuratedTravelExperiences}
        </h2>
        <p className={styles.subtitle}>
          {copy.textRomanticEscapesScenicAdventuresAnd}
        </p>
      </div>

      <ul className={styles.grid}>
        {featuredDestinations.map((slug) => {
          const destination = destinations.find((item) => item.slug === slug);
          if (!destination) return null;

          const { name, image } = destination;
          const category = getDestinationCategory(destination);

          return (
            <li key={slug} className={styles.card}>
              <Link
                href={`/packages?category=${category}&destination=${slug}`}
                aria-label={`View Packages for ${name}`}
                className={styles.packageLink}
              >
                <Image
                  src={image}
                  alt=""
                  fill
                  sizes="(max-width: 767px) 46vw, (max-width: 1230px) 31vw, 378px"
                  className={styles.image}
                />
                <span className={styles.caption}>
                  <span className={styles.name}>{name}</span>
                  <span className={styles.cardAction}>{copy.labelViewPackages}<ArrowUpRight className="size-3.5 shrink-0" aria-hidden="true" /></span>
                </span>
              </Link>

              <Link
                href={`/contact?destination=${slug}`}
                aria-label={`Get a quote for ${name}`}
                className={styles.quote}
              >
                <MessageSquare className="size-3.5 shrink-0" aria-hidden="true" />{copy.buttonGetQuote}
              </Link>
            </li>
          );
        })}
      </ul>
    </section>
  );
}
