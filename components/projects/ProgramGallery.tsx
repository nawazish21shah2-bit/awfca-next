"use client";

import Image from "next/image";
import { useState } from "react";
import Lightbox from "yet-another-react-lightbox";
import Thumbnails from "yet-another-react-lightbox/plugins/thumbnails";
import "yet-another-react-lightbox/styles.css";
import "yet-another-react-lightbox/plugins/thumbnails.css";

type Props = {
  title: string;
  images: string[];
};

export function ProgramGallery({ title, images }: Props) {
  const [open, setOpen] = useState(false);
  const [index, setIndex] = useState(0);

  if (!images.length) return null;

  const slides = images.map((src) => ({ src }));

  return (
    <>
      <div className="program-gallery" aria-label={`${title} photo gallery`}>
        {images.map((src, idx) => (
          <button
            key={src}
            type="button"
            className="program-gallery__item image-shine"
            onClick={() => {
              setIndex(idx);
              setOpen(true);
            }}
            aria-label={`View photo ${idx + 1} of ${images.length}`}
          >
            <Image
              src={src}
              alt={`Gallery photo ${idx + 1}`}
              width={640}
              height={480}
              sizes="(max-width: 767px) 50vw, (max-width: 1024px) 33vw, 220px"
            />
          </button>
        ))}
      </div>

      <Lightbox
        open={open}
        close={() => setOpen(false)}
        index={index}
        slides={slides}
        plugins={[Thumbnails]}
        carousel={{ finite: true }}
        thumbnails={{
          position: "bottom",
          width: 100,
          height: 75,
          border: 2,
          borderRadius: 8,
          gap: 8,
        }}
      />
    </>
  );
}
