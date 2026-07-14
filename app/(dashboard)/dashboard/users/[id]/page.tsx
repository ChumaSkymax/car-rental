import UserForm from "@/components/web/dashboard/UserForm";
import { getUserById } from "@/actions/user.actions";
import { notFound } from "next/navigation";

type Props = {
    params: Promise<{ id: string }>;
};

export default async function Page({ params }: Props) {
    const { id } = await params;
    const result = await getUserById(id);

    if (!result.success) {
        notFound();
    }

    return <UserForm user={result.user} />;
}
