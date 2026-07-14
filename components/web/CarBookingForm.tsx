"use client";

import { checkCarAvailability, createBooking } from "@/actions/booking.actions";
import { CalendarDays, CircleCheck, CircleX, Loader2, Mail, MapPin, Phone } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";
import { toast } from "sonner";

type Props = {
    carId: string;
    pricePerDay: number;
    available: boolean;
    defaultLocation: string;
    defaultEmail?: string;
    defaultPhone?: string;
    isSignedIn: boolean;
};

const MS_PER_DAY = 1000 * 60 * 60 * 24;

type Phase = "idle" | "available" | "unavailable";

export default function CarBookingForm({
    carId,
    pricePerDay,
    available,
    defaultLocation,
    defaultEmail = "",
    defaultPhone = "",
    isSignedIn,
}: Props) {
    const router = useRouter();
    const [isPending, startTransition] = useTransition();

    const [pickupLocation, setPickupLocation] = useState(defaultLocation);
    const [email, setEmail] = useState(defaultEmail);
    const [phone, setPhone] = useState(defaultPhone);
    const [startDate, setStartDate] = useState("");
    const [endDate, setEndDate] = useState("");
    // Result of the last availability check; any date change invalidates it.
    const [phase, setPhase] = useState<Phase>("idle");

    const today = new Date().toISOString().split("T")[0];

    const days =
        startDate && endDate
            ? Math.max(0, Math.ceil((new Date(endDate).getTime() - new Date(startDate).getTime()) / MS_PER_DAY))
            : 0;
    const total = days * pricePerDay;

    // Changing the dates makes any previous availability check stale.
    const onStartDate = (value: string) => {
        setStartDate(value);
        setPhase("idle");
    };
    const onEndDate = (value: string) => {
        setEndDate(value);
        setPhase("idle");
    };

    const handleCheck = () => {
        if (!startDate || !endDate) {
            toast.error("Select your pick-up and return dates");
            return;
        }
        startTransition(async () => {
            const result = await checkCarAvailability(carId, startDate, endDate);
            if (!result.success) {
                toast.error(result.error);
                return;
            }
            setPhase(result.available ? "available" : "unavailable");
        });
    };

    const handleBook = () => {
        startTransition(async () => {
            const result = await createBooking({
                carId,
                pickupLocation,
                startDate,
                endDate,
                contactEmail: email.trim() || undefined,
                contactPhone: phone.trim() || undefined,
            });

            if (!result.success) {
                toast.error(result.error);
                // The car may have just been taken — force a fresh check.
                setPhase("idle");
                return;
            }

            toast.success("Booking created successfully");
            router.push("/bookings");
        });
    };

    const handleSubmit = (event: React.FormEvent<HTMLFormElement>) => {
        event.preventDefault();
        if (phase === "available") handleBook();
        else handleCheck();
    };

    // Booking requires a signed-in account.
    if (!isSignedIn) {
        return (
            <div className="rounded-2xl border border-zinc-200 bg-white p-6 text-center shadow-sm">
                <p className="text-sm text-zinc-600">Sign in to check availability and book this car.</p>
                <Link
                    href="/sign-in"
                    className="mt-4 inline-flex w-full items-center justify-center rounded-xl bg-primary px-6 py-3 text-sm font-semibold text-white transition hover:bg-primary/90"
                >
                    Sign in to book
                </Link>
            </div>
        );
    }

    const isBookReady = phase === "available";
    const buttonLabel = !available
        ? "Not available"
        : isPending
            ? isBookReady
                ? "Booking..."
                : "Checking..."
            : isBookReady
                ? "Book Now"
                : "Check Availability";
    const buttonDisabled = !available || isPending || (!isBookReady && (!startDate || !endDate));

    const fieldShell =
        "flex items-center gap-2 rounded-xl border border-zinc-200 px-3 py-2.5 transition focus-within:border-primary focus-within:ring-2 focus-within:ring-primary/15";
    const labelClass = "text-xs font-semibold uppercase tracking-wide text-zinc-500";

    return (
        <form onSubmit={handleSubmit} className="rounded-2xl border border-zinc-200 bg-white p-5 shadow-sm">
            {/* Pickup location */}
            <label className="flex flex-col gap-1.5">
                <span className={labelClass}>Pickup location</span>
                <div className={fieldShell}>
                    <MapPin className="size-4 shrink-0 text-zinc-400" />
                    <input
                        type="text"
                        required
                        value={pickupLocation}
                        onChange={(e) => setPickupLocation(e.target.value)}
                        placeholder="Where to pick up"
                        className="w-full bg-transparent text-sm outline-none placeholder:text-zinc-400"
                    />
                </div>
            </label>

            {/* Contact (optional — defaults to your account) */}
            <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2">
                <label className="flex flex-col gap-1.5">
                    <span className={labelClass}>Email <span className="font-normal normal-case text-zinc-400"></span></span>
                    <div className={fieldShell}>
                        <Mail className="size-4 shrink-0 text-zinc-400" />
                        <input
                            type="email"
                            value={email}
                            onChange={(e) => setEmail(e.target.value)}
                            placeholder="you@email.com"
                            className="w-full bg-transparent text-sm outline-none placeholder:text-zinc-400"
                        />
                    </div>
                </label>

                <label className="flex flex-col gap-1.5">
                    <span className={labelClass}>Phone <span className="font-normal normal-case text-zinc-400"></span></span>
                    <div className={fieldShell}>
                        <Phone className="size-4 shrink-0 text-zinc-400" />
                        <input
                            type="tel"
                            value={phone}
                            onChange={(e) => setPhone(e.target.value)}
                            placeholder="+254 700 000 000"
                            className="w-full bg-transparent text-sm outline-none placeholder:text-zinc-400"
                        />
                    </div>
                </label>
            </div>

            {/* Dates */}
            <div className="mt-4 grid grid-cols-2 gap-3">
                <label className="flex flex-col gap-1.5">
                    <span className={labelClass}>Pick-up</span>
                    <div className={fieldShell}>
                        <CalendarDays className="size-4 shrink-0 text-zinc-400" />
                        <input
                            type="date"
                            required
                            min={today}
                            value={startDate}
                            onChange={(e) => onStartDate(e.target.value)}
                            className="w-full bg-transparent text-sm outline-none"
                        />
                    </div>
                </label>

                <label className="flex flex-col gap-1.5">
                    <span className={labelClass}>Return</span>
                    <div className={fieldShell}>
                        <CalendarDays className="size-4 shrink-0 text-zinc-400" />
                        <input
                            type="date"
                            required
                            min={startDate || today}
                            value={endDate}
                            onChange={(e) => onEndDate(e.target.value)}
                            className="w-full bg-transparent text-sm outline-none"
                        />
                    </div>
                </label>
            </div>

            {/* Estimate */}
            {days > 0 && (
                <div className="mt-4 flex items-center justify-between rounded-xl bg-zinc-50 px-4 py-3 text-sm">
                    <span className="text-zinc-500">
                        ${pricePerDay.toLocaleString()} × {days} {days === 1 ? "day" : "days"}
                    </span>
                    <span className="text-base font-bold text-zinc-900">${total.toLocaleString()}</span>
                </div>
            )}

            {/* Availability result */}
            {phase === "available" && (
                <p className="mt-3 flex items-center gap-1.5 text-sm font-medium text-emerald-600">
                    <CircleCheck className="size-4" /> Available for these dates
                </p>
            )}
            {phase === "unavailable" && (
                <p className="mt-3 flex items-center gap-1.5 text-sm font-medium text-red-600">
                    <CircleX className="size-4" /> Not available for these dates — try different dates
                </p>
            )}

            {/* Submit */}
            <button
                type="submit"
                disabled={buttonDisabled}
                className="mt-5 inline-flex w-full items-center justify-center gap-2 rounded-xl bg-primary px-6 py-3 text-sm font-semibold text-white transition hover:bg-primary/90 disabled:cursor-not-allowed disabled:opacity-60"
            >
                {isPending && <Loader2 className="size-4 animate-spin" />}
                {buttonLabel}
            </button>

            <p className="mt-3 text-center text-xs text-zinc-400">
                {isBookReady
                    ? "You won’t be charged yet — confirm details at checkout."
                    : "Check availability for your dates before booking."}
            </p>
        </form>
    );
}
