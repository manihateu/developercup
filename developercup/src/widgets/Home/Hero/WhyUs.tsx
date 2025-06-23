import { motion } from "framer-motion";

const features = [
  {
    title: "Индивидуальный подход",
    desc: "Каждый проект — как свой. Дорабатываем до идеала, не по шаблону.",
    icon: "🤝",
  },
  {
    title: "Прозрачный процесс",
    desc: "Всегда знаешь, на каком этапе работа. Trello, Telegram, GitHub — всё подключим.",
    icon: "🔍",
  },
  {
    title: "Полный цикл",
    desc: "От дизайна до деплоя. Не нужно искать других подрядчиков.",
    icon: "🔄",
  },
];

export default function WhyUs() {
  return (
    <section className="bg-[#0f132f] text-white py-24">
      <div className="max-w-6xl mx-auto px-4 space-y-20">
        {features.map((f, i) => (
          <motion.div
            key={i}
            className={`flex flex-col md:flex-row ${
              i % 2 === 1 ? "md:flex-row-reverse" : ""
            } items-center gap-10`}
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            transition={{ delay: i * 0.2 }}
            viewport={{ once: true }}
          >
            <div className="text-6xl">{f.icon}</div>
            <div>
              <h3 className="text-2xl font-semibold mb-2">{f.title}</h3>
              <p className="text-gray-300 max-w-md">{f.desc}</p>
            </div>
          </motion.div>
        ))}
      </div>
    </section>
  );
}
