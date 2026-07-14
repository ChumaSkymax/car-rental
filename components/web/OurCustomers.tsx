import { customers } from "@/constants/customers"
import { TiltCard } from "../ui/tilt-card"

const OurCustomers = () => {
    return (
        <div className="w-full max-w-7xl mx-auto px-6 md:px-12 lg:px-24 xl:px-40 py-16">
            <h2 className="text-3xl font-bold text-zinc-800">{customers.heading}</h2>
            <p className="text-zinc-500 mt-2">
                {customers.subheading}
            </p>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mt-10 p-6 rounded-lg">
                {customers.customerTypes.map((customer) => (
                    <TiltCard key={customer.id} className=" rounded-3xl border bg-card p-7 shadow-2xl">
                        <h3 className="text-xl font-semibold text-zinc-800">{customer.title}</h3>
                        <p className="text-xs text-zinc-500 mt-2">{customer.description}</p>

                        <div className="flex flex-wrap gap-2 mt-4">
                            {customer.features.map((feature, index) => (

                                <span key={index} className="bg-primary text-zinc-100 px-3 py-1 rounded-full text-xs">
                                    {feature}
                                </span>


                            ))}
                        </div>
                    </TiltCard>
                ))}
            </div>
        </div>
    )
}

export default OurCustomers