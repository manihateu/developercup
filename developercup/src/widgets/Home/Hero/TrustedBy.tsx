import { motion } from "framer-motion";
import WorkWave from "@/assets/logos/logotype.png";
import RimSol from "@/assets/logos/logo.svg";
import ConCordia from "@/assets/logos/ConCordia.jpg"
import Image from "next/image";

const logos = [WorkWave, RimSol, ConCordia];

export default function TrustedBy() {
  return (
    <section className="bg-[#101342] py-12">
      <div className="max-w-6xl mx-auto px-6 text-center">
        <h2 className="text-4xl font-bold text-center text-white mb-8">
          👋 Нам доверяют
        </h2>

        <motion.div
          className="flex flex-wrap justify-center items-center gap-10"
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true, amount: 0.3 }}
          variants={{
            visible: {
              transition: {
                staggerChildren: 0.15,
              },
            },
            hidden: {},
          }}
        >
          {logos.map((src, index) => (
            <motion.div
              key={index}
              className="flex items-center justify-center w-32 h-16"
              variants={{
                visible: { opacity: 1, scale: 1 },
                hidden: { opacity: 0, scale: 0.8 },
              }}
              transition={{ type: "spring", stiffness: 100, damping: 12 }}
            >
              <Image
                src={src}
                alt={`Логотип клиента ${index + 1}`}
                className="max-h-12 object-contain sm:grayscale hover:grayscale-0 transition-all duration-300 rounded-2xl"
                loading="lazy"
              />
            </motion.div>
          ))}
        </motion.div>
      </div>
    </section>
  );
}
