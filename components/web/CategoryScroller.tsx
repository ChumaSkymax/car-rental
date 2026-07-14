"use client";

import { ChevronLeft, ChevronRight } from "lucide-react";
import { useRef } from "react";

export default function CategoryScroller({ children }: { children: React.ReactNode }) {
    const ref = useRef<HTMLDivElement>(null);

    const scrollBy = (amount: number) =>
        ref.current?.scrollBy({ left: amount, behavior: "smooth" });

    return (
        <div className="relative">
            <div
                ref={ref}
                className="flex snap-x snap-mandatory gap-4 overflow-x-auto pb-4 [-ms-overflow-style:none] [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
            >
                {children}
            </div>

            {/* Controls (mouse users) — hidden on touch-first small screens */}
            <button
                type="button"
                onClick={() => scrollBy(-320)}
                aria-label="Scroll left"
                className="absolute -left-3 top-[38%] hidden size-10 -translate-y-1/2 items-center justify-center rounded-full border border-zinc-200 bg-white text-zinc-700 shadow-md transition hover:bg-primary hover:text-white md:flex"
            >
                <ChevronLeft className="size-5" />
            </button>
            <button
                type="button"
                onClick={() => scrollBy(320)}
                aria-label="Scroll right"
                className="absolute -right-3 top-[38%] hidden size-10 -translate-y-1/2 items-center justify-center rounded-full border border-zinc-200 bg-white text-zinc-700 shadow-md transition hover:bg-primary hover:text-white md:flex"
            >
                <ChevronRight className="size-5" />
            </button>
        </div>
    );
}
