"use client";

import { ICar } from "@/types";
import { CarIcon, FuelIcon, MapPin, Users } from "lucide-react";
import Link from "next/link";
import { useState } from "react";


export default function CarsCard({ car }: { car: ICar }) {
    const [tilt, setTilt] = useState({ x: 0, y: 0 });

    const threshold = 12;

    const handleMove = (e: React.MouseEvent<HTMLAnchorElement>) => {
        const { left, top, width, height } = e.currentTarget.getBoundingClientRect();
        const x = (e.clientX - left) / width - 0.5;
        const y = (e.clientY - top) / height - 0.5;
        setTilt({ x: y * -threshold, y: x * threshold });
    };

    return (
        <Link
            href={`/cars/${car._id}`}
            className="group relative flex flex-col overflow-hidden rounded-2xl border 
            border-zinc-100 bg-white shadow-sm transition-shadow duration-200 ease-out hover:shadow-xl"
            onMouseMove={handleMove}
            onMouseLeave={() => setTilt({ x: 0, y: 0 })}
            style={{ transform: `perspective(1000px) rotateX(${tilt.x}deg) rotateY(${tilt.y}deg)` }}
        >
            {/* Image */}
            <div className="relative h-48 overflow-hidden">
                <img
                    src={car.images[0]}
                    alt={car.name}
                    className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
                />
                <div className="absolute top-4 right-3 bg-primary/80 backdrop-blur-lg text-white text-xs font-bold tracking-tight px-2.5 py-1 rounded-md">
                    ${car.pricePerDay}/day
                </div>
                <div className="absolute top-4 left-3 bg-black/80 backdrop-blur-lg text-white text-[11px] font-semibold  tracking-wide px-2.5 py-1 rounded-md">
                    {car.available ? "Available" : "Booked"}
                </div>
            </div>

            {/* Body */}
            <div className="flex flex-col gap-4 p-5">
                <div>
                    <h2 className="truncate text-xl font-bold tracking-tight text-zinc-900 transition-colors group-hover:text-primary">{car.name}</h2>
                    <p className="mt-1 text-sm font-medium text-zinc-500">{car.type} • {car.year}</p>
                </div>

                {/* specs */}

                <div className="flex flex-wrap items-center gap-x-6 gap-y-3 border-t border-zinc-100 pt-4 text-[13px] font-medium text-zinc-700">



                    <span className="flex items-center gap-1 pl-2">
                        <Users className="size-4 shrink-0 text-zinc-400" />
                        {car.seats} Seats
                    </span>
                    <span className="flex items-center gap-1 px-2">
                        <FuelIcon className="size-4 shrink-0 text-zinc-400" />
                        {car.fuel}
                    </span>
                    <span className="flex items-center gap-1 pl-2">
                        <CarIcon className="size-4 shrink-0 text-zinc-400" />
                        {car.transmission}
                    </span>
                    <span className="flex min-w-0 items-center gap-1 pl-2">
                        <MapPin className="size-4 shrink-0 text-zinc-400" />
                        <span className="truncate">{car.location}</span>
                    </span>
                </div>
            </div>
        </Link>
    );
}