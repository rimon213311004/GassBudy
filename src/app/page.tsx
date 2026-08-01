import { getSession } from "@/lib/auth";
import Navbar from "@/components/ui/Navbar";
import HeroSection from "@/components/ui/HeroSection";
import CeoMessage from "@/components/home/CeoMessage";
import ServiceBand from "@/components/home/ServiceBand";
import ProductShowcase from "@/components/home/ProductShowcase";
import Projects from "@/components/home/Projects";
import Coverage from "@/components/home/Coverage";
import ContactFaq from "@/components/home/ContactFaq";
import Brands from "@/components/home/Brands";
import CountryPresence from "@/components/home/CountryPresence";
import Footer from "@/components/home/Footer";

export default async function Home() {
  const session = await getSession();

  return (
    <>
      <Navbar session={session} />
      <main className="bg-white text-navy-900">
        <HeroSection />
        <CeoMessage />
        <ServiceBand />
        <ProductShowcase />
        <Projects />
        <Coverage />
        <ContactFaq />
        <Brands />
        <CountryPresence />
      </main>
      <Footer />
    </>
  );
}
