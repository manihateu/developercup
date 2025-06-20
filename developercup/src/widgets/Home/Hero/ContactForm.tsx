import { useState } from "react";

export default function ContactForm() {
  const [submitted, setSubmitted] = useState(false);
  const [form, setForm] = useState({
    name: "",
    email: "",
    message: "",
    topic: "project",
  });

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
  
    try {
      await fetch("/api/sendForm/", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          ...form,
        }),
      });
  
      setSubmitted(true);
    } catch (error) {
        alert("Ошибка при отправке. Попробуйте позже.");
        console.error("Telegram Error:", error);
    }
  };

  return (
    <section className="bg-[#0d1034] text-white py-24 relative">
      <div className="max-w-xl mx-auto px-4">
        <h2 className="text-4xl font-bold mb-10 text-center">📬 Напишите нам</h2>

        {submitted ? (
          <div className="text-center text-green-400 font-medium">
            Спасибо! Мы скоро с вами свяжемся ✨
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-6">
            <input
              type="text"
              name="name"
              required
              placeholder="Ваше имя"
              className="w-full bg-[#1b1e4e] text-white border border-white/10 rounded-xl px-4 py-3 focus:ring-2 focus:ring-fuchsia-600 outline-none"
              value={form.name}
              onChange={handleChange}
            />
            <input
              type="email"
              name="email"
              required
              placeholder="Email"
              className="w-full bg-[#1b1e4e] text-white border border-white/10 rounded-xl px-4 py-3 focus:ring-2 focus:ring-fuchsia-600 outline-none"
              value={form.email}
              onChange={handleChange}
            />
            <select
              name="topic"
              className="w-full bg-[#1b1e4e] text-white border border-white/10 rounded-xl px-4 py-3 focus:ring-2 focus:ring-fuchsia-600 outline-none"
              value={form.topic}
              onChange={handleChange}
            >
              <option value="project">Новый проект</option>
              <option value="consult">Консультация</option>
              <option value="other">Другое</option>
            </select>
            <textarea
              name="message"
              required
              placeholder="Сообщение"
              className="w-full bg-[#1b1e4e] text-white border border-white/10 rounded-xl px-4 py-3 h-32 resize-none focus:ring-2 focus:ring-fuchsia-600 outline-none"
              value={form.message}
              onChange={handleChange}
            />
            <button
              type="submit"
              className="bg-fuchsia-600 hover:bg-fuchsia-700 text-white w-full py-3 rounded-xl font-semibold transition"
            >
              Отправить сообщение
            </button>
          </form>
        )}
      </div>
    </section>
  );
}
