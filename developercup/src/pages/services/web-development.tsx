import ContactForm from "@/widgets/Home/Hero/ContactForm";
import StackDiagram from "@/widgets/Services/Stack";
import { motion } from "framer-motion";
import dynamic from "next/dynamic";

export const KeyboardModel = dynamic(
  () => import("../../widgets/Services/KeyBoardScene/KeyBoard"),
  { ssr: false },
);

export default function WebDevelopmentPage() {
  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="relative bg-gradient-to-br from-purple-950 via-indigo-900 to-purple-800 min-h-screen text-white overflow-hidden"
    >
      <div className="flex flex-col md:flex-row items-center justify-between px-6 md:px-20 py-24 gap-10">
        <div className="max-w-xl space-y-6 text-center md:text-left relative z-2 lg:static">
          <p className="text-xl text-indigo-300">Привет 👋</p>
          <h1 className="text-5xl font-extrabold leading-tight text-white">
            Мы создаём{" "}
            <span className="text-fuchsia-400">цифровые продукты</span>, которые
            выделяются
          </h1>
          <p className="text-lg text-indigo-200">
            Веб-сайты, интерфейсы, анимации и 3D — делаем технологично и с
            душой. Современные фреймворки. Эстетика в каждом пикселе.
          </p>
          
        </div>

        <div className="w-full max-w-2xl absolute z-0 lg:static">
          {/* <KeyboardModel /> */}
        </div>
      </div>
      <StackDiagram />

      {/* Hero Section */}
      <section className="relative z-10 pt-16 pb-4 px-4 text-center mt-5">
        <h1 className="text-5xl font-extrabold bg-gradient-to-r from-violet-300 via-fuchsia-400 to-indigo-300 bg-clip-text text-transparent">
          Веб-разработка под ключ
        </h1>
        <p className="mt-4 text-xl max-w-2xl mx-auto text-indigo-200">
          Сайты, лендинги, веб-приложения — быстро, красиво, адаптивно.
        </p>
      </section>

      {/* Features Section */}
      <motion.section
        initial={{ opacity: 0, y: 50 }}
        whileInView={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6 }}
        viewport={{ once: true }}
        className="relative z-10 py-4 px-4"
      >
        <div className="max-w-6xl mx-auto grid grid-cols-1 md:grid-cols-3 gap-8 text-center">
          <div className="bg-gradient-to-br from-indigo-700 to-purple-800 p-6 rounded-3xl shadow-2xl border border-purple-500/30">
            <h3 className="text-2xl font-semibold mb-2">Лендинги</h3>
            <p className="text-indigo-100">
              Одностраничные сайты с высокой конверсией и красивым дизайном.
            </p>
          </div>
          <div className="bg-gradient-to-br from-indigo-700 to-purple-800 p-6 rounded-3xl shadow-2xl border border-purple-500/30">
            <h3 className="text-2xl font-semibold mb-2">Корпоративные сайты</h3>
            <p className="text-indigo-100">
              Создаём имиджевые сайты для вашего бизнеса на современном стеке.
            </p>
          </div>
          <div className="bg-gradient-to-br from-indigo-700 to-purple-800 p-6 rounded-3xl shadow-2xl border border-purple-500/30">
            <h3 className="text-2xl font-semibold mb-2">Веб-приложения</h3>
            <p className="text-indigo-100">
              Интерактивные интерфейсы и функциональность.
            </p>
          </div>
        </div>
      </motion.section>

      {/* Process Timeline Section */}
      <section className="relative z-10 py-20 px-4">
        <div className="mx-auto text-center">
          <h2 className="text-4xl font-bold mb-16 text-fuchsia-200">
            Как мы работаем
          </h2>
          <motion.div
            initial={{ opacity: 0, y: 50 }}
            whileInView={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
            viewport={{ once: true }}
            className="relative max-w-6xl mx-auto"
          >
            {/* Линия */}
            <div className="absolute left-1/2 transform -translate-x-1/2 top-0 bottom-0 w-1 bg-gradient-to-b from-fuchsia-500 via-indigo-500 to-purple-600 rounded-full opacity-30 z-0" />

            {/* Шаги */}
            <div className="flex flex-col gap-20 relative z-10">
              {[
                {
                  title: "Бриф и обсуждение",
                  desc: "Встречаемся, обсуждаем, глубоко понимаем проект. Уточняем цели и аудиторию.",
                  icon: "📋",
                },
                {
                  title: "Дизайн и прототип",
                  desc: "Рисуем визуальный стиль и UX. Предоставляем живой макет в Figma или Tldraw.",
                  icon: "🎨",
                },
                {
                  title: "Разработка",
                  desc: "Собираем интерфейс, подключаем API, анимируем. Всё валидно, красиво и быстро.",
                  icon: "⚙️",
                },
                {
                  title: "Запуск и поддержка",
                  desc: "Выводим в прод. Подключаем метрики, SEO, консультируем и улучшаем.",
                  icon: "🚀",
                },
              ].map((step, idx) => (
                <motion.div
                  key={idx}
                  initial={{ opacity: 0, x: idx % 2 === 0 ? -50 : 50 }}
                  whileInView={{ opacity: 1, x: 0 }}
                  transition={{ duration: 0.6, delay: idx * 0.2 }}
                  viewport={{ once: true }}
                  className={`relative w-full md:w-1/2 px-6 py-6 rounded-2xl shadow-xl border border-fuchsia-500/20 bg-gradient-to-br ${
                    idx % 2 === 0
                      ? "bg-purple-900/40 self-start md:ml-0 md:mr-auto"
                      : "bg-indigo-900/40 self-end md:ml-auto md:mr-0"
                  } backdrop-blur-md`}
                >
                  <div
                    className={`absolute ${idx % 2 == 0 ? "-right-10" : "-left-10"} top-1/2 transform -translate-y-1/2 hidden md:block`}
                  >
                    <div className="w-6 h-6 rounded-full bg-fuchsia-500 border-4 border-white shadow-lg flex items-center justify-center text-white text-sm">
                      {idx + 1}
                    </div>
                  </div>

                  <div className="flex items-center gap-4 mb-2">
                    <div className="text-3xl">{step.icon}</div>
                    <h3 className="text-xl font-semibold text-white">
                      {step.title}
                    </h3>
                  </div>
                  <p className="text-sm text-indigo-200">{step.desc}</p>
                </motion.div>
              ))}
            </div>
          </motion.div>
        </div>
      </section>
      <ContactForm />
    </motion.div>
  );
}
