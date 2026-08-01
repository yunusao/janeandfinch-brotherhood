# Brotherhood Elite — Jane & Finch Tournament

## Deploy to Vercel

1. **Push this folder to a GitHub repo.**
   ```
   git init
   git add .
   git commit -m "Tournament bracket app"
   git branch -M main
   git remote add origin <your-repo-url>
   git push -u origin main
   ```

2. **Import the repo in Vercel.**
   Go to vercel.com → Add New → Project → pick the repo. Framework preset should
   auto-detect as Vite. Click Deploy — it'll succeed even without KV set up yet,
   but the schedule won't save until you do step 3.

3. **Add storage (this is what replaces the old in-app storage).**
   In your new Vercel project: Storage tab → Integrations / Marketplace →
   search "Redis" → install **Upstash for Redis**. Once created, connect it
   to this project — Vercel auto-adds the `UPSTASH_REDIS_REST_URL` and
   `UPSTASH_REDIS_REST_TOKEN` environment variables the code reads from.

4. **Redeploy.**
   Deployments tab → click the "···" on the latest deployment → Redeploy
   (so it picks up the new KV environment variables).

That's it — your live URL is the site, editable from your phone in coach
mode (PIN `2468`, same as before — search "COACH_PIN" in `src/App.jsx` to
change it before you deploy).

## Local development

```
npm install
vercel dev
```

(`vercel dev` — not `npm run dev` — so the `/api/schedule` route and your
linked KV store both work locally. You'll need the Vercel CLI: `npm i -g vercel`,
then `vercel link` once to connect this folder to your Vercel project.)
