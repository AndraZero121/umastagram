<div align="center">

<img src="./src/assets/images/umastagram-icon.webp" alt="Umastagram Logo" width="96" height="96" />

# Umastagram

**An unofficial *Umamusume: Pretty Derby* fan-made social media gallery inspired by Instagram.**

<p>
  <a href="https://andrazero121.my.id">Website</a> ·
  <a href="https://github.com/AndraZero121/umastagram">Repository</a> ·
  <a href="https://saweria.co/AndraZero121">Support (Saweria)</a> ·
  <a href="./CHANGELOG.md">Changelog</a> ·
  <a href="./LICENSE">MIT License</a>
</p>

<p>
  <a href="https://saweria.co/AndraZero121">
    <img src="https://img.shields.io/badge/Support-Saweria-faae2b?style=flat-square&logo=buymeacoffee&logoColor=121216" alt="Support on Saweria" height="20" />
  </a>
</p>

</div>

> [!IMPORTANT]
> **Fan Project & Local Mockup** — **Umastagram** is a non-commercial fan project and is **not officially affiliated** with **Cygames, Inc.** or **Instagram / Meta Platforms, Inc.** All characters, images, videos, trademarks, and original platform concepts belong strictly to their respective copyright holders. Every feature runs client-side without a backend database (`localStorage` and session memory only).

| Info | Details |
| :--- | :--- |
| **Creator** | AndraZero121 |
| **Version** | `v0.3.0` |
| **Website** | <https://andrazero121.my.id> |
| **Repository** | <https://github.com/AndraZero121/umastagram> |
| **Support / Donate** | <https://saweria.co/AndraZero121> |
| **Copyright** | `© 2026 Umastagram, Made By AndraZero121` |
| **Source License** | [MIT License](./LICENSE) |

---

## Features

| Module | Route | Summary |
| :--- | :--- | :--- |
| **Home Feed** | `/` | 22 multi-aspect-ratio posts (`1:1`, `4:3`, `16:9`, `3:4`, `9:16`) with valid CSS `calc()` framing, **algorithmic feed shuffle** with anti-streak ordering, animated **Statuses / Stories** (12 characters), right sidebar (*Recent Activity* & dynamic *Suggested for you*), and floating **Chat** widget with photo/GIF attachments and auto-replies. |
| **UmaReels** | `/reels` | Dynamic aspect-ratio reels adapting to each video's native dimensions (`9:16`, `3:4`, `1:1`, `4:3`, `16:9`), enlarged desktop framing (`16:9` caption tucked underneath on desktop and all ratios on tablets so the player stays huge & unobstructed), **visibility autoplay**, **global mute/volume sync**, seamless modal handoff, **Copy link** inside the **Share** popover, and mobile expandable captions + comments modal. |
| **Multi-Language (i18n)** | Global | **English (`EN`)**, **Japanese (`JA`)**, and **Indonesian (`ID`)** selector with crisp inline SVG flags in Settings — translates UI, posts, comments, bios, statuses, notes, activity, suggested users, share popover, and legal pages. Auto-detects default language via read-only IP lookup (`ipapi.co` / `api.country.is`, falling back to `navigator.language`) when no manual preference is saved. |
| **Threaded Comments** | Modal | Reply to any comment or nested reply, indented threads, collapse/expand replies, photo/GIF attachments, and context-aware Uma auto-replies logged directly into **Activity**. |
| **Activity Modal** | `ActivityModal` | Full activity history with sleek **icon-only filter buttons** (*All*, *Replies*, *Comments*, *Likes*, *Follows*), unread badge, **Mark all read**, and direct jump to related posts. |
| **Explore** | `/explore` | Granular filters (sort order, media type, aspect ratio, topic/hashtag, followed accounts) with active filter chips. |
| **Search** | `/search` | Connected search showing top 3 matching accounts, top 3 trending hashtags, and *New* / *Trending* posts with an icon filter menu. |
| **Likes & Saved** | `/likes`, `/saved` | Synced across all routes and persisted locally in `localStorage`. |
| **Profile & Settings** | `/profile`, `/settings` | Edit avatar, name, handle, badge, bio, privacy toggle, native Instagram link, custom link, **system theme sync (`prefers-color-scheme`)**, and language switcher, plus avatar status/note menu. |
| **Create Menu** | Dropdown / Modals | Dedicated modals for **Status**, **Post** (clean drag-and-drop/click dropzone, auto-sized preview, up to **12 media items** per post), **UmaReels** (native aspect detection), and **Note**, with zoom, filters, manual adjustments, inline `@mention` & `#hashtag`, and comment/count toggles. |
| **Mobile UI & Scroll** | Global | Consistent mobile padding, headers, touch-friendly controls, bottom navigation bar (`Home`, `Explore`, `Create`, `UmaReels`, `Profile`), mobile drawer legal/social links (GitHub, Web, Saweria), `overflow-x: clip` horizontal lock, and theme-adaptive custom scrollbars. |

> [!NOTE]
> On first visit, an informational **DisclaimerModal** confirms the fan-project status, credits **Cygames, Inc.** and **Instagram / Meta Platforms, Inc.**, and clarifies that all data stays strictly local with no backend database.

---

## Tech Stack

| Category | Stack |
| :--- | :--- |
| **Core** | Vite 8 · React 19 (React Compiler) · TypeScript 6 |
| **Routing & State** | TanStack Router (file-based) · Zustand (`localStorage`) |
| **Styling & Motion** | Tailwind CSS v4 · Motion · Lucide React · Simple Icons · Sonner |
| **Tooling** | Bun · Biome |

---

## Local Media Storage

> No external object storage (S3/R2) is used; bundled media lives directly in the repository. User-selected uploads in Create modals stay solely in temporary browser object URLs.

| Directory | Purpose | Helper |
| :--- | :--- | :--- |
| `public/media/images/` | Post images & profile avatars | `mediaImage()` |
| `public/media/videos/` | UmaReels videos (`sunbeamcheer.mp4`, `kitasanig.mp4`) | `mediaVideo()` |
| `src/assets/images/` | UI assets (logo, wordmark, like & share icons) | Static import |

---

## Running Locally

<details>
<summary><strong>View install, dev, lint, and build commands (Bun)</strong></summary>

<br>

| Command | Description |
| :--- | :--- |
| `bun install` | Install project dependencies |
| `bun run dev` | Start the dev server at `http://localhost:3000` |
| `bun run generate-routes` | Regenerate `src/routeTree.gen.ts` |
| `bunx biome check src/` | Run Biome formatting & lint checks |
| `bunx tsc --noEmit` | Run TypeScript type checking |
| `bun run build` | Build the production bundle into `dist/` |
| `bun run preview` | Preview the production build locally |

> **Keyboard shortcuts:** Use <kbd>↑</kbd> / <kbd>↓</kbd> in UmaReels, <kbd>←</kbd> / <kbd>→</kbd> & <kbd>Space</kbd> in the Status viewer, and <kbd>Esc</kbd> to close modals/menus.

</details>

---

## Deploy to Vercel

> The repository includes [vercel.json](./vercel.json) and the GitHub Actions workflow [.github/workflows/ci.yml](./.github/workflows/ci.yml).

| Step | Action |
| :---: | :--- |
| **1** | Push this repository to <https://github.com/AndraZero121/umastagram> |
| **2** | Import the repository from the **Vercel** dashboard |
| **3** | Vercel runs `bun install --frozen-lockfile`, `bun run build`, and serves `dist` with SPA rewrites |

---

## Documentation & Legal

| File | Description |
| :--- | :--- |
| [LICENSE](./LICENSE) | MIT License for source code — `Copyright (c) 2026 Umastagram, Made By AndraZero121` |
| [COPYRIGHT.md](./COPYRIGHT.md) | Fan project copyright notice (**Cygames, Inc.** & **Instagram / Meta Platforms, Inc.**) |
| [CODE_OF_CONDUCT.md](./CODE_OF_CONDUCT.md) | Community guidelines & contributor expectations |
| [SECURITY.md](./SECURITY.md) | Vulnerability reporting & security practices |
| [CHANGELOG.md](./CHANGELOG.md) | Version-by-version release history |
