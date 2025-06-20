import { motion } from "framer-motion";

const projects = [
  {
    title: "AI Чат для психологов",
    description:
      "Expo + Nest.js + PostgreSQL. Встроенный чат с ИИ и гибкая админка.",
    emoji: "🧠",
  },
  {
    title: "Лендинги",
    description:
      "Next.js + кастомная админка по усмотрению.",
    emoji: "🎮",
  },
  {
    title: "CMS Панель",
    description:
      "Кастомный UI на Strapi. Быстрый доступ к редактированию всего контента.",
    emoji: "📊",
  },
];

export default function Projects() {
  return (
    <section className="bg-[#101342] text-white py-24">
      <div className="max-w-7xl mx-auto px-4 grid md:grid-cols-2 gap-12 items-center">
        {/* Текстовая часть */}
        <motion.div
          initial={{ opacity: 0, x: -40 }}
          whileInView={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.6 }}
          viewport={{ once: true }}
        >
          <h2 className="text-4xl md:text-5xl font-bold mb-6">🚀 Мы уже сделали</h2>
          <p className="text-gray-300 mb-4">
            Мы не просто пишем код — мы создаём продукты. Вот несколько свежих работ:
          </p>
          {/* <ul className="space-y-3 text-gray-400 text-sm list-disc list-inside">
            <li>AI чат с нейросетевыми подсказками</li>
            <li>NFT-платформа с 3D-визуализацией</li>
            <li>Панель админа на кастомных компонентах</li>
          </ul> */}
        </motion.div>

        {/* Карточки */}
        <div className="space-y-6">
          {projects.map((p, i) => (
            <motion.div
              key={i}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.2 }}
              viewport={{ once: true }}
              className="bg-[#1b1e4e] p-6 rounded-2xl border border-white/10 shadow-md hover:shadow-lg transition"
            >
              <div className="flex items-center gap-4 mb-2">
                <div className="text-3xl">{p.emoji}</div>
                <h3 className="text-lg font-semibold">{p.title}</h3>
              </div>
              <p className="text-gray-300 text-sm">{p.description}</p>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}
