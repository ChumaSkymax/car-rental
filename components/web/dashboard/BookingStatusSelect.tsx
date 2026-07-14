"use client";

import { updateBookingStatus } from "@/actions/booking.actions";
import { useTransition } from "react";
import { toast } from "sonner";

const statusStyles: Record<string, string> = {
    pending: "bg-amber-50 text-amber-700 ring-amber-200",
    confirmed: "bg-primary/10 text-primary ring-primary/15",
    cancelled: "bg-red-50 text-red-600 ring-red-200",
};

type Props = {
    bookingId: string;
    status: string;
    statuses: string[];
};

export default function BookingStatusSelect({ bookingId, status, statuses }: Props) {
    const [isPending, startTransition] = useTransition();

    const handleChange = (newStatus: string) => {
        if (newStatus === status) return;

        startTransition(async () => {
            const result = await updateBookingStatus(bookingId, newStatus);

            if (!result.success) {
                toast.error(result.error);
                return;
            }

            toast.success("Booking status updated");
        });
    };

    const statusClass =
        statusStyles[status.toLowerCase()] ?? "bg-zinc-100 text-zinc-600 ring-zinc-200";

    return (
        <select
            value={status}
            disabled={isPending}
            onChange={(event) => handleChange(event.target.value)}
            className={`rounded-lg border border-transparent px-3 py-1.5 text-xs font-semibold leading-tight outline-none ring-1 ring-inset transition cursor-pointer disabled:cursor-not-allowed disabled:opacity-60 ${statusClass}`}
        >
            {statuses.map((option) => (
                <option key={option} value={option}>
                    {option}
                </option>
            ))}
        </select>
    );
}
