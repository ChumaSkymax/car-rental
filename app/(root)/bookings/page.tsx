import { getMyBookings } from "@/actions/booking.actions";
import {
    CalendarDays,
    MapPin,
    CircleDollarSign,
    CarFront,
} from "lucide-react";
import Image from "next/image";
import Link from "next/link";

// Format an ISO date string like "Jul 17, 2026".
function formatDate(value?: string) {
    if (!value) return "—";
    return new Date(value).toLocaleDateString(undefined, {
        year: "numeric",
        month: "short",
        day: "numeric",
    });
}

const statusStyles: Record<string, string> = {
    Confirmed: "bg-green-100 text-green-600",
    Pending: "bg-yellow-100 text-yellow-600",
    Cancelled: "bg-red-100 text-red-600",
};

export default async function Bookings() {
    const result = await getMyBookings();

    return (
        <section className="w-full max-w-7xl mx-auto px-6 md:px-12 lg:px-24 xl:px-40 py-16 mt-16">

            {/* Header */}
            <div className="flex flex-col items-start">
                <h1 className="text-4xl md:text-5xl font-bold text-zinc-900 mt-2">
                    My Bookings
                </h1>

                <p className="text-zinc-500 mt-4 max-w-2xl">
                    View and manage all your booked rides, rental periods,
                    pickup locations, and payment details in one place.
                </p>
            </div>

            {/* Not signed in */}
            {!result.success ? (
                <div className="mt-12 rounded-3xl border border-zinc-200 bg-white p-10 text-center shadow-sm">
                    <p className="text-zinc-600">{result.error}</p>
                    <Link
                        href="/sign-in"
                        className="mt-6 inline-flex rounded-full bg-primary px-6 py-3 text-sm font-semibold text-white transition hover:bg-primary/90"
                    >
                        Sign in to view bookings
                    </Link>
                </div>
            ) : result.bookings.length === 0 ? (
                /* Empty state */
                <div className="mt-12 rounded-3xl border border-zinc-200 bg-white p-10 text-center shadow-sm">
                    <div className="mx-auto grid size-14 place-items-center rounded-2xl bg-primary/10">
                        <CarFront className="size-7 text-primary" />
                    </div>
                    <h2 className="mt-4 text-lg font-semibold text-zinc-900">No bookings yet</h2>
                    <p className="mt-1 text-sm text-zinc-500">
                        Once you book a car, it will show up here.
                    </p>
                    <Link
                        href="/cars"
                        className="mt-6 inline-flex rounded-full bg-primary px-6 py-3 text-sm font-semibold text-white transition hover:bg-primary/90"
                    >
                        Browse cars
                    </Link>
                </div>
            ) : (
                /* Cards */
                <div className="flex flex-col gap-6 mt-12">
                    {result.bookings.map((booking: any) => {
                        const car = booking.car;
                        const image = car?.images?.[0];

                        return (
                            <div
                                key={booking._id}
                                className="
              group
              relative
              overflow-hidden
              rounded-3xl
              border border-white/20
              bg-white/70
              backdrop-blur-xl
              shadow-lg
              hover:shadow-2xl
              transition-all
              duration-300
              p-5 md:p-7
            "
                            >
                                {/* Glow */}
                                <div className="absolute inset-0 bg-gradient-to-r from-primary/5 to-transparent opacity-0 group-hover:opacity-100 transition-opacity" />

                                <div className="relative flex flex-wrap lg:flex-nowrap items-start gap-6">

                                    {/* LEFT SIDE */}
                                    <div className="flex flex-wrap sm:flex-nowrap gap-5 flex-1 w-full">

                                        {/* Image */}
                                        <div className="w-full sm:w-[280px] shrink-0">
                                            {image ? (
                                                <Image
                                                    src={image}
                                                    alt={car?.name ?? "Car"}
                                                    width={400}
                                                    height={220}
                                                    className="w-full h-[220px] rounded-2xl object-cover"
                                                />
                                            ) : (
                                                <div className="grid h-[220px] w-full place-items-center rounded-2xl bg-zinc-100">
                                                    <CarFront className="size-10 text-zinc-300" />
                                                </div>
                                            )}
                                        </div>

                                        {/* Car Details */}
                                        <div className="flex flex-col justify-between flex-1">

                                            {/* Top */}
                                            <div>
                                                <div className="flex flex-wrap items-center gap-3">
                                                    <span className="bg-primary/10 text-primary text-xs font-medium px-3 py-1 rounded-full">
                                                        {booking.bookingID}
                                                    </span>

                                                    <span
                                                        className={`text-xs font-medium px-3 py-1 rounded-full ${statusStyles[booking.status] ?? "bg-blue-100 text-blue-600"}`}
                                                    >
                                                        {booking.status}
                                                    </span>
                                                </div>

                                                <h2 className="text-2xl font-bold text-zinc-900 mt-4">
                                                    {car?.name ?? "Car unavailable"}
                                                </h2>

                                                {car?.type && (
                                                    <p className="text-zinc-500 font-semibold text-xs mt-1">
                                                        {car.type}
                                                    </p>
                                                )}
                                            </div>

                                            {/* Info Grid */}
                                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mt-6">

                                                {/* Rental Period */}
                                                <div className="flex items-start gap-3">
                                                    <div className="bg-primary/10 p-2 rounded-xl">
                                                        <CalendarDays className="size-4 text-primary" />
                                                    </div>

                                                    <div>
                                                        <p className="text-sm text-zinc-500">
                                                            Rental Period
                                                        </p>

                                                        <p className="text-xs font-medium text-zinc-800 mt-1">
                                                            {formatDate(booking.startDate)} To {formatDate(booking.endDate)}
                                                        </p>
                                                    </div>
                                                </div>

                                                {/* Pickup */}
                                                <div className="flex items-start gap-3">
                                                    <div className="bg-primary/10 p-2 rounded-xl">
                                                        <MapPin className="size-4 text-primary" />
                                                    </div>

                                                    <div>
                                                        <p className="text-sm text-zinc-500">
                                                            Pickup Location
                                                        </p>

                                                        <p className="text-xs font-medium text-zinc-800 mt-1">
                                                            {booking.pickupLocation}
                                                        </p>
                                                    </div>
                                                </div>

                                            </div>
                                        </div>
                                    </div>

                                    {/* RIGHT SIDE */}
                                    <div
                                        className="
                  w-full
                  lg:w-[220px]
                  border-t lg:border-t-0
                  lg:border-l
                  border-zinc-200
                  pt-5 lg:pt-0
                  lg:pl-6
                  flex
                  flex-row
                  lg:flex-col
                  items-center
                  lg:items-end
                  justify-between
                  gap-5
                "
                                    >
                                        {/* Price */}
                                        <div className="flex items-center gap-3">
                                            <div className="bg-primary/10 p-2 rounded-2xl">
                                                <CircleDollarSign className="size-4 text-primary" />
                                            </div>

                                            <div>
                                                <p className="text-sm max-sm:text-xs text-zinc-500">
                                                    Total Price
                                                </p>

                                                <h1 className="text-2xl font-bold text-zinc-900">
                                                    ${booking.totalPrice?.toLocaleString()}
                                                </h1>
                                            </div>
                                        </div>

                                        {/* Booking Date */}
                                        <div className="text-right">
                                            <p className="text-sm max-sm:text-xs text-zinc-500">
                                                Booked On
                                            </p>

                                            <p className="text-sm max-sm:text-xs font-medium text-zinc-800 mt-1">
                                                {formatDate(booking.createdAt)}
                                            </p>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        );
                    })}
                </div>
            )}
        </section>
    );
}
