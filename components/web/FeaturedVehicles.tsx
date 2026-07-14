import { getAllCars } from '@/actions/car.actions'
import { ICar } from '@/types'
import CarsCard from './CarsCard'
import Link from 'next/link'
import { ArrowRight } from 'lucide-react'


const FeaturedVehicles = async () => {
    const result = await getAllCars({ limit: 3 });
    const cars: ICar[] = result.success ? result.cars : [];

    // Hide the section entirely if there are no cars (or the query failed).
    if (cars.length === 0) return null;

    return (
        <div className='w-full max-w-7xl mx-auto px-6 lg:px-8 py-16 flex flex-col gap-10'>
            <div>
                <h2 className='text-2xl sm:text-3xl font-bold tracking-tight text-zinc-900'>Featured Vehicles</h2>
                <p className='text-zinc-500 mt-2'>
                    Explore our handpicked selection of top-rated vehicles, perfect for your next adventure.
                </p>

                <div className='grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-8 mt-10'>
                    {cars.map((car) => (
                        <CarsCard key={car._id} car={car} />
                    ))}
                </div>

                <div className='flex items-center justify-center'>
                    <Link
                        href="/cars"
                        className='mt-8 inline-flex items-center gap-2 rounded-full border border-zinc-200 px-5 py-2.5 text-sm font-semibold text-zinc-700 transition hover:border-primary hover:bg-primary hover:text-white'
                    >
                        Explore All Cars
                        <ArrowRight className='size-4' />
                    </Link>
                </div>
            </div>
        </div>
    )
}

export function FeaturedVehiclesSkeleton() {
    return (
        <div className='w-full max-w-7xl mx-auto px-6 lg:px-8 py-16 flex flex-col gap-10'>
            <div>
                <div className='h-8 w-56 animate-pulse rounded bg-zinc-100' />
                <div className='mt-3 h-4 w-full max-w-md animate-pulse rounded bg-zinc-100' />

                <div className='grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-8 mt-10'>
                    {Array.from({ length: 3 }).map((_, index) => (
                        <div key={index} className='overflow-hidden rounded-2xl border border-zinc-100 bg-white shadow-sm'>
                            <div className='h-48 w-full animate-pulse bg-zinc-100' />
                            <div className='space-y-3 p-5'>
                                <div className='h-5 w-32 animate-pulse rounded bg-zinc-100' />
                                <div className='h-3 w-24 animate-pulse rounded bg-zinc-100' />
                                <div className='mt-4 flex gap-4 border-t border-zinc-100 pt-4'>
                                    <div className='h-3 w-16 animate-pulse rounded bg-zinc-100' />
                                    <div className='h-3 w-16 animate-pulse rounded bg-zinc-100' />
                                    <div className='h-3 w-16 animate-pulse rounded bg-zinc-100' />
                                </div>
                            </div>
                        </div>
                    ))}
                </div>
            </div>
        </div>
    );
}

export default FeaturedVehicles
