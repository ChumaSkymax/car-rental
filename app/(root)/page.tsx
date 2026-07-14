
import CTABanner from "@/components/web/CTABanner"
import FeaturedVehicles, { FeaturedVehiclesSkeleton } from "@/components/web/FeaturedVehicles"
import Hero from "@/components/web/hero"
import { HeroCategories } from "@/components/web/HeroCategories"
import OurCustomers from "@/components/web/OurCustomers"
import { Suspense } from "react"
const page = () => {
  return (
    <div className="">
      <Hero />
      <HeroCategories />
      <Suspense fallback={<FeaturedVehiclesSkeleton />}>
        <FeaturedVehicles />
      </Suspense>
      <OurCustomers />
      <CTABanner />
    </div>
  )
}

export default page