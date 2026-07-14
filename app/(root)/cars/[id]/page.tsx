import { getCarById } from "@/actions/car.actions";
import { getCurrentUser } from "@/actions/user.actions";
import CarBookingForm from "@/components/web/CarBookingForm";
import CarGallery from "@/components/web/CarGallery";
import { ICar } from "@/types";
import { Cog, Fuel, MapPin, Star, Users, Calendar } from "lucide-react";
import Link from "next/link";

type PageProps = {
    params: Promise<{ id: string }>;
};

const Page = async ({ params }: PageProps) => {
    const { id } = await params;
    const [result, currentUser] = await Promise.all([getCarById(id), getCurrentUser()]);

    if (!result.success) {
        return (
            <div className="mx-auto max-w-7xl px-6 py-20 text-center lg:px-8">
                <h1 className="text-2xl font-bold text-zinc-900">Car not found</h1>
                <p className="mt-2 text-sm text-zinc-500">{result.error}</p>
                <Link href="/cars" className="mt-6 inline-flex rounded-full bg-primary px-6 py-3 text-sm font-semibold text-white transition hover:bg-primary/90">
                    Back to cars
                </Link>
            </div>
        );
    }

    const car: ICar = result.car;
    const rating = car.rating ?? 0;

    const specs = [
        { icon: Users, label: "Seats", value: `${car.seats} seats` },
        { icon: Fuel, label: "Fuel", value: car.fuel },
        { icon: Cog, label: "Transmission", value: car.transmission },
        { icon: Calendar, label: "Year", value: String(car.year) },
        { icon: MapPin, label: "Location", value: car.location },
    ];

    return (
        <div className="mx-auto max-w-7xl px-6 py-8 lg:px-8">
            {/* Breadcrumb */}
            <nav className="flex flex-wrap items-center gap-2 text-sm text-zinc-500">
                <Link href="/" className="transition hover:text-zinc-800">Home</Link>
                <span>/</span>
                <Link href="/cars" className="transition hover:text-zinc-800">Cars</Link>
                <span>/</span>
                <span className="font-medium text-primary">{car.name}</span>
            </nav>

            <div className="mt-8 grid gap-10 lg:grid-cols-2 lg:items-start">
                {/* Gallery */}
                <CarGallery images={car.images} name={car.name} />

                {/* Details */}
                <div>
                    <div className="flex flex-wrap items-center gap-3">
                        <h1 className="text-3xl font-bold tracking-tight text-zinc-900 sm:text-4xl">
                            {car.name}
                        </h1>
                        <span
                            className={`inline-flex rounded-full px-3 py-1 text-xs font-semibold ring-1 ring-inset ${car.available
                                ? "bg-emerald-50 text-emerald-700 ring-emerald-200"
                                : "bg-red-50 text-red-600 ring-red-200"
                                }`}
                        >
                            {car.available ? "Available" : "Booked"}
                        </span>
                    </div>

                    {/* Rating */}
                    <div className="mt-3 flex items-center gap-2">
                        <div className="flex">
                            {Array.from({ length: 5 }).map((_, index) => (
                                <Star
                                    key={index}
                                    className={`size-4 ${index < Math.round(rating)
                                        ? "fill-amber-400 text-amber-400"
                                        : "fill-zinc-200 text-zinc-200"
                                        }`}
                                />
                            ))}
                        </div>
                        <span className="text-sm text-zinc-500">
                            {rating.toFixed(1)} · {car.type} • {car.year}
                        </span>
                    </div>

                    {/* Price */}
                    <div className="mt-6">
                        <p className="text-3xl font-bold text-zinc-900">
                            ${car.pricePerDay.toLocaleString()}
                            <span className="text-base font-medium text-zinc-500"> / day</span>
                        </p>
                        <p className="mt-1 text-xs text-zinc-400">Inclusive of all taxes</p>
                    </div>

                    {/* Specs */}
                    <div className="mt-6 grid grid-cols-2 gap-3 sm:grid-cols-3">
                        {specs.map((spec) => (
                            <div key={spec.label} className="flex items-center gap-2.5 rounded-xl border border-zinc-100 bg-zinc-50/60 px-3 py-2.5">
                                <spec.icon className="size-4 shrink-0 text-primary" />
                                <div className="min-w-0">
                                    <p className="text-[11px] uppercase tracking-wide text-zinc-400">{spec.label}</p>
                                    <p className="truncate text-sm font-medium text-zinc-800">{spec.value}</p>
                                </div>
                            </div>
                        ))}
                    </div>

                    {/* About */}
                    {car.description && (
                        <div className="mt-6">
                            <h2 className="text-sm font-semibold text-zinc-900">About this car</h2>
                            <p className="mt-2 text-sm leading-relaxed text-zinc-600">{car.description}</p>
                        </div>
                    )}

                    {/* Booking form */}
                    <div className="mt-8">
                        <CarBookingForm
                            carId={car._id}
                            pricePerDay={car.pricePerDay}
                            available={car.available}
                            defaultLocation={car.location}
                            defaultEmail={currentUser?.email ?? ""}
                            defaultPhone={currentUser?.phone ?? ""}
                            isSignedIn={Boolean(currentUser)}
                        />
                    </div>
                </div>
            </div>
        </div>
    );
};

export default Page;
