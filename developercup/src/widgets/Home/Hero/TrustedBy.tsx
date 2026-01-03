import { motion } from "framer-motion";
import Image from "next/image";
import { useState, useEffect } from "react";

interface TrustedByLogo {
  id: number;
  name: string;
  logo: string;
  order: number;
}

export default function TrustedBy() {
  const [logos, setLogos] = useState<TrustedByLogo[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchLogos();
  }, []);

  const fetchLogos = async () => {
    try {
      const response = await fetch('/api/trusted-by');
      const data = await response.json();
      setLogos(data);
    } catch (error) {
      console.error('Ошибка при загрузке логотипов:', error);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <section className="bg-[#101342] py-12">
        <div className="max-w-6xl mx-auto px-6 text-center">
          <h2 className="text-4xl font-bold text-center text-white mb-8">
            👋 Нам доверяют
          </h2>
          <div className="text-white">Загрузка...</div>
        </div>
      </section>
    );
  }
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
          {logos.map((logo) => (
            <motion.div
              key={logo.id}
              className="flex items-center justify-center w-32 h-16"
              variants={{
                visible: { opacity: 1, scale: 1 },
                hidden: { opacity: 0, scale: 0.8 },
              }}
              transition={{ type: "spring" as const, stiffness: 100, damping: 12 }}
            >
              <Image
                src={logo.logo}
                alt={`Логотип ${logo.name}`}
                width={128}
                height={64}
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
