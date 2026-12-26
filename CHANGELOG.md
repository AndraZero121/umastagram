# Changelog

> Seluruh perubahan penting pada **Umastagram** (`Made By AndraZero121`) dicatat di dokumen ini mengikuti [Keep a Changelog](https://keepachangelog.com/en/1.1.0/) dan [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

---

## `v0.2.0` — 2026-12-26

<details open>
<summary><strong>Ringkasan rilis v0.2.0</strong></summary>

<br>

| Tipe | Area | Perubahan |
| :--- | :--- | :--- |
| **Added** | **Beranda** | Shuffle feed algoritmik (`rankAlgorithmicFeed`) berbasis engagement, akun diikuti, like/save, kecocokan hashtag non-generik, kebaruan, dan anti-streak — stabil saat scroll dengan postingan baru user tetap di atas. |
| **Added** | **Komentar** | UI balasan berantai (*threaded replies*) dengan tombol **Balas**, indentasi thread, toggle sembunyikan/lihat balasan, preview balasan di Beranda, dan mesin balasan otomatis kontekstual para Uma. |
| **Added** | **Aktivitas** | `ActivityModal` lengkap dengan filter **Semua / Balasan / Komentar / Suka / Ikuti**, counter *unread*, **Tandai dibaca**, dan buka postingan langsung. |
| **Added** | **Rekomendasi & Status** | *Saran untuk diikuti* dinamis berbasis algoritma; **Status** diperluas ke 12 karakter dengan prioritas akun yang diikuti. |
| **Added** | **DM & Cast** | 22 postingan dari 21 akun Umamusume dan 7 percakapan DM dengan balasan otomatis in-character. |
| **Added** | **Mobile UI & Scroll** | Header mobile ringkas (`Search` & `Aktivitas`), *bottom nav* (`Beranda`, `Jelajahi`, `Buat`, `UmaReels`, `Profil`), ukuran tombol ramah sentuh (`44–48px`), tautan legal & ikon **GitHub/Web** di drawer mobile, serta *custom scrollbar* adaptif tema. |
| **Changed** | **UmaReels** | Seluruh label **Reels** diubah menjadi **UmaReels** (rute `/reels` tetap); tombol pill di Beranda dihapus (klik langsung media); kontrol video Beranda hanya tombol speaker, slider penuh hanya di mode penuh. |
| **Changed** | **UmaReels Mobile** | Ikon aksi (**Like, Komentar, Simpan, Share, Copy, Report**) menyatu di kanan bawah video; tombol **Komentar** & modal penuh ditambahkan; caption mobile diperbesar & bisa diklik untuk melihat caption lengkap; menu pengaturan **Volume/Speed/Loop** bebas dari tumpukan ikon. |
| **Changed** | **Konten Mock** | Menyesuaikan konteks `post-3` (duet Teio & McQueen), `post-6` (date musim dingin Rice Shower & Torena), `post-8` (komentar suara Kitasan), `post-11` (`"Agemasen."`), `post-12` (pun *Nice Nature*), `post-13` (nama Matikanetannhauser & Matikanefukukitaru), dan `post-18` (komentar Special Week). |
| **Changed** | **Legal & Docs** | Menambahkan kredit **Instagram / Meta Platforms, Inc.** bersama **Cygames, Inc.** serta **`© 2026 Umastagram, Made By AndraZero121`** pada `LICENSE`, `COPYRIGHT.md`, `CODE_OF_CONDUCT.md`, `README.md`, `DisclaimerModal`, dan rute `/privacy`, `/terms`, `/license`. |
| **Fixed** | **Mobile Scroll** | Mengunci geser samping (*horizontal overflow*) di semua halaman dan khusus `/reels` (`overflow-x: clip`, `overscroll-behavior-x: none`, `min-w-0`, pembatasan lebar `9:16`), serta menyembunyikan tombol Chat mengambang di mobile `/reels` saat tertutup. |
| **Removed** | **Legacy Mock** | Menghapus akun placeholder lama (`reels_creator`, `photo_log`, `studio_uma`). |

</details>

---

## `v0.1.0` — 2026-12-26

<details>
<summary><strong>Ringkasan rilis awal v0.1.0</strong></summary>

<br>

| Tipe | Area | Perubahan |
| :--- | :--- | :--- |
| **Added** | **Layout & Navigasi** | Sidebar kiri *collapsible* dengan logo tapal kuda transparan adaptif tema, drawer geser mobile, dan popover profil. |
| **Added** | **Media & Feed** | Status/Stories beranimasi dengan balas ke chat, postingan multi-rasio lokal, **UmaReels (`/reels`)** dengan video lokal (`sunbeamcheer.mp4`, `kitasanig.mp4`), dan `VideoPlayer` kustom. |
| **Added** | **Kreasi** | Menu **Buat** (`Status`, `Postingan`, `UmaReels`) dan **Catatan** profil dengan multi-foto, rasio aspek `<>`, zoom, filter, penyesuaian manual, `@mention`, dan `#hashtag`. |
| **Added** | **Halaman & Widget** | `/explore`, `/search`, `/likes`, `/saved`, `/profile`, `/settings`, widget **Chat** dengan lampiran foto/GIF, `DisclaimerModal`, dan halaman legal (`/privacy`, `/terms`, `/license`). |
| **Added** | **Deploy & CI** | Konfigurasi **Vercel** (`vercel.json`) dan workflow **GitHub Actions** (`.github/workflows/ci.yml`). |

</details>
