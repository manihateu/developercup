export default async function handler(req, res) {
    const TELEGRAM_TOKEN = "7972973646:AAGoQ-AqGJMpDBa_uUe-I494XVQgVWiimsk";
    const CHAT_ID = "951991093";
    const TG_API_URL = `https://api.telegram.org/bot${TELEGRAM_TOKEN}/sendMessage`;
    console.log("try")
    if (req.method === "POST") {
      const { name, email, topic, message } = req.body;
  
      const text = `
  📝 Новое сообщение с лендинга:
  
  Имя: ${name}
  Email: ${email}
  Тема: ${topic}
  Сообщение: ${message}
      `;
  
      try {
        const response = await fetch(TG_API_URL, {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            chat_id: CHAT_ID,
            text,
            parse_mode: "HTML",
          }),
        });
  
        if (!response.ok) {
          console.error("Ошибка Telegram API:", await response.text());
          return res.status(500).json({ error: "Ошибка при отправке сообщения" });
        }
  
        return res.status(200).json({ message: "Сообщение отправлено" });
      } catch (error) {
        console.error("Ошибка при отправке сообщения:", error);
        return res.status(500).json({ error: "Ошибка при отправке сообщения" });
      }
    } else {
      return res.status(405).json({ error: "Метод не поддерживается" });
    }
  }
  