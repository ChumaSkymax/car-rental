import Footer from "@/components/web/Footer";
import NavbarWrapper from "@/components/web/NavbarWrapper";

export default function Layout({ children }: Readonly<{ children: React.ReactNode; }>) {

    return (
        <div className="">
            <NavbarWrapper />
            <main className="pt-24">{children}</main>   {/* 96px clears the ~80px fixed navbar */}
            <Footer />
        </div>
    )
};