import { MapPin } from "lucide-react";
import CheckAvailablityForm from "./CheckAvailablityForm";

const Hero = () => {
    return (
        // -mt-24 cancels the layout's top padding so the hero goes full-bleed
        // behind the fixed navbar; the inner pt-32 keeps the text clear of it.
        <section className="relative -mt-24 w-full overflow-hidden bg-zinc-950 text-white">
            {/* Background car image + cinematic gradients */}
            <img
                src="/hero-img.png"
                alt=""
                className="absolute inset-0 h-full w-full object-cover"
            />
            <div className="absolute inset-0 bg-gradient-to-r from-zinc-950 via-zinc-950/80 to-zinc-950/20" />
            <div className="absolute inset-0 bg-gradient-to-t from-zinc-950 via-transparent to-zinc-950/40" />

            <div className="relative z-10 mx-auto flex min-h-screen max-w-7xl flex-col px-6 pb-10 pt-32 lg:px-8">
                {/* Headline */}
                <div className="flex flex-1 flex-col justify-center">
                    <span className="inline-flex items-center gap-2 text-sm font-medium text-zinc-300">
                        <MapPin className="size-4 text-primary" />
                        Los Angeles, USA
                    </span>

                    <h1 className="mt-4 max-w-4xl text-balance text-3xl max-sm:text-4xl font-black uppercase leading-[0.9] tracking-tight sm:text-7xl xl:text-[6.5rem]">
                        Rent anywhere
                        <br />
                        travel everywhere
                    </h1>

                    <p className="mt-6 max-w-md text-base text-zinc-300">
                        Premium cars, transparent pricing, and a booking flow that takes minutes —
                        not hours.
                    </p>
                </div>

                {/* Search card */}
                <CheckAvailablityForm />
            </div>
        </section>
    );
};

export default Hero;
