import { getCarById } from "@/actions/car.actions";
import CarForm from "@/components/web/dashboard/CarForm";
import { cars } from "@/constants/cars";
import { notFound } from "next/dist/client/components/navigation";


type Props = {
    params: Promise<{ id: string }>;
};

export default async function Page({ params }: Props) {


    const { id } = await params
    const result = await getCarById(id)

    if (!result.success) {
        notFound()
    }


    return (
        <CarForm car={result?.car} />
    )
}