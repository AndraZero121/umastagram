import { create } from "zustand";
import {
	CURRENT_USER_USERNAME,
	type PostMockupData,
	USER_PROFILES,
} from "#/data/mock-data";
import {
	type AppLanguage,
	applyLanguage,
	readInitialLanguage,
} from "#/lib/i18n";
import { mediaImage } from "#/lib/media";

export type NavSection =
	| "beranda"
	| "jelajahi"
	| "reels"
	| "buat"
	| "search"
	| "likes"
	| "tersimpan"
	| "settings"
	| "profil";

export type ThemeMode = "light" | "dark";
export type CreateContentType = "post" | "reels" | "status" | "note";

export interface CustomStatusItem {
	id: string;
	previewSrc?: string;
	videoSrc?: string;
	mediaFilter?: string;
	mediaFilterStyle?: string;
	mediaZoom?: number;
	musicLabel?: string;
	bgGradient: string;
	caption: string;
	textPosition: "top" | "center" | "bottom";
	textSize: "sm" | "md" | "lg";
	timeAgo: string;
}

export interface CustomNoteItem {
	text: string;
	updatedAt: string;
}

export interface EditableUserProfile {
	displayName: string;
	handle: string;
	bio: string;
	badge: string;
	customLinkLabel: string;
	customLinkUrl: string;
	instagramUrl: string;
	avatarSrc: string;
	avatarPosition: string;
	isPrivate: boolean;
	autoPlayStatus: boolean;
}

export function normalizeSafeExternalUrl(raw: string): string {
	const trimmed = raw.trim();
	if (!trimmed) return "";
	const candidate = /^https?:\/\//i.test(trimmed)
		? trimmed
		: trimmed.includes(".") && !trimmed.includes(" ") && !trimmed.includes(":")
			? `https://${trimmed}`
			: trimmed;
	try {
		const url = new URL(candidate);
		if (url.protocol !== "http:" && url.protocol !== "https:") {
			return "";
		}
		return url.toString();
	} catch {
		return "";
	}
}

export function normalizeInstagramUrl(raw: string): string {
	const trimmed = raw.trim();
	if (!trimmed) return "";
	const withoutAt = trimmed.replace(/^@+/, "");
	if (/^[a-zA-Z0-9._]{1,30}$/.test(withoutAt)) {
		return `https://www.instagram.com/${withoutAt}/`;
	}
	const safe = normalizeSafeExternalUrl(trimmed);
	if (!safe) return "";
	try {
		const host = new URL(safe).hostname.toLowerCase();
		if (host === "instagram.com" || host.endsWith(".instagram.com")) {
			return safe;
		}
		return "";
	} catch {
		return "";
	}
}

export function formatLinkHostname(urlString: string): string {
	try {
		return new URL(urlString).hostname.replace(/^www\./, "");
	} catch {
		return urlString;
	}
}

export function formatInstagramLabel(urlString: string): string {
	try {
		const url = new URL(urlString);
		const segment = url.pathname.split("/").filter(Boolean)[0];
		if (segment) return `@${segment}`;
		return url.hostname.replace(/^www\./, "");
	} catch {
		return urlString;
	}
}

const baseUserProfile = USER_PROFILES[CURRENT_USER_USERNAME];

export const DEFAULT_CURRENT_USER: EditableUserProfile = {
	displayName: baseUserProfile?.displayName ?? "Torena",
	handle: baseUserProfile?.username ?? CURRENT_USER_USERNAME,
	bio:
		baseUserProfile?.bio ??
		"Trainer di Tracen Academy. Mengabadikan momen latihan dan keseharian para Umamusume di Umastagram.",
	badge: baseUserProfile?.badge ?? "Trainer",
	customLinkLabel: "",
	customLinkUrl: "",
	instagramUrl: "",
	avatarSrc: baseUserProfile?.avatarSrc ?? mediaImage("torena-avatar.jpg"),
	avatarPosition: baseUserProfile?.avatarPosition ?? "object-[50%_22%]",
	isPrivate: false,
	autoPlayStatus: true,
};

export interface ChatMessage {
	id: string;
	sender: "them" | "me";
	text: string;
	time: string;
	replyTo?: string;
	mediaSrc?: string;
	mediaAlt?: string;
	mediaIsGif?: boolean;
}

export interface ChatMediaPayload {
	src: string;
	alt: string;
	isGif: boolean;
}

export type ActivityKind = "like" | "comment" | "reply" | "follow";

export interface ActivityItem {
	id: string;
	username: string;
	kind: ActivityKind;
	action: string;
	snippet?: string;
	contextText?: string;
	timeAgo: string;
	avatarSrc?: string;
	avatarPosition?: string;
	thumbSrc?: string;
	postId?: string;
	unread: boolean;
}

const INITIAL_ACTIVITIES: ActivityItem[] = [
	{
		id: "act-1",
		username: "curren_chan",
		kind: "reply",
		action: "membalas komentarmu",
		snippet:
			"Ehehe berarti gaooo-nya berhasil bikin Torena terpana ya~ (＞///＜)",
		contextText: "Pada komentarmu: Aduh serem banget~ (padahal imut banget!)",
		timeAgo: "2 mnt",
		avatarSrc: mediaImage("curren-chan-avatar.jpg"),
		avatarPosition: "object-[50%_32%]",
		thumbSrc: mediaImage("curren-chan-gaooo.jpg"),
		postId: "post-1",
		unread: true,
	},
	{
		id: "act-2",
		username: "smart_falcon_umadol",
		kind: "like",
		action: "menyukai komentarmu",
		snippet: "Foto terbaik hari ini!",
		contextText: "Postingan @smart_falcon_umadol di kafe tepi laut",
		timeAgo: "18 mnt",
		avatarSrc: mediaImage("smart-falcon-avatar.png"),
		avatarPosition: "object-[50%_20%]",
		thumbSrc: mediaImage("smart-falcon-post.jpg"),
		postId: "post-2",
		unread: true,
	},
	{
		id: "act-3",
		username: "manhattan_cafe",
		kind: "follow",
		action: "mulai mengikutimu",
		timeAgo: "42 mnt",
		avatarSrc: mediaImage("manhattan-cafe-avatar.png"),
		avatarPosition: "object-[50%_22%]",
		unread: true,
	},
	{
		id: "act-4",
		username: "agnes_tachyon_lab",
		kind: "reply",
		action: "membalas komentarmu",
		snippet: "Justru 1% itulah variabel paling menarik, Guinea Pig! 🧪",
		contextText:
			"Pada komentarmu: Tachyon jangan pencet latihan speed dulu plis",
		timeAgo: "1 jam",
		avatarSrc: mediaImage("agnes-tachyon-avatar.jpg"),
		avatarPosition: "object-[50%_28%]",
		thumbSrc: mediaImage("agnes-tachyon-speed.jpg"),
		postId: "post-4",
		unread: false,
	},
	{
		id: "act-5",
		username: "tokaiteio_hachimi",
		kind: "comment",
		action: "mengomentari UmaReels-mu",
		snippet: "Hehe lagu kita berdua emang paling top kan, Torena?! 🍯🎶",
		contextText: "Lagu kedua traineeku @tokaiteio_hachimi & @mejiro_mcqueen",
		timeAgo: "2 jam",
		avatarSrc: mediaImage("tokai-teio-avatar.jpg"),
		avatarPosition: "object-[50%_25%]",
		postId: "post-3",
		unread: false,
	},
	{
		id: "act-6",
		username: "kitasan_black",
		kind: "like",
		action: "menyukai komentarmu",
		snippet: "Suaramu kocak banget, Kitasan! 😂🔥",
		contextText: "UmaReels teh pahit dari @nicenature",
		timeAgo: "5 jam",
		avatarSrc: mediaImage("kitasan-black-avatar.png"),
		avatarPosition: "object-[50%_22%]",
		postId: "post-8",
		unread: false,
	},
	{
		id: "act-7",
		username: "mejiro_mcqueen",
		kind: "reply",
		action: "membalas komentarmu",
		snippet: "Torena jangan ikut-ikutan Teio desuwa!! 😤",
		contextText:
			"Pada komentarmu: Besok porsi latihan kardionya ditambah sedikit ya",
		timeAgo: "8 jam",
		avatarSrc: mediaImage("mejiro-mcqueen-avatar.png"),
		avatarPosition: "object-[50%_22%]",
		thumbSrc: mediaImage("mejiro-mcqueen-post.jpg"),
		postId: "post-10",
		unread: false,
	},
	{
		id: "act-8",
		username: "riceshower",
		kind: "follow",
		action: "mulai mengikutimu",
		timeAgo: "1 hari",
		avatarSrc: mediaImage("rice-shower-avatar.png"),
		avatarPosition: "object-[50%_24%]",
		unread: false,
	},
	{
		id: "act-9",
		username: "astonmachan",
		kind: "reply",
		action: "membalas komentarmu",
		snippet: "Janji ya, Torena... Machan pegang kata-katanya. 📸",
		contextText: "Pada komentarmu: Torena nggak akan pernah lupa sama Machan!",
		timeAgo: "2 hari",
		avatarSrc: mediaImage("aston-machan-post.jpg"),
		avatarPosition: "object-[50%_35%]",
		thumbSrc: mediaImage("aston-machan-avatar.jpg"),
		postId: "post-22",
		unread: false,
	},
	{
		id: "act-10",
		username: "curren_chan",
		kind: "comment",
		action: "mengomentari UmaReels-mu",
		snippet: "Torena ikutan joget dengerin lagu Teio & McQueen nih 😂✨",
		contextText: "Lagu kedua traineeku @tokaiteio_hachimi & @mejiro_mcqueen",
		timeAgo: "2 hari",
		avatarSrc: mediaImage("curren-chan-avatar.jpg"),
		avatarPosition: "object-[50%_32%]",
		postId: "post-3",
		unread: false,
	},
];

export interface ChatConversation {
	id: string;
	username: string;
	avatarSrc?: string;
	avatarPosition?: string;
	unread: number;
	lastTime: string;
	messages: ChatMessage[];
}

const INITIAL_CONVERSATIONS: ChatConversation[] = [
	{
		id: "chat-curren",
		username: "curren_chan",
		avatarSrc: mediaImage("curren-chan-avatar.jpg"),
		avatarPosition: "object-[50%_32%]",
		unread: 1,
		lastTime: "2 mnt",
		messages: [
			{
				id: "m1",
				sender: "them",
				text: "Torena~ foto gaooo baruku lucu nggak? (＞///＜)",
				time: "11:58",
			},
			{
				id: "m1b",
				sender: "me",
				text: "Lumayan serem sih... tapi tetap paling imut!",
				time: "11:59",
			},
			{
				id: "m1c",
				sender: "them",
				text: "Ehehe makasih ya Torena~ 💖",
				time: "12:00",
			},
		],
	},
	{
		id: "chat-falco",
		username: "smart_falcon_umadol",
		avatarSrc: mediaImage("smart-falcon-avatar.png"),
		avatarPosition: "object-[50%_20%]",
		unread: 1,
		lastTime: "14 mnt",
		messages: [
			{
				id: "m2",
				sender: "them",
				text: "Makasih sudah nemenin istirahat di kafe tadi! ☆",
				time: "11:45",
			},
			{
				id: "m2b",
				sender: "them",
				text: "Besok latihan live stage jam 16.00 ya, jangan telat!",
				time: "11:48",
			},
		],
	},
	{
		id: "chat-kitasan",
		username: "kitasan_black",
		avatarSrc: mediaImage("kitasan-black-avatar.png"),
		avatarPosition: "object-[50%_22%]",
		unread: 1,
		lastTime: "26 mnt",
		messages: [
			{
				id: "m-kita-1",
				sender: "them",
				text: "Torenaaa jangan kasih tahu @nicenature kalau aku ngeluh tehnya pahit ya 😭",
				time: "11:36",
			},
		],
	},
	{
		id: "chat-tachyon",
		username: "agnes_tachyon_lab",
		avatarSrc: mediaImage("agnes-tachyon-avatar.jpg"),
		avatarPosition: "object-[50%_28%]",
		unread: 0,
		lastTime: "42 mnt",
		messages: [
			{
				id: "m-tach-1",
				sender: "them",
				text: "Guinea Pig, jadwal uji coba ramuan stamina baru sudah siap. 🧪",
				time: "11:18",
			},
			{
				id: "m-tach-2",
				sender: "me",
				text: "Yang ini aman kan... bukan yang bikin gagal 99%?",
				time: "11:20",
			},
		],
	},
	{
		id: "chat-cafe",
		username: "manhattan_cafe",
		avatarSrc: mediaImage("manhattan-cafe-avatar.png"),
		avatarPosition: "object-[50%_22%]",
		unread: 0,
		lastTime: "1 jam",
		messages: [
			{
				id: "m3",
				sender: "them",
				text: "Kopi sore ini rasanya pas... oh ya, ikannya masih di kulkas asrama.",
				time: "10:55",
			},
		],
	},
	{
		id: "chat-rice",
		username: "riceshower",
		avatarSrc: mediaImage("rice-shower-avatar.png"),
		avatarPosition: "object-[50%_24%]",
		unread: 0,
		lastTime: "2 jam",
		messages: [
			{
				id: "m-rice-1",
				sender: "them",
				text: "Makasih ya buat date di tengah saljunya kemarin, Torena ❄️💙",
				time: "09:50",
			},
		],
	},
	{
		id: "chat-teio",
		username: "tokaiteio_hachimi",
		avatarSrc: mediaImage("tokai-teio-avatar.jpg"),
		avatarPosition: "object-[50%_25%]",
		unread: 0,
		lastTime: "3 jam",
		messages: [
			{
				id: "m-teio-1",
				sender: "them",
				text: "Torena~ boleh beli hachimi satu botol lagi nggak? 🍯",
				time: "08:40",
			},
		],
	},
];

function currentTimeLabel(): string {
	const now = new Date();
	return `${String(now.getHours()).padStart(2, "0")}:${String(
		now.getMinutes(),
	).padStart(2, "0")}`;
}

const THEME_STORAGE_KEY = "umastagram-theme";
const UI_STATE_STORAGE_KEY = "umastagram-ui-state";

interface PersistedUiState {
	followedUsers: Record<string, boolean>;
	likedPosts: Record<string, boolean>;
	savedPosts: Record<string, boolean>;
	currentUser: EditableUserProfile;
	userPosts: PostMockupData[];
	userStatuses: CustomStatusItem[];
	userNote: CustomNoteItem | null;
}

function sanitizeBooleanMap(value: unknown): Record<string, boolean> {
	if (typeof value !== "object" || value === null || Array.isArray(value)) {
		return {};
	}
	const result: Record<string, boolean> = {};
	for (const [key, entry] of Object.entries(value)) {
		if (typeof entry === "boolean" && entry) {
			result[key] = true;
		}
	}
	return result;
}

function sanitizeCurrentUser(value: unknown): EditableUserProfile {
	if (typeof value !== "object" || value === null || Array.isArray(value)) {
		return DEFAULT_CURRENT_USER;
	}
	const record = value as Record<string, unknown>;
	return {
		displayName:
			typeof record.displayName === "string" && record.displayName.trim()
				? record.displayName.slice(0, 40)
				: DEFAULT_CURRENT_USER.displayName,
		handle:
			typeof record.handle === "string" && record.handle.trim()
				? record.handle.slice(0, 28)
				: DEFAULT_CURRENT_USER.handle,
		bio:
			typeof record.bio === "string"
				? record.bio.slice(0, 180)
				: DEFAULT_CURRENT_USER.bio,
		badge:
			typeof record.badge === "string"
				? record.badge.slice(0, 24)
				: DEFAULT_CURRENT_USER.badge,
		customLinkLabel:
			typeof record.customLinkLabel === "string"
				? record.customLinkLabel.slice(0, 32)
				: "",
		customLinkUrl:
			typeof record.customLinkUrl === "string"
				? normalizeSafeExternalUrl(record.customLinkUrl.slice(0, 200))
				: "",
		instagramUrl:
			typeof record.instagramUrl === "string"
				? normalizeInstagramUrl(record.instagramUrl.slice(0, 200))
				: "",
		avatarSrc:
			typeof record.avatarSrc === "string" && record.avatarSrc.trim()
				? record.avatarSrc
				: DEFAULT_CURRENT_USER.avatarSrc,
		avatarPosition:
			typeof record.avatarPosition === "string" && record.avatarPosition.trim()
				? record.avatarPosition
				: DEFAULT_CURRENT_USER.avatarPosition,
		isPrivate:
			typeof record.isPrivate === "boolean"
				? record.isPrivate
				: DEFAULT_CURRENT_USER.isPrivate,
		autoPlayStatus:
			typeof record.autoPlayStatus === "boolean"
				? record.autoPlayStatus
				: DEFAULT_CURRENT_USER.autoPlayStatus,
	};
}

function sanitizeArray<T>(value: unknown): T[] {
	return Array.isArray(value) ? (value as T[]) : [];
}

function hasBlobMedia(post: PostMockupData): boolean {
	if (
		post.videoSrc?.startsWith("blob:") ||
		post.imageSrc?.startsWith("blob:")
	) {
		return true;
	}
	if (post.mediaItems?.some((item) => item.src.startsWith("blob:"))) {
		return true;
	}
	return false;
}

function sanitizeNote(value: unknown): CustomNoteItem | null {
	if (typeof value !== "object" || value === null || Array.isArray(value)) {
		return null;
	}
	const record = value as Record<string, unknown>;
	if (typeof record.text !== "string" || !record.text.trim()) {
		return null;
	}
	return {
		text: record.text.slice(0, 60),
		updatedAt:
			typeof record.updatedAt === "string" ? record.updatedAt : "Baru saja",
	};
}

function readPersistedUiState(): PersistedUiState {
	const fallback: PersistedUiState = {
		followedUsers: {},
		likedPosts: {},
		savedPosts: {},
		currentUser: DEFAULT_CURRENT_USER,
		userPosts: [],
		userStatuses: [],
		userNote: null,
	};
	if (typeof window === "undefined") {
		return fallback;
	}
	try {
		const raw = localStorage.getItem(UI_STATE_STORAGE_KEY);
		if (!raw) {
			return fallback;
		}
		const parsed: unknown = JSON.parse(raw);
		if (typeof parsed !== "object" || parsed === null) {
			return fallback;
		}
		const record = parsed as Record<string, unknown>;
		return {
			followedUsers: sanitizeBooleanMap(record.followedUsers),
			likedPosts: sanitizeBooleanMap(record.likedPosts),
			savedPosts: sanitizeBooleanMap(record.savedPosts),
			currentUser: sanitizeCurrentUser(record.currentUser),
			userPosts: sanitizeArray<PostMockupData>(record.userPosts).filter(
				(post) => !hasBlobMedia(post),
			),
			userStatuses: sanitizeArray<CustomStatusItem>(record.userStatuses).filter(
				(st) =>
					!st.videoSrc?.startsWith("blob:") &&
					!st.previewSrc?.startsWith("blob:"),
			),
			userNote: sanitizeNote(record.userNote),
		};
	} catch {
		return fallback;
	}
}

function savePersistedUiState(state: PersistedUiState) {
	if (typeof window === "undefined") {
		return;
	}
	try {
		const persistable: PersistedUiState = {
			...state,
			userPosts: state.userPosts.filter((post) => !hasBlobMedia(post)),
			userStatuses: state.userStatuses.filter(
				(st) =>
					!st.videoSrc?.startsWith("blob:") &&
					!st.previewSrc?.startsWith("blob:"),
			),
		};
		localStorage.setItem(UI_STATE_STORAGE_KEY, JSON.stringify(persistable));
	} catch {
		// Abaikan jika penyimpanan lokal dibatasi atau penuh.
	}
}

function readInitialTheme(): ThemeMode {
	if (typeof document === "undefined") {
		return "light";
	}
	return document.documentElement.classList.contains("dark") ? "dark" : "light";
}

function applyTheme(theme: ThemeMode) {
	if (typeof document === "undefined") {
		return;
	}
	document.documentElement.classList.toggle("dark", theme === "dark");
	try {
		localStorage.setItem(THEME_STORAGE_KEY, theme);
	} catch {
		// Abaikan jika penyimpanan lokal dibatasi browser.
	}
}

const initialPersisted = readPersistedUiState();

interface UiState {
	isSidebarOpen: boolean;
	activeSection: NavSection;
	theme: ThemeMode;
	language: AppLanguage;
	activeCreateModal: CreateContentType | null;
	focusedReelId: string | null;
	isVideoMuted: boolean;
	videoVolume: number;
	lastVideoVolume: number;
	currentUser: EditableUserProfile;
	userPosts: PostMockupData[];
	userStatuses: CustomStatusItem[];
	userNote: CustomNoteItem | null;
	followedUsers: Record<string, boolean>;
	likedPosts: Record<string, boolean>;
	savedPosts: Record<string, boolean>;
	conversations: ChatConversation[];
	activities: ActivityItem[];
	setSidebarOpen: (open: boolean) => void;
	toggleSidebar: () => void;
	setActiveSection: (section: NavSection) => void;
	toggleTheme: () => void;
	setLanguage: (language: AppLanguage) => void;
	openCreateModal: (type: CreateContentType) => void;
	closeCreateModal: () => void;
	setFocusedReelId: (postId: string | null) => void;
	setVideoMuted: (muted: boolean) => void;
	setVideoVolume: (volume: number) => void;
	toggleVideoMute: () => void;
	addUserPost: (post: PostMockupData) => void;
	addUserStatus: (status: CustomStatusItem) => void;
	setUserNote: (text: string) => void;
	clearUserNote: () => void;
	updateCurrentUser: (patch: Partial<EditableUserProfile>) => void;
	resetCurrentUser: () => void;
	toggleFollow: (username: string) => boolean;
	toggleLike: (postId: string, forceValue?: boolean) => boolean;
	toggleSave: (postId: string) => boolean;
	markChatRead: (chatId: string) => void;
	addActivity: (
		item: Omit<ActivityItem, "id" | "unread"> & { unread?: boolean },
	) => void;
	markActivityRead: (id: string) => void;
	markAllActivitiesRead: () => void;
	sendChatMessage: (
		chatId: string,
		text: string,
		media?: ChatMediaPayload,
	) => void;
	receiveChatMessage: (
		chatId: string,
		text: string,
		markUnread?: boolean,
	) => void;
	sendMessageToUser: (
		username: string,
		text: string,
		options?: { media?: ChatMediaPayload; replyTo?: string },
	) => void;
	sendSharedPost: (usernames: string[], text: string) => void;
	resetMockData: () => void;
}

export const useUiStore = create<UiState>((set, get) => ({
	isSidebarOpen: false,
	activeSection: "beranda",
	theme: readInitialTheme(),
	language: readInitialLanguage(),
	activeCreateModal: null,
	focusedReelId: null,
	isVideoMuted: true,
	videoVolume: 0.8,
	lastVideoVolume: 0.8,
	currentUser: initialPersisted.currentUser,
	userPosts: initialPersisted.userPosts,
	userStatuses: initialPersisted.userStatuses,
	userNote: initialPersisted.userNote,
	followedUsers: initialPersisted.followedUsers,
	likedPosts: initialPersisted.likedPosts,
	savedPosts: initialPersisted.savedPosts,
	conversations: INITIAL_CONVERSATIONS,
	activities: INITIAL_ACTIVITIES,
	setSidebarOpen: (open) => set({ isSidebarOpen: open }),
	toggleSidebar: () =>
		set((state) => ({ isSidebarOpen: !state.isSidebarOpen })),
	setActiveSection: (section) => set({ activeSection: section }),
	toggleTheme: () =>
		set((state) => {
			const nextTheme: ThemeMode = state.theme === "dark" ? "light" : "dark";
			applyTheme(nextTheme);
			return { theme: nextTheme };
		}),
	setLanguage: (language) => {
		applyLanguage(language);
		set({ language });
	},
	openCreateModal: (type) => set({ activeCreateModal: type }),
	closeCreateModal: () => set({ activeCreateModal: null }),
	setFocusedReelId: (postId) => set({ focusedReelId: postId }),
	setVideoMuted: (muted) =>
		set((state) => ({
			isVideoMuted: muted,
			videoVolume: muted
				? state.videoVolume
				: state.videoVolume > 0
					? state.videoVolume
					: state.lastVideoVolume > 0
						? state.lastVideoVolume
						: 0.8,
		})),
	setVideoVolume: (volume) =>
		set((state) => {
			const clamped = Math.max(0, Math.min(1, volume));
			if (clamped <= 0) {
				return {
					videoVolume: 0,
					isVideoMuted: true,
					lastVideoVolume:
						state.videoVolume > 0 ? state.videoVolume : state.lastVideoVolume,
				};
			}
			return {
				videoVolume: clamped,
				lastVideoVolume: clamped,
				isVideoMuted: false,
			};
		}),
	toggleVideoMute: () =>
		set((state) => {
			if (state.isVideoMuted || state.videoVolume <= 0) {
				const restored =
					state.lastVideoVolume > 0 ? state.lastVideoVolume : 0.8;
				return {
					isVideoMuted: false,
					videoVolume: restored,
				};
			}
			return {
				isVideoMuted: true,
				lastVideoVolume: state.videoVolume,
			};
		}),
	addUserPost: (post) =>
		set((state) => {
			const userPosts = [post, ...state.userPosts];
			savePersistedUiState({
				followedUsers: state.followedUsers,
				likedPosts: state.likedPosts,
				savedPosts: state.savedPosts,
				currentUser: state.currentUser,
				userPosts,
				userStatuses: state.userStatuses,
				userNote: state.userNote,
			});
			return { userPosts };
		}),
	addUserStatus: (status) =>
		set((state) => {
			const userStatuses = [status, ...state.userStatuses];
			savePersistedUiState({
				followedUsers: state.followedUsers,
				likedPosts: state.likedPosts,
				savedPosts: state.savedPosts,
				currentUser: state.currentUser,
				userPosts: state.userPosts,
				userStatuses,
				userNote: state.userNote,
			});
			return { userStatuses };
		}),
	setUserNote: (text) =>
		set((state) => {
			const trimmed = text.trim().slice(0, 60);
			const userNote = trimmed
				? { text: trimmed, updatedAt: currentTimeLabel() }
				: null;
			savePersistedUiState({
				followedUsers: state.followedUsers,
				likedPosts: state.likedPosts,
				savedPosts: state.savedPosts,
				currentUser: state.currentUser,
				userPosts: state.userPosts,
				userStatuses: state.userStatuses,
				userNote,
			});
			return { userNote };
		}),
	clearUserNote: () =>
		set((state) => {
			savePersistedUiState({
				followedUsers: state.followedUsers,
				likedPosts: state.likedPosts,
				savedPosts: state.savedPosts,
				currentUser: state.currentUser,
				userPosts: state.userPosts,
				userStatuses: state.userStatuses,
				userNote: null,
			});
			return { userNote: null };
		}),
	updateCurrentUser: (patch) =>
		set((state) => {
			const currentUser: EditableUserProfile = {
				...state.currentUser,
				...patch,
			};
			savePersistedUiState({
				followedUsers: state.followedUsers,
				likedPosts: state.likedPosts,
				savedPosts: state.savedPosts,
				currentUser,
				userPosts: state.userPosts,
				userStatuses: state.userStatuses,
				userNote: state.userNote,
			});
			return { currentUser };
		}),
	resetCurrentUser: () =>
		set((state) => {
			savePersistedUiState({
				followedUsers: state.followedUsers,
				likedPosts: state.likedPosts,
				savedPosts: state.savedPosts,
				currentUser: DEFAULT_CURRENT_USER,
				userPosts: state.userPosts,
				userStatuses: state.userStatuses,
				userNote: state.userNote,
			});
			return { currentUser: DEFAULT_CURRENT_USER };
		}),
	toggleFollow: (username) => {
		const nextFollowed = !get().followedUsers[username];
		set((state) => {
			const followedUsers = {
				...state.followedUsers,
				[username]: nextFollowed,
			};
			savePersistedUiState({
				followedUsers,
				likedPosts: state.likedPosts,
				savedPosts: state.savedPosts,
				currentUser: state.currentUser,
				userPosts: state.userPosts,
				userStatuses: state.userStatuses,
				userNote: state.userNote,
			});
			return { followedUsers };
		});
		return nextFollowed;
	},
	toggleLike: (postId, forceValue) => {
		const nextLiked =
			forceValue !== undefined ? forceValue : !get().likedPosts[postId];
		set((state) => {
			const likedPosts = {
				...state.likedPosts,
				[postId]: nextLiked,
			};
			savePersistedUiState({
				followedUsers: state.followedUsers,
				likedPosts,
				savedPosts: state.savedPosts,
				currentUser: state.currentUser,
				userPosts: state.userPosts,
				userStatuses: state.userStatuses,
				userNote: state.userNote,
			});
			return { likedPosts };
		});
		return nextLiked;
	},
	toggleSave: (postId) => {
		const nextSaved = !get().savedPosts[postId];
		set((state) => {
			const savedPosts = {
				...state.savedPosts,
				[postId]: nextSaved,
			};
			savePersistedUiState({
				followedUsers: state.followedUsers,
				likedPosts: state.likedPosts,
				savedPosts,
				currentUser: state.currentUser,
				userPosts: state.userPosts,
				userStatuses: state.userStatuses,
				userNote: state.userNote,
			});
			return { savedPosts };
		});
		return nextSaved;
	},
	resetMockData: () => {
		savePersistedUiState({
			followedUsers: {},
			likedPosts: {},
			savedPosts: {},
			currentUser: DEFAULT_CURRENT_USER,
			userPosts: [],
			userStatuses: [],
			userNote: null,
		});
		set({
			followedUsers: {},
			likedPosts: {},
			savedPosts: {},
			currentUser: DEFAULT_CURRENT_USER,
			userPosts: [],
			userStatuses: [],
			userNote: null,
			conversations: INITIAL_CONVERSATIONS,
			activities: INITIAL_ACTIVITIES,
		});
	},
	markChatRead: (chatId) =>
		set((state) => ({
			conversations: state.conversations.map((c) =>
				c.id === chatId ? { ...c, unread: 0 } : c,
			),
		})),
	addActivity: (item) =>
		set((state) => ({
			activities: [
				{
					...item,
					id: `act-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
					unread: item.unread ?? true,
				},
				...state.activities,
			],
		})),
	markActivityRead: (id) =>
		set((state) => ({
			activities: state.activities.map((a) =>
				a.id === id ? { ...a, unread: false } : a,
			),
		})),
	markAllActivitiesRead: () =>
		set((state) => ({
			activities: state.activities.map((a) =>
				a.unread ? { ...a, unread: false } : a,
			),
		})),
	sendChatMessage: (chatId, text, media) => {
		const timeLabel = currentTimeLabel();
		set((state) => ({
			conversations: state.conversations.map((c) =>
				c.id === chatId
					? {
							...c,
							lastTime: "Baru saja",
							messages: [
								...c.messages,
								{
									id: `${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
									sender: "me",
									text,
									time: timeLabel,
									mediaSrc: media?.src,
									mediaAlt: media?.alt,
									mediaIsGif: media?.isGif,
								},
							],
						}
					: c,
			),
		}));
	},
	receiveChatMessage: (chatId, text, markUnread = false) => {
		const timeLabel = currentTimeLabel();
		set((state) => ({
			conversations: state.conversations.map((c) =>
				c.id === chatId
					? {
							...c,
							lastTime: "Baru saja",
							unread: markUnread ? c.unread + 1 : 0,
							messages: [
								...c.messages,
								{
									id: `reply-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
									sender: "them",
									text,
									time: timeLabel,
								},
							],
						}
					: c,
			),
		}));
	},
	sendMessageToUser: (username, text, options) => {
		const timeLabel = currentTimeLabel();
		set((state) => {
			const next = [...state.conversations];
			const newMessage: ChatMessage = {
				id: `${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
				sender: "me",
				text,
				time: timeLabel,
				replyTo: options?.replyTo,
				mediaSrc: options?.media?.src,
				mediaAlt: options?.media?.alt,
				mediaIsGif: options?.media?.isGif,
			};
			const index = next.findIndex((c) => c.username === username);
			if (index >= 0) {
				const existing = next[index];
				next[index] = {
					...existing,
					lastTime: "Baru saja",
					messages: [...existing.messages, newMessage],
				};
			} else {
				const profile = USER_PROFILES[username];
				next.unshift({
					id: `chat-${username}`,
					username,
					avatarSrc: profile?.avatarSrc,
					avatarPosition: profile?.avatarPosition,
					unread: 0,
					lastTime: "Baru saja",
					messages: [newMessage],
				});
			}
			return { conversations: next };
		});
	},
	sendSharedPost: (usernames, text) => {
		const timeLabel = currentTimeLabel();
		set((state) => {
			const next = [...state.conversations];
			for (const username of usernames) {
				const newMessage: ChatMessage = {
					id: `share-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
					sender: "me",
					text,
					time: timeLabel,
				};
				const index = next.findIndex((c) => c.username === username);
				if (index >= 0) {
					const existing = next[index];
					next[index] = {
						...existing,
						lastTime: "Baru saja",
						messages: [...existing.messages, newMessage],
					};
				} else {
					const profile = USER_PROFILES[username];
					next.unshift({
						id: `chat-${username}`,
						username,
						avatarSrc: profile?.avatarSrc,
						avatarPosition: profile?.avatarPosition,
						unread: 0,
						lastTime: "Baru saja",
						messages: [newMessage],
					});
				}
			}
			return { conversations: next };
		});
	},
}));
