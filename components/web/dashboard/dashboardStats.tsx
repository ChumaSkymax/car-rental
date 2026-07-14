import { getDashboardStats } from "@/actions/dashboard.actions";
import { ArrowUpRight, CalendarCheck, Car, CircleDollarSign, Users } from "lucide-react";
import Link from "next/link";

export default async function DashboardStats() {
    const result = await getDashboardStats();

    if (!result.success) {
        return (
            <div className="rounded-2xl border border-red-100 bg-white px-6 py-10 text-center text-sm text-red-500 shadow-sm">
                {result.error}
            </div>
        );
    }

    const { totalCars, totalUsers, totalBookings, totalRevenue } = result.stats;

    const stats = [
        {
            label: "Total Cars",
            value: totalCars.toLocaleString(),
            href: "/dashboard/cars",
            icon: Car,
            helper: "Available fleet",
            accent: "bg-primary/10 text-primary",
        },
        {
            label: "Bookings",
            value: totalBookings.toLocaleString(),
            href: "/dashboard/bookings",
            icon: CalendarCheck,
            helper: "Rental activity",
            accent: "bg-sky-100 text-sky-700",
        },
        {
            label: "Active Users",
            value: totalUsers.toLocaleString(),
            href: "/dashboard/users",
            icon: Users,
            helper: "Customer accounts",
            accent: "bg-emerald-100 text-emerald-700",
        },
        {
            label: "Total Revenue",
            value: `$${totalRevenue.toLocaleString()}`,
            href: "/dashboard/bookings",
            icon: CircleDollarSign,
            helper: "Confirmed earnings",
            featured: true,
            accent: "bg-white/15 text-white",
        },
    ];

    return (
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-4">
            {stats.map((stat) => (
                <Link
                    key={stat.label}
                    href={stat.href}
                    className={`group relative overflow-hidden rounded-2xl border p-5 transition duration-300 hover:-translate-y-1 ${stat.featured
                        ? "border-primary bg-primary text-primary-foreground shadow-xl shadow-primary/25"
                        : "border-primary/10 bg-white text-zinc-950 shadow-sm shadow-primary/5 hover:border-primary/25 hover:shadow-xl hover:shadow-primary/10"
                        }`}
                >
                    <div className="flex items-start justify-between gap-4">
                        <div className={`grid size-11 shrink-0 place-items-center rounded-2xl ${stat.accent}`}>
                            <stat.icon className="size-5" />
                        </div>

                        <span className={`grid size-9 shrink-0 place-items-center rounded-full border transition ${stat.featured
                            ? "border-white/20 bg-white/10 text-white group-hover:bg-white/20"
                            : "border-primary/10 bg-primary/5 text-primary group-hover:bg-primary group-hover:text-white"
                            }`}>
                            <ArrowUpRight className="size-4" />
                        </span>
                    </div>

                    <div className="mt-6">
                        <p className={`text-sm font-semibold ${stat.featured ? "text-white/75" : "text-zinc-500"}`}>
                            {stat.label}
                        </p>
                        <h2 className="mt-2 text-3xl font-bold tracking-tight">
                            {stat.value}
                        </h2>
                        <p className={`mt-3 text-xs font-medium ${stat.featured ? "text-white/65" : "text-zinc-400"}`}>
                            {stat.helper}
                        </p>
                    </div>
                </Link>
            ))}
        </div>
    )
}

// Matches the 4-card grid above so the layout doesn't shift when the real
// data streams in.
export function DashboardStatsSkeleton() {
    return (
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-4">
            {Array.from({ length: 4 }).map((_, index) => (
                <div
                    key={index}
                    className="rounded-2xl border border-primary/10 bg-white p-5 shadow-sm shadow-primary/5"
                >
                    <div className="flex items-start justify-between gap-4">
                        <div className="size-11 animate-pulse rounded-2xl bg-zinc-100" />
                        <div className="size-9 animate-pulse rounded-full bg-zinc-100" />
                    </div>

                    <div className="mt-6 space-y-3">
                        <div className="h-4 w-24 animate-pulse rounded bg-zinc-100" />
                        <div className="h-8 w-20 animate-pulse rounded bg-zinc-100" />
                        <div className="h-3 w-28 animate-pulse rounded bg-zinc-100" />
                    </div>
                </div>
            ))}
        </div>
    );
}
