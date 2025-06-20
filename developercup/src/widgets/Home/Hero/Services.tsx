import { motion } from "framer-motion";
import { useInView } from "react-intersection-observer";

const services = [
  {
    title: "Веб-разработка",
    description:
      "Создаём сайты, лендинги и веб-приложения любой сложности на Next.js, Strapi и других современных технологиях.",
    icon: "🧱",
  },
  {
    title: "UI/UX Дизайн",
    description:
      "Проектируем интерфейсы, которые не только красивы, но и удобны. Figma, анимации, адаптивность — всё на месте.",
    icon: "🎨",
  },
  {
    title: "DevOps и CI/CD",
    description:
      "Настроим деплой, обернём всё в Docker, автоматизируем с GitHub Actions и запустим на вашем сервере.",
    icon: "⚙️",
  },
];

export default function Services() {
  const { ref, inView } = useInView({ triggerOnce: true });

  return (
    <section className="bg-[#0d1034] text-white py-24 relative overflow-hidden">
      <div className="absolute top-0 left-1/2 w-[400px] h-[400px] bg-fuchsia-600 opacity-20 rounded-full blur-3xl transform -translate-x-1/2 -translate-y-1/2 pointer-events-none" />
      <div className="max-w-6xl mx-auto px-4" ref={ref}>
        <motion.h2
          initial={{ opacity: 0, y: 40 }}
          animate={inView ? { opacity: 1, y: 0 } : {}}
          transition={{ duration: 0.6 }}
          className="text-4xl md:text-5xl font-bold mb-16 text-center"
        >
          🛠️ Что мы делаем
        </motion.h2>
        <div className="grid md:grid-cols-3 gap-10">
          {services.map((service, index) => (
            <motion.div
              key={index}
              initial={{ opacity: 0, y: 30 }}
              animate={inView ? { opacity: 1, y: 0 } : {}}
              transition={{ delay: 0.2 + index * 0.2, duration: 0.5 }}
              className="bg-[#1b1e4e] p-6 rounded-2xl shadow-xl border border-white/10 backdrop-blur-md hover:scale-[1.02] transition-transform"
            >
              <div className="text-3xl mb-3">{service.icon}</div>
              <h3 className="text-xl font-semibold mb-2">{service.title}</h3>
              <p className="text-sm text-gray-300">{service.description}</p>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}
