import Image from "next/image";
import Reveal from "./Reveal";
import SectionHeading from "./SectionHeading";

const photos = [
  {
    src: "https://images.unsplash.com/photo-1507525428034-b723cf961d3e?w=900&q=80",
    alt: "Tropical beach coastline",
  },
  {
    src: "https://images.unsplash.com/photo-1512453979798-5ea266f8880c?w=900&q=80",
    alt: "Dubai skyline at dusk",
  },
  {
    src: "https://images.unsplash.com/photo-1602216056096-3b40cc0c9944?w=900&q=80",
    alt: "Kerala backwaters",
  },
  {
    src: "https://images.unsplash.com/photo-1477587458883-47145ed94245?w=900&q=80",
    alt: "Rajasthan fort architecture",
  },
  {
    src: "https://images.unsplash.com/photo-1506905925346-21bda4d32df4?w=900&q=80",
    alt: "Mountain adventure trail",
  },
  {
    src: "https://images.unsplash.com/photo-1514282401047-d79a71a590e8?w=900&q=80",
    alt: "Overwater villa holiday",
  },
  {
    src: "https://images.unsplash.com/photo-1559128010-7c1ad6e1b6a5?w=900&q=80",
    alt: "Coastal evening lights",
  },
  {
    src: "https://images.unsplash.com/photo-1469474968028-56623f02e42e?w=900&q=80",
    alt: "Scenic valley landscape",
  },
];

export default function HomeGallery() {
  return (
    <section className="section-pad bg-surface">
      <div className="container-page">
        <Reveal>
          <SectionHeading
            eyebrow="Gallery"
            title="Moments from the journey"
            description="A glimpse of the places and experiences travellers enjoy with us. Fresh photos from our clients coming soon."
          />
        </Reveal>
        <div className="grid grid-cols-2 gap-3 md:grid-cols-4 md:gap-4">
          {photos.map((photo, index) => (
            <Reveal
              key={photo.src}
              delay={index * 40}
              className={index === 0 || index === 5 ? "md:col-span-2" : ""}
            >
              <div
                className={`relative overflow-hidden rounded-2xl ${
                  index === 0 || index === 5 ? "min-h-[220px] md:min-h-[280px]" : "min-h-[160px] md:min-h-[200px]"
                }`}
              >
                <Image
                  src={photo.src}
                  alt={photo.alt}
                  fill
                  className="object-cover transition duration-500 hover:scale-105"
                  sizes="(max-width: 768px) 50vw, 25vw"
                />
              </div>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}
