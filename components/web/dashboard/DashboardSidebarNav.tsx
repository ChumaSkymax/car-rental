"use client";

import { Calendar, Car, Shield, Users } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";

const adminLinks = [
    { label: "Dashboard", href: "/dashboard", icon: Shield },
    { label: "Bookings", href: "/dashboard/bookings", icon: Calendar },
    { label: "Cars", href: "/dashboard/cars", icon: Car },
    { label: "Users", href: "/dashboard/users", icon: Users },
];

export default function DashboardSidebarNav() {
    const pathname = usePathname();

    return (
        <nav className="mt-4 flex gap-2 overflow-x-auto pb-1 lg:mt-7 lg:flex-col lg:overflow-visible lg:pb-0">
            {adminLinks.map((link) => {
                const isActive =
                    pathname === link.href ||
                    (link.href !== "/dashboard" && pathname.startsWith(link.href));

                return (
                    <Link
                        key={link.href}
                        href={link.href}
                        className={`group relative flex min-w-fit items-center gap-3 rounded-2xl px-4 py-3 text-sm font-medium transition lg:min-w-0 ${isActive
                            ? "bg-primary text-primary-foreground shadow-lg shadow-primary/25"
                            : "text-zinc-500 hover:bg-primary/10 hover:text-primary"
                            }`}
                    >
                        {isActive && (
                            <span className="absolute -left-4 hidden h-9 w-1 rounded-r-full bg-primary lg:block" />
                        )}
                        <link.icon
                            className={`size-5 shrink-0 ${isActive ? "text-white" : "text-zinc-400 group-hover:text-primary"
                                }`}
                        />
                        <span>{link.label}</span>
                    </Link>
                );
            })}
        </nav>
    );
}
