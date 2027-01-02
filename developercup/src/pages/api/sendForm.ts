import type { NextApiRequest, NextApiResponse } from "next";
import { recordFormAttempt, recordFormError, recordLead } from "@/lib/analytics-server";

function safely(action: () => void, message: string): void {
  try {
    action();
  } catch (error) {
    console.error(message, error);
  }
}

export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  const TELEGRAM_TOKEN = "7972973646:AAGoQ-AqGJMpDBa_uUe-I494XVQgVWiimsk";
  const CHAT_ID = "951991093";
  const TG_API_URL = `https://api.telegram.org/bot${TELEGRAM_TOKEN}/sendMessage`;
  console.log("try");
  if (req.method === "POST") {
    const { name, email, topic, message, visitorId, sessionId, page } = req.body ?? {};
    const analyticsContext = { visitorId, sessionId, page, topic };

    safely(
      () => recordFormAttempt(analyticsContext),
      "Не удалось записать попытку отправки формы:"
    );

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
        safely(
          () => recordFormError(analyticsContext),
          "Не удалось записать ошибку отправки формы:"
        );
        return res.status(500).json({ error: "Ошибка при отправке сообщения" });
      }

      safely(
        () => recordLead({ ...analyticsContext, name, email, message }),
        "Не удалось записать заявку:"
      );

      return res.status(200).json({ message: "Сообщение отправлено" });
    } catch (error) {
      console.error("Ошибка при отправке сообщения:", error);
      safely(
        () => recordFormError(analyticsContext),
        "Не удалось записать ошибку отправки формы:"
      );
      return res.status(500).json({ error: "Ошибка при отправке сообщения" });
    }
  } else {
    return res.status(405).json({ error: "Метод не поддерживается" });
  }
}
