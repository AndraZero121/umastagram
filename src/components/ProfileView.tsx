import { Link, useNavigate } from "@tanstack/react-router";
import {
	ArrowLeft,
	Ban,
	Bell,
	BellOff,
	Bookmark,
	Clapperboard,
	Flag,
	Grid3x3,
	Heart,
	Link2,
	Lock,
	MessageCircle,
	MessageSquareText,
	MoreHorizontal,
	Settings,
	Share2,
	Sparkles,
	User,
} from "lucide-react";
import { useEffect, useId, useRef, useState } from "react";
import { siInstagram } from "simple-icons";
import { toast } from "sonner";
import likeColored from "#/assets/images/umastagram-like-colored.png";
import umaLogo from "#/assets/images/umastagram-logo.png";
import {
	appendCommentOrReply,
	CURRENT_USER_USERNAME,
	countAllComments,
	getProfileByUsername,
	getUmaAutoReply,
	MOCKUP_POSTS,
	type PostComment,
	type PostMockupData,
	pickReplyAuthor,
	USER_PROFILES,
} from "#/data/mock-data";
import { getLocalizedProfileBio } from "#/data/mock-translations";
import type { AppLanguage } from "#/lib/i18n";
import { cn } from "#/lib/utils";

const PROFILE_NOTE_COPY: Record<
	AppLanguage,
	{
		editNote: string;
		avatarMenuAria: string;
		newStatus: string;
		newNote: string;
	}
> = {
	id: {
		editNote: "Ubah atau hapus catatan",
		avatarMenuAria: "Buat status atau catatan baru",
		newStatus: "Bikin status baru",
		newNote: "Bikin catatan baru",
	},
	en: {
		editNote: "Edit or delete note",
		avatarMenuAria: "Create a new status or note",
		newStatus: "Create new status",
		newNote: "Create new note",
	},
	ja: {
		editNote: "ノートを編集または削除",
		avatarMenuAria: "新しいステータスまたはノートを作成",
		newStatus: "新しいステータスを作成",
		newNote: "新しいノートを作成",
	},
};

import {
	DEFAULT_CURRENT_USER,
	formatInstagramLabel,
	formatLinkHostname,
	useUiStore,
} from "#/stores/use-ui-store";
import { type NewCommentPayload, PostCommentsModal } from "./PostCommentsModal";

const compactNumber = new Intl.NumberFormat("id-ID", {
	notation: "compact",
	maximumFractionDigits: 1,
});
const exactNumber = new Intl.NumberFormat("id-ID");

interface ProfileViewProps {
	username: string;
}

export function ProfileView({ username }: ProfileViewProps) {
	const baseProfile = getProfileByUsername(username);
	const isOwnProfile = username === CURRENT_USER_USERNAME;
	const currentUser = useUiStore((state) => state.currentUser);
	const language = useUiStore((state) => state.language);
	const profile = baseProfile
		? isOwnProfile
			? {
					...baseProfile,
					username: currentUser.handle,
					displayName: currentUser.displayName,
					bio:
						currentUser.bio === DEFAULT_CURRENT_USER.bio
							? getLocalizedProfileBio(
									CURRENT_USER_USERNAME,
									currentUser.bio,
									language,
								)
							: currentUser.bio,
					badge: currentUser.badge || undefined,
					avatarSrc: currentUser.avatarSrc,
					avatarPosition: currentUser.avatarPosition,
				}
			: {
					...baseProfile,
					bio: getLocalizedProfileBio(
						baseProfile.username,
						baseProfile.bio,
						language,
					),
				}
		: null;

	const isFollowing = useUiStore(
		(state) => state.followedUsers[username] ?? false,
	);
	const toggleFollow = useUiStore((state) => state.toggleFollow);
	const likedPosts = useUiStore((state) => state.likedPosts);
	const savedPosts = useUiStore((state) => state.savedPosts);
	const toggleLike = useUiStore((state) => state.toggleLike);
	const toggleSave = useUiStore((state) => state.toggleSave);
	const addActivity = useUiStore((state) => state.addActivity);
	const createdPosts = useUiStore((state) => state.userPosts);
	const userNote = useUiStore((state) => state.userNote);
	const openCreateModal = useUiStore((state) => state.openCreateModal);
	const setFocusedReelId = useUiStore((state) => state.setFocusedReelId);
	const navigate = useNavigate();

	const [selectedPost, setSelectedPost] = useState<PostMockupData | null>(null);
	const [shareDeltaMap, setShareDeltaMap] = useState<Record<string, number>>(
		{},
	);
	const [commentsMap, setCommentsMap] = useState<Record<string, PostComment[]>>(
		{},
	);
	const [isAccountMenuOpen, setIsAccountMenuOpen] = useState(false);
	const [isAvatarMenuOpen, setIsAvatarMenuOpen] = useState(false);
	const [mutedMap, setMutedMap] = useState<Record<string, boolean>>({});
	const [blockedMap, setBlockedMap] = useState<Record<string, boolean>>({});

	const accountMenuId = useId();
	const accountMenuRef = useRef<HTMLDivElement>(null);
	const accountMenuButtonRef = useRef<HTMLButtonElement>(null);
	const avatarMenuId = useId();
	const avatarMenuRef = useRef<HTMLDivElement>(null);
	const avatarButtonRef = useRef<HTMLButtonElement>(null);
	const replyTimersRef = useRef<number[]>([]);

	useEffect(() => {
		return () => {
			for (const timer of replyTimersRef.current) {
				window.clearTimeout(timer);
			}
		};
	}, []);

	useEffect(() => {
		if (!isAvatarMenuOpen) return;

		const handlePointerDown = (event: MouseEvent) => {
			if (
				avatarMenuRef.current &&
				!avatarMenuRef.current.contains(event.target as Node)
			) {
				setIsAvatarMenuOpen(false);
			}
		};

		const handleKeyDown = (event: KeyboardEvent) => {
			if (event.key === "Escape") {
				setIsAvatarMenuOpen(false);
				avatarButtonRef.current?.focus();
			}
		};

		document.addEventListener("mousedown", handlePointerDown);
		document.addEventListener("keydown", handleKeyDown);
		return () => {
			document.removeEventListener("mousedown", handlePointerDown);
			document.removeEventListener("keydown", handleKeyDown);
		};
	}, [isAvatarMenuOpen]);

	useEffect(() => {
		if (!isAccountMenuOpen) return;

		const handlePointerDown = (event: MouseEvent) => {
			if (
				accountMenuRef.current &&
				!accountMenuRef.current.contains(event.target as Node)
			) {
				setIsAccountMenuOpen(false);
			}
		};

		const handleKeyDown = (event: KeyboardEvent) => {
			if (event.key === "Escape") {
				setIsAccountMenuOpen(false);
				accountMenuButtonRef.current?.focus();
			}
		};

		document.addEventListener("mousedown", handlePointerDown);
		document.addEventListener("keydown", handleKeyDown);
		return () => {
			document.removeEventListener("mousedown", handlePointerDown);
			document.removeEventListener("keydown", handleKeyDown);
		};
	}, [isAccountMenuOpen]);

	if (!profile) {
		return (
			<main
				id="main-content"
				tabIndex={-1}
				className="flex min-w-0 flex-1 flex-col items-center justify-center gap-4 overflow-x-clip px-3.5 pt-4 pb-20 text-center outline-none sm:px-6 sm:py-16"
			>
				<span className="flex size-16 items-center justify-center rounded-full border border-border bg-muted text-muted-foreground">
					<User aria-hidden="true" className="size-7" />
				</span>
				<div className="space-y-1">
					<h1 className="text-xl font-bold tracking-tight">
						Profil tidak ditemukan
					</h1>
					<p className="text-sm text-muted-foreground">
						Akun <strong>@{username}</strong> belum terdaftar di Umastagram.
					</p>
				</div>
				<Link
					to="/"
					className="inline-flex min-h-10 items-center gap-2 rounded-full bg-primary px-5 text-sm font-semibold text-primary-foreground transition-opacity hover:opacity-90"
				>
					<ArrowLeft aria-hidden="true" className="size-4" />
					Kembali ke Beranda
				</Link>
			</main>
		);
	}

	const userPosts = [...createdPosts, ...MOCKUP_POSTS].filter(
		(p) => p.username === (baseProfile?.username ?? profile.username),
	);
	const displayFollowers = profile.followersCount + (isFollowing ? 1 : 0);
	const isMuted = mutedMap[profile.username] ?? false;
	const isBlocked = blockedMap[profile.username] ?? false;

	const activeComments = selectedPost
		? (commentsMap[selectedPost.id] ?? selectedPost.initialComments)
		: [];
	const activeLiked = selectedPost
		? (likedPosts[selectedPost.id] ?? false)
		: false;
	const activeSaved = selectedPost
		? (savedPosts[selectedPost.id] ?? false)
		: false;
	const activeLikeCount = selectedPost
		? selectedPost.initialLikes + (activeLiked ? 1 : 0)
		: 0;
	const activeShareCount = selectedPost
		? selectedPost.initialShares + (shareDeltaMap[selectedPost.id] ?? 0)
		: 0;

	function profileUrl(): string {
		if (!profile) return window.location.href;
		const path = isOwnProfile ? "/profile" : `/profile/${profile.username}`;
		return `${window.location.origin}${path}`;
	}

	function handleFollowClick() {
		if (!profile) return;
		const next = toggleFollow(profile.username);
		if (next) {
			toast.success(`Sekarang mengikuti ${profile.username}.`);
		} else {
			toast.info(`Berhenti mengikuti ${profile.username}.`);
		}
	}

	async function handleCopyProfileLink() {
		setIsAccountMenuOpen(false);
		try {
			await navigator.clipboard.writeText(profileUrl());
			toast.success("Link profil disalin.");
		} catch {
			toast.error("Gagal menyalin link profil.");
		}
	}

	async function handleShareProfile() {
		setIsAccountMenuOpen(false);
		if (!profile) return;
		const url = profileUrl();
		if (typeof navigator.share === "function") {
			try {
				await navigator.share({
					title: `${profile.displayName} (@${profile.username}) · Umastagram`,
					text: profile.bio,
					url,
				});
				return;
			} catch {
				// Pengguna membatalkan dialog share.
				return;
			}
		}
		try {
			await navigator.clipboard.writeText(url);
			toast.success("Link profil disalin untuk dibagikan.");
		} catch {
			toast.error("Gagal membagikan profil.");
		}
	}

	function handleToggleMute() {
		if (!profile) return;
		setIsAccountMenuOpen(false);
		const nextMuted = !(mutedMap[profile.username] ?? false);
		setMutedMap((prev) => ({
			...prev,
			[profile.username]: nextMuted,
		}));
		toast.info(
			nextMuted
				? `Akun ${profile.username} dibisukan (mockup).`
				: `Notifikasi dari ${profile.username} diaktifkan kembali (mockup).`,
		);
	}

	function handleToggleBlock() {
		if (!profile) return;
		setIsAccountMenuOpen(false);
		const nextBlocked = !(blockedMap[profile.username] ?? false);
		setBlockedMap((prev) => ({
			...prev,
			[profile.username]: nextBlocked,
		}));
		toast.warning(
			nextBlocked
				? `Akun ${profile.username} diblokir (mockup).`
				: `Blokir untuk ${profile.username} dibuka (mockup).`,
		);
	}

	function handleReportAccount() {
		if (!profile) return;
		setIsAccountMenuOpen(false);
		toast.warning(`Laporan akun ${profile.username} diterima (mockup).`);
	}

	function handleShareSelected(platform: string) {
		if (!selectedPost) return;
		const postId = selectedPost.id;
		setShareDeltaMap((prev) => ({
			...prev,
			[postId]: (prev[postId] ?? 0) + 1,
		}));
		toast.success(`Dibagikan ke ${platform} (mockup).`);
	}

	function handleAddComment(payload: NewCommentPayload) {
		if (!selectedPost) return;
		const post = selectedPost;
		const postId = post.id;
		const userCommentId = `${postId}-pc-${Date.now()}`;
		const parentId = payload.parentCommentId;

		setCommentsMap((prev) => {
			const existing = prev[postId] ?? post.initialComments;
			return {
				...prev,
				[postId]: appendCommentOrReply(
					existing,
					{
						id: userCommentId,
						username: CURRENT_USER_USERNAME,
						replyToUsername: payload.replyToUsername,
						text: payload.text,
						timeAgo: "Baru saja",
						avatarSrc: currentUser.avatarSrc,
						avatarPosition: currentUser.avatarPosition,
						mediaSrc: payload.mediaSrc,
						mediaAlt: payload.mediaAlt,
						mediaIsGif: payload.mediaIsGif,
					},
					parentId,
				),
			};
		});

		const replyAuthor =
			payload.replyToUsername &&
			payload.replyToUsername !== CURRENT_USER_USERNAME &&
			USER_PROFILES[payload.replyToUsername]
				? payload.replyToUsername
				: pickReplyAuthor(post.username, payload.text);

		if (replyAuthor && USER_PROFILES[replyAuthor]) {
			const authorProfile = USER_PROFILES[replyAuthor];
			const targetParentId = parentId ?? userCommentId;
			const delayMs = 1100 + Math.floor(Math.random() * 500);
			const timer = window.setTimeout(() => {
				replyTimersRef.current = replyTimersRef.current.filter(
					(id) => id !== timer,
				);
				const replyText = getUmaAutoReply(
					replyAuthor,
					payload.text,
					post.description,
				);
				setCommentsMap((prev) => {
					const existing = prev[postId] ?? post.initialComments;
					return {
						...prev,
						[postId]: appendCommentOrReply(
							existing,
							{
								id: `${postId}-pcr-${Date.now()}`,
								username: replyAuthor,
								replyToUsername: CURRENT_USER_USERNAME,
								text: replyText,
								timeAgo: "Baru saja",
								avatarSrc: authorProfile.avatarSrc,
								avatarPosition: authorProfile.avatarPosition,
							},
							targetParentId,
						),
					};
				});
				addActivity({
					username: replyAuthor,
					kind: "reply",
					action: "membalas komentarmu",
					snippet: replyText,
					contextText: payload.text
						? `Pada komentarmu: ${payload.text}`
						: `Pada postingan @${post.username}`,
					timeAgo: "Baru saja",
					avatarSrc: authorProfile.avatarSrc,
					avatarPosition: authorProfile.avatarPosition,
					thumbSrc: post.imageSrc,
					postId,
				});
			}, delayMs);
			replyTimersRef.current.push(timer);
		}
	}

	return (
		<>
			<main
				id="main-content"
				tabIndex={-1}
				className="flex min-w-0 flex-1 justify-center overflow-x-clip px-3.5 pt-4 pb-20 outline-none sm:px-6 sm:py-6 lg:px-10 lg:py-8"
			>
				<div className="flex w-full min-w-0 max-w-[820px] flex-col gap-6 sm:gap-8">
					{/* Profile header */}
					<section className="flex flex-col items-center gap-5 pt-2 sm:flex-row sm:items-start sm:gap-10 sm:pt-3">
						{isOwnProfile ? (
							<div ref={avatarMenuRef} className="relative shrink-0">
								{userNote && (
									<button
										type="button"
										onClick={() => openCreateModal("note")}
										title={PROFILE_NOTE_COPY[language].editNote}
										className="absolute -top-5 left-1/2 z-10 max-w-[140px] -translate-x-1/2 truncate rounded-full border border-border bg-popover px-2.5 py-1 text-[11px] font-medium text-popover-foreground shadow-sm transition-transform hover:scale-105"
									>
										{userNote.text}
									</button>
								)}

								<button
									ref={avatarButtonRef}
									type="button"
									aria-expanded={isAvatarMenuOpen}
									aria-controls={avatarMenuId}
									aria-label={PROFILE_NOTE_COPY[language].avatarMenuAria}
									onClick={() => setIsAvatarMenuOpen((prev) => !prev)}
									className="group flex size-24 overflow-hidden rounded-full border border-border bg-white/90 shadow-xs transition-transform hover:scale-[1.03] active:scale-[0.98] sm:size-28"
								>
									{profile.avatarSrc ? (
										<img
											src={profile.avatarSrc}
											alt={profile.displayName}
											width={112}
											height={112}
											fetchPriority="high"
											className={cn(
												"size-full object-cover transition-opacity group-hover:opacity-90",
												profile.avatarPosition ?? "object-center",
											)}
										/>
									) : (
										<span className="flex size-full items-center justify-center bg-muted text-muted-foreground">
											<User aria-hidden="true" className="size-10" />
										</span>
									)}
								</button>

								{isAvatarMenuOpen && (
									<div
										id={avatarMenuId}
										className="absolute top-[calc(100%+0.5rem)] left-1/2 z-30 flex w-48 -translate-x-1/2 flex-col gap-0.5 rounded-2xl border border-border bg-popover p-1.5 text-popover-foreground shadow-xl sm:left-0 sm:translate-x-0"
									>
										<button
											type="button"
											onClick={() => {
												setIsAvatarMenuOpen(false);
												openCreateModal("status");
											}}
											className="flex min-h-9 w-full items-center gap-2.5 rounded-xl px-3 text-left text-xs font-semibold text-foreground transition-colors hover:bg-muted"
										>
											<Sparkles
												aria-hidden="true"
												className="size-4 shrink-0 text-muted-foreground"
											/>
											<span>{PROFILE_NOTE_COPY[language].newStatus}</span>
										</button>
										<button
											type="button"
											onClick={() => {
												setIsAvatarMenuOpen(false);
												openCreateModal("note");
											}}
											className="flex min-h-9 w-full items-center gap-2.5 rounded-xl px-3 text-left text-xs font-semibold text-foreground transition-colors hover:bg-muted"
										>
											<MessageSquareText
												aria-hidden="true"
												className="size-4 shrink-0 text-muted-foreground"
											/>
											<span>{PROFILE_NOTE_COPY[language].newNote}</span>
										</button>
									</div>
								)}
							</div>
						) : profile.avatarSrc ? (
							<span className="flex size-24 shrink-0 overflow-hidden rounded-full border border-border bg-white/90 shadow-xs sm:size-28">
								<img
									src={profile.avatarSrc}
									alt={profile.displayName}
									width={112}
									height={112}
									fetchPriority="high"
									className={cn(
										"size-full object-cover",
										profile.avatarPosition ?? "object-center",
									)}
								/>
							</span>
						) : (
							<span className="flex size-24 shrink-0 items-center justify-center rounded-full border border-border bg-muted text-muted-foreground sm:size-28">
								<User aria-hidden="true" className="size-10" />
							</span>
						)}

						<div className="flex min-w-0 flex-1 flex-col items-center gap-4 text-center sm:items-start sm:text-left">
							<div className="flex flex-wrap items-center justify-center gap-3 sm:justify-start">
								<h1 className="flex items-center gap-1.5 text-xl leading-7 font-bold tracking-tight sm:text-2xl sm:leading-8">
									{isOwnProfile && currentUser.isPrivate && (
										<Lock
											aria-label="Akun privat"
											className="size-4 shrink-0 text-muted-foreground sm:size-5"
										/>
									)}
									<span>{profile.username}</span>
								</h1>

								<div className="flex items-center gap-2">
									{isOwnProfile ? (
										<>
											<Link
												to="/settings"
												className="inline-flex h-9 items-center rounded-full border border-border bg-card px-4 text-xs leading-none font-semibold transition-colors hover:bg-muted sm:h-8 sm:px-4"
											>
												Edit profil
											</Link>
											<Link
												to="/settings"
												aria-label="Pengaturan"
												className="inline-flex size-9 items-center justify-center rounded-full border border-border bg-card text-foreground transition-colors hover:bg-muted sm:size-8"
											>
												<Settings aria-hidden="true" className="size-4" />
											</Link>
										</>
									) : (
										<button
											type="button"
											aria-pressed={isFollowing}
											onClick={handleFollowClick}
											className={cn(
												"inline-flex h-9 items-center rounded-full px-4.5 text-xs leading-none font-semibold transition-colors sm:h-8",
												isFollowing
													? "border border-border bg-muted text-foreground hover:bg-accent"
													: "bg-primary text-primary-foreground hover:opacity-90",
											)}
										>
											{isFollowing ? "Following" : "Follow"}
										</button>
									)}

									{/* Account three-dot menu */}
									<div ref={accountMenuRef} className="relative">
										<button
											ref={accountMenuButtonRef}
											type="button"
											aria-expanded={isAccountMenuOpen}
											aria-controls={accountMenuId}
											aria-label="Menu akun"
											onClick={() => setIsAccountMenuOpen((prev) => !prev)}
											className="inline-flex size-9 items-center justify-center rounded-full border border-border bg-card text-foreground transition-colors hover:bg-muted sm:size-8"
										>
											<MoreHorizontal aria-hidden="true" className="size-4" />
										</button>

										{isAccountMenuOpen && (
											<div
												id={accountMenuId}
												className="absolute top-full left-1/2 z-30 mt-2 w-52 max-w-[calc(100vw-2rem)] -translate-x-1/2 rounded-2xl border border-border bg-popover p-1.5 text-popover-foreground shadow-xl sm:right-0 sm:left-auto sm:translate-x-0"
											>
												<button
													type="button"
													onClick={() => {
														void handleCopyProfileLink();
													}}
													className="flex w-full items-center gap-2.5 rounded-xl px-3 py-2 text-left text-xs font-medium text-foreground transition-colors hover:bg-muted"
												>
													<Link2
														aria-hidden="true"
														className="size-3.5 text-muted-foreground"
													/>
													<span>Copy link profil</span>
												</button>

												<button
													type="button"
													onClick={() => {
														void handleShareProfile();
													}}
													className="flex w-full items-center gap-2.5 rounded-xl px-3 py-2 text-left text-xs font-medium text-foreground transition-colors hover:bg-muted"
												>
													<Share2
														aria-hidden="true"
														className="size-3.5 text-muted-foreground"
													/>
													<span>Share profil</span>
												</button>

												{isOwnProfile ? (
													<>
														<div className="my-1 border-t border-border" />
														<Link
															to="/saved"
															onClick={() => setIsAccountMenuOpen(false)}
															className="flex w-full items-center gap-2.5 rounded-xl px-3 py-2 text-left text-xs font-medium text-foreground transition-colors hover:bg-muted"
														>
															<Bookmark
																aria-hidden="true"
																className="size-3.5 text-muted-foreground"
															/>
															<span>Tersimpan</span>
														</Link>
														<Link
															to="/likes"
															onClick={() => setIsAccountMenuOpen(false)}
															className="flex w-full items-center gap-2.5 rounded-xl px-3 py-2 text-left text-xs font-medium text-foreground transition-colors hover:bg-muted"
														>
															<Heart
																aria-hidden="true"
																className="size-3.5 text-muted-foreground"
															/>
															<span>Disukai</span>
														</Link>
														<Link
															to="/settings"
															onClick={() => setIsAccountMenuOpen(false)}
															className="flex w-full items-center gap-2.5 rounded-xl px-3 py-2 text-left text-xs font-medium text-foreground transition-colors hover:bg-muted"
														>
															<Settings
																aria-hidden="true"
																className="size-3.5 text-muted-foreground"
															/>
															<span>Pengaturan akun</span>
														</Link>
													</>
												) : (
													<>
														<button
															type="button"
															onClick={handleToggleMute}
															className="flex w-full items-center gap-2.5 rounded-xl px-3 py-2 text-left text-xs font-medium text-foreground transition-colors hover:bg-muted"
														>
															{isMuted ? (
																<Bell
																	aria-hidden="true"
																	className="size-3.5 text-muted-foreground"
																/>
															) : (
																<BellOff
																	aria-hidden="true"
																	className="size-3.5 text-muted-foreground"
																/>
															)}
															<span>
																{isMuted
																	? "Aktifkan notifikasi"
																	: "Bisukan akun"}
															</span>
														</button>

														<div className="my-1 border-t border-border" />

														<button
															type="button"
															onClick={handleToggleBlock}
															className="flex w-full items-center gap-2.5 rounded-xl px-3 py-2 text-left text-xs font-medium text-destructive transition-colors hover:bg-destructive/10"
														>
															<Ban aria-hidden="true" className="size-3.5" />
															<span>
																{isBlocked ? "Buka blokir" : "Blokir akun"}
															</span>
														</button>

														<button
															type="button"
															onClick={handleReportAccount}
															className="flex w-full items-center gap-2.5 rounded-xl px-3 py-2 text-left text-xs font-medium text-destructive transition-colors hover:bg-destructive/10"
														>
															<Flag aria-hidden="true" className="size-3.5" />
															<span>Laporkan akun</span>
														</button>
													</>
												)}
											</div>
										)}
									</div>
								</div>
							</div>

							{/* Stats */}
							<div className="flex flex-wrap items-center justify-center gap-x-5 gap-y-1 text-[13px] tabular-nums sm:justify-start sm:gap-6 sm:text-sm">
								<p>
									<strong className="font-bold text-foreground">
										{exactNumber.format(userPosts.length)}
									</strong>{" "}
									<span className="text-muted-foreground">postingan</span>
								</p>
								<p>
									<strong className="font-bold text-foreground">
										{compactNumber.format(displayFollowers)}
									</strong>{" "}
									<span className="text-muted-foreground">pengikut</span>
								</p>
								<p>
									<strong className="font-bold text-foreground">
										{exactNumber.format(profile.followingCount)}
									</strong>{" "}
									<span className="text-muted-foreground">mengikuti</span>
								</p>
							</div>

							{/* Display name, bio & links */}
							<div className="max-w-lg space-y-1">
								<p className="text-sm font-semibold text-foreground">
									{profile.displayName}
								</p>
								<p className="text-sm leading-relaxed text-muted-foreground">
									{profile.bio}
								</p>
								{isOwnProfile &&
									(currentUser.customLinkUrl || currentUser.instagramUrl) && (
										<div className="flex flex-wrap items-center justify-center gap-x-4 gap-y-1.5 pt-1.5 sm:justify-start">
											{currentUser.customLinkUrl && (
												<a
													href={currentUser.customLinkUrl}
													target="_blank"
													rel="noopener noreferrer"
													className="inline-flex max-w-full items-center gap-1.5 text-xs font-semibold text-blue-600 transition-opacity hover:underline hover:opacity-85 dark:text-sky-400"
												>
													<Link2
														aria-hidden="true"
														className="size-3.5 shrink-0"
													/>
													<span className="truncate">
														{currentUser.customLinkLabel ||
															formatLinkHostname(currentUser.customLinkUrl)}
													</span>
												</a>
											)}
											{currentUser.instagramUrl && (
												<a
													href={currentUser.instagramUrl}
													target="_blank"
													rel="noopener noreferrer"
													className="inline-flex max-w-full items-center gap-1.5 text-xs font-semibold text-foreground transition-opacity hover:underline hover:opacity-80"
												>
													<svg
														aria-hidden="true"
														viewBox="0 0 24 24"
														className="size-3.5 shrink-0 fill-current"
													>
														<path d={siInstagram.path} />
													</svg>
													<span className="truncate">
														{formatInstagramLabel(currentUser.instagramUrl)}
													</span>
												</a>
											)}
										</div>
									)}
							</div>
						</div>
					</section>

					{/* Posts section */}
					<section className="border-t border-border pt-5 sm:pt-6">
						<div className="mb-4 flex items-center gap-2 text-xs font-semibold tracking-wider text-foreground uppercase sm:mb-5">
							<Grid3x3 aria-hidden="true" className="size-4" />
							<span>Postingan</span>
						</div>

						{userPosts.length > 0 ? (
							<div className="grid grid-cols-2 gap-2.5 sm:grid-cols-3 sm:gap-3.5">
								{userPosts.map((post) => {
									const postComments =
										commentsMap[post.id] ?? post.initialComments;
									const postLikes =
										post.initialLikes + (likedPosts[post.id] ? 1 : 0);
									const isReelPost = Boolean(
										post.isReel || post.aspectRatio === "9:16",
									);

									return (
										<button
											key={post.id}
											type="button"
											onClick={() => {
												if (isReelPost) {
													setFocusedReelId(post.id);
													void navigate({ to: "/reels", hash: post.id });
													return;
												}
												setSelectedPost(post);
											}}
											aria-label={
												isReelPost
													? `Putar UmaReels ${post.title ?? post.username}`
													: `Buka postingan ${post.title ?? post.username}`
											}
											className="group relative aspect-square w-full overflow-hidden rounded-xl border border-border bg-muted/60 text-left focus-visible:outline-2 focus-visible:outline-ring"
										>
											{isReelPost && (
												<span
													aria-hidden="true"
													className="pointer-events-none absolute top-2 right-2 z-10 inline-flex size-6 items-center justify-center rounded-full bg-black/55 text-white backdrop-blur-xs"
												>
													<Clapperboard className="size-3.5" />
												</span>
											)}
											{post.videoSrc ? (
												<video
													src={post.videoSrc}
													muted
													playsInline
													preload="metadata"
													style={{
														filter: post.mediaFilterStyle,
														transform: post.mediaZoom
															? `scale(${post.mediaZoom})`
															: undefined,
													}}
													className="size-full object-cover transition-transform duration-300 group-hover:scale-[1.04]"
												>
													<track kind="captions" />
												</video>
											) : post.imageSrc ? (
												<img
													src={post.imageSrc}
													alt={post.imageAlt ?? post.title ?? post.username}
													loading="lazy"
													style={{
														filter: post.mediaFilterStyle,
														transform: post.mediaZoom
															? `scale(${post.mediaZoom})`
															: undefined,
													}}
													className="size-full object-cover transition-transform duration-300 group-hover:scale-[1.04]"
												/>
											) : (
												<div className="flex size-full flex-col items-center justify-center gap-2 p-3 text-center">
													<img
														src={umaLogo}
														alt=""
														width={40}
														height={40}
														className="size-10 object-contain opacity-20 invert dark:invert-0"
													/>
													<span className="rounded-full border border-border bg-background/80 px-2 py-0.5 text-[10px] font-semibold text-muted-foreground">
														{post.aspectRatio}
													</span>
												</div>
											)}

											{/* Hover overlay */}
											<div className="absolute inset-0 flex items-center justify-center gap-4 bg-black/50 text-xs font-semibold text-white opacity-0 transition-opacity duration-200 group-hover:opacity-100 group-focus-visible:opacity-100">
												{!post.hideLikeCount && (
													<span className="inline-flex items-center gap-1 tabular-nums">
														<img
															src={likeColored}
															alt=""
															width={18}
															height={18}
															className="size-[18px] object-contain"
														/>
														{exactNumber.format(postLikes)}
													</span>
												)}
												{!post.hideCommentCount && (
													<span className="inline-flex items-center gap-1 tabular-nums">
														<MessageCircle
															aria-hidden="true"
															className="size-4"
														/>
														{exactNumber.format(countAllComments(postComments))}
													</span>
												)}
											</div>
										</button>
									);
								})}
							</div>
						) : (
							<div className="flex flex-col items-center justify-center gap-2 rounded-2xl border border-dashed border-border bg-card/50 px-6 py-14 text-center">
								<p className="text-sm font-semibold text-foreground">
									Belum ada postingan
								</p>
								<p className="text-xs text-muted-foreground">
									Postingan dari @{profile.username} akan muncul di sini.
								</p>
							</div>
						)}
					</section>
				</div>
			</main>

			{selectedPost && (
				<PostCommentsModal
					open
					post={selectedPost}
					comments={activeComments}
					isLiked={activeLiked}
					isSaved={activeSaved}
					likeCount={activeLikeCount}
					shareCount={activeShareCount}
					onClose={() => setSelectedPost(null)}
					onToggleLike={() => {
						toggleLike(selectedPost.id);
					}}
					onToggleSave={() => {
						const next = toggleSave(selectedPost.id);
						toast.success(
							next ? "Postingan disimpan." : "Dihapus dari tersimpan.",
						);
					}}
					onShare={handleShareSelected}
					onDirectShared={(count) =>
						setShareDeltaMap((prev) => ({
							...prev,
							[selectedPost.id]: (prev[selectedPost.id] ?? 0) + count,
						}))
					}
					onAddComment={handleAddComment}
				/>
			)}
		</>
	);
}
