import type { NextApiRequest, NextApiResponse } from "next";
import {
  allowCollectRequest,
  ingestAnalyticsEvents,
  isBotUserAgent,
} from "@/lib/analytics-server";

export const config = {
  api: {
    bodyParser: { sizeLimit: "256kb" },
  },
};

function getClientIp(req: NextApiRequest): string {
  const forwarded = req.headers["x-forwarded-for"];
  const first = Array.isArray(forwarded) ? forwarded[0] : forwarded?.split(",")[0];
  return (first || req.socket.remoteAddress || "unknown").trim();
}

export default function handler(req: NextApiRequest, res: NextApiResponse) {
  if (req.method !== "POST") {
    res.setHeader("Allow", "POST");
    return res.status(405).json({ error: "Метод не поддерживается" });
  }

  res.setHeader("Cache-Control", "no-store");

  const origin = req.headers.origin;
  if (origin) {
    try {
      if (new URL(origin).host !== req.headers.host) {
        return res.status(403).json({ error: "Запрос с чужого домена" });
      }
    } catch {
      return res.status(403).json({ error: "Некорректный Origin" });
    }
  }

  const userAgent = req.headers["user-agent"] || "";

  try {
    if (isBotUserAgent(userAgent)) {
      return res.status(204).end();
    }

    if (!allowCollectRequest(getClientIp(req))) {
      return res.status(429).json({ error: "Слишком много запросов" });
    }

    const result = ingestAnalyticsEvents(req.body, userAgent);
    return res.status(200).json({ ok: true, accepted: result.accepted });
  } catch (error) {
    console.error("[analytics] Не удалось сохранить события:", error);
    return res.status(500).json({ error: "Не удалось сохранить метрики" });
  }
}
