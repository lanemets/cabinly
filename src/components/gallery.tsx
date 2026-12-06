"use client";
import Image from "next/image";
import * as Dialog from "@radix-ui/react-dialog";
import { X, ArrowLeft, ArrowRight, Expand } from "lucide-react";
import { useState, useRef } from "react";
import type { PropertyImage } from "@/types";
export function Gallery({
  images,
  illustrative = true,
}: {
  images: PropertyImage[];
  illustrative?: boolean;
}) {
  const [active, setActive] = useState(0);
  const opener = useRef<HTMLButtonElement | null>(null);
  return (
    <Dialog.Root>
      <div className="gallery">
        {images.map((img, i) => (
          <Dialog.Trigger asChild key={img.src}>
            <button
              onClick={(event) => {
                opener.current = event.currentTarget;
                setActive(i);
              }}
              aria-label={`Open photo ${i + 1}: ${img.alt}`}
            >
              <Image
                src={img.src}
                alt={img.alt}
                fill
                sizes={i === 0 ? "(max-width: 700px) 100vw, 65vw" : "35vw"}
              />
              {i === 0 && (
                <span className="badge">
                  <Expand size={14} /> View photos
                </span>
              )}
            </button>
          </Dialog.Trigger>
        ))}
      </div>
      <Dialog.Portal>
        <Dialog.Overlay className="dialog-overlay" />
        <Dialog.Content
          className="dialog-content"
          onCloseAutoFocus={(event) => {
            event.preventDefault();
            opener.current?.focus();
          }}
        >
          <Dialog.Title>
            {illustrative ? "Property inspiration" : "Property photographs"} ·
            photo {active + 1} of {images.length}
          </Dialog.Title>
          <Dialog.Description>
            {illustrative
              ? "Illustrative photography. These images do not depict the actual rental."
              : "Explore photographs of this property."}
          </Dialog.Description>
          <div className="dialog-image">
            <Image
              src={images[active].src}
              alt={images[active].alt}
              fill
              sizes="90vw"
            />
          </div>
          <div className="dialog-actions">
            <button
              aria-label="Previous photo"
              onClick={() =>
                setActive((active + images.length - 1) % images.length)
              }
            >
              <ArrowLeft />
            </button>
            <button
              aria-label="Next photo"
              onClick={() => setActive((active + 1) % images.length)}
            >
              <ArrowRight />
            </button>
          </div>
          <Dialog.Close className="dialog-close" aria-label="Close photos">
            <X />
          </Dialog.Close>
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
}
