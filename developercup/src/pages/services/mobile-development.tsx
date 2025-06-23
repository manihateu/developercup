"use client"

import ContactForm from "@/widgets/Home/Hero/ContactForm"
import { motion } from "framer-motion"

export default function MobileDevelopmentPage() {
  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="relative bg-gradient-to-br from-indigo-900 via-purple-900 to-fuchsia-900 text-white overflow-hidden"
    >
      {/* Hero Section */}
      <div className="flex flex-col items-center justify-center text-center px-6 md:px-20 py-24 max-w-4xl mx-auto">
        <p className="text-xl text-indigo-300 mb-2">Мобильная разработка 📱</p>
        <h1 className="text-5xl font-extrabold leading-tight mb-6">
          Создаём <span className="text-fuchsia-400">удобные и красивые</span> мобильные приложения
        </h1>
        <p className="text-lg text-indigo-200 mb-8">
          От идеи до публикации в App Store и Google Play — берём на себя полный цикл мобильной разработки.
        </p>
      </div>

      {/* Services */}
      <motion.section
        initial={{ opacity: 0, y: 40 }}
        whileInView={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6 }}
        viewport={{ once: true }}
        className="relative z-10 py-16 px-6"
      >
        <h2 className="text-4xl font-bold text-center mb-12 text-fuchsia-200">Что мы предлагаем</h2>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8 max-w-6xl mx-auto">
          {[
            {
              title: "iOS и Android из одного кода",
              desc: "React Native позволяет запускать приложение на двух платформах одновременно.",
              icon: "📲",
            },
            {
              title: "Проработанный UX/UI",
              desc: "Делаем удобный, визуально сильный дизайн с акцентом на пользовательский опыт.",
              icon: "🎯",
            },
            {
              title: "Интеграции и API",
              desc: "Подключаем базы данных, авторизацию, чат, метрики и многое другое.",
              icon: "🧩",
            },
          ].map((item, i) => (
            <motion.div
              key={i}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.4, delay: i * 0.2 }}
              viewport={{ once: true }}
              className="bg-gradient-to-br from-purple-800/50 to-indigo-900/50 backdrop-blur-md border border-fuchsia-500/20 p-6 rounded-3xl shadow-xl"
            >
              <div className="text-3xl mb-3">{item.icon}</div>
              <h3 className="text-xl font-semibold mb-2 text-white">{item.title}</h3>
              <p className="text-sm text-indigo-200">{item.desc}</p>
            </motion.div>
          ))}
        </div>
      </motion.section>

      {/* Timeline */}
      <section className="relative z-10 py-20 px-6">
        <h2 className="text-4xl font-bold mb-16 text-center text-fuchsia-200">Как мы работаем</h2>
        <motion.div
          initial={{ opacity: 0, y: 50 }}
          whileInView={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
          viewport={{ once: true }}
          className="relative max-w-6xl mx-auto"
        >
          <div className="absolute left-1/2 transform -translate-x-1/2 top-0 bottom-0 w-1 bg-gradient-to-b from-fuchsia-500 via-indigo-500 to-purple-600 rounded-full opacity-30" />
          <div className="flex flex-col gap-20 relative z-10">
            {[
              {
                title: "1. Знакомство и ТЗ",
                desc: "Изучаем проект, целевую аудиторию и цели. Составляем понятное техническое задание.",
                icon: "💡",
              },
              {
                title: "2. Прототип и дизайн",
                desc: "Создаём интерактивный макет в Figma, продумываем поведение и UX.",
                icon: "🎨",
              },
              {
                title: "3. Разработка",
                desc: "Программируем логику, UI, анимации. Подключаем API и базу данных.",
                icon: "⚙️",
              },
              {
                title: "4. Тестирование и запуск",
                desc: "Проверяем всё на баги, заливаем в App Store и Google Play. Готово!",
                icon: "🚀",
              },
            ].map((step, idx) => (
              <motion.div
                key={idx}
                initial={{ opacity: 0, x: idx % 2 === 0 ? -50 : 50 }}
                whileInView={{ opacity: 1, x: 0 }}
                transition={{ duration: 0.5, delay: idx * 0.2 }}
                viewport={{ once: true }}
                className={`relative w-full md:w-1/2 px-6 py-6 rounded-2xl shadow-xl border border-fuchsia-500/20 bg-gradient-to-br ${
                  idx % 2 === 0
                    ? "bg-purple-900/40 self-start md:ml-0 md:mr-auto"
                    : "bg-indigo-900/40 self-end md:ml-auto md:mr-0"
                } backdrop-blur-md`}
              >
                <div className={`absolute ${idx % 2 == 0 ? "-right-10": "-left-10"} top-1/2 transform -translate-y-1/2 hidden md:block`}>
                  <div className="w-6 h-6 rounded-full bg-fuchsia-500 border-4 border-white shadow-lg flex items-center justify-center text-white text-sm">
                    {idx + 1}
                  </div>
                </div>

                <div className="flex items-center gap-4 mb-2">
                  <div className="text-3xl">{step.icon}</div>
                  <h3 className="text-xl font-semibold text-white">{step.title}</h3>
                </div>
                <p className="text-sm text-indigo-200">{step.desc}</p>
              </motion.div>
            ))}
          </div>
        </motion.div>
      </section>

      {/* CTA */}
      <motion.section
        initial={{ opacity: 0, y: 40 }}
        whileInView={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6 }}
        viewport={{ once: true }}
        className="py-24 px-6 text-center bg-gradient-to-br from-fuchsia-700/20 to-purple-800/20 border-t border-indigo-500/20"
      >
        <h2 className="text-4xl font-bold text-white mb-4">Хотите мобильное приложение?</h2>
        <p className="text-indigo-200 text-lg mb-6">Оставьте заявку — и мы подскажем, с чего начать.</p>
      </motion.section>
      <ContactForm />
    </motion.div>
  )
}
