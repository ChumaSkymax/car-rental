"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import {
    Calendar,
    Car,
    ImagePlus,
    Loader2,
    MapPin,
    Star,
    Users,
} from "lucide-react";
import { useEffect, useState, useTransition } from "react";
import { Controller, useForm } from "react-hook-form";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { z } from "zod";

import {
    Field,
    FieldDescription,
    FieldError,
    FieldLabel,
} from "@/components/ui/field";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from "@/components/ui/select";
import { Switch } from "@/components/ui/switch";
import { cars } from "@/constants/cars";
import { carSchema } from "@/zod/schemas";
import { uploadImages } from "@/actions/upload.actions";
import { createCar, updateCar } from "@/actions/car.actions";

type CarFormValues = z.infer<typeof carSchema>;

const carTypes = Array.from(new Set(cars.map((car) => car.type)));

const fieldShell =
    "flex items-center gap-2 rounded-lg border border-zinc-200 bg-white px-3 py-1 transition focus-within:border-primary focus-within:ring-1 focus-within:ring-primary";

const iconClassName = "size-4 shrink-0 text-zinc-400";



type Props = { car?: CarFormValues & { _id?: string } }

export default function CarForm({
    car,
}: Props) {
    const [imageFiles, setImageFiles] = useState<File[]>([]);
    const [imagePreviews, setImagePreviews] = useState<string[]>([]);
    const [isPending, startTransition] = useTransition();

    const router = useRouter();
    const isEdit = Boolean(car?._id);

    const form = useForm<CarFormValues>({
        resolver: zodResolver(carSchema),
        defaultValues: {
            name: car?.name || "",
            type: car?.type || "",
            year: car?.year || new Date().getFullYear(),
            seats: car?.seats || 5,
            fuel: car?.fuel || "",
            transmission: car?.transmission || "",
            location: car?.location || "",
            pricePerDay: car?.pricePerDay || 0,
            rating: car?.rating,
            available: car?.available ?? true,
            description: car?.description || "",
            images: car?.images ?? [],
        },
    });

    useEffect(() => {
        return () => {
            imagePreviews.forEach((previewUrl) => URL.revokeObjectURL(previewUrl));
        };
    }, [imagePreviews]);

    const onSubmit = (values: CarFormValues) => {
        startTransition(async () => {
            // Keep existing images on edit; only upload when new files are selected.
            let images = values.images;

            if (imageFiles.length > 0) {
                const uploadResults = await uploadImages(imageFiles);

                if (!uploadResults.success) {
                    toast.error("Image upload failed");
                    return;
                }

                images = uploadResults.urls;
            }

            const carData = { ...values, images };

            const response =
                isEdit && car?._id
                    ? await updateCar(car._id, carData)
                    : await createCar(carData);

            if (!response.success) {
                toast.error(response.error || "Something went wrong");
                return;
            }

            toast.success(
                isEdit ? "Car updated successfully" : "Car created successfully",
            );
            router.push("/dashboard/cars");
        });
    };

    const resetForm = () => {
        imagePreviews.forEach((previewUrl) => URL.revokeObjectURL(previewUrl));

        setImageFiles([]);
        setImagePreviews([]);
        form.reset();
    };

    return (
        <div className="overflow-hidden rounded-2xl border border-primary/10 bg-white shadow-sm shadow-primary/5">
            <div className="border-b border-primary/10 px-5 py-4 sm:px-6">
                <h2 className="text-lg font-semibold text-zinc-950">{isEdit ? "Edit Car" : "Upload Car"}</h2>
                <p className="mt-1 text-sm text-zinc-500">
                    {isEdit ? "Edit car details" : "Add the car details that customers will see while booking."}

                </p>
            </div>

            <form onSubmit={form.handleSubmit(onSubmit)} className="p-5 sm:p-6">
                <div className="grid grid-cols-1 gap-5 md:grid-cols-2">


                    <Controller
                        name="name"
                        control={form.control}
                        render={({ field, fieldState }) => (
                            <Field data-invalid={fieldState.invalid}>
                                <FieldLabel htmlFor={field.name}>Car name</FieldLabel>
                                <div className={fieldShell}>
                                    <Car className={iconClassName} />
                                    <Input
                                        {...field}
                                        id={field.name}
                                        aria-invalid={fieldState.invalid}
                                        placeholder="Toyota Alphard"
                                        className="border-0 shadow-none focus-visible:ring-0"
                                    />
                                </div>
                                <FieldError errors={[fieldState.error]} />
                            </Field>
                        )}
                    />

                    <Controller
                        name="type"
                        control={form.control}
                        render={({ field, fieldState }) => (
                            <Field data-invalid={fieldState.invalid}>
                                <FieldLabel>Car type</FieldLabel>
                                <Select value={field.value} onValueChange={field.onChange}>
                                    <SelectTrigger aria-invalid={fieldState.invalid}>
                                        <SelectValue placeholder="Select car type" />
                                    </SelectTrigger>
                                    <SelectContent>
                                        {carTypes.map((carType) => (
                                            <SelectItem key={carType} value={carType}>
                                                {carType}
                                            </SelectItem>
                                        ))}
                                    </SelectContent>
                                </Select>
                                <FieldError errors={[fieldState.error]} />
                            </Field>
                        )}
                    />

                    <Controller
                        name="location"
                        control={form.control}
                        render={({ field, fieldState }) => (
                            <Field data-invalid={fieldState.invalid}>
                                <FieldLabel htmlFor={field.name}>Location</FieldLabel>
                                <div className={fieldShell}>
                                    <MapPin className={iconClassName} />
                                    <Input
                                        {...field}
                                        id={field.name}
                                        aria-invalid={fieldState.invalid}
                                        placeholder="Nairobi"
                                        className="border-0 shadow-none focus-visible:ring-0"
                                    />
                                </div>
                                <FieldError errors={[fieldState.error]} />
                            </Field>
                        )}
                    />

                    <Controller
                        name="year"
                        control={form.control}
                        render={({ field, fieldState }) => (
                            <Field data-invalid={fieldState.invalid}>
                                <FieldLabel htmlFor={field.name}>Year</FieldLabel>
                                <div className={fieldShell}>
                                    <Calendar className={iconClassName} />
                                    <Input
                                        id={field.name}
                                        type="number"
                                        min={1886}
                                        aria-invalid={fieldState.invalid}
                                        value={field.value}
                                        onChange={(event) => field.onChange(Number(event.target.value))}
                                        className="border-0 shadow-none focus-visible:ring-0"
                                    />
                                </div>
                                <FieldError errors={[fieldState.error]} />
                            </Field>
                        )}
                    />

                    <Controller
                        name="seats"
                        control={form.control}
                        render={({ field, fieldState }) => (
                            <Field data-invalid={fieldState.invalid}>
                                <FieldLabel htmlFor={field.name}>Seats</FieldLabel>
                                <div className={fieldShell}>
                                    <Users className={iconClassName} />
                                    <Input
                                        id={field.name}
                                        type="number"
                                        min={1}
                                        max={60}
                                        aria-invalid={fieldState.invalid}
                                        value={field.value}
                                        onChange={(event) => field.onChange(Number(event.target.value))}
                                        className="border-0 shadow-none focus-visible:ring-0"
                                    />
                                </div>
                                <FieldError errors={[fieldState.error]} />
                            </Field>
                        )}
                    />

                    <Controller
                        name="fuel"
                        control={form.control}
                        render={({ field, fieldState }) => (
                            <Field data-invalid={fieldState.invalid}>
                                <FieldLabel>Fuel type</FieldLabel>
                                <Select value={field.value} onValueChange={field.onChange}>
                                    <SelectTrigger aria-invalid={fieldState.invalid}>
                                        <SelectValue placeholder="Select fuel type" />
                                    </SelectTrigger>
                                    <SelectContent>
                                        <SelectItem value="Petrol">Petrol</SelectItem>
                                        <SelectItem value="Diesel">Diesel</SelectItem>
                                        <SelectItem value="Hybrid">Hybrid</SelectItem>
                                        <SelectItem value="Electric">Electric</SelectItem>
                                    </SelectContent>
                                </Select>
                                <FieldError errors={[fieldState.error]} />
                            </Field>
                        )}
                    />

                    <Controller
                        name="transmission"
                        control={form.control}
                        render={({ field, fieldState }) => (
                            <Field data-invalid={fieldState.invalid}>
                                <FieldLabel>Transmission</FieldLabel>
                                <Select value={field.value} onValueChange={field.onChange}>
                                    <SelectTrigger aria-invalid={fieldState.invalid}>
                                        <SelectValue placeholder="Select transmission" />
                                    </SelectTrigger>
                                    <SelectContent>
                                        <SelectItem value="Automatic">Automatic</SelectItem>
                                        <SelectItem value="Manual">Manual</SelectItem>
                                    </SelectContent>
                                </Select>
                                <FieldError errors={[fieldState.error]} />
                            </Field>
                        )}
                    />

                    <Controller
                        name="pricePerDay"
                        control={form.control}
                        render={({ field, fieldState }) => (
                            <Field data-invalid={fieldState.invalid}>
                                <FieldLabel htmlFor={field.name}>Price per day</FieldLabel>
                                <div className={fieldShell}>
                                    <span className="text-sm font-semibold text-zinc-400">$</span>
                                    <Input
                                        id={field.name}
                                        type="number"
                                        min={1}
                                        aria-invalid={fieldState.invalid}
                                        value={field.value}
                                        onChange={(event) => field.onChange(Number(event.target.value))}
                                        className="border-0 shadow-none focus-visible:ring-0"
                                    />
                                </div>
                                <FieldError errors={[fieldState.error]} />
                            </Field>
                        )}
                    />

                    <Controller
                        name="rating"
                        control={form.control}
                        render={({ field, fieldState }) => (
                            <Field data-invalid={fieldState.invalid}>
                                <FieldLabel htmlFor={field.name}>Rating</FieldLabel>
                                <div className={fieldShell}>
                                    <Star className={iconClassName} />
                                    <Input
                                        id={field.name}
                                        type="number"
                                        min={0}
                                        max={5}
                                        step={0.1}
                                        aria-invalid={fieldState.invalid}
                                        value={field.value ?? ""}
                                        onChange={(event) =>
                                            field.onChange(
                                                event.target.value === ""
                                                    ? undefined
                                                    : Number(event.target.value),
                                            )
                                        }
                                        className="border-0 shadow-none focus-visible:ring-0"
                                    />
                                </div>
                                <FieldError errors={[fieldState.error]} />
                            </Field>
                        )}
                    />

                    <Controller
                        name="available"
                        control={form.control}
                        render={({ field, fieldState }) => (
                            <Field
                                data-invalid={fieldState.invalid}
                                className="rounded-lg border border-zinc-200 p-4"
                                orientation="horizontal"
                            >
                                <div className="flex-1">
                                    <FieldLabel htmlFor={field.name}>Available</FieldLabel>
                                    <FieldDescription>
                                        Turn this on when customers can book the car.
                                    </FieldDescription>
                                </div>
                                <Switch
                                    id={field.name}
                                    checked={field.value}
                                    onCheckedChange={field.onChange}
                                    aria-invalid={fieldState.invalid}
                                />
                                <FieldError errors={[fieldState.error]} />
                            </Field>
                        )}
                    />

                    <Controller
                        name="images"
                        control={form.control}
                        render={({ field, fieldState }) => (
                            <Field data-invalid={fieldState.invalid} className="md:col-span-2">
                                <FieldLabel htmlFor={field.name}>Product Images</FieldLabel>

                                <div className="flex flex-col gap-4">

                                    {/* Image Preview */}
                                    {(imagePreviews.length > 0 || field.value.length > 0) && (
                                        <div className="flex flex-wrap gap-2">
                                            {(imagePreviews.length > 0
                                                ? imagePreviews
                                                : field.value
                                            ).map((image: string, index: number) => (
                                                <div
                                                    key={index}
                                                    className="size-8 shrink-0 overflow-hidden 
                                                    rounded-lg border border-zinc-200 bg-primary/5"
                                                >
                                                    <img
                                                        src={image}
                                                        alt={`Preview ${index + 1}`}
                                                        className="h-full w-full object-cover"
                                                    />
                                                </div>
                                            ))}
                                        </div>
                                    )}

                                    {/* Input */}
                                    <div className="flex w-full items-center gap-2 rounded-lg border border-zinc-200 bg-white px-3 py-1 transition focus-within:border-primary focus-within:ring-1 focus-within:ring-primary">
                                        <ImagePlus className={iconClassName} />

                                        <Input
                                            id={field.name}
                                            type="file"
                                            accept="image/*"
                                            multiple
                                            aria-invalid={fieldState.invalid}

                                            onChange={(event) => {

                                                const files = Array.from(
                                                    event.target.files || []
                                                );

                                                // Remove old preview URLs
                                                imagePreviews.forEach((previewUrl) =>
                                                    URL.revokeObjectURL(previewUrl)
                                                );

                                                setImageFiles(files);

                                                if (!files.length) {

                                                    setImagePreviews([]);

                                                    field.onChange([]);

                                                    return;
                                                }

                                                // Create preview URLs
                                                const previewUrls = files.map(
                                                    (file) =>
                                                        URL.createObjectURL(file)
                                                );

                                                setImagePreviews(previewUrls);

                                                field.onChange(previewUrls);
                                            }}

                                            className="h-auto cursor-pointer border-0 px-0 py-2.5 shadow-none file:mr-4 file:rounded-lg file:border-0 file:bg-primary file:px-4 file:py-2 file:text-sm file:font-medium file:text-white hover:file:bg-primary/80 focus-visible:ring-0"
                                        />
                                    </div>
                                </div>

                                {/* Selected Files */}
                                {imageFiles.length > 0 && (
                                    <FieldDescription>
                                        Selected:{" "}
                                        {imageFiles.map((file) => file.name).join(", ")}
                                    </FieldDescription>
                                )}

                                <FieldError errors={[fieldState.error]} />
                            </Field>
                        )}
                    />


                    <Controller
                        name="description"
                        control={form.control}
                        render={({ field, fieldState }) => (
                            <Field data-invalid={fieldState.invalid} className="md:col-span-2">
                                <FieldLabel htmlFor={field.name}>Description</FieldLabel>
                                <textarea
                                    {...field}
                                    id={field.name}
                                    aria-invalid={fieldState.invalid}
                                    placeholder="Describe comfort, performance, and ideal use cases for this car."
                                    rows={5}
                                    className="min-h-32 w-full resize-y rounded-lg border border-zinc-200 bg-white px-3 py-2 text-sm outline-none transition placeholder:text-muted-foreground focus:border-primary focus:ring-1 focus:ring-primary"
                                />
                                <FieldError errors={[fieldState.error]} />
                            </Field>
                        )}
                    />
                </div>

                <div className="mt-6 flex flex-col-reverse gap-3 border-t border-zinc-100 pt-5 sm:flex-row sm:justify-end">
                    <Button
                        type="button"
                        variant="outline"
                        onClick={resetForm}
                        disabled={isPending}
                    >
                        Reset
                    </Button>
                    <Button
                        type="submit"
                        className="text-white"
                        disabled={isPending}
                    >
                        {isPending && <Loader2 className="size-4 animate-spin" />}
                        {isPending
                            ? "Saving..."
                            : isEdit
                                ? "Update Car"
                                : "Add Car"}
                    </Button>
                </div>
            </form>
        </div>
    );
}
