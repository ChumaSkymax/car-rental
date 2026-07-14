"use client";

import { Car } from "lucide-react";
import { useState } from "react";

export default function CarGallery({ images, name }: { images: string[]; name: string }) {
    const [active, setActive] = useState(0);

    if (!images?.length) {
        return (
            <div className="flex aspect-[4/3] w-full items-center justify-center rounded-2xl bg-zinc-100">
                <Car className="size-12 text-zinc-300" />
            </div>
        );
    }

    return (
        <div className="flex flex-col-reverse gap-4 sm:flex-row sm:items-start">
            {/* Thumbnails */}
            <div className="flex gap-3 sm:flex-col">
                {images.map((image, index) => (
                    <button
                        key={index}
                        type="button"
                        onClick={() => setActive(index)}
                        aria-label={`View image ${index + 1}`}
                        className={`h-16 w-20 shrink-0 overflow-hidden rounded-xl border-2 transition sm:h-20 ${active === index ? "border-primary" : "border-transparent hover:border-zinc-300"
                            }`}
                    >
                        <img src={image} alt="" className="h-full w-full object-cover" />
                    </button>
                ))}
            </div>

            {/* Main image */}
            <div className="flex-1">
                <img
                    src={images[active]}
                    alt={name}
                    className="aspect-[4/3] w-full rounded-2xl bg-zinc-100 object-cover"
                />
            </div>
        </div>
    );
}
