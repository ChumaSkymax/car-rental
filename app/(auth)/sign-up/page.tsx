"use client"

import { Loader2Icon, Lock, Mail, User } from "lucide-react"
import Image from "next/image"
import { useForm, Controller } from "react-hook-form"
import { Field, FieldError, FieldLabel } from "@/components/ui/field"
import { Input } from "@/components/ui/input"
import { Button } from "@/components/ui/button"
import Link from "next/link"
import z from "zod"
import { registerSchema } from "@/zod/schemas"
import { zodResolver } from "@hookform/resolvers/zod"
import { useState } from "react"
import { useRouter } from "next/navigation"
import { authClient } from "@/lib/auth-client"
import { toast } from "sonner"
import { createUser } from "@/actions/user.actions"


type SignUpFormValues = z.infer<typeof registerSchema>

export default function SignUp() {

    const [submitting, setSubmitting] = useState(false)
    const router = useRouter()



    const form = useForm<SignUpFormValues>({
        resolver: zodResolver(registerSchema),
        defaultValues: {
            name: "",
            email: "",
            password: "",
            repeatPassword: "",
        },
    })


    async function onSubmit(values: SignUpFormValues) {

        try {
            setSubmitting(true)
            const { data, error } = await authClient.signUp.email({
                name: values.name,
                email: values.email,
                password: values.password,
            })

            if (error) {
                console.error("Error signing up:", error)
                toast.error(error.message || "An error occurred during sign up.")
                setSubmitting(false)
                return;
            }
            const userId = data?.user?.id
            if (!userId) {
                toast.error("User creation failed, could not retrieve user ID")
                setSubmitting(false)
                return;
            }

            const response = await createUser({
                userId,
                name: values.name,
                email: values.email,
                phone: values.phone,
                role: "user",
            });
            if (!response.success) {
                toast.error(response.error || "Failed to create user in database")
                setSubmitting(false)
                return;
            } else {
                toast.success("Account created successfully! ")
                router.push("/")
                router.refresh()
            }


        } catch (error: unknown) {
            console.error("Unexpected error during sign up:", error)
            toast.error(error instanceof Error ? error.message : "An unexpected error occurred during sign up.")
            setSubmitting(false)

        } finally {
            setSubmitting(false)
        }

    }





    return (
        <div className=" min-h-screen flex flex-col items-center justify-center px-4">
            <div className=" w-full max-w-md  shadow-lg border border-gray-200 rounded-md p-8">
                <div className="flex flex-col items-center">
                    <Image src="/logo.png" alt="Logo" width={100} height={50} />
                    <h1 className="text-2xl font-bold text-gray-600">
                        Sign up for an account
                    </h1>
                    <p className="text-sm text-gray-600">Already have an account?
                        <span className="text-primary/80 font-medium cursor-pointer hover:underline">
                            <Link href="/sign-in">
                                Sign in
                            </Link>
                        </span></p>
                </div>
                <div className="mt-6">
                    <Button
                        type="button"
                        variant="outline"
                        className="w-full flex items-center justify-center gap-2"
                    >
                        <svg
                            xmlns="http://www.w3.org/2000/svg"
                            width="0.98em"
                            height="1em"
                            viewBox="0 0 256 262">
                            <path
                                fill="#4285f4"
                                d="M255.878 133.451c0-10.734-.871-18.567-2.756-26.69H130.55v48.448h71.947c-1.45 12.04-9.283 30.172-26.69 42.356l-.244 1.622l38.755 30.023l2.685.268c24.659-22.774 38.875-56.282 38.875-96.027"></path>
                            <path
                                fill="#34a853"
                                d="M130.55 261.1c35.248 0 64.839-11.605 86.453-31.622l-41.196-31.913c-11.024 7.688-25.82 13.055-45.257 13.055c-34.523 0-63.824-22.773-74.269-54.25l-1.531.13l-40.298 31.187l-.527 1.465C35.393 231.798 79.49 261.1 130.55 261.1"></path>
                            <path
                                fill="#fbbc05"
                                d="M56.281 156.37c-2.756-8.123-4.351-16.827-4.351-25.82c0-8.994 1.595-17.697 4.206-25.82l-.073-1.73L15.26 71.312l-1.335.635C5.077 89.644 0 109.517 0 130.55s5.077 40.905 13.925 58.602z"></path>
                            <path
                                fill="#eb4335"
                                d="M130.55 50.479c24.514 0 41.05 10.589 50.479 19.438l36.844-35.974C195.245 12.91 165.798 0 130.55 0C79.49 0 35.393 29.301 13.925 71.947l42.211 32.783c10.59-31.477 39.891-54.251 74.414-54.251"></path>
                        </svg>
                        <span>Google</span>
                    </Button>
                </div>

                <div className="my-6 grid grid-cols-[1fr_auto_1fr] items-center gap-3">
                    <hr className="border-dashed" />
                    <span className="text-muted-foreground text-xs">Or continue With</span>
                    <hr className="border-dashed" />
                </div>

                <form className="mt-2" onSubmit={form.handleSubmit(onSubmit)}>
                    <Controller
                        name="name"
                        control={form.control}
                        render={({ field, fieldState }) => (
                            <Field data-invalid={fieldState.invalid}>
                                <FieldLabel htmlFor={field.name}>Name</FieldLabel>
                                <div className="flex items-center gap-2 border rounded-lg px-3  bg-white mb-4">
                                    <User className="w-4 h-4" />
                                    <Input
                                        {...field}
                                        id={field.name}
                                        aria-invalid={fieldState.invalid}
                                        placeholder="Your Name"
                                        autoComplete="off"
                                        className="border-0 focus-visible:ring-0 focus-visible:outline-none shadow-none"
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
                                <div className="flex items-center gap-2 border rounded-lg px-3  bg-white mb-4">
                                    <Mail className="w-4 h-4" />
                                    <Input
                                        type="email"
                                        {...field}
                                        id={field.name}
                                        aria-invalid={fieldState.invalid}
                                        placeholder="you@example.com"
                                        autoComplete="email"
                                        className="border-0 focus-visible:ring-0 focus-visible:outline-none shadow-none"
                                    />
                                </div>
                                <FieldError errors={[fieldState.error]} />
                            </Field>
                        )}
                    />
                    <Controller
                        name="password"
                        control={form.control}
                        render={({ field, fieldState }) => (
                            <Field data-invalid={fieldState.invalid}>
                                <FieldLabel htmlFor={field.name}>Password</FieldLabel>
                                <div className="flex items-center gap-2 border rounded-lg px-3  bg-white">
                                    <Lock className="w-4 h-4" />
                                    <Input
                                        type="password"
                                        {...field}
                                        id={field.name}
                                        aria-invalid={fieldState.invalid}
                                        placeholder="Your password"
                                        autoComplete="current-password"
                                        className="border-0 focus-visible:ring-0 focus-visible:outline-none shadow-none "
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
                                <div className="flex items-center gap-2 border rounded-lg px-3 bg-white mt-4">
                                    <Lock className="w-4 h-4" />
                                    <Input
                                        type="password"
                                        {...field}
                                        id={field.name}
                                        aria-invalid={fieldState.invalid}
                                        placeholder="Confirm your password"
                                        autoComplete="new-password"
                                        className="border-0 focus-visible:ring-0 focus-visible:outline-none shadow-none"
                                    />
                                </div>
                                <FieldError errors={[fieldState.error]} />
                            </Field>
                        )}
                    />

                    <button
                        type="submit"
                        disabled={submitting}
                        className="mt-5 inline-flex h-11 w-full items-center 
                        justify-center gap-2 rounded-lg bg-primary cursor-pointer
                        px-4 py-2 text-sm font-semibold text-white 
                        shadow-md shadow-primary/25 transition-all hover:-translate-y-0.5 
                        hover:bg-primary/90 hover:shadow-lg hover:shadow-primary/30 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/40 focus-visible:ring-offset-2 disabled:pointer-events-none disabled:translate-y-0 disabled:opacity-70"
                    >
                        {submitting ? (
                            <>
                                <Loader2Icon className="h-4 w-4 animate-spin" aria-hidden="true" />
                                Signing Up...
                            </>
                        ) : (
                            "Sign Up"
                        )}
                    </button>
                    <p className="text-xs text-gray-500 text-center mt-4">
                        By continuing, you agree to our{" "}
                        <span className="text-primary/80 font-medium cursor-pointer hover:underline">
                            Terms of Service
                        </span>{" "}
                        and{" "}
                        <span className="text-primary/80 font-medium cursor-pointer hover:underline">
                            Privacy Policy
                        </span>
                        .
                    </p>
                </form>

            </div>

        </div>
    )
}
