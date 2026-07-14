import { getBookings } from "@/actions/booking.actions";
import { IBooking } from "@/types"
import { ArrowRight } from "lucide-react"
import Link from "next/link"

const statusStyles: Record<string, string> = {
    pending: "bg-amber-50 text-amber-700 ring-amber-200",
    confirmed: "bg-primary/10 text-primary ring-primary/15",
    cancelled: "bg-red-50 text-red-600 ring-red-200",
};

const formatDate = (value: string) =>
    new Date(value).toLocaleDateString(undefined, {
        year: "numeric",
        month: "short",
        day: "numeric",
    });

export default async function RecentBooking() {
    // getBookings returns the page already sorted newest-first, so asking for 5
    // gives the 5 most recent bookings — no slicing needed.
    const result = await getBookings({ limit: 5 });

    if (!result.success) {
        return (
            <div className="mt-5 rounded-2xl border border-red-100 bg-white px-6 py-10 text-center text-sm text-red-500 shadow-sm">
                {result.error}
            </div>
        );
    }

    const recentBookings: IBooking[] = result.bookings;

    return (

        <div className="mt-5 overflow-hidden rounded-2xl border border-primary/10 bg-white shadow-sm shadow-primary/5">
            <div className="flex items-center justify-between gap-4 border-b border-primary/10 px-5 py-4 sm:px-6">
                <div>
                    <h2 className="text-lg font-semibold text-zinc-950">Recent Bookings</h2>
                    <p className="mt-1 text-sm text-zinc-500">Latest rental requests and trip updates</p>
                </div>
                <Link href="/dashboard/bookings" className="group inline-flex items-center gap-2 rounded-full bg-primary/10 px-3 py-2 text-sm 
                font-semibold text-primary transition hover:bg-primary hover:text-white">
                    View All
                    <ArrowRight className="size-4 transition group-hover:text-white" />
                </Link>
            </div>
            <div className="overflow-x-auto">
                <table className="w-full min-w-[820px] text-left text-sm">
                    <thead className="bg-primary/5 text-xs font-semibold uppercase text-zinc-500">
                        <tr>
                            <th className="px-6 py-3">Booking</th>
                            <th className="px-6 py-3">Customer</th>
                            <th className="px-6 py-3">Car</th>
                            <th className="px-6 py-3">Dates</th>
                            <th className="px-6 py-3">Price</th>
                            <th className="px-6 py-3">Status</th>
                        </tr>
                    </thead>
                    <tbody className="divide-y divide-zinc-100">
                        {recentBookings.length === 0 ? (
                            <tr>
                                <td colSpan={6} className="px-6 py-8 text-center text-zinc-500">
                                    No bookings yet
                                </td>
                            </tr>
                        ) : (

                            recentBookings.map((booking) => (
                                <tr key={booking._id} className="transition hover:bg-primary/5">
                                    <td className="px-6 py-4">
                                        <p className="font-semibold text-zinc-950">{booking.bookingID}</p>
                                        <p className="mt-1 text-xs text-zinc-500">Booked {formatDate(booking.createdAt)}</p>
                                    </td>
                                    <td className="px-6 py-4">
                                        <p className="font-medium text-zinc-900">{booking.contactName}</p>
                                        <p className="mt-1 text-xs text-zinc-500">{booking.contactEmail}</p>
                                    </td>
                                    <td className="px-6 py-4">
                                        <p className="font-medium text-zinc-900">{booking.car?.name}</p>
                                        <p className="mt-1 text-xs text-zinc-500">{booking.car?.type}</p>
                                    </td>
                                    <td className="px-6 py-4 text-zinc-600">
                                        <p>{formatDate(booking.startDate)}</p>
                                        <p className="mt-1 text-xs text-zinc-500">to {formatDate(booking.endDate)}</p>
                                    </td>
                                    <td className="px-6 py-4 font-semibold text-zinc-950">
                                        ${booking.totalPrice.toLocaleString()}
                                    </td>
                                    <td className="px-6 py-4">
                                        <span className={`inline-flex rounded-full px-3 py-1 text-xs font-semibold ring-1 ring-inset ${statusStyles[booking.status.toLowerCase()] ?? "bg-zinc-100 text-zinc-600 ring-zinc-200"}`}>
                                            {booking.status}
                                        </span>
                                    </td>
                                </tr>
                            ))
                        )}

                    </tbody>
                </table>

            </div>
        </div>
    )

}

export function RecentBookingSkeleton() {
    return (
        <div className="mt-5 overflow-hidden rounded-2xl border border-primary/10 bg-white shadow-sm shadow-primary/5">
            <div className="flex items-center justify-between gap-4 border-b border-primary/10 px-5 py-4 sm:px-6">
                <div className="space-y-2">
                    <h2 className="text-lg font-semibold text-zinc-950">Recent Bookings</h2>
                    <p className="mt-1 text-sm text-zinc-500">Latest rental requests and trip updates</p>
                </div>
                <div className="h-9 w-24 animate-pulse rounded-full bg-zinc-100" />
            </div>

            <div className="overflow-x-auto">
                <table className="w-full min-w-[820px] text-left text-sm">
                    <thead className="bg-primary/5 text-xs font-semibold uppercase text-zinc-500">
                        <tr>
                            <th className="px-6 py-3">Booking</th>
                            <th className="px-6 py-3">Customer</th>
                            <th className="px-6 py-3">Car</th>
                            <th className="px-6 py-3">Dates</th>
                            <th className="px-6 py-3">Price</th>
                            <th className="px-6 py-3">Status</th>
                        </tr>
                    </thead>
                    <tbody className="divide-y divide-zinc-100">
                        {Array.from({ length: 5 }).map((_, index) => (
                            <tr key={index}>
                                {Array.from({ length: 6 }).map((__, cell) => (
                                    <td key={cell} className="px-6 py-4">
                                        <div className="h-4 w-24 animate-pulse rounded bg-zinc-100" />
                                    </td>
                                ))}
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>
        </div>
    );
}
