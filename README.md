# BriefReady
From vague request to confirmed brief.

1. Install: `npm install` (Node 22.18+)
2. Copy `.env.example` to `.env.local` and set `GEMINI_API_KEY` (from Google AI Studio).
3. Run: `npm run dev`, open http://localhost:3000. Tests: `npm test`. Build: `npm run build`.
4. Create an empty GitHub repo, then: `git init && git add . && git commit -m "BriefReady" && git branch -M main && git remote add origin <repo-url> && git push -u origin main`
5. In Vercel choose Add New > Project and import the repo.
6. Add `GEMINI_API_KEY` (and optionally `GEMINI_MODEL`) under Environment Variables.
7. Deploy.
8. Open the public URL in a private window and generate, edit, save, refresh and copy a brief.

The public API route has no rate limiting, so watch your Gemini usage.

## Planned
Client reply integration, change history, PDF export.
