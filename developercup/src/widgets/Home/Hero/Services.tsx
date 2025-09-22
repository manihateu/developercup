import { motion, AnimatePresence } from "framer-motion";
import { useInView } from "react-intersection-observer";
import { useState } from "react";

const services = [
  {
    title: "Веб-разработка",
    description:
      "Создаём сайты, лендинги и веб-приложения любой сложности на современных технологиях. Фронтенд - React/Next.js, бэкенд - Nest.js/FastAPI",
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
      "Настроим деплой, обернём всё в Docker, автоматизируем выгрузку кода и запустим на вашем сервере.",
    icon: "⚙️",
  },
  {
    title: "Написание ботов",
    description:
      "Напишем бота любой сложности с базой данных и клевыми фишками.",
    icon: "🤖",
  },
  {
    title: "Мобильные приложения",
    description:
      "Напишем современное кроссплатформенное приложение (PWA) как на чистом React Native, так и на Expo.",
    icon: "📱",
  },
];

export default function Services() {
  const { ref, inView } = useInView({ triggerOnce: true });
  const [selected, setSelected] = useState(null);

  return (
    <section className="bg-[#0d1034] text-white py-24 relative -mt-3 rounded-t-3xl overflow-visible">
      <div className="absolute top-0 left-1/2 w-full md:w-[400px] h-[400px] bg-fuchsia-600 opacity-20 rounded-full blur-3xl transform -translate-x-1/2 -translate-y-1/2 pointer-events-none" />
      <div className="max-w-6xl mx-auto px-4" ref={ref}>
        <motion.h2
          initial={{ opacity: 0, y: 40 }}
          animate={inView ? { opacity: 1, y: 0 } : {}}
          transition={{ duration: 0.6 }}
          className="text-4xl md:text-5xl font-bold mb-16 text-center"
        >
          🛠️ Что мы делаем
        </motion.h2>

        <div className="grid md:grid-cols-3 gap-10 relative z-10">
          {services.map((service, index) => (
            <motion.div
              key={index}
              initial={{ opacity: 0, y: 30 }}
              animate={inView ? { opacity: 1, y: 20 } : {}}
              transition={{ delay: 0.2, duration: 0.3 }}
              className="bg-[#1b1e4e] p-6 rounded-2xl shadow-xl border border-white/10 backdrop-blur-md cursor-pointer"
              onClick={() => setSelected(index)}
              whileHover={{ scale: 1.02 }}
              layoutId={`card-container-${index}`}
            >
              <motion.div
                layoutId={`card-icon-${index}`}
                className="text-3xl mb-3"
              >
                {service.icon}
              </motion.div>
              <motion.h3
                layoutId={`card-title-${index}`}
                className="text-xl font-semibold mb-2"
              >
                {service.title}
              </motion.h3>
              <p className="text-sm text-gray-300 line-clamp-3">
                {service.description}
              </p>
            </motion.div>
          ))}
        </div>

        <AnimatePresence>
          {selected !== null && (
            <>
              {/* Фон затемнения */}
              <motion.div
                className="fixed inset-0 bg-black bg-opacity-70 z-30"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                onClick={() => setSelected(null)}
              />

              {/* Модальное окно */}
              <motion.div
                className="fixed top-1/2 left-1/2 -translate-1/2 max-w-xl w-[90vw] bg-[#1b1e4e] rounded-3xl shadow-2xl p-8 z-40 text-white"
                layoutId={`card-container-${selected}`}
                initial={{ opacity: 0, scale: 0.8 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.8 }}
                transition={{ duration: 0.4 }}
              >
                <motion.div
                  layoutId={`card-icon-${selected}`}
                  className="text-5xl mb-6"
                >
                  {services[selected].icon}
                </motion.div>
                <motion.h3
                  layoutId={`card-title-${selected}`}
                  className="text-3xl font-bold mb-4"
                >
                  {services[selected].title}
                </motion.h3>
                <p className="text-lg text-gray-300">
                  {services[selected].description}
                </p>

                <button
                  onClick={() => setSelected(null)}
                  className="mt-8 px-5 py-2 bg-fuchsia-600 rounded-full hover:bg-fuchsia-700 transition"
                >
                  Закрыть
                </button>
              </motion.div>
            </>
          )}
        </AnimatePresence>
      </div>
    </section>
  );
}
