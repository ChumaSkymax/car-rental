import { authClient } from "@/lib/auth-client";
import { LogOutIcon } from "lucide-react";
import { toast } from "sonner";

export default function SignOutButton() {

    async function handleSignOut() {
        await authClient.signOut({

            fetchOptions: {
                onSuccess: () => {
                    toast.success("Signed Out Successfully")
                },

                onError: () => {
                    toast.error("Failed to Sign oUT")
                }
            }
        })
    }
    return (

        <button
            className="
                        flex items-center gap-3
                        px-3 py-2.5
                        rounded-xl
                        text-sm
                        text-red-500
                        hover:bg-red-50
                        transition-colors
                        w-full
                    "
        >
            <LogOutIcon size={16} />
            Logout
        </button>
    )

}