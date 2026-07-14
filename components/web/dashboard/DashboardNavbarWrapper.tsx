import { getCurrentUser } from "@/actions/user.actions"
import DashboardNavbar from "./DashboardNavbar";

export default async function DashboardNavbarWrapper() {

    const currentUser = await getCurrentUser();

    return <DashboardNavbar user={currentUser} />



}