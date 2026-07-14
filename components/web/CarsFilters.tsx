"use client";

import { Search, SlidersHorizontal, X } from "lucide-react";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";

type Filters = {
    search: string;
    category?: string;
    location?: string;
    fuel?: string;
    transmission?: string;
};

type Options = {
    types: string[];
    locations: string[];
    fuels: string[];
    transmissions: string[];
};

type Props = {
    filters: Filters;
    options: Options;
};

// The "select" filters (everything except the free-text search).
const selectKeys = ["category", "location", "fuel", "transmission"] as const;

const chipLabels: Record<keyof Filters, string> = {
    search: "Search",
    category: "Type",
    location: "Location",
    fuel: "Fuel",
    transmission: "Transmission",
};

export default function CarsFilters({ filters, options }: Props) {
    const router = useRouter();
    const pathname = usePathname();

    const [open, setOpen] = useState(false);
    const [searchValue, setSearchValue] = useState(filters.search);
    const popoverRef = useRef<HTMLDivElement>(null);

    // Keep the search box in sync when filters change from outside (chip removal).
    useEffect(() => {
        setSearchValue(filters.search);
    }, [filters.search]);

    // Close the popover when clicking outside it.
    useEffect(() => {
        if (!open) return;

        const handleClick = (event: MouseEvent) => {
            if (popoverRef.current && !popoverRef.current.contains(event.target as Node)) {
                setOpen(false);
            }
        };

        document.addEventListener("mousedown", handleClick);
        return () => document.removeEventListener("mousedown", handleClick);
    }, [open]);

    // Navigate with the current filters plus any overrides; empty values are
    // dropped from the URL.
    const applyFilters = (next: Partial<Filters>) => {
        const merged = { ...filters, ...next };
        const params = new URLSearchParams();

        if (merged.search) params.set("search", merged.search);
        for (const key of selectKeys) {
            if (merged[key]) params.set(key, merged[key] as string);
        }

        const query = params.toString();
        router.push(query ? `${pathname}?${query}` : pathname);
    };

    const activeCount = selectKeys.filter((key) => filters[key]).length;

    const chips = (["search", ...selectKeys] as (keyof Filters)[])
        .filter((key) => filters[key])
        .map((key) => ({ key, value: filters[key] as string }));

    return (
        <div className="relative z-30 flex flex-col gap-3">
            {/* Search + Filters trigger: column on mobile, row on larger screens. */}
            <div className="flex  gap-3 sm:flex-row sm:items-center">
                <form
                    onSubmit={(event) => {
                        event.preventDefault();
                        applyFilters({ search: searchValue.trim() });
                    }}
                    className="flex items-center gap-2 rounded-full border border-zinc-200 bg-white px-4 transition focus-within:border-primary focus-within:ring-2 focus-within:ring-primary/15 sm:max-w-sm"
                >
                    <Search className="size-4 shrink-0 text-zinc-400" />
                    <input
                        type="text"
                        value={searchValue}
                        onChange={(event) => setSearchValue(event.target.value)}
                        placeholder="Search cars..."
                        className="w-full bg-transparent py-2.5 text-sm text-zinc-700 outline-none placeholder:text-zinc-400"
                    />
                </form>

                <div className="relative" ref={popoverRef}>
                    <button
                        type="button"
                        onClick={() => setOpen((value) => !value)}
                        aria-expanded={open}
                        className="inline-flex w-full items-center justify-center gap-2 rounded-full border border-zinc-200 bg-white px-4 py-2.5 text-sm font-semibold text-zinc-700 transition hover:border-primary hover:text-primary sm:w-auto"
                    >
                        <SlidersHorizontal className="size-4" />
                        Filters
                        {activeCount > 0 && (
                            <span className="inline-flex h-5 min-w-5 items-center justify-center rounded-full bg-primary px-1.5 text-xs font-semibold text-white">
                                {activeCount}
                            </span>
                        )}
                    </button>

                    {open && (
                        <div className="absolute right-0 z-50 mt-2 w-72 rounded-xl border border-zinc-200 bg-white p-4 shadow-lg">
                            <div className="grid gap-3">
                                <FilterSelect
                                    label="Type"
                                    value={filters.category}
                                    options={options.types}
                                    placeholder="All types"
                                    onChange={(value) => applyFilters({ category: value })}
                                />
                                <FilterSelect
                                    label="Location"
                                    value={filters.location}
                                    options={options.locations}
                                    placeholder="All locations"
                                    onChange={(value) => applyFilters({ location: value })}
                                />
                                <FilterSelect
                                    label="Fuel"
                                    value={filters.fuel}
                                    options={options.fuels}
                                    placeholder="All fuels"
                                    onChange={(value) => applyFilters({ fuel: value })}
                                />
                                <FilterSelect
                                    label="Transmission"
                                    value={filters.transmission}
                                    options={options.transmissions}
                                    placeholder="All transmissions"
                                    onChange={(value) => applyFilters({ transmission: value })}
                                />
                            </div>
                        </div>
                    )}
                </div>
            </div>

            {/* Active filter chips */}
            {chips.length > 0 && (
                <div className="flex flex-wrap items-center gap-2">
                    {chips.map((chip) => (
                        <span
                            key={chip.key}
                            className="inline-flex items-center gap-1.5 rounded-full bg-primary/10 py-1 pl-3 pr-1.5 text-xs font-semibold text-primary"
                        >
                            <span className="text-primary/70">{chipLabels[chip.key]}:</span>
                            {chip.value}
                            <button
                                type="button"
                                aria-label={`Remove ${chipLabels[chip.key]} filter`}
                                onClick={() => applyFilters({ [chip.key]: undefined } as Partial<Filters>)}
                                className="flex size-4 items-center justify-center rounded-full text-primary/70 transition hover:bg-primary hover:text-white"
                            >
                                <X className="size-3" />
                            </button>
                        </span>
                    ))}

                    <button
                        type="button"
                        onClick={() => router.push(pathname)}
                        className="text-xs font-semibold text-zinc-500 underline-offset-2 transition hover:text-primary hover:underline"
                    >
                        Clear all
                    </button>
                </div>
            )}
        </div>
    );
}

type FilterSelectProps = {
    label: string;
    value?: string;
    options: string[];
    placeholder: string;
    onChange: (value: string) => void;
};

function FilterSelect({ label, value, options, placeholder, onChange }: FilterSelectProps) {
    return (
        <label className="flex flex-col gap-1 text-xs font-medium text-zinc-500">
            {label}
            <select
                value={value ?? ""}
                onChange={(event) => onChange(event.target.value)}
                className="rounded-lg border border-zinc-200 bg-white px-3 py-2 text-sm text-zinc-700 outline-none transition focus:border-primary focus:ring-2 focus:ring-primary/15"
            >
                <option value="">{placeholder}</option>
                {options.map((option) => (
                    <option key={option} value={option}>
                        {option}
                    </option>
                ))}
            </select>
        </label>
    );
}
