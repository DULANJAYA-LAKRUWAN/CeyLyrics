# CeyLyrics — Future Development & Growth Roadmap

- **Project:** CeyLyrics (`D:\OWN\CeyLyrics` · `https://github.com/DULANJAYA-LAKRUWAN/CeyLyrics`)
- **Current Baseline (Verified 2026-12-09):** Next.js 15.5.22 + React 19 + Tailwind CSS v4 + TypeScript (`0` errors, `next build` passing across all routes including `/sitemap.xml` & `/robots.txt`), 1,095+ song catalog (`collectedSongs.json`), Singlish phonetic & semantic AI search, interactive Chords & Karaoke studios (`.LRC`/`.SRT` export), Admin CMS, and FFmpeg YouTube/Shorts lyric video renderer (`scripts/video/render-lyric-video.mjs`).

---

## Phase 1: Production Database & Authentication (Weeks 1–2)
1. **PostgreSQL + `pgvector` Wiring:**
   - Migrate `src/lib/songs.ts` from JSON file reads (`collectedSongs.json`) to Prisma (`prisma/schema.prisma`) backed by PostgreSQL 16 + `pgvector` HNSW indexes.
   - Seed all 1,095+ songs and derived artists via a repeatable `prisma/seed.ts` script.
2. **Real Auth & Role-Based Admin CMS:**
   - Protect `/admin` and mutation APIs (`POST /api/songs`, moderation approve/reject, bulk CSV/JSON import) using NextAuth / Clerk or JWT sessions with `ADMIN` / `MODERATOR` / `CONTRIBUTOR` roles.
3. **Media Storage Migration (Cloudflare R2 / S3):**
   - Move `.mp3` audio tracks and cover artwork out of Git into Cloudflare R2 / S3 CDN, keeping the Git repository lightweight (`< 5 MB`).

---

## Phase 2: Search, AI & Content Automation (Weeks 3–4)
1. **Hybrid Vector + Trigram Search:**
   - Upgrade `/api/ai-search` with real embeddings + PostgreSQL `pg_trgm` fuzzy Singlish matching for sub-50ms semantic + phonetic retrieval.
2. **Automated YouTube & Shorts Lyric Video Pipeline:**
   - Batch-render 16:9 YouTube and 9:16 Shorts lyric videos from `scripts/video/render-lyric-video.mjs` using `.lrc`/`.ass` timing, custom waveform/cover-art backgrounds, and `CeyLyrics.com` watermarks.
   - Use **Shorts (15–30s)** as a copyright-safe traffic funnel linking viewers back to full lyrics & chords on `CeyLyrics.com`, and partner with indie Sinhala artists for whitelisted full lyric videos.
3. **Community Submissions & Chord Editor:**
   - Allow contributors to submit lyrics, Singlish transliterations, ChordPro charts, and `.lrc` timestamps directly into the Admin Moderation Queue.

---

## Phase 3: Deployment, SEO & Monetization (Weeks 5–6)
1. **Production Deployment & Domain:**
   - Deploy Next.js frontend + API to Vercel / Docker VPS (`NEXT_PUBLIC_SITE_URL=https://ceylyrics.com`), submit `/sitemap.xml` to Google Search Console, and verify `MusicRecording` JSON-LD rich snippets.
2. **Monetization:**
   - Integrate Google AdSense with CLS-safe ad slots on `/songs/[slug]` and `/chords`, plus affiliate links (guitars, capos, audio gear, concert tickets).

---

## Phase 4: Mobile App & Offline Stage Mode (Weeks 7–10)
1. **PWA & Offline Setlists:**
   - Add Service Worker caching so musicians can save chord sheets & lyrics offline for live acoustic/stage gigs.
2. **Expo React Native App:**
   - Build a companion Android/iOS app consuming `/api/songs`, `/api/artists`, and `/api/ai-search` with stage auto-scroll and transpose controls.
