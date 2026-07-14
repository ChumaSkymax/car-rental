"use client";

import Link from "next/link";
import React, { useState } from "react";
import Image from "next/image";

import { usePathname, useRouter } from "next/navigation";
import { ArrowUpRightIcon, Calendar, ChevronDownIcon, LogOutIcon, MenuIcon, SearchIcon, ShieldIcon, UserIcon, XIcon } from "lucide-react";
import { IUser } from "@/types";
import { authClient } from "@/lib/auth-client";
import { toast } from "sonner";

type Props = {
    user: IUser | null;
}





const navLinks = [
    { label: "Home", href: "/" },
    { label: "Cars", href: "/cars" },
    { label: "About Us", href: "/about" },
];

const Navbar = ({ user }: Props) => {
    const router = useRouter();
    const pathname = usePathname();
    const [searchQuery, setSearchQuery] = useState("");
    // const [user, setUser] = useState(users.role === "user")
    const [userMenuOpen, setUserMenuOpen] = useState(false);


    const handleLogout = async () => {
        setUserMenuOpen(false);

        await authClient.signOut({
            fetchOptions: {
                onSuccess: () => {
                    toast.success("Signed out successfully");
                    router.push("/sign-in");
                },
                onError: () => {
                    toast.error("Failed to sign out");
                },
            },
        });
    };








    return (
        <nav className="fixed
  top-4
  left-1/2
  -translate-x-1/2
  w-[95%]
  max-w-7xl
  bg-white/90
  backdrop-blur-xl
  border
  border-zinc-200
  rounded-2xl
  shadow-sm
  z-50">
            <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 flex items-center justify-between h-16 gap-4">


                {/* Logo  */}
                <Link href="/" className="flex items-center gap-2 text-[22px] font-medium shrink-0">
                    <Image src="/logo.png" alt="Logo" width={120} height={50} />
                </Link>

                <div className="hidden md:flex items-center gap-8">
                    {/* Desktop Navbar  */}
                    {navLinks.map((link) => {
                        const isActive = pathname === link.href;
                        return (
                            <Link
                                key={link.label}
                                href={link.href}
                                className={`text-sm font-medium transition-colors ${isActive
                                    ? "text-zinc-900"
                                    : "text-zinc-600 hover:text-primary"
                                    }`}
                            >
                                {link.label}
                            </Link>
                        );
                    })}
                    <Link
                        href="/cars"
                        className="text-sm font-semibold text-app-orange transition-colors hover:text-app-orange/80"
                    >
                        Deals
                    </Link>
                </div>

                {/* {user?.role === "admin" && <div className="flex-center gap-2">
                    <Link href="/dashboard" className="hidden md:flex items-center gap-2 px-4 py-2 text-sm font-medium text-white bg-primary rounded-full hover:bg-primary/90 transition-colors">
                        <ShieldIcon size={16} /> Dashboard
                    </Link>

                </div>} */}

                {/* Right Actions  */}
                <div className="flex items-center gap-3">
                    <div className="relative">
                        {/* user  */}
                        {user ? (
                            <button onClick={() => setUserMenuOpen(!userMenuOpen)} className="flex items-center justify-center gap-2 p-2 cursor-pointer">
                                <div className="size-7 rounded-full bg-primary  text-white flex items-center justify-center">{user?.name.charAt(0).toUpperCase()}</div>
                                <ChevronDownIcon className="size-3 text-zinc-500" />
                            </button>
                        ) : (
                            <div className="flex-center gap-2">
                                <Link href="/sign-in" className="hidden md:flex items-center gap-2 px-4 py-2 text-sm font-medium text-white bg-primary rounded-full hover:bg-primary/90 transition-colors">
                                    <UserIcon size={16} /> Sign In
                                </Link>
                                {userMenuOpen ? <XIcon className="md:hidden" onClick={() => setUserMenuOpen(!userMenuOpen)} /> : <MenuIcon className="md:hidden" onClick={() => setUserMenuOpen(!userMenuOpen)} />}
                            </div>
                        )}

                        {userMenuOpen && (
                            <>
                                <div className="fixed inset-0 z-40" onClick={() => setUserMenuOpen(false)} />
                                <div className="absolute
    right-0
    top-full
    mt-3
    w-60
    bg-white/95
    backdrop-blur-xl
    rounded-2xl
    shadow-xl
    border
    border-zinc-200
    z-50
    overflow-hidden
    animate-fade-in
">
                                    {user && (
                                        <div className="px-4 py-4 border-b border-zinc-100">
                                            <p className="text-sm font-semibold text-zinc-900">
                                                {user?.name}
                                            </p>

                                            <p className="text-xs text-zinc-500 mt-1">
                                                {user?.email}
                                            </p>
                                        </div>
                                    )}

                                    <div
                                        onClick={() => setUserMenuOpen(false)}
                                        className="flex flex-col p-2"
                                    >

                                        {!user && (
                                            <Link
                                                href="/sign-in"
                                                className="
                    flex items-center gap-3
                    px-3 py-2.5
                    rounded-xl
                    text-sm
                    text-zinc-700
                    hover:bg-zinc-100
                    transition-colors
                "
                                            >
                                                <UserIcon size={16} />
                                                Sign In
                                            </Link>
                                        )}

                                        {user && (
                                            <Link
                                                href="/bookings"
                                                className="
                    flex items-center gap-3
                    px-3 py-2.5
                    rounded-xl
                    text-sm
                    text-zinc-700
                    hover:bg-zinc-100
                    transition-colors
                "
                                            >
                                                <Calendar size={16} />
                                                My Bookings
                                            </Link>
                                        )}

                                        <Link
                                            href="/cars"
                                            className="
                flex items-center gap-3
                px-3 py-2.5
                rounded-xl
                text-sm
                text-zinc-700
                hover:bg-zinc-100
                transition-colors
            "
                                        >
                                            <ArrowUpRightIcon size={16} />
                                            Cars
                                        </Link>

                                        <Link
                                            href="/support"
                                            className="
                flex items-center gap-3
                px-3 py-2.5
                rounded-xl
                text-sm
                text-zinc-700
                hover:bg-zinc-100
                transition-colors
            "
                                        >
                                            <ArrowUpRightIcon size={16} />
                                            Support
                                        </Link>

                                        {user?.role === "admin" && (
                                            <Link
                                                href="/dashboard"
                                                className="
                    flex items-center gap-3
                    px-3 py-2.5
                    rounded-xl
                    text-sm
                    text-primary
                    hover:bg-gray-100
                    transition-colors
                "
                                            >
                                                <ShieldIcon size={16} />
                                                Admin Panel
                                            </Link>
                                        )}

                                        {user && (
                                            <div className="border-t border-zinc-100 mt-2 p-2">
                                                <button
                                                    type="button"
                                                    onClick={handleLogout}
                                                    className="flex w-full items-center gap-3 rounded-2xl px-3 py-3 text-sm font-medium text-white transition-colors bg-primary hover:bg-primary/90 cursor-pointer"
                                                >
                                                    <LogOutIcon className="size-4" />
                                                    Logout
                                                </button>
                                            </div>
                                        )}
                                    </div>
                                </div>
                            </>
                        )}

                    </div>



                </div>

            </div>
        </nav>
    )
}

export default Navbar



