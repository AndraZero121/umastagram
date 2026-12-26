# Changelog

> All notable changes to **Umastagram** (`Made By AndraZero121`) are documented here following [Keep a Changelog](https://keepachangelog.com/en/1.1.0/) and [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

---

## `v0.3.0` — 2026-12-26

<details open>
<summary><strong>v0.3.0 release summary</strong></summary>

<br>

| Type | Area | Changes |
| :--- | :--- | :--- |
| **Added** | **Multi-Language (i18n)** | Added **English (`EN`)**, **Japanese (`JA`)**, and **Indonesian (`ID`)** selector with inline SVG flags in Settings, translating navigation, posts, comments, replies, bios, statuses, notes, activity, suggested user reasons, share popover, UmaReels controls, disclaimer modal, and legal pages (`/privacy`, `/terms`, `/license`). |
| **Added** | **IP & Theme Auto-Sync** | Added read-only IP country detection (`ipapi.co` with `api.country.is` fallback and `navigator.language` fallback) when no manual language is saved in `umastagram-language`, plus automatic system theme sync (`prefers-color-scheme`) when no manual theme is saved. |
| **Added** | **Saweria Support** | Added Saweria donation badge in `README.md` and subtle creator support icon links in the sidebars and disclaimer modal. |
| **Changed** | **Create Upload Flow** | Replaced empty preview frames in `CreatePostModal` and `CreateReelsModal` with clean drag-and-drop/click dropzones; previews auto-size to native media dimensions, raised post media cap from 10 to **12 items**, and saved native video aspect ratio for UmaReels. |
| **Changed** | **Aspect-Ratio UI** | Introduced `.uma-post-frame` and `.uma-reel-frame` CSS rules with valid spaced `calc()` expressions for `1:1`, `4:3`, `3:4`, `16:9`, and `9:16`. Enlarged UmaReels to reach cleanly to the top; placed caption below video on `16:9`/`4:3` desktop and all ratios on `md` tablets to keep videos huge and clear with safe right-arrow clearance. |
| **Changed** | **UmaReels Share & Copy** | Moved the standalone `Copy` button inside `SharePopover` (`Link2` icon) and localized all popover labels, placeholders, and action buttons (`Save`/`Saved`, `Report`, `Follow`/`Following`). |
| **Changed** | **Activity Filters** | Converted `ActivityModal` category filters into compact **icon-only** circular buttons (`LayoutGrid`, `CornerDownRight`, `MessageCircle`, Umastagram Like icon, `UserPlus`) with localized accessible tooltips and counts. |
| **Changed** | **Mobile Consistency & Legal** | Standardized mobile padding, headers, tap targets, and drawer footer spacing across all routes and `DisclaimerModal`. Updated **Privacy Policy** and **Terms Of Service** to cover `umastagram-language`, `prefers-color-scheme`, IP detection, local blob-only uploads, Saweria support, and third-party rights. |
| **Fixed** | **Video Playback & Audio** | Fixed visibility-based autoplay (`IntersectionObserver`), global mute/volume persistence across videos (`useUiStore`), and seamless play/pause handoff when opening `PostCommentsModal`. |
| **Fixed** | **CI / Verify Pipeline** | Updated `.github/workflows/ci.yml` to run `bun run build` before `bunx tsc --noEmit` (for gitignored Paraglide files), ignored `src/paraglide` in `biome.json`, and resolved all 59 Biome lint/format/a11y errors across `src/`. |

</details>

---

## `v0.2.0` — 2026-12-26

<details>
<summary><strong>v0.2.0 release summary</strong></summary>

<br>

| Type | Area | Changes |
| :--- | :--- | :--- |
| **Added** | **Home Feed** | Algorithmic feed shuffle (`rankAlgorithmicFeed`) weighted by engagement, followed accounts, likes/saves, non-generic hashtag overlap, recency, and anti-streak ordering — stable during scroll while keeping new user posts on top. |
| **Added** | **Threaded Comments** | Indented threaded replies with **Reply** button, collapse/expand toggles, reply previews on the home feed, and context-aware Uma auto-replies. |
| **Added** | **Activity** | Full `ActivityModal` with category filters (*All / Replies / Comments / Likes / Follows*), unread counter, **Mark all read**, and direct jump to related posts. |
| **Added** | **Suggestions & Statuses** | Dynamic algorithm-driven *Suggested for you*; **Statuses** expanded to 12 characters with followed accounts prioritized first. |
| **Added** | **DM & Cast** | 22 posts across 21 Umamusume accounts and 7 DM conversations with in-character auto-replies. |
| **Added** | **Mobile UI & Scroll** | Compact mobile header (*Search* & *Activity*), touch-friendly bottom nav (*Home*, *Explore*, *Create*, *UmaReels*, *Profile*), mobile drawer legal & social links (**GitHub/Web**), and theme-adaptive custom scrollbars. |
| **Changed** | **UmaReels** | Renamed all **Reels** UI labels to **UmaReels** (keeping `/reels` route); removed pill overlay on Home (click media directly); Home video shows speaker control only while full slider appears in full mode. |
| **Changed** | **UmaReels Mobile** | Integrated action icons (*Like, Comment, Save, Share, Copy, Report*) onto the bottom-right of portrait videos; added mobile **Comments** modal and expandable captions; prevented Volume/Speed/Loop menu from overlapping icons. |
| **Changed** | **Mock Content** | Updated context for `post-3` (Teio & McQueen duet), `post-6` (Rice Shower & Trainer winter date), `post-8` (Kitasan voice comment), `post-11` (`"Agemasen."`), `post-12` (*Nice Nature* pun), `post-13` (Matikanetannhauser & Matikanefukukitaru), and `post-18` (Special Week comment). |
| **Changed** | **Legal & Docs** | Added **Instagram / Meta Platforms, Inc.** credit alongside **Cygames, Inc.** and `© 2026 Umastagram, Made By AndraZero121` across `LICENSE`, `COPYRIGHT.md`, `CODE_OF_CONDUCT.md`, `README.md`, `DisclaimerModal`, and legal routes (`/privacy`, `/terms`, `/license`). |
| **Fixed** | **Mobile Scroll** | Locked horizontal overflow across all pages and `/reels` (`overflow-x: clip`, `overscroll-behavior-x: none`, `min-w-0`), and hid the floating Chat trigger on mobile `/reels` while closed. |
| **Removed** | **Legacy Mock** | Removed old placeholder accounts (`reels_creator`, `photo_log`, `studio_uma`). |

</details>

---

## `v0.1.0` — 2026-12-26

<details>
<summary><strong>v0.1.0 initial release summary</strong></summary>

<br>

| Type | Area | Changes |
| :--- | :--- | :--- |
| **Added** | **Layout & Navigation** | Collapsible left sidebar with theme-adaptive transparent horseshoe logo, mobile slide drawer, and profile popover. |
| **Added** | **Media & Feed** | Animated Statuses/Stories with direct reply to chat, multi-aspect-ratio local posts, **UmaReels (`/reels`)** with local videos (`sunbeamcheer.mp4`, `kitasanig.mp4`), and custom `VideoPlayer`. |
| **Added** | **Creation** | **Create** menu (*Status*, *Post*, *UmaReels*) and profile **Notes** with multi-photo support, aspect toggle `<>`, zoom, filters, manual adjustments, `@mention`, and `#hashtag`. |
| **Added** | **Pages & Widgets** | `/explore`, `/search`, `/likes`, `/saved`, `/profile`, `/settings`, floating **Chat** widget with photo/GIF attachments, `DisclaimerModal`, and legal pages (`/privacy`, `/terms`, `/license`). |
| **Added** | **Deploy & CI** | **Vercel** config (`vercel.json`) and **GitHub Actions** workflow (`.github/workflows/ci.yml`). |

</details>
