import { getAllCars, getCarFilterOptions } from "@/actions/car.actions"
import CarsFilters from "@/components/web/dashboard/CarsFilters"
import DeleteCarButton from "@/components/web/dashboard/DeleteCarButton"
import { ICar } from "@/types"
import { Car, ChevronLeft, ChevronRight, Pencil, Plus } from "lucide-react"
import Image from "next/image"
import Link from "next/link"
import { Suspense } from "react"

const carsPerPage = 5;

type SearchParams = {
    page?: string;
    search?: string;
    category?: string;
    location?: string;
    fuel?: string;
    transmission?: string;
};

type PageProps = {
    searchParams: Promise<SearchParams>;
};

const Page = async ({ searchParams }: PageProps) => {
    const params = await searchParams;
    const requestedPage = Math.max(1, Number(params.page) || 1);

    return (
        <div className="mt-5 overflow-hidden rounded-2xl border border-primary/10 bg-white shadow-sm shadow-primary/5">
            <div className="border-b border-primary/10 px-5 py-4 sm:px-6">
                <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                    <h2 className="text-lg font-semibold text-zinc-950">Cars</h2>

                    <Link href="/dashboard/cars/newcar" className="group inline-flex items-center justify-center gap-2 self-start rounded-full bg-primary/10 px-3 py-2 text-sm font-semibold text-primary transition hover:bg-primary hover:text-white sm:self-auto">
                        <Plus className="size-4 transition group-hover:text-white" />
                        Add Car
                    </Link>
                </div>
            </div>

            {/* Filters + table stream in; the key re-triggers the skeleton when
                the filters or page change. */}
            <Suspense
                key={JSON.stringify({ ...params, page: requestedPage })}
                fallback={<CarsSkeleton />}
            >
                <CarsSection params={params} page={requestedPage} />
            </Suspense>
        </div>
    );
};

type SectionProps = {
    params: SearchParams;
    page: number;
};

async function CarsSection({ params, page }: SectionProps) {
    const { search, category, location, fuel, transmission } = params;

    // Filter options come from the database (distinct values), so the dropdowns
    // always reflect what's actually stored.
    const optionsResult = await getCarFilterOptions();
    const options = optionsResult.success
        ? optionsResult.options
        : { types: [], locations: [], fuels: [], transmissions: [] };

    // Trim the search term and only forward a filter value that exists in the
    // database (anything else is treated as "no filter").
    const searchTerm = search?.trim() ?? "";
    const categoryFilter = category && options.types.includes(category) ? category : undefined;
    const locationFilter = location && options.locations.includes(location) ? location : undefined;
    const fuelFilter = fuel && options.fuels.includes(fuel) ? fuel : undefined;
    const transmissionFilter = transmission && options.transmissions.includes(transmission) ? transmission : undefined;

    const result = await getAllCars({
        page,
        limit: carsPerPage,
        search: searchTerm,
        category: categoryFilter,
        location: locationFilter,
        fuel: fuelFilter,
        transmission: transmissionFilter,
    });

    if (!result.success) {
        return (
            <div className="px-6 py-10 text-center text-sm text-red-500">
                {result.error}
            </div>
        );
    }

    const cars: ICar[] = result.cars;
    const activePage = result.page;
    const totalPages = result.totalPages;
    const totalCars = result.totalCars;

    const filters = {
        search: searchTerm,
        category: categoryFilter,
        location: locationFilter,
        fuel: fuelFilter,
        transmission: transmissionFilter,
    };

    // Range shown in the "Showing X–Y of Z" summary.
    const firstItem = totalCars === 0 ? 0 : (activePage - 1) * carsPerPage + 1;
    const lastItem = Math.min(activePage * carsPerPage, totalCars);

    const hasActiveFilter = Boolean(
        searchTerm || categoryFilter || locationFilter || fuelFilter || transmissionFilter,
    );

    // Build a pagination href that carries the active search/category forward, so
    // changing pages doesn't wipe the current filter.
    const buildPageHref = (pageNumber: number) => {
        const urlParams = new URLSearchParams();
        urlParams.set("page", String(pageNumber));
        if (searchTerm) urlParams.set("search", searchTerm);
        if (categoryFilter) urlParams.set("category", categoryFilter);
        if (locationFilter) urlParams.set("location", locationFilter);
        if (fuelFilter) urlParams.set("fuel", fuelFilter);
        if (transmissionFilter) urlParams.set("transmission", transmissionFilter);
        return `?${urlParams.toString()}`;
    };

    return (
        <>
            <div className="border-b border-primary/10 px-5 py-4 sm:px-6">
                <CarsFilters filters={filters} options={options} />
            </div>

            <div className="flex items-center justify-between px-5 py-3 text-xs text-zinc-500 sm:px-6">
                <span>
                    {totalCars === 0
                        ? "No results"
                        : `Showing ${firstItem}–${lastItem} of ${totalCars} ${totalCars === 1 ? "car" : "cars"}`}
                </span>
            </div>

            <div className="overflow-x-auto">
                <table className="w-full min-w-[900px] table-auto text-left text-sm">
                    <thead className="bg-primary/5 text-xs font-semibold uppercase text-zinc-500">
                        <tr>
                            <th className="w-[34%] px-4 py-3 sm:px-6">Car</th>
                            <th className="px-4 py-3 sm:px-6">Specs</th>
                            <th className="px-4 py-3 sm:px-6">Location</th>
                            <th className="px-4 py-3 sm:px-6">Price</th>
                            <th className="px-4 py-3 sm:px-6">Status</th>
                            <th className="w-28 px-4 py-3 text-right sm:px-6">Actions</th>
                        </tr>
                    </thead>

                    <tbody className="divide-y divide-zinc-100">
                        {cars.length === 0 ? (
                            <tr>
                                <td colSpan={6} className="px-6 py-8 text-center text-zinc-500">
                                    {hasActiveFilter ? "No cars match your filters" : "No cars yet"}
                                </td>
                            </tr>
                        ) : (
                            cars.map((car) => (
                                <tr key={car._id} className="transition hover:bg-primary/5">
                                    <td className="px-4 py-4 sm:px-6">
                                        <div className="flex min-w-0 items-center gap-3">
                                            <div className="flex h-10 w-14 shrink-0 items-center justify-center overflow-hidden rounded-md bg-zinc-100 ring-1 ring-inset ring-zinc-200 sm:h-16 sm:w-24">
                                                {car.images?.[0] ? (
                                                    <Image
                                                        src={car.images[0]}
                                                        alt={car.name}
                                                        width={96}
                                                        height={64}
                                                        className="h-full w-full object-cover"
                                                    />
                                                ) : (
                                                    <Car className="size-5 text-zinc-400" />
                                                )}
                                            </div>

                                            <div className="min-w-0">
                                                <p className="truncate font-semibold text-zinc-950">{car.name}</p>
                                                <p className="mt-1 text-xs text-zinc-500">{car.type} - {car.year}</p>
                                            </div>
                                        </div>
                                    </td>

                                    <td className="px-4 py-4 text-zinc-600 sm:px-6">
                                        <p>{car.seats} seats - {car.fuel}</p>
                                        <p className="mt-1 text-xs text-zinc-500">{car.transmission} - {car.rating?.toFixed(1) ?? "—"} rating</p>
                                    </td>

                                    <td className="px-4 py-4 text-zinc-600 sm:px-6">
                                        {car.location}
                                    </td>

                                    <td className="whitespace-nowrap px-4 py-4 font-semibold text-zinc-950 sm:px-6">
                                        ${car.pricePerDay.toLocaleString()}/day
                                    </td>

                                    <td className="px-4 py-4 sm:px-6">
                                        <span className={`inline-flex rounded-full px-3 py-1.5 text-xs font-semibold ring-1 ring-inset ${car.available
                                            ? "bg-emerald-50 text-emerald-700 ring-emerald-200"
                                            : "bg-red-50 text-red-600 ring-red-200"
                                            }`}>
                                            {car.available ? "Available" : "Unavailable"}
                                        </span>
                                    </td>

                                    <td className="px-4 py-4 sm:px-6">
                                        <div className="flex items-center justify-end gap-1.5">
                                            <Link href={`/dashboard/cars/${car._id}`}
                                                aria-label={`Edit ${car.name}`}
                                                className="flex h-8 w-8 items-center justify-center rounded-md border border-primary/15 bg-white text-primary shadow-sm transition hover:border-primary hover:bg-primary hover:text-white"
                                            >
                                                <Pencil className="size-4" />
                                            </Link>

                                            <DeleteCarButton carId={car._id} carName={car.name} />
                                        </div>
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

function CarsSkeleton() {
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
                <table className="w-full min-w-[900px] table-auto text-left text-sm">
                    <thead className="bg-primary/5 text-xs font-semibold uppercase text-zinc-500">
                        <tr>
                            <th className="w-[34%] px-4 py-3 sm:px-6">Car</th>
                            <th className="px-4 py-3 sm:px-6">Specs</th>
                            <th className="px-4 py-3 sm:px-6">Location</th>
                            <th className="px-4 py-3 sm:px-6">Price</th>
                            <th className="px-4 py-3 sm:px-6">Status</th>
                            <th className="w-28 px-4 py-3 text-right sm:px-6">Actions</th>
                        </tr>
                    </thead>

                    <tbody className="divide-y divide-zinc-100">
                        {Array.from({ length: carsPerPage }).map((_, index) => (
                            <tr key={index}>
                                <td className="px-4 py-4 sm:px-6">
                                    <div className="flex items-center gap-3">
                                        <div className="h-10 w-14 shrink-0 animate-pulse rounded-md bg-zinc-100 sm:h-16 sm:w-24" />
                                        <div className="space-y-2">
                                            <div className="h-4 w-32 animate-pulse rounded bg-zinc-100" />
                                            <div className="h-3 w-24 animate-pulse rounded bg-zinc-100" />
                                        </div>
                                    </div>
                                </td>
                                <td className="px-4 py-4 sm:px-6">
                                    <div className="space-y-2">
                                        <div className="h-4 w-24 animate-pulse rounded bg-zinc-100" />
                                        <div className="h-3 w-28 animate-pulse rounded bg-zinc-100" />
                                    </div>
                                </td>
                                <td className="px-4 py-4 sm:px-6">
                                    <div className="h-4 w-20 animate-pulse rounded bg-zinc-100" />
                                </td>
                                <td className="px-4 py-4 sm:px-6">
                                    <div className="h-4 w-20 animate-pulse rounded bg-zinc-100" />
                                </td>
                                <td className="px-4 py-4 sm:px-6">
                                    <div className="h-6 w-20 animate-pulse rounded-full bg-zinc-100" />
                                </td>
                                <td className="px-4 py-4 sm:px-6">
                                    <div className="flex items-center justify-end gap-1.5">
                                        <div className="size-8 animate-pulse rounded-md bg-zinc-100" />
                                        <div className="size-8 animate-pulse rounded-md bg-zinc-100" />
                                    </div>
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>
        </>
    );
}

export default Page
