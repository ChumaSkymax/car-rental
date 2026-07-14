import { ArrowRight } from "lucide-react";
import Link from "next/link";
import CategoryScroller from "./CategoryScroller";

type Category = {
    name: string;
    type: string; // maps to the car `type` filter on /cars
    image: string;
    count: number;
};

const categories: Category[] = [
    { name: "Economy Cars", type: "Compact SUV", image: "/Hyundai/hyundai-1.jpg", count: 16 },
    { name: "Pickup Trucks", type: "Pickup Truck", image: "/Ford-Ranger/ford-1.jpg", count: 8 },
    { name: "SUVs", type: "SUV", image: "/prado/prado-1.jpg", count: 12 },
    { name: "Luxury Cars", type: "Luxury SUV", image: "/Range-Rover/range-1.jpg", count: 24 },
    { name: "Family Vans", type: "Luxury Van", image: "/alphard/alphard-1.jpg", count: 6 },
    { name: "SUVs", type: "SUV", image: "/prado/prado-1.jpg", count: 12 },
    { name: "Luxury Cars", type: "Luxury SUV", image: "/Range-Rover/range-1.jpg", count: 24 },
    { name: "Family Vans", type: "Luxury Van", image: "/alphard/alphard-1.jpg", count: 6 },
];

const HeroCategories = () => {
    return (
        <section className="w-full py-16">
            <div className="mx-auto max-w-6xl px-6 lg:px-8">
                {/* Heading */}
                <div className="mb-8 flex items-end justify-between gap-4">
                    <div>
                        <h2 className="text-2xl font-bold tracking-tight text-zinc-900 sm:text-3xl">
                            Browse by category
                        </h2>
                        <p className="mt-2 text-sm text-zinc-500">
                            Find the perfect ride for every occasion.
                        </p>
                    </div>
                    <Link
                        href="/cars"
                        className="hidden shrink-0 items-center gap-1 text-sm font-semibold text-primary transition hover:gap-2 sm:inline-flex"
                    >
                        View all
                        <ArrowRight className="size-4" />
                    </Link>
                </div>

                {/* Cards — horizontal scroll carousel */}
                <CategoryScroller>
                    {categories.map((category, index) => (
                        <Link
                            key={`${category.name}-${index}`}
                            href={`/cars?category=${encodeURIComponent(category.type)}`}
                            className="group flex w-44 shrink-0 snap-start flex-col items-center gap-4 rounded-2xl border border-zinc-200 bg-white p-5 text-center shadow-sm transition duration-200 hover:-translate-y-1 hover:border-primary/30 hover:shadow-lg"
                        >
                            <div className="h-24 w-full overflow-hidden rounded-xl bg-zinc-100">
                                <img
                                    src={category.image}
                                    alt={category.name}
                                    className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
                                />
                            </div>

                            <h3 className="text-sm font-bold text-zinc-900">{category.name}</h3>

                            <span
                                className={`rounded-full px-3 py-1 text-xs font-semibold transition-colors ${index === 0
                                    ? "bg-zinc-900 text-white"
                                    : "bg-zinc-100 text-zinc-500 group-hover:bg-primary/10 group-hover:text-primary"
                                    }`}
                            >
                                {category.count} Cars
                            </span>
                        </Link>
                    ))}
                </CategoryScroller>
            </div>
        </section>
    );
};

const HeroCategoriesSkeleton = () => {
    return (
        <section className="w-full py-16">
            <div className="mx-auto max-w-6xl px-6 lg:px-8">
                {/* Heading */}
                <div className="mb-8 flex items-end justify-between gap-4">
                    <div className="space-y-2">
                        <div className="h-8 w-56 animate-pulse rounded bg-zinc-100" />
                        <div className="h-4 w-64 max-w-full animate-pulse rounded bg-zinc-100" />
                    </div>
                    <div className="hidden h-4 w-16 animate-pulse rounded bg-zinc-100 sm:block" />
                </div>

                {/* Cards — horizontal scroll carousel */}
                <div className="flex gap-4 overflow-x-auto pb-4 [-ms-overflow-style:none] [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
                    {Array.from({ length: 6 }).map((_, index) => (
                        <div
                            key={index}
                            className="flex w-44 shrink-0 flex-col items-center gap-4 rounded-2xl border border-zinc-200 bg-white p-5"
                        >
                            <div className="h-24 w-full animate-pulse rounded-xl bg-zinc-100" />
                            <div className="h-4 w-20 animate-pulse rounded bg-zinc-100" />
                            <div className="h-6 w-16 animate-pulse rounded-full bg-zinc-100" />
                        </div>
                    ))}
                </div>
            </div>
        </section>
    );
};

export { HeroCategories, HeroCategoriesSkeleton };
