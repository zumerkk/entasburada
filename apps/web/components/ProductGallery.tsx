"use client";

import { useState } from "react";

export function ProductGallery({ name, images }: { name: string; images: string[] }) {
  const [selected, setSelected] = useState(0);

  return (
    <>
      <div className="mainProductImage">
        <img src={images[selected] ?? images[0]} alt={selected === 0 ? name : `${name} · Görsel ${selected + 1}`} />
      </div>
      {images.length > 1 ? (
        <div className="thumbnailRow" role="group" aria-label="Ürün görselleri">
          {images.map((image, index) => (
            <button
              key={image}
              type="button"
              aria-label={`Görsel ${index + 1}`}
              aria-pressed={selected === index}
              onClick={() => setSelected(index)}
            >
              <img src={image} alt="" />
            </button>
          ))}
        </div>
      ) : null}
    </>
  );
}
