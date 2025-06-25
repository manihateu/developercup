import ContactForm from "@/widgets/Home/Hero/ContactForm"
import { motion } from "framer-motion"

export default function CICDPage() {
  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="relative bg-gradient-to-br from-[#1e1b4b] via-[#312e81] to-[#581c87] text-white overflow-hidden"
    >
      {/* Hero Section */}
      <section className="py-28 px-6 md:px-20 flex flex-col items-center text-center gap-6">
        <h1 className="text-3xl md:text-5xl md:text-6xl font-extrabold leading-tight bg-gradient-to-r from-fuchsia-300 via-indigo-300 to-purple-300 text-transparent bg-clip-text max-w-4xl">
          Автоматизируем CI/CD<br /> и DevOps-процессы
        </h1>
        <p className="text-lg text-indigo-200 max-w-2xl">
          Настраиваем пайплайны, деплой и мониторинг, чтобы вы не думали об инфраструктуре. Всё будет работать само.
        </p>
      </section>

      {/* Features - Оригинально */}
      <section className="py-24 px-6 md:px-20 relative">
        <h2 className="text-3xl md:text-4xl font-bold text-center mb-20 text-fuchsia-200">Что мы автоматизируем</h2>
        <div className="relative max-w-6xl mx-auto grid grid-cols-1 md:grid-cols-2 gap-16">
          {[
            {
              title: "CI-процессы",
              desc: "GitHub Actions, GitLab CI, тесты, линтеры и сборка — всё по пушу в main.",
              icon: "🛠️",
            },
            {
              title: "CD и деплой",
              desc: "Kubernetes, VPS, Docker Hub. Катим обновления без даунтайма.",
              icon: "🚀",
            },
            {
              title: "Инфраструктура",
              desc: "Docker, Reverse Proxy, Certbot, мониторинг, алерты и бэкапы.",
              icon: "🔧",
            },
            {
              title: "Наблюдаемость",
              desc: "Prometheus, Grafana, Sentry. Вы узнаете о сбоях раньше пользователей.",
              icon: "📈",
            }
          ].map((item, i) => (
            <motion.div
              key={i}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: i * 0.2 }}
              viewport={{ once: true }}
              className="bg-gradient-to-br from-purple-800/50 to-indigo-900/50 backdrop-blur-md border border-fuchsia-500/20 p-6 rounded-3xl shadow-xl relative overflow-hidden"
            >
              <div className="text-4xl mb-4">{item.icon}</div>
              <h3 className="text-xl font-semibold mb-2 text-white">{item.title}</h3>
              <p className="text-indigo-200 text-sm">{item.desc}</p>
            </motion.div>
          ))}
        </div>
      </section>

      {/* Terminal Block */}
      <section className="py-20 px-6 md:px-20 bg-indigo-950/50 backdrop-blur-md">
        <h2 className="text-3xl font-bold text-center text-fuchsia-200 mb-8">CI/CD в действии</h2>
        <div className="max-w-4xl mx-auto font-mono text-sm bg-indigo-900 text-green-400 p-6 rounded-2xl shadow-2xl border border-fuchsia-400/10">
          <p><span className="text-fuchsia-400">$</span> git push origin main</p>
          <p>🔁 Запуск CI пайплайна...</p>
          <p>✅ Тесты пройдены (22/22)</p>
          <p>📦 Сборка Docker-образа</p>
          <p>🚀 Деплой в production (k8s)...</p>
          <p>🔔 Уведомление отправлено в Telegram</p>
          <p><span className="text-fuchsia-400">✔</span> Всё работает 🎉</p>
        </div>
      </section>

      {/* CTA */}
      <motion.section
        initial={{ opacity: 0, y: 40 }}
        whileInView={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6 }}
        className="py-24 px-6 text-center bg-gradient-to-br from-fuchsia-700/20 to-purple-800/20 border-t border-indigo-500/20"
      >
        <h2 className="text-2xl md:text-4xl font-bold text-white mb-4">Автоматизировать всё</h2>
        <p className="text-indigo-200 text-lg mb-6 max-w-2xl mx-auto">
          Поможем внедрить CI/CD, деплой на любой инфраструктуре, настроить DevOps с нуля или улучшить текущие процессы.
        </p>
      </motion.section>
      <ContactForm />
    </motion.div>
  )
}
