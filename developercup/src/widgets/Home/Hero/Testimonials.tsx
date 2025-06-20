import { motion } from "framer-motion";

const testimonials = [
    {
      name: "Георгий, стартапер",
      text: "Ребята быстро поняли задачу, сделали MVP за 2 недели. Отличная коммуникация и крутой UI!",
    },
    {
      name: "Павел, CEO",
      text: "Очень понравилось, как аккуратно подошли к разработке. Все фичи работают стабильно.",
    },
  ];
  
  export default function Testimonials() {
    return (
        <section className="bg-gradient-to-br from-[#14174a] to-[#0d1034] text-white py-24 relative">
        <div className="max-w-4xl mx-auto px-4">
          <h2 className="text-4xl font-bold text-center mb-16">💬 Отзывы</h2>
          <div className="grid md:grid-cols-2 gap-8">
            {testimonials.map((t, i) => (
              <motion.blockquote
                key={i}
                className="relative bg-[#1e204d] p-6 rounded-xl border-l-4 border-fuchsia-500"
                initial={{ opacity: 0, x: -20 }}
                whileInView={{ opacity: 1, x: 0 }}
                transition={{ delay: i * 0.2 }}
                viewport={{ once: true }}
              >
                <p className="text-gray-300 italic">“{t.text}”</p>
                <footer className="mt-4 text-sm text-gray-400">— {t.name}</footer>
              </motion.blockquote>
            ))}
          </div>
        </div>
      </section>
    );
  }
  