import Image from "next/image";
import { Play } from "lucide-react";
import Reveal from "./Reveal";
import SectionHeading from "./SectionHeading";

const videos = [
  {
    id: "1",
    name: "Ananya & Rohan",
    trip: "Kerala honeymoon",
    thumb:
      "https://images.unsplash.com/photo-1602216056096-3b40cc0c9944?w=900&q=80",
    href: "https://www.youtube.com/watch?v=dQw4w9WgXcQ",
  },
  {
    id: "2",
    name: "Mehta Family",
    trip: "Rajasthan circuit",
    thumb:
      "https://images.unsplash.com/photo-1477587458883-47145ed94245?w=900&q=80",
    href: "https://www.youtube.com/watch?v=dQw4w9WgXcQ",
  },
  {
    id: "3",
    name: "Priya Nair",
    trip: "Dubai city break",
    thumb:
      "https://images.unsplash.com/photo-1512453979798-5ea266f8880c?w=900&q=80",
    href: "https://www.youtube.com/watch?v=dQw4w9WgXcQ",
  },
  {
    id: "4",
    name: "Vikram & friends",
    trip: "Manali snow escape",
    thumb:
      "https://images.unsplash.com/photo-1506905925346-21bda4d32df4?w=900&q=80",
    href: "https://www.youtube.com/watch?v=dQw4w9WgXcQ",
  },
];

export default function VideoReviews() {
  return (
    <section className="section-pad">
      <div className="container-page">
        <Reveal>
          <SectionHeading
            eyebrow="Video reviews"
            title="Hear it from our travellers"
            description="Short client videos will live here. Placeholders for now — we will replace these with real clips soon."
          />
        </Reveal>
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {videos.map((video, index) => (
            <Reveal key={video.id} delay={index * 60}>
              <a
                href={video.href}
                target="_blank"
                rel="noopener noreferrer"
                className="group block overflow-hidden rounded-2xl border border-border bg-white"
              >
                <div className="relative min-h-[180px]">
                  <Image
                    src={video.thumb}
                    alt={`${video.name} video review`}
                    fill
                    className="object-cover transition duration-500 group-hover:scale-105"
                    sizes="(max-width: 768px) 100vw, 25vw"
                  />
                  <span className="absolute inset-0 bg-stone-950/25 transition group-hover:bg-stone-950/35" />
                  <span className="absolute left-1/2 top-1/2 inline-flex h-12 w-12 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full bg-white text-brand shadow-lg">
                    <Play className="h-5 w-5 fill-current" />
                  </span>
                </div>
                <div className="p-4">
                  <p className="font-semibold text-foreground">{video.name}</p>
                  <p className="text-sm text-muted">{video.trip}</p>
                </div>
              </a>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}
