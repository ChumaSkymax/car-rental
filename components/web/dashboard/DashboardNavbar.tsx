"use client";

import Image from "next/image";
import { useRouter } from "next/navigation";
import React, { useState } from "react";
import {
    BellIcon,
    ChevronDownIcon,
    LogOutIcon,
    MailIcon,
    SearchIcon,
    UserIcon,
} from "lucide-react";
import { IUser } from "@/types";
import { authClient } from "@/lib/auth-client";
import { toast } from "sonner";


type Props = {
    user?: IUser | null;
}



const DashboardNavbar = ({ user }: Props) => {
    const router = useRouter();
    const [searchQuery, setSearchQuery] = useState("");
    const [userMenuOpen, setUserMenuOpen] = useState(false);

    // The user is fetched on the server (DashboardNavbarWrapper) and passed in,
    // so it's available at first render — no client-side session flash.
    const currentUser = user;



    const handleSearch = (e: React.FormEvent<HTMLFormElement>) => {
        e.preventDefault();

        if (searchQuery.trim()) {
            router.push(`/search?q=${encodeURIComponent(searchQuery.trim())}`);
            setSearchQuery("");
        }
    };

    const handleLogout = async () => {
        setUserMenuOpen(false);

        await authClient.signOut({
            fetchOptions: {
                onSuccess: () => {
                    toast.success("Signed out successfully");
                    router.push("/");
                },
                onError: () => {
                    toast.error("Failed to sign out");
                },
            },
        });
    };

    return (
        <header className="sticky top-4 z-40 rounded-[1.75rem] border border-primary/10 bg-white/90 px-4 py-3 shadow-xl shadow-primary/10 backdrop-blur-xl sm:px-5">
            <div className="flex items-center gap-3">
                <form onSubmit={handleSearch} className="min-w-0 flex-1">
                    <div className="relative">
                        <SearchIcon className="absolute left-4 top-1/2 size-4 -translate-y-1/2 text-zinc-500" />
                        <input
                            type="text"
                            placeholder="Search task"
                            value={searchQuery}
                            onChange={(e) => setSearchQuery(e.target.value)}
                            className="h-12 w-full rounded-2xl border border-primary/10 bg-primary/5 pl-11 pr-16 text-sm text-zinc-900 outline-none transition focus:border-primary/30 focus:bg-white focus:ring-4 focus:ring-primary/10"
                        />
                        <span className="pointer-events-none absolute right-3 top-1/2 hidden -translate-y-1/2 rounded-lg border border-zinc-200 bg-white px-2 py-1 text-xs font-medium text-zinc-500 sm:inline-flex">
                            Ctrl F
                        </span>
                    </div>
                </form>

                <div className="hidden items-center gap-2 sm:flex">
                    <button
                        type="button"
                        aria-label="Messages"
                        className="grid size-12 place-items-center rounded-2xl border border-primary/10 bg-white text-zinc-700 shadow-sm transition hover:border-primary/30 hover:text-primary"
                    >
                        <MailIcon className="size-5" />
                    </button>
                    <button
                        type="button"
                        aria-label="Notifications"
                        className="grid size-12 place-items-center rounded-2xl border border-primary/10 bg-white text-zinc-700 shadow-sm transition hover:border-primary/30 hover:text-primary"
                    >
                        <BellIcon className="size-5" />
                    </button>
                </div>

                <div className="relative">
                    {currentUser ? (
                        <button
                            type="button"
                            onClick={() => setUserMenuOpen((open) => !open)}
                            className="flex h-12 items-center gap-3 rounded-2xl border border-primary/10 bg-white px-2.5 pr-3 shadow-sm transition hover:border-primary/30"
                        >
                            <div className="grid size-9 shrink-0 place-items-center rounded-full bg-primary text-sm font-semibold text-primary-foreground">
                                {currentUser.name.charAt(0).toUpperCase()}
                            </div>
                            <div className="hidden min-w-0 text-left lg:block">
                                <p className="truncate text-sm font-semibold leading-5 text-zinc-950">
                                    {currentUser.name}
                                </p>
                                <p className="truncate text-xs text-zinc-500">{currentUser.email}</p>
                            </div>
                            <ChevronDownIcon className="size-4 text-zinc-400" />
                        </button>
                    ) : (
                        <button
                            type="button"
                            onClick={() => setUserMenuOpen((open) => !open)}
                            className="grid size-12 place-items-center rounded-2xl border border-primary/10 bg-white text-zinc-700 shadow-sm transition hover:border-primary/30 hover:text-primary"
                        >
                            <UserIcon className="size-5" />
                        </button>
                    )}

                    {userMenuOpen && (
                        <>
                            <button
                                type="button"
                                aria-label="Close user menu"
                                className="fixed inset-0 z-40 cursor-default"
                                onClick={() => setUserMenuOpen(false)}
                            />
                            <div className="absolute right-0 top-full z-50 mt-3 w-64 overflow-hidden rounded-3xl border border-primary/10 bg-white shadow-2xl shadow-primary/10">
                                {currentUser && (
                                    <div className="flex items-center gap-3 border-b border-zinc-100 px-4 py-4">
                                        <div className="relative size-11 overflow-hidden rounded-full bg-primary">
                                            <Image
                                                src="/logo.png"
                                                alt=""
                                                fill
                                                className="object-contain p-2"
                                            />
                                        </div>
                                        <div className="min-w-0">
                                            <p className="truncate text-sm font-semibold text-zinc-950">
                                                {currentUser.name}
                                            </p>
                                            <p className="truncate text-xs text-zinc-500">
                                                {currentUser.email}
                                            </p>
                                        </div>
                                    </div>
                                )}

                                <div className="p-2">
                                    <button
                                        type="button"
                                        onClick={handleLogout}
                                        className="flex w-full items-center gap-3 rounded-2xl px-3 py-3 text-sm font-medium text-red-500 transition hover:bg-red-50 cursor-pointer"
                                    >
                                        <LogOutIcon className="size-4" />
                                        Logout
                                    </button>
                                </div>
                            </div>
                        </>
                    )}
                </div>
            </div>
        </header>
    );
};

export default DashboardNavbar;
