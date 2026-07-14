"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { KeyRound, Mail, Phone, ShieldCheck, UserRound } from "lucide-react";
import { Controller, useForm } from "react-hook-form";
import { z } from "zod";

import { Button } from "@/components/ui/button";
import {
    Field,
    FieldDescription,
    FieldError,
    FieldLabel,
} from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from "@/components/ui/select";
import { createDashboardUserSchema, updateUserSchema } from "@/zod/schemas";
import { useRouter } from "next/navigation";
import { createDashboardUser, updateUser } from "@/actions/user.actions";
import { toast } from "sonner";


type UpdateUserFormValues = z.infer<typeof updateUserSchema>;
type CreateDashboardUserFormValues = z.infer<typeof createDashboardUserSchema>;
type UserFormValues = UpdateUserFormValues & Partial<Pick<CreateDashboardUserFormValues, "password" | "repeatPassword">>;

const userRoles = ["user", "admin"] as const;

const fieldShell =
    "flex items-center gap-2 rounded-lg border border-zinc-200 bg-white px-3 py-1 transition focus-within:border-primary focus-within:ring-1 focus-within:ring-primary";

const iconClassName = "size-4 shrink-0 text-zinc-400";

type Props = {
    user?: UpdateUserFormValues;
};

export default function UserForm({ user }: Props) {
    const isEdit = Boolean(user?._id);
    const router = useRouter();
    const formSchema = isEdit ? updateUserSchema : createDashboardUserSchema;

    const form = useForm<UserFormValues>({
        resolver: zodResolver(formSchema),
        defaultValues: {
            _id: user?._id,
            name: user?.name || "",
            email: user?.email || "",
            phone: user?.phone || "",
            role: user?.role || "user",
            password: "",
            repeatPassword: "",
        },
    });

    const onSubmit = async (values: UserFormValues) => {
        let response;

        if (isEdit && user?._id) {
            response = await updateUser(user._id, values);
        } else {
            response = await createDashboardUser(values);
        }

        if (!response.success) {
            toast.error(response.error);
            return;
        }

        toast.success(isEdit ? "User updated successfully" : "User created successfully");
        router.push("/dashboard/users");
    };

    return (
        <div className="overflow-hidden rounded-2xl border border-primary/10 bg-white shadow-sm shadow-primary/5">
            <div className="border-b border-primary/10 px-5 py-4 sm:px-6">
                <h2 className="text-lg font-semibold text-zinc-950">
                    {isEdit ? "Edit User" : "Add User"}
                </h2>
                <p className="mt-1 text-sm text-zinc-500">
                    {isEdit ? "Update account details and access level." : "Create a dashboard user with contact details and role access."}
                </p>
            </div>

            <form onSubmit={form.handleSubmit(onSubmit)} className="p-5 sm:p-6">
                <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
                    <Controller
                        name="name"
                        control={form.control}
                        render={({ field, fieldState }) => (
                            <Field data-invalid={fieldState.invalid}>
                                <FieldLabel htmlFor={field.name}>Full name</FieldLabel>
                                <div className={fieldShell}>
                                    <UserRound className={iconClassName} />
                                    <Input
                                        {...field}
                                        id={field.name}
                                        aria-invalid={fieldState.invalid}
                                        placeholder="Godbless Chuma"
                                        className="border-0 shadow-none focus-visible:ring-0"
                                    />
                                </div>
                                <FieldError errors={[fieldState.error]} />
                            </Field>
                        )}
                    />

                    <Controller
                        name="email"
                        control={form.control}
                        render={({ field, fieldState }) => (
                            <Field data-invalid={fieldState.invalid}>
                                <FieldLabel htmlFor={field.name}>Email</FieldLabel>
                                <div className={fieldShell}>
                                    <Mail className={iconClassName} />
                                    <Input
                                        {...field}
                                        id={field.name}
                                        type="email"
                                        aria-invalid={fieldState.invalid}
                                        placeholder="chuma@gmail.com"
                                        className="border-0 shadow-none focus-visible:ring-0"
                                    />
                                </div>
                                <FieldError errors={[fieldState.error]} />
                            </Field>
                        )}
                    />

                    <Controller
                        name="phone"
                        control={form.control}
                        render={({ field, fieldState }) => (
                            <Field data-invalid={fieldState.invalid}>
                                <FieldLabel htmlFor={field.name}>Phone</FieldLabel>
                                <div className={fieldShell}>
                                    <Phone className={iconClassName} />
                                    <Input
                                        {...field}
                                        id={field.name}
                                        type="tel"
                                        aria-invalid={fieldState.invalid}
                                        placeholder="+255712345678"
                                        className="border-0 shadow-none focus-visible:ring-0"
                                    />
                                </div>
                                <FieldError errors={[fieldState.error]} />
                            </Field>
                        )}
                    />

                    <Controller
                        name="role"
                        control={form.control}
                        render={({ field, fieldState }) => (
                            <Field data-invalid={fieldState.invalid}>
                                <FieldLabel>User role</FieldLabel>
                                <Select value={field.value} onValueChange={field.onChange}>
                                    <SelectTrigger aria-invalid={fieldState.invalid}>
                                        <SelectValue placeholder="Select role" />
                                    </SelectTrigger>
                                    <SelectContent>
                                        {userRoles.map((role) => (
                                            <SelectItem key={role} value={role}>
                                                <span className="capitalize">{role}</span>
                                            </SelectItem>
                                        ))}
                                    </SelectContent>
                                </Select>
                                <FieldDescription className="flex items-center gap-1.5">
                                    <ShieldCheck className="size-3.5 text-zinc-400" />
                                    Admin users can manage dashboard records.
                                </FieldDescription>
                                <FieldError errors={[fieldState.error]} />
                            </Field>
                        )}
                    />
                </div>

                {!isEdit && (
                    <div className="mt-6 border-t border-zinc-100 pt-5">
                        <div className="mb-4 flex items-center gap-2">
                            <KeyRound className="size-4 text-zinc-400" />
                            <h3 className="text-sm font-semibold text-zinc-950">Password</h3>
                        </div>

                        <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
                            <Controller
                                name="password"
                                control={form.control}
                                render={({ field, fieldState }) => (
                                    <Field data-invalid={fieldState.invalid}>
                                        <FieldLabel htmlFor={field.name}>Password</FieldLabel>
                                        <div className={fieldShell}>
                                            <KeyRound className={iconClassName} />
                                            <Input
                                                {...field}
                                                id={field.name}
                                                type="password"
                                                aria-invalid={fieldState.invalid}
                                                placeholder="Create a password"
                                                autoComplete="new-password"
                                                className="border-0 shadow-none focus-visible:ring-0"
                                            />
                                        </div>
                                        <FieldError errors={[fieldState.error]} />
                                    </Field>
                                )}
                            />

                            <Controller
                                name="repeatPassword"
                                control={form.control}
                                render={({ field, fieldState }) => (
                                    <Field data-invalid={fieldState.invalid}>
                                        <FieldLabel htmlFor={field.name}>Confirm Password</FieldLabel>
                                        <div className={fieldShell}>
                                            <KeyRound className={iconClassName} />
                                            <Input
                                                {...field}
                                                id={field.name}
                                                type="password"
                                                aria-invalid={fieldState.invalid}
                                                placeholder="Confirm password"
                                                autoComplete="new-password"
                                                className="border-0 shadow-none focus-visible:ring-0"
                                            />
                                        </div>
                                        <FieldError errors={[fieldState.error]} />
                                    </Field>
                                )}
                            />
                        </div>
                    </div>
                )}

                <div className="mt-6 flex flex-col-reverse gap-3 border-t border-zinc-100 pt-5 sm:flex-row sm:justify-end">
                    <Button
                        type="button"
                        variant="outline"
                        onClick={() => form.reset()}
                    >
                        Reset
                    </Button>
                    <Button type="submit" className="text-white" disabled={form.formState.isSubmitting}>
                        {isEdit ? "Update User" : "Add User"}
                    </Button>
                </div>
            </form>
        </div>
    );
}
