import { getAllUsers } from "@/actions/user.actions"
import DeleteUserButton from "@/components/web/dashboard/DeleteUserButton";
import { IUser } from "@/types"
import { ChevronLeft, ChevronRight, Pencil, Plus, Search } from "lucide-react"
import Link from "next/link"
import { Suspense } from "react"

const usersPerPage = 5;

type PageProps = {
    searchParams: Promise<{ page?: string; search?: string; role?: string }>;
};

const Page = async ({ searchParams }: PageProps) => {
    const { page, search, role } = await searchParams;
    const requestedPage = Math.max(1, Number(page) || 1);

    // Trim the search term and narrow the free-form URL role down to the union
    // the action expects (anything else is treated as "no role filter").
    const searchTerm = search?.trim() ?? "";
    const roleFilter = role === "user" || role === "admin" ? role : undefined;

    return (
        <div className="mt-5 overflow-hidden rounded-2xl border border-primary/10 bg-white
         shadow-sm shadow-primary/5">
            <div className="flex flex-col gap-4 border-b border-primary/10 px-5 py-4 sm:flex-row sm:items-center sm:justify-between sm:px-6">
                <div>
                    <h2 className="text-lg font-semibold text-zinc-950">Users</h2>
                </div>

                <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
                    {/* GET form: no `page` field, so submitting resets pagination to page 1. */}
                    <form method="GET" className="flex flex-wrap items-center gap-2">
                        <div className="flex items-center gap-2 rounded-full border border-primary/15 bg-white px-3 transition focus-within:border-primary focus-within:ring-2 focus-within:ring-primary/15 sm:w-56">
                            <Search className="size-4 shrink-0 text-zinc-400" />
                            <input
                                type="text"
                                name="search"
                                defaultValue={searchTerm}
                                placeholder="Search name or email"
                                className="w-full bg-transparent py-2 text-sm text-zinc-700 outline-none placeholder:text-zinc-400"
                            />
                        </div>

                        <select
                            name="role"
                            defaultValue={roleFilter ?? ""}
                            className="rounded-full border border-primary/15 bg-white px-4 py-2 text-sm text-zinc-700 outline-none transition focus:border-primary focus:ring-2 focus:ring-primary/15"
                        >
                            <option value="">All roles</option>
                            <option value="user">User</option>
                            <option value="admin">Admin</option>
                        </select>

                        <button
                            type="submit"
                            className="inline-flex items-center justify-center
                            rounded-full bg-primary px-4 py-2 text-sm font-semibold text-white transition hover:bg-primary/90"
                        >
                            Search
                        </button>
                    </form>

                    <Link href="/dashboard/users/newUser" className="group inline-flex items-center justify-center gap-2 rounded-full bg-primary/10 px-3 py-2 text-sm font-semibold text-primary transition hover:bg-primary hover:text-white">
                        <Plus className="size-4 transition group-hover:text-white" />
                        Add User
                    </Link>
                </div>
            </div>

            {/* The data-dependent part streams in; the key re-triggers the skeleton
                whenever the filters or page change. */}
            <Suspense
                key={`${searchTerm}|${roleFilter ?? ""}|${requestedPage}`}
                fallback={<UsersTableSkeleton />}
            >
                <UsersTableSection
                    page={requestedPage}
                    search={searchTerm}
                    role={roleFilter}
                />
            </Suspense>
        </div>
    )
}

type SectionProps = {
    page: number;
    search: string;
    role?: "user" | "admin";
};

async function UsersTableSection({ page, search, role }: SectionProps) {
    const result = await getAllUsers({
        page,
        limit: usersPerPage,
        search,
        role,
    });

    if (!result.success) {
        return (
            <div className="px-6 py-10 text-center text-sm text-red-500">
                {result.error}
            </div>
        );
    }

    const users: IUser[] = result.users;
    const { page: activePage, totalPages } = result.pagination;

    // Build a pagination href that carries the active search/role forward, so
    // changing pages doesn't wipe the current filter.
    const buildPageHref = (pageNumber: number) => {
        const params = new URLSearchParams();
        params.set("page", String(pageNumber));
        if (search) params.set("search", search);
        if (role) params.set("role", role);
        return `?${params.toString()}`;
    };

    return (
        <>
            <div className="overflow-x-auto">
                <table className="w-full min-w-[760px] table-auto text-left text-sm">
                    <thead className="bg-primary/5 text-xs font-semibold uppercase text-zinc-500">
                        <tr>
                            <th className="w-[34%] px-4 py-3 sm:px-6">User</th>
                            <th className="px-4 py-3 sm:px-6">Phone</th>
                            <th className="px-4 py-3 sm:px-6">Role</th>
                            <th className="w-28 px-4 py-3 text-right sm:px-6">Actions</th>
                        </tr>
                    </thead>

                    <tbody className="divide-y divide-zinc-100">
                        {users.length === 0 ? (
                            <tr>
                                <td colSpan={4} className="px-6 py-8 text-center text-zinc-500">
                                    {search || role ? "No users match your filters" : "No users yet"}
                                </td>
                            </tr>
                        ) : (
                            users.map((user) => (
                                <tr key={user._id} className="transition hover:bg-primary/5">
                                    <td className="px-4 py-4 sm:px-6">
                                        <div className="flex min-w-0 items-center gap-3">
                                            <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-primary/10 text-sm font-semibold text-primary ring-1 ring-inset ring-primary/15">
                                                {user.name
                                                    .split(" ")
                                                    .map((name) => name[0])
                                                    .join("")
                                                    .slice(0, 2)}
                                            </div>

                                            <div className="min-w-0">
                                                <p className="truncate font-semibold text-zinc-950">{user.name}</p>
                                                <p className="mt-1 truncate text-xs text-zinc-500">{user.email}</p>
                                            </div>
                                        </div>
                                    </td>

                                    <td className="whitespace-nowrap px-4 py-4 text-zinc-600 sm:px-6">
                                        {user.phone}
                                    </td>

                                    <td className="px-4 py-4 sm:px-6">
                                        <span className={`inline-flex rounded-full px-3 py-1.5 text-xs font-semibold capitalize ring-1 ring-inset ${user.role === "admin"
                                            ? "bg-primary/10 text-primary ring-primary/15"
                                            : "bg-zinc-100 text-zinc-600 ring-zinc-200"
                                            }`}>
                                            {user.role}
                                        </span>
                                    </td>

                                    <td className="px-4 py-4 sm:px-6">
                                        <div className="flex items-center justify-end gap-1.5">
                                            <Link
                                                href={`/dashboard/users/${user._id}`}
                                                aria-label={`Edit ${user.name}`}
                                                className="flex h-8 w-8 items-center justify-center rounded-md border border-primary/15 bg-white text-primary shadow-sm transition hover:border-primary hover:bg-primary hover:text-white"
                                            >
                                                <Pencil className="size-4" />
                                            </Link>

                                            <DeleteUserButton userId={user._id} userName={user.name} />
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

function UsersTableSkeleton() {
    return (
        <div className="overflow-x-auto">
            <table className="w-full min-w-[760px] table-auto text-left text-sm">
                <thead className="bg-primary/5 text-xs font-semibold uppercase text-zinc-500">
                    <tr>
                        <th className="w-[34%] px-4 py-3 sm:px-6">User</th>
                        <th className="px-4 py-3 sm:px-6">Phone</th>
                        <th className="px-4 py-3 sm:px-6">Role</th>
                        <th className="w-28 px-4 py-3 text-right sm:px-6">Actions</th>
                    </tr>
                </thead>

                <tbody className="divide-y divide-zinc-100">
                    {Array.from({ length: usersPerPage }).map((_, index) => (
                        <tr key={index}>
                            <td className="px-4 py-4 sm:px-6">
                                <div className="flex items-center gap-3">
                                    <div className="size-11 shrink-0 animate-pulse rounded-full bg-zinc-100" />
                                    <div className="space-y-2">
                                        <div className="h-4 w-32 animate-pulse rounded bg-zinc-100" />
                                        <div className="h-3 w-40 animate-pulse rounded bg-zinc-100" />
                                    </div>
                                </div>
                            </td>
                            <td className="px-4 py-4 sm:px-6">
                                <div className="h-4 w-28 animate-pulse rounded bg-zinc-100" />
                            </td>
                            <td className="px-4 py-4 sm:px-6">
                                <div className="h-6 w-16 animate-pulse rounded-full bg-zinc-100" />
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
    );
}

export default Page
