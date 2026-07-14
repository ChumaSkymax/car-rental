import { getCurrentUser } from "@/actions/user.actions";
import DashboardStats, { DashboardStatsSkeleton } from "@/components/web/dashboard/dashboardStats"
import RecentBooking, { RecentBookingSkeleton } from "@/components/web/dashboard/RecentBooking";
import { Suspense } from "react"



const Page = async () => {

    const currentUser = await getCurrentUser()

    return (
        <div className="bg-white/10 border rounded-xl p-4">
            <div className="flex flex-col mb-4 ">
                <h2 className="text-zinc-500">Welcome, <span className="text-primary font-bold">{currentUser?.name ?? "Admin"} </span></h2>
            </div>
            <Suspense fallback={<DashboardStatsSkeleton />}>
                <DashboardStats />
            </Suspense>
            <Suspense fallback={<RecentBookingSkeleton />}>
                <RecentBooking />
            </Suspense>
        </div>
    )
}

export default Page
