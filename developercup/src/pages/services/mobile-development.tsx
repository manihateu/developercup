import ContactForm from "@/widgets/Home/Hero/ContactForm"
import { motion } from "framer-motion"

export default function MobileDevelopmentPage() {
  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="relative bg-gradient-to-br from-[#1e1b4b] via-[#312e81] to-[#581c87] text-white overflow-hidden"
    >
      {/* 1. Hero Section */}
      <section className="relative py-32 px-6 md:px-20 flex flex-col items-center text-center gap-8">
        <motion.h1
          initial={{ y: 40, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          transition={{ duration: 0.8 }}
          className="text-5xl md:text-6xl font-extrabold leading-tight max-w-4xl bg-gradient-to-r from-fuchsia-400 via-indigo-300 to-purple-300 text-transparent bg-clip-text"
        >
          Мобильная разработка с фокусом на результат
        </motion.h1>
        <motion.p
          initial={{ y: 40, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          transition={{ duration: 0.9, delay: 0.2 }}
          className="text-lg text-indigo-200 max-w-xl"
        >
          Проектируем, создаём и запускаем мобильные приложения с высоким качеством UX и вау-дизайном
        </motion.p>
      </section>

      {/* 2. Проблема / Чат секция */}
      <section className="py-20 px-6 md:px-20 bg-[#2e1065]/40 backdrop-blur-md relative">
        <h2 className="text-3xl md:text-4xl font-bold text-center text-white mb-12">Знакомо?</h2>
        <div className="max-w-4xl mx-auto bg-indigo-900/40 rounded-3xl p-6 md:p-10 grid gap-6 text-sm text-indigo-100 font-mono shadow-xl">
          <div className="bg-indigo-800/60 rounded-xl px-4 py-3 w-fit self-start">Клиент: Хочу приложение под Android и iOS</div>
          <div className="bg-fuchsia-700/50 rounded-xl px-4 py-3 w-fit self-end">Мы: Сделаем на React Native, будет единый код и быстрая разработка</div>
          <div className="bg-indigo-800/60 rounded-xl px-4 py-3 w-fit self-start">Клиент: Нужно подключить оплату и базу данных</div>
          <div className="bg-fuchsia-700/50 rounded-xl px-4 py-3 w-fit self-end">Мы: Подключим Stripe и Supabase / Firebase — всё будет работать быстро</div>
        </div>
      </section>

      {/* 3. Особенности с асимметрией */}
      <section className="py-28 px-6 md:px-20">
        <h2 className="text-4xl font-bold text-white mb-16 text-center">Почему мы?</h2>
        <div className="grid md:grid-cols-2 gap-10 max-w-6xl mx-auto">
          {["React Native под ключ", "UI/UX от дизайнеров с опытом", "API, базы, аналитика, метрики", "Публикация и поддержка"].map(
            (text, idx) => (
              <motion.div
                key={idx}
                initial={{ opacity: 0, y: 30 }}
                whileInView={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5, delay: idx * 0.2 }}
                viewport={{ once: true }}
                className={`rounded-3xl p-6 md:p-8 bg-gradient-to-br from-purple-800/60 to-indigo-900/60 border border-indigo-500/20 shadow-xl backdrop-blur-md ${
                  idx % 2 === 0 ? "-rotate-1" : "rotate-1"
                }`}
              >
                <h3 className="text-xl font-semibold text-white mb-2">{text}</h3>
                <p className="text-indigo-200 text-sm">
                  {"Мы подбираем стек под задачу, делаем надёжную архитектуру, не боимся сложных интеграций."}
                </p>
              </motion.div>
            )
          )}
        </div>
      </section>

      {/* 4. Как мы работаем - Timeline */}
      <section className="py-28 px-6 md:px-20 relative">
        <h2 className="text-4xl font-bold text-white mb-16 text-center">Этапы работы</h2>
        <div className="relative max-w-6xl mx-auto">
          <div className="absolute left-1/2 transform -translate-x-1/2 top-0 bottom-0 w-1 bg-gradient-to-b from-fuchsia-500 via-indigo-500 to-purple-600 rounded-full opacity-30 z-0" />
          <div className="flex flex-col gap-24 relative z-10">
            {["Заявка и бриф", "Прототип и UI/UX", "Разработка", "Тестирование и релиз"].map((step, idx) => (
              <motion.div
                key={idx}
                initial={{ opacity: 0, x: idx % 2 === 0 ? -50 : 50 }}
                whileInView={{ opacity: 1, x: 0 }}
                transition={{ duration: 0.6, delay: idx * 0.1 }}
                viewport={{ once: true }}
                className={`relative w-full md:w-1/2 px-6 py-6 rounded-2xl shadow-xl border border-fuchsia-500/20 bg-gradient-to-br ${
                  idx % 2 === 0 ? "bg-purple-900/40 self-start" : "bg-indigo-900/40 self-end"
                } backdrop-blur-md`}
              >
                <div className="flex items-center gap-4 mb-2">
                  <div className="text-3xl">{"✔️"}</div>
                  <h3 className="text-xl font-semibold text-white">{step}</h3>
                </div>
                <p className="text-sm text-indigo-200">Мы проходим этот этап с вовлечённостью и прозрачностью.</p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* 5. CTA финал */}
      <motion.section
        initial={{ opacity: 0, y: 40 }}
        whileInView={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6 }}
        className="py-24 px-6 text-center bg-gradient-to-br from-fuchsia-700/20 to-purple-800/20 border-t border-indigo-500/20"
      >
        <h2 className="text-4xl font-bold text-white mb-4">Давайте сделаем что-то крутое</h2>
        <p className="text-indigo-200 text-lg mb-6 max-w-2xl mx-auto">
          Расскажите о своём проекте, а мы предложим лучший путь к реализации. Без бюрократии, с человеческим подходом.
        </p>
      </motion.section>
      <ContactForm />
    </motion.div>
  )
}
