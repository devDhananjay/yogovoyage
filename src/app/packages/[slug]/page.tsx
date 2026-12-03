import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import {
  ArrowRight,
  BedDouble,
  BusFront,
  CalendarDays,
  Check,
  ChevronDown,
  CircleHelp,
  ClipboardCheck,
  Info,
  MapPin,
  MessageSquare,
  Pencil,
  Star,
  X,
} from "lucide-react";
import ContactForm from "@/components/ContactForm";
import EnquiryGateBanner from "@/components/EnquiryGateBanner";
import PackageEnquireActions from "@/components/PackageEnquireActions";
import { formatPrice } from "@/data/company";
import { getDiscountPercent } from "@/data/packages";
import { getPackageBySlugDb, getPublishedPackages } from "@/lib/content";
import { fillEditorial } from "@/lib/site-editorial";
import { defaultTravelChecklist } from "@/lib/package-details";
import { buildWhatsappLink } from "@/lib/site-settings";
import { getSiteSettings } from "@/lib/site-settings.server";
import PackageGallery from "./PackageGallery";
import styles from "./package-detail.module.css";

type Props = {
  params: Promise<{ slug: string }>;
};

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const tour = await getPackageBySlugDb(slug);
  if (!tour) return { title: "Package Not Found" };
  return {
    title: tour.name,
    description: tour.overview,
  };
}

function hotelEnquiryHref(href: string, slug: string, hotel: string) {
  if (href.startsWith("#")) {
    return `/packages/${slug}?${new URLSearchParams({ hotel })}${href}`;
  }
  if (href === "/contact" || href.startsWith("/contact#") || href.startsWith("/contact?")) {
    const link = new URL(href, "https://yogovoyage.invalid");
    link.searchParams.set("package", slug);
    link.searchParams.set("hotel", hotel);
    return link.pathname + link.search + (link.hash || "#enquiry");
  }
  return href;
}

export default async function PackageDetailsPage({ params }: Props) {
  const { slug } = await params;
  const [tour, packages, { company, home }] = await Promise.all([
    getPackageBySlugDb(slug), getPublishedPackages(), getSiteSettings(),
  ]);
  if (!tour) notFound();
  const copy = {
    ...home.editorial.packageDetail,
    ...Object.fromEntries(Object.entries(tour.detailContent?.copy ?? {}).filter(([, value]) => value)),
  };
  const bookingSteps = home.lists.bookingSteps.filter(({ title }) => title);
  const images = [...new Set([tour.image, ...tour.gallery].filter(Boolean))];
  const discount = getDiscountPercent(tour);
  const startingPrice = formatPrice(tour.startingPrice);
  const whatsappHref = buildWhatsappLink(
    company.whatsapp,
    `Hi! I want to enquire about the ${tour.name} package.`,
    company.name,
  );
  const matchingRelated = packages.filter((item) => item.slug !== tour.slug && item.destinationSlug === tour.destinationSlug);
  const destinationHref = `/packages?category=${tour.category}&destination=${tour.destinationSlug}`;
  const editItineraryHref = `/contact?package=${tour.slug}&intent=edit-itinerary`;
  const coverage = [
    { title: copy.includedTitle, items: tour.inclusions, Icon: Check, tone: styles.included },
    { title: copy.excludedTitle, items: tour.exclusions, Icon: X, tone: styles.excluded },
  ];
  const hotelCards = tour.hotelOptions?.length
    ? tour.hotelOptions.map((hotel) => ({ ...hotel, image: hotel.image || images[0] }))
    : tour.hotels.map((name, index) => ({
        name, image: images[index % images.length], category: "", description: "",
      }));
  const travelChecklist = tour.detailContent?.checklist ?? defaultTravelChecklist(home.lists.tripChecklist, tour.category);
  const relatedTours = matchingRelated
    .concat(packages.filter((item) => item.slug !== tour.slug && item.category === tour.category))
    .filter((item, index, list) => list.findIndex((candidate) => candidate.slug === item.slug) === index)
    .slice(0, 4);
  const sections = [
    { id: "overview", label: "Overview", Icon: Info },
    { id: "itinerary", label: "Itinerary", Icon: CalendarDays },
    { id: "inclusions", label: "Inclusions", Icon: ClipboardCheck },
    { id: "stays-transfers", label: "Stays & Transfers", Icon: BedDouble },
    { id: "faqs", label: "FAQs", Icon: CircleHelp },
    { id: "enquiry", label: "Price & Enquiry", Icon: MessageSquare },
  ];

  return (
    <div className={styles.page}>
      <header className={styles.masthead}>
        <div className="container-page">
          <nav aria-label="Breadcrumb" className={styles.breadcrumb}>
            <ol>
              <li><Link href={copy.linkPackages}>{copy.buttonPackages}</Link></li>
              <li><Link href={destinationHref}>{tour.destination}</Link></li>
              <li aria-current="page">{tour.name}</li>
            </ol>
          </nav>
          <div className={styles.mastheadInner}>
            <div>
              <h1 className={styles.title}>{tour.name}</h1>
              <ul className={styles.metadata}>
                <li><MapPin size={17} aria-hidden="true" /> {tour.destination}</li>
                <li><CalendarDays size={17} aria-hidden="true" /> {tour.duration}</li>
                {tour.reviewCount > 0 && (
                  <li>
                    <Star size={17} aria-hidden="true" />
                    {tour.rating.toFixed(1)}/5 · {tour.reviewCount} reviews
                  </li>
                )}
              </ul>
            </div>
            <a href="#enquiry" className={styles.quoteJump}>
              <span>
                <small>From {startingPrice} per person</small>
                {copy.labelViewPriceEnquiry}
              </span>
            </a>
          </div>
        </div>
      </header>

      <div className={`container-page ${styles.layout}`}>
        <div className={styles.content}>
          {images.length > 0 && <PackageGallery images={images} destination={tour.destination} />}

          <nav aria-label="Package sections" className={styles.sectionNav}>
            {sections.map(({ id, label, Icon }) => (
              <a key={id} href={`#${id}`}><Icon size={15} aria-hidden="true" />{label}</a>
            ))}
          </nav>

          <section id="overview" className={styles.panel}>
            <h2>{copy.headingAboutTheTrip}</h2>
            <p>{tour.overview}</p>
            {tour.highlights.length > 0 && (
              <ul className={styles.highlights}>
                {tour.highlights.map((item) => (
                  <li key={item}><Check size={17} aria-hidden="true" /> {item}</li>
                ))}
              </ul>
            )}
          </section>

          <section id="itinerary" className={styles.panel}>
            <div className={styles.sectionHeader}>
              <h2>{copy.headingDayByDayItinerary}</h2>
              <Link href={editItineraryHref} className={styles.inlineLink}>
                <Pencil size={15} aria-hidden="true" /> {" "}{copy.buttonRequestChanges}
              </Link>
            </div>
            <p>{copy.textYourFinalItineraryWillBe}</p>
            <ol className={styles.itinerary}>
              {tour.itinerary.map((day, index) => (
                <li key={day.day}>
                  <details className={styles.day} open={index === 0}>
                    <summary>
                      <span className={styles.dayNumber}>Day {String(day.day).padStart(2, "0")}</span>
                      <span>{day.title}</span>
                      <ChevronDown size={18} className={styles.chevron} aria-hidden="true" />
                    </summary>
                    <div className={styles.dayBody}>
                      <div className={styles.dayMedia}>
                        <Image
                          src={day.image || images[index % images.length]}
                          alt={`${tour.destination} experience for day ${day.day}`}
                          fill
                          sizes="(max-width: 767px) 100vw, 180px"
                          className={styles.dayImage}
                        />
                      </div>
                      <p>{day.description}</p>
                      <Link href={`${editItineraryHref}&day=${day.day}`} className={styles.inlineLink}>
                        <Pencil size={14} aria-hidden="true" /> {" "}{copy.buttonEditDay}
                      </Link>
                    </div>
                  </details>
                </li>
              ))}
            </ol>
          </section>

          <section id="inclusions" aria-labelledby="coverage-title" className={styles.panel}>
            <div className={styles.coverageHeader}>
              <h2 id="coverage-title">{copy.headingPackageInclusionsExclusions}</h2>
              <p>{copy.textFinalDetailsWillBeConfirmed}</p>
            </div>
            <div className={styles.coverage}>
              {coverage.map(({ title, items, Icon, tone }) => (
                <div key={tone} className={`${styles.coverageCard} ${tone}`}>
                  <h3 className={styles.coverageTitle}>
                    <span className={styles.coverageBadge}>
                      <Icon size={19} strokeWidth={2.5} aria-hidden="true" />
                    </span>
                    {title}
                  </h3>
                  <ul className={styles.coverageList} role="list">
                    {items.map((item) => (
                      <li key={item}>
                        <span className={styles.coverageMark}>
                          <Icon size={13} strokeWidth={2.5} aria-hidden="true" />
                        </span>
                        <span>{item}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              ))}
            </div>
          </section>
        </div>

        <aside id="enquiry" className={styles.sidebar} aria-label="Package price and enquiry">
          <div className={styles.pricePanel}>
            <h2>{copy.headingPlanThisTrip}</h2>
            <p className={styles.priceLabel}>{copy.textStartingPricePerPerson}</p>
            <div className={styles.priceRow}>
              <strong>{startingPrice}</strong>
              {tour.originalPrice && tour.originalPrice > tour.startingPrice ? (
                <del>{formatPrice(tour.originalPrice)}</del>
              ) : null}
              {discount ? <span className={styles.saving}>Save {discount}%</span> : null}
            </div>
            <p className={styles.priceNote}><CircleHelp size={16} aria-hidden="true" /> {" "}{copy.textFinalPriceDependsOnYour}</p>
            <PackageEnquireActions formHref={`/packages/${tour.slug}#enquiry-form`} whatsappHref={whatsappHref} />
          </div>
          <EnquiryGateBanner packageSlug={tour.slug} />
          <div id="enquiry-form" className={styles.enquiryForm}>
            <Suspense fallback={<div className="p-6 text-sm text-muted">{copy.labelLoadingForm}</div>}>
              <ContactForm packageName={tour.name} />
            </Suspense>
          </div>
        </aside>
      </div>

      <div className={`container-page ${styles.lower}`}>
        <div className={styles.tripPlanning}>
          <section id="stays-transfers" className={styles.panel}>
            <h2>{copy.headingHotelsTransportation}</h2>
            <div className={styles.stayGrid}>
              <div>
                <span className={styles.infoIcon}><BedDouble size={20} aria-hidden="true" /></span>
                <div>
                  <h3>{copy.headingHotels}</h3>
                  <ul>{tour.hotels.map((item) => <li key={item}>{item}</li>)}</ul>
                </div>
              </div>
              <div>
                <span className={styles.infoIcon}><BusFront size={20} aria-hidden="true" /></span>
                <div>
                  <h3>{copy.headingTransportation}</h3>
                  <ul>{tour.transportation.map((item) => <li key={item}>{item}</li>)}</ul>
                </div>
              </div>
            </div>
          </section>

          <section className={`${styles.panel} ${styles.travelPanel}`}>
            <div className={styles.infoHeading}>
              <span className={styles.infoIcon}><ClipboardCheck size={20} aria-hidden="true" /></span>
              <h2>{copy.headingBeforeYouTravel}</h2>
            </div>
            <p className={styles.travelIntro}>{copy.textCheckTheDetailsInYour}</p>
            {travelChecklist.length > 0 && <div className={styles.travelChecklist}>
              {travelChecklist.map((item) => (
                <div key={item.title} className={styles.travelChecklistItem}>
                  <Check size={16} aria-hidden="true" />
                  <div>
                    <h3>{item.title}</h3>
                    {item.description && <p>{item.description}</p>}
                  </div>
                </div>
              ))}
            </div>}
            {tour.importantInfo.length > 0 ? (
              <ul className={styles.travelNotes}>
                {tour.importantInfo.map((item) => (
                  <li key={item}><Check size={17} aria-hidden="true" /><span>{item}</span></li>
                ))}
              </ul>
            ) : null}
            <Link href={copy.linkCancellationTerms} className={styles.inlineLink}>
              {copy.buttonCancellationTerms}{" "} <ArrowRight size={15} aria-hidden="true" />
            </Link>
          </section>
        </div>

        <div className={styles.bookingHelp}>
          <section id="faqs" className={styles.panel}>
            <h2>{copy.headingFrequentlyAskedQuestions}</h2>
            <div className={styles.faqs}>
              {tour.faqs.map((faq) => (
                <details key={faq.question}>
                  <summary>{faq.question}<span className={styles.faqIndicator} aria-hidden="true" /></summary>
                  <p>{faq.answer}</p>
                </details>
              ))}
            </div>
          </section>

          <section className={`${styles.panel} ${styles.bookingPanel}`}>
            <h2>{copy.headingHowBookingWorks}</h2>
            <ol className={styles.steps}>
              {bookingSteps.map(({ title, description }, index) => (
                <li key={title}>
                  <span className={styles.stepNumber} aria-hidden="true">{String(index + 1).padStart(2, "0")}</span>
                  <div><h3>{title}</h3><p>{description}</p></div>
                </li>
              ))}
            </ol>
          </section>
        </div>

        {hotelCards.length > 0 && <section className={styles.hotelSection} aria-labelledby="hotel-options-title">
          <div className={styles.sectionHeader}>
            <div>
              <p className={styles.sectionEyebrow}>{copy.textStayYourWay}</p>
              <h2 id="hotel-options-title">{fillEditorial(copy.hotelsTitle, { destination: tour.destination })}</h2>
            </div>
            <p className={styles.sectionHint}>{copy.textFinalHotelConfirmationDependsOn}</p>
          </div>
          <div className={styles.hotelGrid}>
            {hotelCards.map((hotel) => (
              <article key={hotel.name} className={styles.hotelCard}>
                <div className={styles.hotelImage}>
                  <Image src={hotel.image} alt={hotel.name} fill sizes="(max-width: 767px) 100vw, 33vw" />
                </div>
                <div className={styles.hotelBody}>
                  {hotel.category && <span className={styles.hotelCategory}><Star size={13} aria-hidden="true" />{hotel.category}</span>}
                  <h3>{hotel.name}</h3>
                  <p>{hotel.description || copy.textAvailableOnRequestForYour}</p>
                  <Link href={hotelEnquiryHref(copy.linkRequestThisHotel, tour.slug, hotel.name)} className={styles.hotelAction}>
                    <MessageSquare size={15} aria-hidden="true" />{copy.buttonRequestThisHotel}
                  </Link>
                </div>
              </article>
            ))}
          </div>
          <p className={styles.hotelNote}>{copy.textHotelImagesAreIllustrativeYour}</p>
        </section>}

        <section className={styles.closingPanel} aria-labelledby="plan-your-holiday">
          <div>
            <p className={styles.closingEyebrow}>{copy.textAHolidayShapedAroundYou}</p>
            <h2 id="plan-your-holiday">{fillEditorial(copy.quoteTitle, { destination: tour.destination })}</h2>
            <p>{copy.textAdjustYourDatesHotelCategory}</p>
          </div>
          <a href={copy.linkCustomiseMyTrip} className={styles.closingAction}>
            {copy.buttonCustomiseMyTrip}{" "} <ArrowRight size={18} aria-hidden="true" />
          </a>
        </section>

        {relatedTours.length > 0 ? (
          <section className={styles.relatedSection} aria-labelledby="related-trips-title">
            <div className={styles.sectionHeader}>
              <div>
                <p className={styles.sectionEyebrow}>{copy.textMoreWaysToTravel}</p>
                <h2 id="related-trips-title">{relatedTours.every((item) => item.destinationSlug === tour.destinationSlug)
                  ? fillEditorial(copy.relatedTitle, { destination: tour.destination })
                  : copy.relatedFallbackTitle}</h2>
              </div>
              <Link href={matchingRelated.length ? destinationHref : `/packages?category=${tour.category}`} className={styles.inlineLink}>{copy.buttonViewAllOptions}{" "} <ArrowRight size={15} aria-hidden="true" /></Link>
            </div>
            <div className={styles.relatedGrid}>
              {relatedTours.map((item) => (
                <Link key={item.slug} href={`/packages/${item.slug}`} className={styles.relatedCard}>
                  <div className={styles.relatedImage}>
                    <Image src={item.image} alt="" fill sizes="(max-width: 767px) 100vw, 25vw" />
                  </div>
                  <div className={styles.relatedBody}>
                    <span><CalendarDays size={14} aria-hidden="true" />{item.duration}</span>
                    <h3>{item.name}</h3>
                    <strong>{copy.labelViewHolidayOptions}{" "} <ArrowRight size={15} aria-hidden="true" /></strong>
                  </div>
                </Link>
              ))}
            </div>
          </section>
        ) : null}
      </div>
    </div>
  );
}
