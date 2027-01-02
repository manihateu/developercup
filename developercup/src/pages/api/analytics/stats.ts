import type { NextApiRequest, NextApiResponse } from "next";
import { requireAuth } from "@/lib/auth";
import { getAnalyticsStats } from "@/lib/analytics-stats";

function queryNumber(value: string | string[] | undefined, fallback: number): number {
  const raw = Array.isArray(value) ? value[0] : value;
  const number = Number(raw);
  return Number.isFinite(number) ? number : fallback;
}

export default function handler(req: NextApiRequest, res: NextApiResponse) {
  if (req.method !== "GET") {
    res.setHeader("Allow", "GET");
    return res.status(405).json({ error: "Метод не поддерживается" });
  }

  const auth = requireAuth(req, res);
  if (!auth) return;

  res.setHeader("Cache-Control", "private, no-store");

  const days = queryNumber(req.query.days, 7);
  const tzOffset = queryNumber(req.query.tzOffset, 0);

  try {
    return res.status(200).json(getAnalyticsStats({ days, tzOffset }));
  } catch (error) {
    console.error("[analytics] Не удалось построить отчёт:", error);
    return res.status(500).json({ error: "Не удалось загрузить аналитику" });
  }
}
