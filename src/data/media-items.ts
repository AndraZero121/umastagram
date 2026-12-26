import type { NavSection } from "#/stores/use-ui-store";

export type MediaKind = "image" | "video";

export interface LocalMediaItem {
	id: string;
	title: string;
	caption: string;
	author: string;
	kind: MediaKind;
	category: Exclude<NavSection, "beranda">;
	src: string;
	poster?: string;
	captionsSrc?: string;
}

/**
 * Daftar media lokal yang akan ditampilkan di feed utama.
 * Taruh file gambar di `public/media/images/` dan video di `public/media/videos/`,
 * lalu referensikan menggunakan `mediaImage("nama.webp")` atau `mediaVideo("nama.mp4")`
 * dari `#/lib/media`.
 */
export const LOCAL_MEDIA_ITEMS: LocalMediaItem[] = [];

export interface StorageSlotInfo {
	id: string;
	title: string;
	path: string;
	accessLabel: string;
	description: string;
	filter: NavSection;
	badge: string;
	snippet: string;
}

export const STORAGE_SLOTS: StorageSlotInfo[] = [
	{
		id: "media-images",
		title: "Foto & Postingan",
		path: "public/media/images/",
		accessLabel: "/media/images/nama-file.webp",
		description:
			"Tempat utama gambar feed, avatar, atau poster thumbnail sebagai pengganti S3/R2.",
		filter: "search",
		badge: "Gambar",
		snippet:
			'import { mediaImage } from "#/lib/media";\nconst src = mediaImage("post-1.webp");',
	},
	{
		id: "media-videos",
		title: "Video & Reels",
		path: "public/media/videos/",
		accessLabel: "/media/videos/nama-file.mp4",
		description:
			"File video MP4/WebM disalin langsung ke hasil build tanpa memperberat bundle JavaScript.",
		filter: "likes",
		badge: "Video",
		snippet:
			'import { mediaVideo } from "#/lib/media";\nconst src = mediaVideo("reel-1.mp4");',
	},
	{
		id: "web-assets",
		title: "Aset Web & Merek",
		path: "src/assets/images/",
		accessLabel: "#/assets/images/nama-file.png",
		description:
			"Logo tapal kuda, wordmark, ilustrasi, dan aset UI yang otomatis di-hash oleh Vite.",
		filter: "jelajahi",
		badge: "Aset UI",
		snippet: 'import icon from "#/assets/images/umastagram-icon.webp";',
	},
];
