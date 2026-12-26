<div align="center">

# Umastagram

**Fan project web sosial media bertema *Umamusume: Pretty Derby* yang terinspirasi oleh Instagram.**

<p>
  <a href="https://andrazero121.my.id">Website</a> ·
  <a href="https://github.com/AndraZero121/umastagram">Repository</a> ·
  <a href="./CHANGELOG.md">Changelog</a> ·
  <a href="./LICENSE">MIT License</a>
</p>

</div>

> [!IMPORTANT]
> **Fan Project & Mockup Lokal** — **Umastagram** adalah proyek penggemar non-komersial dan **tidak berafiliasi resmi** dengan **Cygames, Inc.** maupun **Instagram / Meta Platforms, Inc.** Seluruh karakter, gambar, video, merek dagang, dan konsep platform asli dikembalikan sepenuhnya kepada pemilik hak cipta masing-masing. Semua fitur berjalan tanpa database server (*client-side mockup* dengan `localStorage` dan state sesi browser).

| Informasi | Detail |
| :--- | :--- |
| **Pembuat** | AndraZero121 |
| **Versi** | `v0.2.0` |
| **Website** | <https://andrazero121.my.id> |
| **Repository** | <https://github.com/AndraZero121/umastagram> |
| **Copyright** | `© 2026 Umastagram, Made By AndraZero121` |
| **Lisensi Kode** | [MIT License](./LICENSE) |

---

## Fitur Utama

| Modul | Rute | Ringkasan |
| :--- | :--- | :--- |
| **Beranda** | `/` | Feed 22 postingan multi-rasio (`1:1`, `4:3`, `16:9`, `3:4`, `9:16`) dengan **shuffle algoritmik** + anti-streak, **Status/Stories** beranimasi (12 karakter), sidebar kanan (*Aktivitas Terbaru* & *Saran untuk diikuti* dinamis), serta widget **Chat** mengambang dengan lampiran foto/GIF dan balasan otomatis. |
| **UmaReels** | `/reels` | Timeline vertikal `9:16` satu layar penuh dengan urutan acak berbobot, klik langsung video dari Beranda/Profil/Jelajahi, ikon aksi menyatu di video pada mobile, tombol **Komentar** & **Caption penuh** di mobile, navigasi panah PC, dan pemutar video kustom (`VideoPlayer`). |
| **Komentar Berantai** | Modal | Tombol **Balas** di setiap komentar & balasan, thread berindentasi, toggle sembunyikan/lihat balasan, lampiran foto/GIF, serta balasan otomatis Uma berbasis konteks yang masuk ke **Aktivitas**. |
| **Modal Aktivitas** | `ActivityModal` | Riwayat lengkap dengan filter **Semua**, **Balasan**, **Komentar**, **Suka**, **Ikuti**, badge *unread*, tombol **Tandai dibaca**, dan buka langsung postingan terkait. |
| **Jelajahi** | `/explore` | Filter spesifik (urutan, format konten, rasio aspek, topik/hashtag, dan akun yang diikuti) beserta chip filter aktif. |
| **Search** | `/search` | Pencarian terhubung: top 3 akun terkait, top 3 hashtag trending, dan postingan *Baru* / *Trending* dengan menu filter berikon. |
| **Likes & Tersimpan** | `/likes`, `/saved` | Tersinkron di seluruh halaman dan tersimpan permanen di `localStorage`. |
| **Profil & Settings** | `/profile`, `/settings` | Edit foto, nama, handle, badge, bio, akun privat, link Instagram asli, dan link khusus, plus menu titik tiga akun & catatan profil. |
| **Menu Buat** | Dropdown / Modal | Modal terpisah untuk **Status**, **Postingan**, dan **UmaReels** (multi-foto *carousel*, deteksi rasio + `<>`, zoom, filter, penyesuaian manual, `@mention` & `#hashtag` inline, switch komentar/count). |
| **UI Mobile & Scroll** | Global | Header mobile ringkas (`Search` & `Aktivitas`), *bottom navigation bar* (`Beranda`, `Jelajahi`, `Buat`, `UmaReels`, `Profil`) berukuran ramah sentuh, pengunci geser samping (`overflow-x: clip`), dan *custom scrollbar* adaptif tema. |

> [!NOTE]
> Saat kunjungan pertama, modal informasi (**DisclaimerModal**) akan muncul sekali untuk menegaskan status *fan project*, kredit **Cygames, Inc.** & **Instagram / Meta Platforms, Inc.**, serta penyimpanan lokal tanpa database.

---

## Teknologi

| Kategori | Teknologi |
| :--- | :--- |
| **Core** | Vite 8 · React 19 (React Compiler) · TypeScript 6 |
| **Routing & State** | TanStack Router (file-based) · Zustand (`localStorage`) |
| **Styling & Motion** | Tailwind CSS v4 · Motion · Lucide React · Simple Icons · Sonner |
| **Tooling** | Bun · Biome |

---

## Penyimpanan Media Lokal

> Aplikasi tidak menggunakan S3/R2; seluruh aset disimpan langsung di dalam repository.

| Direktori | Fungsi | Helper |
| :--- | :--- | :--- |
| `public/media/images/` | Gambar postingan & avatar profil | `mediaImage()` |
| `public/media/videos/` | Video UmaReels (`sunbeamcheer.mp4`, `kitasanig.mp4`) | `mediaVideo()` |
| `src/assets/images/` | Aset antarmuka (logo, wordmark, ikon like & share) | Static import |

---

## Menjalankan Secara Lokal

<details>
<summary><strong>Lihat perintah instalasi, pengembangan, dan build (Bun)</strong></summary>

<br>

| Perintah | Deskripsi |
| :--- | :--- |
| `bun install` | Memasang seluruh dependensi proyek |
| `bun run dev` | Menjalankan server pengembangan di `http://localhost:3000` |
| `bun run generate-routes` | Memperbarui `src/routeTree.gen.ts` |
| `bunx biome check src/` | Memeriksa format & lint kode sumber |
| `bunx tsc --noEmit` | Memeriksa tipe TypeScript |
| `bun run build` | Membangun bundle produksi ke folder `dist/` |
| `bun run preview` | Menjalankan preview hasil build produksi |

> **Navigasi keyboard:** Gunakan <kbd>↑</kbd> / <kbd>↓</kbd> di UmaReels, <kbd>←</kbd> / <kbd>→</kbd> & <kbd>Space</kbd> di viewer Status, serta <kbd>Esc</kbd> untuk menutup modal/menu.

</details>

---

## Deploy ke Vercel

> Repository sudah menyertakan [vercel.json](./vercel.json) dan workflow CI [.github/workflows/ci.yml](./.github/workflows/ci.yml).

| Langkah | Aksi |
| :---: | :--- |
| **1** | Push repository ke <https://github.com/AndraZero121/umastagram> |
| **2** | Impor repository tersebut melalui dashboard **Vercel** |
| **3** | Vercel otomatis menjalankan `bun install --frozen-lockfile`, `bun run build`, dan menyajikan output `dist` dengan rewrite SPA |

---

## Dokumentasi & Legal

| File | Keterangan |
| :--- | :--- |
| [LICENSE](./LICENSE) | Lisensi MIT kode sumber — `Copyright (c) 2026 Umastagram, Made By AndraZero121` |
| [COPYRIGHT.md](./COPYRIGHT.md) | Pemberitahuan hak cipta fan project (**Cygames, Inc.** & **Instagram / Meta Platforms, Inc.**) |
| [CODE_OF_CONDUCT.md](./CODE_OF_CONDUCT.md) | Pedoman komunitas & etika kontribusi |
| [SECURITY.md](./SECURITY.md) | Kebijakan pelaporan kerentanan & praktik keamanan |
| [CHANGELOG.md](./CHANGELOG.md) | Riwayat perubahan tiap versi |
