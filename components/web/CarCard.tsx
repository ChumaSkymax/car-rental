import { Car, FuelIcon, MapIcon, User2Icon } from 'lucide-react'
import Image from 'next/image'
import { ICarProps } from '@/types'
import Link from 'next/link'

const CarCard = ({ car }: { car: ICarProps }) => {
    const isAvailable = (car: ICarProps) => {
        return car.available ? 'Available' : 'Booked';
    }
    return (
        <Link href={`/cars/${car.id}`} className='relative group hover:scale-105 transition-transform duration-300 flex items-center justify-center text-sm text-white/80 rounded-lg shadow-md max-w-80'>
            <div className='absolute inset-0 bg-gradient-to-t from-black/90 to-transparent rounded-lg' />
            <div className='absolute top-4 right-3  bg-primary/80 backdrop-blur-lg text-white text-xs font-medium px-2 py-1 rounded-md'>${car.pricePerDay}/day</div>
            <div className='absolute top-4 left-3  bg-white/10 backdrop-blur-lg text-white text-xs font-medium px-2 py-1 rounded-md'>{isAvailable(car)}</div>
            <div className='absolute bottom-2 backdrop-blur-sm w-full max-w-70 rounded-md bg-black/10 border border-white/20 py-3'>
                {/* Car details */}

                <div className='flex flex-col items-start px-4 gap-1 mb-4'>
                    <h2 className='text-bold '>{car.name.toUpperCase()}</h2>
                    <p className='text-xs text-white/80'>{car.type} | {car.year}</p>
                </div>
                <div className='flex flex-col'>
                    <div className='flex items-center justify-between gap-2 px-4 '>
                        <div className='flex items-center justify-center gap-2 '>
                            <User2Icon className='size-4' />
                            <span className='text-xs'>{car.seats} Seats</span>
                        </div>
                        <div className='flex items-center justify-center gap-2'>
                            <FuelIcon className='size-4' />
                            <span className='text-xs'   >{car.fuel}</span>
                        </div>

                    </div>
                    <div className='flex items-center justify-between gap-2 px-4 mt-1'>
                        <div className='flex items-center justify-center gap-2'>
                            <Car className='size-4' />
                            <span className='text-xs'>{car.transmission}</span>
                        </div>
                        <div className='flex items-center justify-center gap-2'>
                            <MapIcon className='size-4' />
                            <span className='text-xs'>{car.location}</span>
                        </div>
                    </div>
                </div>

            </div>
            <Image
                src={`${car.images[0]}`}
                alt={car.name}
                width={300}
                height={200}
                className='w-full h-full min-h-[300px] object-cover rounded-lg '
            />
        </Link>
    )
}

export default CarCard