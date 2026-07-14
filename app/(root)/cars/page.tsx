import { getAllCars, getCarFilterOptions } from "@/actions/car.actions";
import CarsCard from "@/components/web/CarsCard";
import CarsFilters from "@/components/web/CarsFilters";
import { ICar } from "@/types";
import { HomeIcon } from "lucide-react";
import Link from "next/link";
import { Suspense } from "react";

type SearchParams = {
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

    return (
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 mt-10">
            {/* Breadcrumb */}
            <nav className="flex items-center gap-2 text-sm mb-6 text-zinc-500">
                <Link href="/" className="flex items-center gap-2 hover:text-zinc-800">
                    <HomeIcon className="size-4" />
                    Home
                </Link>
                <span>/</span>
                <span className="font-medium text-zinc-800">Cars</span>
            </nav>

            <Suspense key={JSON.stringify(params)} fallback={<CarsSkeleton />}>
                <CarsSection params={params} />
            </Suspense>
        </div>
    );
};

async function CarsSection({ params }: { params: SearchParams }) {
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

    // No pagination on the storefront: fetch the full catalog (action caps at 100).
    const result = await getAllCars({
        limit: 100,
        search: searchTerm,
        category: categoryFilter,
        location: locationFilter,
        fuel: fuelFilter,
        transmission: transmissionFilter,
    });

    if (!result.success) {
        return (
            <div className="py-10 text-center text-sm text-red-500">
                {result.error}
            </div>
        );
    }

    const cars: ICar[] = result.cars;

    const filters = {
        search: searchTerm,
        category: categoryFilter,
        location: locationFilter,
        fuel: fuelFilter,
        transmission: transmissionFilter,
    };

    const hasActiveFilter = Boolean(
        searchTerm || categoryFilter || locationFilter || fuelFilter || transmissionFilter,
    );

    return (
        <>
            <CarsFilters filters={filters} options={options} />

            {cars.length === 0 ? (
                <p className="mt-12 text-center text-zinc-500">
                    {hasActiveFilter ? "No cars match your filters" : "No cars available"}
                </p>
            ) : (
                <div className="grid grid-cols-1 md:grid-cols-3 lg:grid-cols-4 gap-4 mt-10">
                    {cars.map((car) => (
                        <CarsCard key={car._id} car={car} />
                    ))}
                </div>
            )}
        </>
    );
}

function CarsSkeleton() {
    return (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8 mt-10">
            {Array.from({ length: 6 }).map((_, index) => (
                <div key={index} className="h-80 animate-pulse rounded-xl bg-zinc-100" />
            ))}
        </div>
    );
}

export default Page;
