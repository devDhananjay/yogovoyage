"use client";

import Image from "next/image";
import { ChevronLeft, ChevronRight, Images, X } from "lucide-react";
import { useRef, useState } from "react";
import styles from "./package-detail.module.css";

export default function PackageGallery({
  images,
  destination,
}: {
  images: string[];
  destination: string;
}) {
  const dialog = useRef<HTMLDialogElement>(null);
  const [active, setActive] = useState(0);
  const previews = images.slice(0, 3);

  function openPhoto(index: number) {
    setActive(index);
    dialog.current?.showModal();
  }

  function move(direction: number) {
    setActive((index) => (index + direction + images.length) % images.length);
  }

  return (
    <section aria-label={`${destination} package photos`} className={styles.gallery}>
      <div className={styles.galleryGrid} data-count={previews.length}>
        {previews.map((src, index) => (
          <button
            key={src}
            type="button"
            onClick={() => openPhoto(index)}
            className={styles.preview}
            aria-label={`Open ${destination} photo ${index + 1}`}
          >
            <Image
              src={src}
              alt=""
              fill
              loading={index === 0 ? "eager" : undefined}
              fetchPriority={index === 0 ? "high" : undefined}
              sizes={index === 0
                ? "(min-width: 1220px) 520px, (min-width: 1024px) 44vw, 100vw"
                : "(min-width: 1220px) 250px, (min-width: 700px) 31vw, 1px"}
              className={styles.photo}
            />
          </button>
        ))}
      </div>
      <button type="button" className={styles.galleryAction} onClick={() => openPhoto(0)}>
        <Images size={17} aria-hidden="true" />
        View {images.length} {images.length === 1 ? "photo" : "photos"}
      </button>

      <dialog
        ref={dialog}
        aria-label={`${destination} photo gallery`}
        className={styles.galleryDialog}
        onKeyDown={(event) => {
          if (images.length < 2) return;
          if (event.key === "ArrowLeft" || event.key === "ArrowRight") {
            event.preventDefault();
            move(event.key === "ArrowLeft" ? -1 : 1);
          }
        }}
      >
        <button
          className={styles.closeGallery}
          type="button"
          aria-label="Close photos"
          onClick={() => dialog.current?.close()}
        >
          <X size={20} aria-hidden="true" />
        </button>
        <div className={styles.dialogPhoto}>
          <Image
            src={images[active]}
            alt={`${destination} package photo ${active + 1}`}
            fill
            sizes="(min-width: 1100px) 1000px, 92vw"
          />
        </div>
        <div className={styles.controls}>
          {images.length > 1 && (
            <button type="button" onClick={() => move(-1)} aria-label="Previous photo">
              <ChevronLeft size={22} aria-hidden="true" />
            </button>
          )}
          <p aria-live="polite">{active + 1} / {images.length}</p>
          {images.length > 1 && (
            <button type="button" onClick={() => move(1)} aria-label="Next photo">
              <ChevronRight size={22} aria-hidden="true" />
            </button>
          )}
        </div>
      </dialog>
    </section>
  );
}
