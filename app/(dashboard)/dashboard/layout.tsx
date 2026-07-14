import DashboardNavbarWrapper from "@/components/web/dashboard/DashboardNavbarWrapper";
import DashboardSidebarNav from "@/components/web/dashboard/DashboardSidebarNav";
import { Shield } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import type { ReactNode } from "react";

export default function DashboardLayout({ children }: { children: ReactNode }) {
    return (
        <div className="min-h-screen bg-primary/5 px-3 py-4 text-zinc-950 sm:px-5 lg:px-8 lg:py-8">
            <div className="mx-auto flex min-h-[calc(100vh-2rem)] w-full max-w-[1500px] flex-col overflow-hidden rounded-[2rem] border border-primary/10 bg-white/80 shadow-2xl shadow-primary/10 lg:min-h-[calc(100vh-4rem)] lg:flex-row">
                <aside className="border-b border-zinc-200/70 bg-white/85
                p-4 backdrop-blur lg:flex lg:w-72 lg:shrink-0 lg:flex-col lg:border-b-0 lg:border-r lg:p-5">
                    <div className="hidden items-center justify-between gap-4 lg:block">
                        <Link href="/" className="flex items-center gap-3">
                            <Image
                                src="/logo.png"
                                alt="DriveX"
                                width={120}
                                height={34}
                                className="object-contain"
                            />
                        </Link>

                        <div className="hidden rounded-full border border-primary/15 bg-primary/10 px-3 py-1 text-xs font-semibold text-primary sm:block lg:mt-10 lg:w-fit">
                            Admin Panel
                        </div>
                    </div>

                    <DashboardSidebarNav />

                    <div className="mt-auto hidden overflow-hidden rounded-3xl bg-primary p-4 text-primary-foreground shadow-xl shadow-primary/25 lg:block">
                        <div className="mb-10 grid size-9 place-items-center rounded-full bg-white/10">
                            <Shield className="size-4" />
                        </div>
                        <p className="text-lg font-semibold leading-6">Manage your rental fleet</p>
                        <p className="mt-2 text-xs leading-5 text-white/70">
                            Keep bookings, cars, and users organized from one dashboard.
                        </p>
                    </div>
                </aside>

                <main className="min-w-0 flex-1 p-4 sm:p-5 lg:p-6">
                    <DashboardNavbarWrapper />

                    <div className="mt-5 min-h-[calc(100vh-12rem)] rounded-[1.75rem] 
                    bg-white/70 p-4 shadow-[inset_0_1px_0_rgba(255,255,255,0.9)] sm:p-6">
                        {children}
                    </div>
                </main>
            </div>
        </div>
    );
}
