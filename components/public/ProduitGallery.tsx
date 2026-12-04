"use client";
import { useState } from "react";
import Image from "next/image";

export default function ProduitGallery({ images, nom }: { images: string[], nom: string }) {
  const [selectedIndex, setSelectedIndex] = useState(0);

  if (images.length === 0) {
    return (
      <div className="relative aspect-square w-full overflow-hidden rounded-2xl bg-white border border-gray-200 shadow-sm flex items-center justify-center text-6xl text-gray-300">
        📦
      </div>
    );
  }

  return (
    <div className="space-y-3">
      {/* Image principale */}
      <div className="relative aspect-square w-full overflow-hidden rounded-2xl bg-white border border-gray-200 shadow-sm">
        <Image
          src={images[selectedIndex]}
          alt={`${nom} - Image ${selectedIndex + 1}`}
          fill
          className="object-cover transition-opacity duration-300"
          priority
        />
      </div>

      {/* Miniatures cliquables */}
      {images.length > 1 && (
        <div className="grid grid-cols-4 gap-2">
          {images.map((img, index) => (
            <button
              key={index}
              onClick={() => setSelectedIndex(index)}
              className={`relative aspect-square overflow-hidden rounded-lg bg-gray-100 border-2 transition ${
                selectedIndex === index
                  ? "border-blue-600 ring-2 ring-blue-100"
                  : "border-gray-200 hover:border-blue-400"
              }`}
            >
              <Image src={img} alt={`Miniature ${index + 1}`} fill className="object-cover" />
            </button>
          ))}
        </div>
      )}
    </div>
  );
}