import { authClient } from "@/lib/auth-client";
import { useRouter } from "next/router"


const SignOut = () => {


    const router = useRouter();

    const handlesignout = async () => {
        await authClient.signOut();
        router.push("/")
    }
    return (
        <button>Logout</button>
    )
}

export default SignOut