"use client"

import { deleteUser } from "@/actions/user.actions"
import { Loader2, Trash2 } from "lucide-react"
import { useState, useTransition } from "react"
import { toast } from "sonner"



type Props = {
    userId: string
    userName: string
}

const DeleteUserButton = ({ userId, userName }: Props) => {

    const [isPending, startTransition] = useTransition();

    const handledelete = () => {
        const confirmed = window.confirm(`Delete "${userName}"? 
            This cannot be undone`)
        if (!confirmed) return;

        startTransition(async () => {
            const result = await deleteUser(userId);

            if (!result.success) {
                toast.error(result.error)
                return
            }
            toast.success("User deleted succeful")

        })





    }
    return (

        <button
            type="submit"
            onClick={handledelete}
            disabled={isPending}
            aria-label={`Delete ${userName}`}
            className="flex h-8 w-8 items-center justify-center rounded-md border border-red-100 bg-white text-zinc-500 shadow-sm transition hover:border-red-300 hover:bg-primary hover:text-white 
        cursor-pointer disabled:cursor-not-allowed disabled:opacity-60">


            {isPending ? <Loader2 className="size-4 animate-spin" /> : <Trash2 className="size-4" />}

        </button>






    )
}

export default DeleteUserButton