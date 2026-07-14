import { getCurrentUser } from "@/actions/user.actions";
import Navbar from "./navbar";



export default async function NavbarWrapper() {

    const user =
        await getCurrentUser();

    return (
        <Navbar user={user} />
    );
}