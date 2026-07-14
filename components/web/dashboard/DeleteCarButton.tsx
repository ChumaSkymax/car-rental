"use client";

import { deleteCar } from "@/actions/car.actions";
import { Loader2, Trash2 } from "lucide-react";
import { useTransition } from "react";
import { toast } from "sonner";

type Props = {
    carId: string;
    carName: string;
};

export default function DeleteCarButton({ carId, carName }: Props) {
    const [isPending, startTransition] = useTransition();

    const handleDelete = () => {
        const confirmed = window.confirm(`Delete "${carName}"? This cannot be undone.`);
        if (!confirmed) return;

        startTransition(async () => {
            const result = await deleteCar(carId);

            if (!result.success) {
                toast.error(result.error);
                return;
            }

            toast.success("Car deleted");
        });
    };

    return (
        <button
            type="button"
            onClick={handleDelete}
            disabled={isPending}
            aria-label={`Delete ${carName}`}
            className="flex h-8 w-8 items-center justify-center rounded-md border border-red-100 bg-white text-zinc-500 shadow-sm transition hover:border-red-300 hover:bg-primary hover:text-white cursor-pointer disabled:cursor-not-allowed disabled:opacity-60"
        >
            {isPending ? <Loader2 className="size-4 animate-spin" /> : <Trash2 className="size-4" />}
        </button>
    );
}
