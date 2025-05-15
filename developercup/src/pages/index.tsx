import { montserrat } from "@/styles/fonts";
import { Hero } from "@/widgets/Home/Hero/Hero";

export default function Home() {
  return (
    <div className={montserrat.className + " bg-[#0E0E0E]"}>
      <Hero />
    </div>
  );
}
