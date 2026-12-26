export type AppLanguage = "id" | "en" | "ja";

export const LANGUAGE_STORAGE_KEY = "umastagram-language";

export interface LanguageOption {
	id: AppLanguage;
	code: string;
	nativeName: string;
	localizedNames: Record<AppLanguage, string>;
}

export const LANGUAGE_OPTIONS: LanguageOption[] = [
	{
		id: "en",
		code: "EN",
		nativeName: "English",
		localizedNames: {
			id: "Inggris",
			en: "English",
			ja: "英語",
		},
	},
	{
		id: "ja",
		code: "JA",
		nativeName: "日本語",
		localizedNames: {
			id: "Jepang",
			en: "Japanese",
			ja: "日本語",
		},
	},
	{
		id: "id",
		code: "ID",
		nativeName: "Bahasa Indonesia",
		localizedNames: {
			id: "Indonesia",
			en: "Indonesian",
			ja: "インドネシア語",
		},
	},
];

export function isAppLanguage(value: unknown): value is AppLanguage {
	return value === "id" || value === "en" || value === "ja";
}

export function hasSavedLanguage(): boolean {
	if (typeof window === "undefined") {
		return false;
	}
	try {
		return isAppLanguage(localStorage.getItem(LANGUAGE_STORAGE_KEY));
	} catch {
		return false;
	}
}

export function mapCountryCodeToLanguage(
	countryCode: string | null | undefined,
): AppLanguage {
	const normalized = (countryCode ?? "").trim().toUpperCase();
	if (normalized === "ID") return "id";
	if (normalized === "JP") return "ja";
	return "en";
}

function readBrowserFallbackLanguage(): AppLanguage {
	if (typeof navigator === "undefined") {
		return "en";
	}
	const navLang = (navigator.language || "").toLowerCase();
	if (navLang.startsWith("id")) return "id";
	if (navLang.startsWith("ja")) return "ja";
	return "en";
}

export async function detectLanguageByIp(): Promise<AppLanguage> {
	const fetchWithTimeout = async (url: string): Promise<Response> => {
		const controller = new AbortController();
		const timer = window.setTimeout(() => controller.abort(), 3500);
		try {
			return await fetch(url, {
				signal: controller.signal,
				headers: { Accept: "text/plain, application/json" },
			});
		} finally {
			window.clearTimeout(timer);
		}
	};

	try {
		const res = await fetchWithTimeout("https://ipapi.co/country/");
		if (res.ok) {
			const code = (await res.text()).trim();
			if (/^[A-Za-z]{2}$/.test(code)) {
				return mapCountryCodeToLanguage(code);
			}
		}
	} catch {
		// Lanjut ke fallback layanan IP kedua.
	}

	try {
		const res = await fetchWithTimeout("https://api.country.is/");
		if (res.ok) {
			const data: unknown = await res.json();
			if (
				typeof data === "object" &&
				data !== null &&
				"country" in data &&
				typeof (data as { country?: unknown }).country === "string"
			) {
				return mapCountryCodeToLanguage((data as { country: string }).country);
			}
		}
	} catch {
		// Lanjut ke fallback bahasa browser.
	}

	return readBrowserFallbackLanguage();
}

export function readInitialLanguage(): AppLanguage {
	if (typeof window === "undefined") {
		return "en";
	}
	try {
		const saved = localStorage.getItem(LANGUAGE_STORAGE_KEY);
		if (isAppLanguage(saved)) {
			return saved;
		}
	} catch {
		// Abaikan jika penyimpanan lokal dibatasi browser.
	}
	return readBrowserFallbackLanguage();
}

export function applyLanguage(language: AppLanguage) {
	if (typeof document !== "undefined") {
		document.documentElement.lang = language;
	}
	try {
		localStorage.setItem(LANGUAGE_STORAGE_KEY, language);
	} catch {
		// Abaikan jika penyimpanan lokal dibatasi browser.
	}
}

export interface NavCopy {
	beranda: string;
	jelajahi: string;
	reels: string;
	search: string;
	likes: string;
	tersimpan: string;
	buat: string;
	status: string;
	post: string;
	profil: string;
	settings: string;
	lightMode: string;
	darkMode: string;
	openSidebar: string;
	closeSidebar: string;
}

export const NAV_COPY: Record<AppLanguage, NavCopy> = {
	id: {
		beranda: "Beranda",
		jelajahi: "Jelajahi",
		reels: "UmaReels",
		search: "Search",
		likes: "Likes",
		tersimpan: "Tersimpan",
		buat: "Buat",
		status: "Status",
		post: "Postingan",
		profil: "Profil",
		settings: "Settings",
		lightMode: "Mode terang",
		darkMode: "Mode gelap",
		openSidebar: "Buka sidebar",
		closeSidebar: "Tutup sidebar",
	},
	en: {
		beranda: "Home",
		jelajahi: "Explore",
		reels: "UmaReels",
		search: "Search",
		likes: "Likes",
		tersimpan: "Saved",
		buat: "Create",
		status: "Status",
		post: "Post",
		profil: "Profile",
		settings: "Settings",
		lightMode: "Light mode",
		darkMode: "Dark mode",
		openSidebar: "Expand sidebar",
		closeSidebar: "Collapse sidebar",
	},
	ja: {
		beranda: "ホーム",
		jelajahi: "発見",
		reels: "UmaReels",
		search: "検索",
		likes: "いいね",
		tersimpan: "保存済み",
		buat: "作成",
		status: "ステータス",
		post: "投稿",
		profil: "プロフィール",
		settings: "設定",
		lightMode: "ライトモード",
		darkMode: "ダークモード",
		openSidebar: "サイドバーを開く",
		closeSidebar: "サイドバーを閉じる",
	},
};

export interface SettingsCopy {
	title: string;
	subtitle: string;
	editProfileTitle: string;
	editProfileDesc: string;
	viewProfile: string;
	changePhoto: string;
	resetPhoto: string;
	photoAlt: string;
	displayName: string;
	handle: string;
	badgeLabel: string;
	optional: string;
	bio: string;
	bioPlaceholder: string;
	profileLinksTitle: string;
	profileLinksDesc: string;
	instagramLabel: string;
	instagramPlaceholder: string;
	instagramPreviewPrefix: string;
	instagramInvalid: string;
	customLinkLabel: string;
	customLinkLabelPlaceholder: string;
	customLinkUrl: string;
	cancel: string;
	saveChanges: string;
	appearanceTitle: string;
	languageTitle: string;
	languageDesc: string;
	languageChangedToast: string;
	themeTitle: string;
	themeDescDark: string;
	themeDescLight: string;
	lightMode: string;
	darkMode: string;
	privateTitle: string;
	privateDesc: string;
	privateOnToast: string;
	privateOffToast: string;
	autoPlayStatusTitle: string;
	autoPlayStatusDesc: string;
	autoPlayOnToast: string;
	autoPlayOffToast: string;
	active: string;
	inactive: string;
	legalTitle: string;
	localDataTitle: string;
	localDataDesc: string;
	resetMockup: string;
	resetMockupToast: string;
	toastInvalidImage: string;
	toastImageTooBig: string;
	toastReadError: string;
	toastEmptyName: string;
	toastEmptyHandle: string;
	toastInvalidCustomUrl: string;
	toastInvalidInstagram: string;
	toastProfileSaved: string;
}

export const SETTINGS_COPY: Record<AppLanguage, SettingsCopy> = {
	id: {
		title: "Settings",
		subtitle: "Ubah profil, tautan, tampilan, dan preferensi lokal Umastagram.",
		editProfileTitle: "Edit Profil",
		editProfileDesc:
			"Perubahan langsung diterapkan di sidebar, profil, dan komentar.",
		viewProfile: "Lihat profil",
		changePhoto: "Ganti foto",
		resetPhoto: "Reset foto",
		photoAlt: "Foto profil",
		displayName: "Nama tampilan",
		handle: "Handle",
		badgeLabel: "Label / Peran",
		optional: "(opsional)",
		bio: "Deskripsi / Bio",
		bioPlaceholder: "Ceritakan sedikit tentang dirimu...",
		profileLinksTitle: "Tautan Profil",
		profileLinksDesc: "Ditampilkan di bawah deskripsi pada halaman profilmu.",
		instagramLabel: "Link Instagram asli",
		instagramPlaceholder: "@username atau https://instagram.com/username",
		instagramPreviewPrefix: "Akan mengarah ke",
		instagramInvalid:
			"Format tidak valid. Gunakan @username atau tautan instagram.com.",
		customLinkLabel: "Label link khusus",
		customLinkLabelPlaceholder: "Portofolio",
		customLinkUrl: "URL link khusus",
		cancel: "Batal",
		saveChanges: "Simpan perubahan",
		appearanceTitle: "Tampilan & Preferensi",
		languageTitle: "Bahasa",
		languageDesc:
			"Pilih bahasa tampilan navigasi, pengaturan, caption, komentar, dan bio.",
		languageChangedToast: "Bahasa diubah ke Bahasa Indonesia.",
		themeTitle: "Tema aplikasi",
		themeDescDark: "Saat ini memakai mode gelap.",
		themeDescLight: "Saat ini memakai mode terang.",
		lightMode: "Mode terang",
		darkMode: "Mode gelap",
		privateTitle: "Akun privat",
		privateDesc: "Tampilkan indikator gembok privat di samping namamu.",
		privateOnToast: "Akun diatur ke mode privat (mockup).",
		privateOffToast: "Akun diatur ke mode publik (mockup).",
		autoPlayStatusTitle: "Putar otomatis status",
		autoPlayStatusDesc: "Otomatis lanjut ke status berikutnya setelah 6 detik.",
		autoPlayOnToast: "Putar otomatis status diaktifkan.",
		autoPlayOffToast: "Putar otomatis status dijeda secara default.",
		active: "Aktif",
		inactive: "Nonaktif",
		legalTitle: "Tentang & Legal",
		localDataTitle: "Data Lokal",
		localDataDesc:
			"Kembalikan profil, suka, simpan, follow, dan percakapan chat mockup ke kondisi awal.",
		resetMockup: "Reset mockup",
		resetMockupToast: "Data mockup direset ke kondisi awal.",
		toastInvalidImage: "Pilih file gambar (JPG, PNG, WebP, atau GIF).",
		toastImageTooBig: "Ukuran foto maksimal 1,5 MB agar bisa disimpan lokal.",
		toastReadError: "Gagal membaca file foto.",
		toastEmptyName: "Nama tampilan tidak boleh kosong.",
		toastEmptyHandle: "Handle tidak boleh kosong.",
		toastInvalidCustomUrl:
			"Link khusus tidak valid. Gunakan URL http:// atau https://.",
		toastInvalidInstagram:
			"Link Instagram tidak valid. Masukkan @username atau tautan instagram.com.",
		toastProfileSaved: "Perubahan profil disimpan.",
	},
	en: {
		title: "Settings",
		subtitle:
			"Customize your profile, links, appearance, and local preferences.",
		editProfileTitle: "Edit Profile",
		editProfileDesc:
			"Changes apply immediately to the sidebar, profile, and comments.",
		viewProfile: "View profile",
		changePhoto: "Change photo",
		resetPhoto: "Reset photo",
		photoAlt: "Profile photo",
		displayName: "Display name",
		handle: "Handle",
		badgeLabel: "Label / Role",
		optional: "(optional)",
		bio: "Bio / Description",
		bioPlaceholder: "Tell a bit about yourself...",
		profileLinksTitle: "Profile Links",
		profileLinksDesc: "Shown below your bio on your profile page.",
		instagramLabel: "Instagram link",
		instagramPlaceholder: "@username or https://instagram.com/username",
		instagramPreviewPrefix: "Links to",
		instagramInvalid: "Invalid format. Use @username or an instagram.com link.",
		customLinkLabel: "Custom link label",
		customLinkLabelPlaceholder: "Portfolio",
		customLinkUrl: "Custom link URL",
		cancel: "Cancel",
		saveChanges: "Save changes",
		appearanceTitle: "Appearance & Preferences",
		languageTitle: "Language",
		languageDesc:
			"Choose the display language for navigation, settings, captions, comments, and bios.",
		languageChangedToast: "Language changed to English.",
		themeTitle: "App theme",
		themeDescDark: "Currently using dark mode.",
		themeDescLight: "Currently using light mode.",
		lightMode: "Light mode",
		darkMode: "Dark mode",
		privateTitle: "Private account",
		privateDesc: "Show a private lock indicator next to your name.",
		privateOnToast: "Account set to private mode (mockup).",
		privateOffToast: "Account set to public mode (mockup).",
		autoPlayStatusTitle: "Auto-play statuses",
		autoPlayStatusDesc:
			"Automatically advance to the next status after 6 seconds.",
		autoPlayOnToast: "Status auto-play enabled.",
		autoPlayOffToast: "Status auto-play paused by default.",
		active: "On",
		inactive: "Off",
		legalTitle: "About & Legal",
		localDataTitle: "Local Data",
		localDataDesc:
			"Restore profile, likes, saved posts, follows, and mockup chats to defaults.",
		resetMockup: "Reset mockup",
		resetMockupToast: "Mockup data reset to defaults.",
		toastInvalidImage: "Choose an image file (JPG, PNG, WebP, or GIF).",
		toastImageTooBig: "Maximum photo size is 1.5 MB for local storage.",
		toastReadError: "Failed to read image file.",
		toastEmptyName: "Display name cannot be empty.",
		toastEmptyHandle: "Handle cannot be empty.",
		toastInvalidCustomUrl:
			"Invalid custom link. Use an http:// or https:// URL.",
		toastInvalidInstagram:
			"Invalid Instagram link. Enter @username or an instagram.com URL.",
		toastProfileSaved: "Profile changes saved.",
	},
	ja: {
		title: "設定",
		subtitle: "プロフィール、リンク、表示設定、ローカル環境設定を管理します。",
		editProfileTitle: "プロフィールを編集",
		editProfileDesc:
			"変更はサイドバー・プロフィール・コメントに即座に反映されます。",
		viewProfile: "プロフィールを見る",
		changePhoto: "写真を変更",
		resetPhoto: "写真をリセット",
		photoAlt: "プロフィール写真",
		displayName: "表示名",
		handle: "ハンドル",
		badgeLabel: "ラベル / 役割",
		optional: "(任意)",
		bio: "自己紹介 / バイオ",
		bioPlaceholder: "自己紹介を入力してください...",
		profileLinksTitle: "プロフィールリンク",
		profileLinksDesc: "プロフィールページの自己紹介の下に表示されます。",
		instagramLabel: "Instagram リンク",
		instagramPlaceholder: "@username または https://instagram.com/username",
		instagramPreviewPrefix: "リンク先:",
		instagramInvalid:
			"形式が無効です。@username または instagram.com のURLを入力してください。",
		customLinkLabel: "カスタムリンク名",
		customLinkLabelPlaceholder: "ポートフォリオ",
		customLinkUrl: "カスタムリンク URL",
		cancel: "キャンセル",
		saveChanges: "変更を保存",
		appearanceTitle: "表示と環境設定",
		languageTitle: "言語",
		languageDesc:
			"ナビゲーション・設定・投稿キャプション・コメント・プロフィールの表示言語を選択します。",
		languageChangedToast: "言語を日本語に変更しました。",
		themeTitle: "アプリテーマ",
		themeDescDark: "現在はダークモードです。",
		themeDescLight: "現在はライトモードです。",
		lightMode: "ライトモード",
		darkMode: "ダークモード",
		privateTitle: "非公開アカウント",
		privateDesc: "名前の横に非公開ロックアイコンを表示します。",
		privateOnToast: "アカウントを非公開モードにしました（モック）。",
		privateOffToast: "アカウントを公開モードにしました（モック）。",
		autoPlayStatusTitle: "ステータス自動再生",
		autoPlayStatusDesc: "6秒ごとに次のステータスへ自動で進みます。",
		autoPlayOnToast: "ステータス自動再生を有効にしました。",
		autoPlayOffToast: "ステータス自動再生を一時停止にしました。",
		active: "オン",
		inactive: "オフ",
		legalTitle: "情報・規約",
		localDataTitle: "ローカルデータ",
		localDataDesc:
			"プロフィール・いいね・保存・フォロー・モックチャットを初期状態に戻します。",
		resetMockup: "モックをリセット",
		resetMockupToast: "モックデータを初期状態にリセットしました。",
		toastInvalidImage:
			"画像ファイル（JPG・PNG・WebP・GIF）を選択してください。",
		toastImageTooBig: "ローカル保存のため、写真サイズは最大 1.5 MB までです。",
		toastReadError: "画像ファイルの読み込みに失敗しました。",
		toastEmptyName: "表示名は空にできません。",
		toastEmptyHandle: "ハンドルは空にできません。",
		toastInvalidCustomUrl:
			"カスタムリンクが無効です。http:// または https:// のURLを入力してください。",
		toastInvalidInstagram:
			"Instagram リンクが無効です。@username または instagram.com のURLを入力してください。",
		toastProfileSaved: "プロフィール変更を保存しました。",
	},
};
