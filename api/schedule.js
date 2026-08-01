import { Redis } from "@upstash/redis";

const redis = Redis.fromEnv();
const KEY = "be-tournament-schedule";

export default async function handler(req, res) {
  if (req.method === "GET") {
    const data = await redis.get(KEY);
    res.status(200).json({ data: data || null });
    return;
  }
  if (req.method === "POST") {
    const { data } = req.body || {};
    if (!data || typeof data !== "object") {
      res.status(400).json({ error: "data must be an object" });
      return;
    }
    await redis.set(KEY, data);
    res.status(200).json({ ok: true });
    return;
  }
  res.status(405).json({ error: "Method not allowed" });
}
