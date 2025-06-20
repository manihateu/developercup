import { montserrat } from "@/styles/fonts";
import ContactForm from "@/widgets/Home/Hero/ContactForm";
import { Hero } from "@/widgets/Home/Hero/Hero";
import Projects from "@/widgets/Home/Hero/Projects";
import Services from "@/widgets/Home/Hero/Services";
import Testimonials from "@/widgets/Home/Hero/Testimonials";
import TrustedBy from "@/widgets/Home/Hero/TrustedBy";
import WhyUs from "@/widgets/Home/Hero/WhyUs";

export default function Home() {
  return (
    <div className={montserrat.className + " bg-[#0E0E0E]"}>
      <Hero />
      <Services />
      <Projects />
      <WhyUs />
      <TrustedBy />
      <Testimonials />
      <ContactForm />
    </div>
  );
}
