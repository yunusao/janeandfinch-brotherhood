import { Redis } from "@upstash/redis";

const redis = Redis.fromEnv();
const KEY = "be-tournament-schedule";

export default async function handler(req, res) {
  if (req.method === "GET") {
    const value = await redis.get(KEY);
    res.status(200).json({ value: value || null });
    return;
  }
  if (req.method === "POST") {
    const { value } = req.body || {};
    if (typeof value !== "string") {
      res.status(400).json({ error: "value must be a string" });
      return;
    }
    await redis.set(KEY, value);
    res.status(200).json({ ok: true });
    return;
  }
  res.status(405).json({ error: "Method not allowed" });
}
