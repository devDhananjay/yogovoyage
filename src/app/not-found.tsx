import Button from "@/components/Button";
import Link from "next/link";
import { Compass, House, Mail, MapPin, Package } from "lucide-react";

export default function NotFound() {
  return (
    <section className="travel-surface section-pad">
      <div className="container-page travel-panel max-w-2xl px-6 py-10 text-center sm:p-14">
        <span className="travel-icon mx-auto mb-4"><Compass aria-hidden="true" /></span>
        <h1 className="text-3xl text-navy sm:text-5xl">Page not found</h1>
        <p className="mx-auto mt-4 max-w-sm text-base text-muted">
          This page may have moved. You can still browse destinations and find a trip that suits you.
        </p>
        <div className="mt-6 flex flex-wrap justify-center gap-3">
          <Button href="/packages"><Package size={17} aria-hidden="true" />Explore Tour Packages</Button>
          <Button href="/destinations" variant="outline"><MapPin size={17} aria-hidden="true" />Browse Destinations</Button>
        </div>
        <div className="mt-5 flex flex-wrap justify-center gap-x-5 gap-y-2 text-sm font-semibold text-brand">
          <Link href="/" className="inline-flex items-center gap-1.5 underline underline-offset-4"><House size={15} aria-hidden="true" />Go Home</Link>
          <Link href="/contact" className="inline-flex items-center gap-1.5 underline underline-offset-4"><Mail size={15} aria-hidden="true" />Contact Us</Link>
        </div>
      </div>
    </section>
  );
}
