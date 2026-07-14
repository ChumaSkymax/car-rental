import { getBookingFilterOptions, getBookings } from "@/actions/booking.actions"
import BookingsFilters from "@/components/web/dashboard/BookingsFilters"
import BookingStatusSelect from "@/components/web/dashboard/BookingStatusSelect"
import { IBooking } from "@/types"
import { ChevronLeft, ChevronRight, Plus } from "lucide-react"
import Link from "next/link"
import { Suspense } from "react"

const bookingsPerPage = 5;
const statusOptions = ["Pending", "Confirmed", "Cancelled"];

const isValidDate = (value?: string) =>
    Boolean(value) && !Number.isNaN(new Date(value as string).getTime());

type SearchParams = {
    page?: string;
    search?: string;
    status?: string;
    car?: string;
    location?: string;
    startDate?: string;
    endDate?: string;
};

type PageProps = {
    searchParams: Promise<SearchParams>;
};

const formatDate = (value: string) =>
    new Date(value).toLocaleDateString(undefined, {
        year: "numeric",
        month: "short",
        day: "numeric",
    });

const Page = async ({ searchParams }: PageProps) => {
    const params = await searchParams;
    const requestedPage = Math.max(1, Number(params.page) || 1);

    return (
        <div className="mt-5 overflow-hidden rounded-2xl border border-primary/10 bg-white shadow-sm shadow-primary/5">
            <div className="border-b border-primary/10 px-5 py-4 sm:px-6">
                <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                    <h2 className="text-lg font-semibold text-zinc-950">Bookings</h2>

                    <Link
                        href="/dashboard/bookings/new"
                        className="group inline-flex items-center justify-center gap-2 self-start rounded-full bg-primary/10 px-3 py-2 text-sm font-semibold text-primary transition hover:bg-primary hover:text-white sm:self-auto"
                    >
                        <Plus className="size-4 transition group-hover:text-white" />
                        Add Booking
                    </Link>
                </div>
            </div>

            {/* Filters + table stream in; the key re-triggers the skeleton when
                the filters or page change. */}
            <Suspense
                key={JSON.stringify({ ...params, page: requestedPage })}
                fallback={<BookingsSkeleton />}
            >
                <BookingsSection params={params} page={requestedPage} />
            </Suspense>
        </div>
    );
};

type SectionProps = {
    params: SearchParams;
    page: number;
};

async function BookingsSection({ params, page }: SectionProps) {
    const { search, status, car, location, startDate, endDate } = params;

    // Filter options come from the database (distinct values), so the dropdowns
    // always reflect what's actually stored. Status uses the canonical list.
    const optionsResult = await getBookingFilterOptions();
    const carOptions = optionsResult.success ? optionsResult.options.cars : [];
    const locationOptions = optionsResult.success ? optionsResult.options.locations : [];

    // Trim the search term and only forward a filter value that is one of the
    // known values (anything else is treated as "no filter").
    const searchTerm = search?.trim() ?? "";
    const statusFilter = status && statusOptions.includes(status) ? status : undefined;
    const carFilter = car && carOptions.some((option) => option.id === car) ? car : undefined;
    const locationFilter = location && locationOptions.includes(location) ? location : undefined;
    const startDateFilter = isValidDate(startDate) ? startDate : undefined;
    const endDateFilter = isValidDate(endDate) ? endDate : undefined;

    const result = await getBookings({
        page,
        limit: bookingsPerPage,
        search: searchTerm,
        status: statusFilter,
        car: carFilter,
        location: locationFilter,
        startDate: startDateFilter,
        endDate: endDateFilter,
    });

    if (!result.success) {
        return (
            <div className="px-6 py-10 text-center text-sm text-red-500">
                {result.error}
            </div>
        );
    }

    const bookings: IBooking[] = result.bookings;
    const activePage = result.page;
    const totalPages = result.totalPages;
    const totalBookings = result.totalBookings;

    const firstItem = totalBookings === 0 ? 0 : (activePage - 1) * bookingsPerPage + 1;
    const lastItem = Math.min(activePage * bookingsPerPage, totalBookings);

    const filters = {
        search: searchTerm,
        status: statusFilter,
        car: carFilter,
        location: locationFilter,
        startDate: startDateFilter,
        endDate: endDateFilter,
    };

    const filterOptions = {
        statuses: statusOptions,
        cars: carOptions,
        locations: locationOptions,
    };

    const buildPageHref = (pageNumber: number) => {
        const urlParams = new URLSearchParams();
        urlParams.set("page", String(pageNumber));
        if (searchTerm) urlParams.set("search", searchTerm);
        if (statusFilter) urlParams.set("status", statusFilter);
        if (carFilter) urlParams.set("car", carFilter);
        if (locationFilter) urlParams.set("location", locationFilter);
        if (startDateFilter) urlParams.set("startDate", startDateFilter);
        if (endDateFilter) urlParams.set("endDate", endDateFilter);
        return `?${urlParams.toString()}`;
    };

    return (
        <>
            <div className="border-b border-primary/10 px-5 py-4 sm:px-6">
                <BookingsFilters filters={filters} options={filterOptions} />
            </div>

            <div className="flex items-center justify-between px-5 py-3 text-xs text-zinc-500 sm:px-6">
                <span>
                    {totalBookings === 0
                        ? "No results"
                        : `Showing ${firstItem}–${lastItem} of ${totalBookings} ${totalBookings === 1 ? "booking" : "bookings"}`}
                </span>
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
                        {bookings.length === 0 ? (
                            <tr>
                                <td colSpan={6} className="px-6 py-8 text-center text-zinc-500">
                                    {searchTerm || statusFilter || carFilter || locationFilter || startDateFilter || endDateFilter ? "No bookings match your filters" : "No bookings yet"}
                                </td>
                            </tr>
                        ) : (
                            bookings.map((booking) => (
                                <tr key={booking._id} className="transition hover:bg-primary/5">
                                    <td className="px-6 py-4">
                                        <p className="font-semibold text-zinc-950">{booking.bookingID}</p>
                                        <p className="mt-1 text-xs text-zinc-500">
                                            Booked {formatDate(booking.createdAt)}
                                        </p>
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
                                        <BookingStatusSelect
                                            bookingId={booking._id}
                                            status={booking.status}
                                            statuses={statusOptions}
                                        />
                                    </td>
                                </tr>
                            ))
                        )}
                    </tbody>
                </table>
            </div>

            <div className="flex justify-center px-6 py-4">
                <div className="flex items-center justify-between w-full max-w-80 text-gray-500 font-medium">
                    {activePage > 1 ? (
                        <Link
                            href={buildPageHref(activePage - 1)}
                            aria-label="prev"
                            className="flex h-10 w-10 cursor-pointer items-center justify-center rounded-full bg-slate-200/50"
                        >
                            <ChevronLeft className="size-6" />
                        </Link>
                    ) : (
                        <span
                            aria-label="prev"
                            aria-disabled="true"
                            className="flex h-10 w-10 items-center justify-center rounded-full bg-slate-200/50 cursor-not-allowed opacity-50"
                        >
                            <ChevronLeft className="size-6" />
                        </span>
                    )}

                    <div className="flex items-center gap-2 text-sm font-medium">
                        {Array.from({ length: totalPages }, (_, index) => index + 1).map((pageNumber) => (
                            <Link
                                key={pageNumber}
                                href={buildPageHref(pageNumber)}
                                aria-current={activePage === pageNumber ? "page" : undefined}
                                className={`h-10 w-10 flex items-center justify-center aspect-square ${activePage === pageNumber
                                    ? "text-indigo-500 border border-indigo-200 rounded-full"
                                    : ""
                                    }`}
                            >
                                {pageNumber}
                            </Link>
                        ))}
                    </div>

                    {activePage < totalPages ? (
                        <Link
                            href={buildPageHref(activePage + 1)}
                            aria-label="next"
                            className="flex h-10 w-10 cursor-pointer items-center justify-center rounded-full bg-slate-200/50"
                        >
                            <ChevronRight className="size-4" />
                        </Link>
                    ) : (
                        <span
                            aria-label="next"
                            aria-disabled="true"
                            className="flex h-10 w-10 items-center justify-center rounded-full bg-slate-200/50 cursor-not-allowed opacity-50"
                        >
                            <ChevronRight className="size-4" />
                        </span>
                    )}
                </div>
            </div>
        </>
    );
}

function BookingsSkeleton() {
    return (
        <>
            <div className="border-b border-primary/10 px-5 py-4 sm:px-6">
                <div className="flex flex-wrap gap-3">
                    <div className="h-10 w-64 animate-pulse rounded-full bg-zinc-100" />
                    <div className="h-10 w-28 animate-pulse rounded-full bg-zinc-100" />
                </div>
            </div>

            <div className="px-5 py-3 sm:px-6">
                <div className="h-3 w-40 animate-pulse rounded bg-zinc-100" />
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
                        {Array.from({ length: bookingsPerPage }).map((_, index) => (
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
        </>
    );
}

export default Page;
