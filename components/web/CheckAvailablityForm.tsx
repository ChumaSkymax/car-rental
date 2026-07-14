import { getCarFilterOptions } from "@/actions/car.actions";
import { ArrowRight, CalendarDays, MapPin } from "lucide-react";

// Submits a GET to /cars, so the hero search lands on the listing with the
// chosen location/dates as query params (no JS needed). Locations come from
// the database, so the dropdown matches what's actually available.
const CheckAvailablityForm = async () => {
    const result = await getCarFilterOptions();
    const locations = result.success ? result.options.locations : [];

    return (
        <form
            action="/cars"
            method="GET"
            className="rounded-2xl bg-white p-4 text-zinc-900 shadow-2xl shadow-black/30 sm:p-5 w-full max-w-4xl"
        >
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-[1.6fr_1fr_1fr_auto] lg:items-end">
                {/* Location */}
                <div className="flex flex-col gap-1.5">
                    <label htmlFor="location" className="text-xs font-semibold uppercase tracking-wide text-zinc-500">
                        Location
                    </label>
                    <div className="flex items-center gap-2 rounded-xl border border-zinc-200 px-3 py-2.5 transition focus-within:border-primary focus-within:ring-2 focus-within:ring-primary/15">
                        <MapPin className="size-4 shrink-0 text-zinc-400" />
                        <select
                            id="location"
                            name="location"
                            defaultValue=""
                            className="w-full bg-transparent text-sm text-zinc-700 outline-none"
                        >
                            <option value="">All locations</option>
                            {locations.map((location) => (
                                <option key={location} value={location}>
                                    {location}
                                </option>
                            ))}
                        </select>
                    </div>
                </div>

                {/* Pick-up date */}
                <div className="flex flex-col gap-1.5">
                    <label htmlFor="startDate" className="text-xs font-semibold uppercase tracking-wide text-zinc-500">
                        Pick-up date
                    </label>
                    <div className="flex items-center gap-2 rounded-xl border border-zinc-200 px-3 py-2.5 transition focus-within:border-primary focus-within:ring-2 focus-within:ring-primary/15">
                        <CalendarDays className="size-4 shrink-0 text-zinc-400" />
                        <input
                            id="startDate"
                            name="startDate"
                            type="date"
                            className="w-full bg-transparent text-sm outline-none"
                        />
                    </div>
                </div>

                {/* Return date */}
                <div className="flex flex-col gap-1.5">
                    <label htmlFor="endDate" className="text-xs font-semibold uppercase tracking-wide text-zinc-500">
                        Return date
                    </label>
                    <div className="flex items-center gap-2 rounded-xl border border-zinc-200 px-3 py-2.5 transition focus-within:border-primary focus-within:ring-2 focus-within:ring-primary/15">
                        <CalendarDays className="size-4 shrink-0 text-zinc-400" />
                        <input
                            id="endDate"
                            name="endDate"
                            type="date"
                            className="w-full bg-transparent text-sm outline-none"
                        />
                    </div>
                </div>

                {/* Submit */}
                <button
                    type="submit"
                    className="inline-flex items-center justify-center gap-2 rounded-xl bg-primary px-6 py-3 text-sm font-semibold text-white transition hover:bg-primary/90"
                >
                    Check Availability
                    <ArrowRight className="size-4" />
                </button>
            </div>
        </form>
    );
};

export default CheckAvailablityForm;
