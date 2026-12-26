import { Link, useNavigate } from "@tanstack/react-router";
import {
	Bookmark,
	ChevronLeft,
	ChevronRight,
	Clapperboard,
	ExternalLink,
	Flag,
	Link2,
	MessageCircle,
	MoreHorizontal,
	Share2,
	User,
} from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import { useEffect, useId, useRef, useState } from "react";
import { toast } from "sonner";
import likeColored from "#/assets/images/umastagram-like-colored.png";
import likeGrey from "#/assets/images/umastagram-like-grey.png";
import umaLogo from "#/assets/images/umastagram-logo.png";
import {
	appendCommentOrReply,
	CURRENT_USER_USERNAME,
	countAllComments,
	getUmaAutoReply,
	type PostAspectRatio,
	type PostComment,
	type PostMockupData,
	pickReplyAuthor,
	USER_PROFILES,
} from "#/data/mock-data";
import {
	formatLocalizedTimeAgo,
	getLocalizedCommentText,
	getLocalizedPostDescription,
} from "#/data/mock-translations";
import { cn } from "#/lib/utils";
import { useUiStore } from "#/stores/use-ui-store";
import { renderRichText } from "./CreateMediaHelpers";
import { type NewCommentPayload, PostCommentsModal } from "./PostCommentsModal";
import { type SharePlatform, SharePopover } from "./SharePopover";
import { VideoPlayer } from "./VideoPlayer";

export type { PostAspectRatio, PostComment, PostMockupData };

const numberFormatter = new Intl.NumberFormat("id-ID");

const ASPECT_CLASS_MAP: Record<PostAspectRatio, string> = {
	"1:1": "",
	"16:9": "",
	"9:16": "mx-auto sm:ml-0 sm:mr-auto",
	"4:3": "",
	"3:4": "mx-auto sm:ml-0 sm:mr-auto",
};

interface PostCardMockupProps {
	post: PostMockupData;
	priority?: boolean;
}

function AuthorLink({
	username,
	className,
	children,
}: {
	username: string;
	className?: string;
	children: React.ReactNode;
}) {
	if (username === CURRENT_USER_USERNAME) {
		return (
			<Link to="/profile" className={className}>
				{children}
			</Link>
		);
	}
	return (
		<Link to="/profile/$username" params={{ username }} className={className}>
			{children}
		</Link>
	);
}

export function PostCardMockup({
	post,
	priority = false,
}: PostCardMockupProps) {
	const isLiked = useUiStore((state) => state.likedPosts[post.id] ?? false);
	const isSaved = useUiStore((state) => state.savedPosts[post.id] ?? false);
	const toggleLike = useUiStore((state) => state.toggleLike);
	const toggleSave = useUiStore((state) => state.toggleSave);
	const currentUser = useUiStore((state) => state.currentUser);
	const addActivity = useUiStore((state) => state.addActivity);
	const setFocusedReelId = useUiStore((state) => state.setFocusedReelId);
	const language = useUiStore((state) => state.language);
	const localizedDescription = getLocalizedPostDescription(
		post.id,
		post.description,
		language,
	);
	const localizedTimeAgo = formatLocalizedTimeAgo(post.timeAgo, language);
	const navigate = useNavigate();
	const [showBurst, setShowBurst] = useState(false);
	const [isMenuOpen, setIsMenuOpen] = useState(false);
	const [isCommentsOpen, setIsCommentsOpen] = useState(false);
	const [activeSlide, setActiveSlide] = useState(0);
	const [shareCount, setShareCount] = useState(post.initialShares);
	const [comments, setComments] = useState<PostComment[]>(post.initialComments);

	const mediaSlides =
		post.mediaItems && post.mediaItems.length > 0
			? post.mediaItems
			: post.videoSrc
				? [{ src: post.videoSrc, isVideo: true, alt: post.imageAlt }]
				: post.imageSrc
					? [{ src: post.imageSrc, isVideo: false, alt: post.imageAlt }]
					: [];
	const currentSlide = mediaSlides[activeSlide] ?? mediaSlides[0] ?? null;

	const burstTimerRef = useRef<number | null>(null);
	const replyTimersRef = useRef<number[]>([]);
	const menuContainerRef = useRef<HTMLDivElement>(null);
	const menuTriggerRef = useRef<HTMLButtonElement>(null);
	const menuId = useId();
	const isReelPost = Boolean(post.isReel || post.aspectRatio === "9:16");

	useEffect(() => {
		return () => {
			if (burstTimerRef.current !== null) {
				window.clearTimeout(burstTimerRef.current);
			}
			for (const timer of replyTimersRef.current) {
				window.clearTimeout(timer);
			}
		};
	}, []);

	useEffect(() => {
		if (!isMenuOpen) return;

		const handlePointerDown = (event: PointerEvent) => {
			if (
				event.target instanceof Node &&
				!menuContainerRef.current?.contains(event.target)
			) {
				setIsMenuOpen(false);
			}
		};

		const handleKeyDown = (event: KeyboardEvent) => {
			if (event.key === "Escape") {
				event.preventDefault();
				setIsMenuOpen(false);
				menuTriggerRef.current?.focus();
			}
		};

		document.addEventListener("pointerdown", handlePointerDown);
		document.addEventListener("keydown", handleKeyDown);

		return () => {
			document.removeEventListener("pointerdown", handlePointerDown);
			document.removeEventListener("keydown", handleKeyDown);
		};
	}, [isMenuOpen]);

	const likeCount = post.initialLikes + (isLiked ? 1 : 0);
	const highlightComments = comments.slice(0, 2);

	function triggerDoubleClickLike() {
		toggleLike(post.id, true);
		setShowBurst(true);
		if (burstTimerRef.current !== null) {
			window.clearTimeout(burstTimerRef.current);
		}
		burstTimerRef.current = window.setTimeout(() => {
			setShowBurst(false);
			burstTimerRef.current = null;
		}, 650);
	}

	async function handleCopyLink() {
		setIsMenuOpen(false);
		try {
			await navigator.clipboard.writeText(window.location.href);
			toast.success("Link postingan disalin.");
		} catch {
			toast.error("Gagal menyalin link.");
		}
	}

	async function handleShare(platform?: SharePlatform) {
		setIsMenuOpen(false);
		if (platform) {
			setShareCount((prev) => prev + 1);
			toast.success(`Dibagikan ke ${platform} (mockup).`);
			return;
		}
		if (typeof navigator !== "undefined" && navigator.share) {
			try {
				await navigator.share({
					title: post.title ?? post.username,
					url: window.location.href,
				});
				setShareCount((prev) => prev + 1);
				return;
			} catch {
				// Pengguna membatalkan dialog share.
				return;
			}
		}
		setShareCount((prev) => prev + 1);
		await handleCopyLink();
	}

	function handleToggleSave() {
		const next = toggleSave(post.id);
		toast.success(
			next ? "Postingan disimpan." : "Postingan dihapus dari tersimpan.",
		);
		setIsMenuOpen(false);
	}

	function handleOpenPost() {
		setIsMenuOpen(false);
		setIsCommentsOpen(true);
	}

	function handleReport() {
		setIsMenuOpen(false);
		toast.warning("Laporan diterima (mockup).");
	}

	function handleAddComment(payload: NewCommentPayload) {
		const userCommentId = `${post.id}-c-${Date.now()}`;
		const parentId = payload.parentCommentId;

		setComments((prev) =>
			appendCommentOrReply(
				prev,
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
		);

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
				setComments((prev) =>
					appendCommentOrReply(
						prev,
						{
							id: `${post.id}-cr-${Date.now()}`,
							username: replyAuthor,
							replyToUsername: CURRENT_USER_USERNAME,
							text: replyText,
							timeAgo: "Baru saja",
							avatarSrc: authorProfile.avatarSrc,
							avatarPosition: authorProfile.avatarPosition,
						},
						targetParentId,
					),
				);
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
					postId: post.id,
				});
			}, delayMs);
			replyTimersRef.current.push(timer);
		}
	}

	function handleOpenUmaReels() {
		setFocusedReelId(post.id);
		void navigate({ to: "/reels", hash: post.id });
	}

	return (
		<>
			<article
				aria-label={post.title ?? `Postingan ${post.username}`}
				className="w-full max-w-[480px]"
			>
				{/* Bordered box ONLY on the post media frame */}
				<div
					data-ratio={post.aspectRatio}
					className={cn(
						"uma-post-frame relative rounded-2xl border border-border bg-card shadow-sm",
						ASPECT_CLASS_MAP[post.aspectRatio],
					)}
				>
					{/* Clipped inner layer for media + gradient overlay */}
					{/* biome-ignore lint/a11y/noStaticElementInteractions: shortcut double-click opsional; tombol Suka utama tersedia di bawah media */}
					<div
						onDoubleClick={triggerDoubleClickLike}
						className={cn(
							"absolute inset-0 flex select-none flex-col items-center justify-center gap-3 overflow-hidden rounded-2xl bg-muted/60 text-center",
							!currentSlide && "px-6",
						)}
					>
						{currentSlide ? (
							currentSlide.isVideo ? (
								<VideoPlayer
									src={currentSlide.src}
									autoPlayWhenVisible
									paused={isCommentsOpen}
									minimalControls
									onVideoClick={isReelPost ? handleOpenUmaReels : undefined}
									style={{
										filter: post.mediaFilterStyle,
										transform: post.mediaZoom
											? `scale(${post.mediaZoom})`
											: undefined,
									}}
									className={post.mediaFilter}
								/>
							) : isReelPost ? (
								<button
									type="button"
									onClick={handleOpenUmaReels}
									aria-label={`Putar UmaReels ${post.title ?? post.username}`}
									className="size-full cursor-pointer border-0 bg-transparent p-0"
								>
									<img
										src={currentSlide.src}
										alt={currentSlide.alt ?? post.imageAlt ?? post.title}
										fetchPriority={
											priority && activeSlide === 0 ? "high" : undefined
										}
										loading={priority && activeSlide === 0 ? undefined : "lazy"}
										style={{
											filter: post.mediaFilterStyle,
											transform: post.mediaZoom
												? `scale(${post.mediaZoom})`
												: undefined,
										}}
										className={cn("size-full object-cover", post.mediaFilter)}
									/>
								</button>
							) : (
								<img
									src={currentSlide.src}
									alt={currentSlide.alt ?? post.imageAlt ?? post.title}
									fetchPriority={
										priority && activeSlide === 0 ? "high" : undefined
									}
									loading={priority && activeSlide === 0 ? undefined : "lazy"}
									style={{
										filter: post.mediaFilterStyle,
										transform: post.mediaZoom
											? `scale(${post.mediaZoom})`
											: undefined,
									}}
									className={cn("size-full object-cover", post.mediaFilter)}
								/>
							)
						) : (
							<>
								<img
									src={umaLogo}
									alt=""
									width={64}
									height={64}
									className="size-16 object-contain opacity-15 invert dark:invert-0"
								/>
								<div className="space-y-1">
									<span className="inline-block rounded-full border border-border bg-background/75 px-2.5 py-0.5 text-[11px] font-semibold tabular-nums text-muted-foreground">
										{post.aspectRatio}
									</span>
									<p className="text-sm font-medium text-muted-foreground">
										{post.placeholderLabel}
									</p>
									<p className="text-xs text-muted-foreground/80">
										Ketuk dua kali untuk menyukai
									</p>
								</div>
							</>
						)}

						{/* Carousel controls for multi-photo posts */}
						{mediaSlides.length > 1 && (
							<>
								<button
									type="button"
									aria-label="Foto sebelumnya"
									disabled={activeSlide === 0}
									onClick={(event) => {
										event.stopPropagation();
										setActiveSlide((prev) => Math.max(0, prev - 1));
									}}
									className="absolute top-1/2 left-2.5 z-20 inline-flex size-10 -translate-y-1/2 items-center justify-center rounded-full bg-black/55 text-white backdrop-blur-xs transition-opacity hover:bg-black/75 disabled:opacity-0 md:size-8"
								>
									<ChevronLeft
										aria-hidden="true"
										className="size-5 md:size-4"
									/>
								</button>
								<button
									type="button"
									aria-label="Foto berikutnya"
									disabled={activeSlide === mediaSlides.length - 1}
									onClick={(event) => {
										event.stopPropagation();
										setActiveSlide((prev) =>
											Math.min(mediaSlides.length - 1, prev + 1),
										);
									}}
									className="absolute top-1/2 right-2.5 z-20 inline-flex size-10 -translate-y-1/2 items-center justify-center rounded-full bg-black/55 text-white backdrop-blur-xs transition-opacity hover:bg-black/75 disabled:opacity-0 md:size-8"
								>
									<ChevronRight
										aria-hidden="true"
										className="size-5 md:size-4"
									/>
								</button>
								<div className="pointer-events-none absolute inset-x-0 bottom-3 z-20 flex justify-center gap-1.5">
									{mediaSlides.map((slide, idx) => (
										<span
											key={slide.src}
											className={cn(
												"size-1.5 rounded-full transition-colors",
												idx === activeSlide ? "bg-white" : "bg-white/45",
											)}
										/>
									))}
								</div>
							</>
						)}

						{/* Subtle top scrim for overlay header readability */}
						<div
							aria-hidden="true"
							className="pointer-events-none absolute inset-x-0 top-0 h-24 bg-linear-to-b from-black/55 via-black/20 to-transparent"
						/>

						<AnimatePresence>
							{showBurst && (
								<motion.img
									key="like-burst"
									src={likeColored}
									alt=""
									aria-hidden="true"
									initial={{ opacity: 0, scale: 0.4 }}
									animate={{ opacity: 1, scale: 1.06 }}
									exit={{ opacity: 0, scale: 1.22 }}
									transition={{ duration: 0.35, ease: [0.16, 1, 0.3, 1] }}
									className="pointer-events-none absolute size-24 object-contain drop-shadow-md"
								/>
							)}
						</AnimatePresence>
					</div>

					{/* Overlay header inside the post frame (avatar, username, three-dot menu) */}
					<header className="absolute inset-x-0 top-0 z-10 flex items-center justify-between gap-3 px-4 py-3">
						<AuthorLink
							username={post.username}
							className="group flex min-w-0 items-center gap-3 rounded-full"
						>
							{post.avatarSrc ? (
								<span className="flex size-9 shrink-0 overflow-hidden rounded-full border border-white/75 bg-white/85 shadow-xs transition-opacity group-hover:opacity-90">
									<img
										src={post.avatarSrc}
										alt=""
										width={36}
										height={36}
										className={cn(
											"size-full object-cover",
											post.avatarPosition ?? "object-center",
										)}
									/>
								</span>
							) : (
								<span className="flex size-9 shrink-0 items-center justify-center rounded-full border border-white/30 bg-black/35 text-white backdrop-blur-xs transition-colors group-hover:bg-black/50">
									<User aria-hidden="true" className="size-4" />
								</span>
							)}
							<div className="min-w-0 text-white drop-shadow-xs">
								<p className="truncate text-sm font-semibold leading-tight group-hover:underline">
									{post.username}
								</p>
								{post.subtitle && (
									<p className="truncate text-xs text-white/80 leading-tight">
										{post.subtitle}
									</p>
								)}
							</div>
						</AuthorLink>

						<div ref={menuContainerRef} className="relative shrink-0">
							<button
								ref={menuTriggerRef}
								type="button"
								onClick={() => setIsMenuOpen((prev) => !prev)}
								aria-expanded={isMenuOpen}
								aria-controls={menuId}
								aria-label={`Opsi postingan ${post.username}`}
								className={cn(
									"inline-flex min-h-11 min-w-11 items-center justify-center rounded-full text-white transition-colors hover:bg-white/20 md:min-h-9 md:min-w-9",
									isMenuOpen && "bg-white/25",
								)}
							>
								<MoreHorizontal aria-hidden="true" className="size-5" />
							</button>

							<AnimatePresence>
								{isMenuOpen && (
									<motion.div
										id={menuId}
										initial={{ opacity: 0, y: -4, scale: 0.97 }}
										animate={{ opacity: 1, y: 0, scale: 1 }}
										exit={{ opacity: 0, y: -4, scale: 0.97 }}
										transition={{ duration: 0.14, ease: "easeOut" }}
										className="absolute top-[calc(100%+0.375rem)] right-0 z-30 w-48 overflow-hidden rounded-xl border border-border bg-popover p-1.5 text-popover-foreground shadow-lg"
									>
										<button
											type="button"
											onClick={handleCopyLink}
											className="flex min-h-9 w-full items-center gap-2.5 rounded-lg px-2.5 text-left text-[13px] font-medium transition-colors hover:bg-muted"
										>
											<Link2 aria-hidden="true" className="size-4 shrink-0" />
											<span>Copy link</span>
										</button>

										<button
											type="button"
											onClick={handleToggleSave}
											className="flex min-h-9 w-full items-center gap-2.5 rounded-lg px-2.5 text-left text-[13px] font-medium transition-colors hover:bg-muted"
										>
											<Bookmark
												aria-hidden="true"
												className={cn(
													"size-4 shrink-0",
													isSaved && "fill-current",
												)}
											/>
											<span>{isSaved ? "Batal simpan" : "Simpan"}</span>
										</button>

										<button
											type="button"
											onClick={() => {
												void handleShare();
											}}
											className="flex min-h-9 w-full items-center gap-2.5 rounded-lg px-2.5 text-left text-[13px] font-medium transition-colors hover:bg-muted"
										>
											<Share2 aria-hidden="true" className="size-4 shrink-0" />
											<span>Share</span>
										</button>

										<button
											type="button"
											onClick={handleOpenPost}
											className="flex min-h-9 w-full items-center gap-2.5 rounded-lg px-2.5 text-left text-[13px] font-medium transition-colors hover:bg-muted"
										>
											<ExternalLink
												aria-hidden="true"
												className="size-4 shrink-0"
											/>
											<span>Buka postingan</span>
										</button>

										{isReelPost && (
											<button
												type="button"
												onClick={() => {
													setIsMenuOpen(false);
													handleOpenUmaReels();
												}}
												className="flex min-h-9 w-full items-center gap-2.5 rounded-lg px-2.5 text-left text-[13px] font-medium transition-colors hover:bg-muted"
											>
												<Clapperboard
													aria-hidden="true"
													className="size-4 shrink-0"
												/>
												<span>Buka di UmaReels</span>
											</button>
										)}

										<div className="my-1 border-t border-border" />

										<button
											type="button"
											onClick={handleReport}
											className="flex min-h-9 w-full items-center gap-2.5 rounded-lg px-2.5 text-left text-[13px] font-medium text-destructive transition-colors hover:bg-destructive/10"
										>
											<Flag aria-hidden="true" className="size-4 shrink-0" />
											<span>Report</span>
										</button>
									</motion.div>
								)}
							</AnimatePresence>
						</div>
					</header>
				</div>

				{/* Frameless meta, actions with counts, caption & highlighted comments */}
				<div className="pt-2">
					<div className="flex items-center justify-between">
						<div className="flex items-center gap-1">
							<motion.button
								type="button"
								aria-pressed={isLiked}
								aria-label={
									isLiked
										? `Batal suka, ${likeCount} suka`
										: `Suka, ${likeCount} suka`
								}
								onClick={() => toggleLike(post.id)}
								whileTap={{ scale: 0.9 }}
								className="inline-flex min-h-11 items-center gap-1.5 rounded-full px-2.5 text-sm font-semibold text-foreground tabular-nums transition-colors hover:bg-muted md:min-h-10 md:px-2"
							>
								<span className="relative flex size-[26px] shrink-0 items-center justify-center">
									<img
										src={likeGrey}
										alt=""
										width={26}
										height={26}
										className={cn(
											"absolute inset-0 size-[26px] object-contain transition-[opacity,transform] duration-200 motion-reduce:transition-none",
											isLiked ? "scale-75 opacity-0" : "scale-100 opacity-100",
										)}
									/>
									<img
										src={likeColored}
										alt=""
										width={26}
										height={26}
										fetchPriority="low"
										className={cn(
											"absolute inset-0 size-[26px] object-contain transition-[opacity,transform] duration-250 ease-out motion-reduce:transition-none",
											isLiked ? "scale-100 opacity-100" : "scale-75 opacity-0",
										)}
									/>
								</span>
								{!post.hideLikeCount && (
									<span>{numberFormatter.format(likeCount)}</span>
								)}
							</motion.button>

							<button
								type="button"
								aria-label={`Buka ${countAllComments(comments)} komentar`}
								onClick={() => setIsCommentsOpen(true)}
								className="inline-flex min-h-11 items-center gap-1.5 rounded-full px-2.5 text-sm font-medium text-foreground tabular-nums transition-colors hover:bg-muted md:min-h-10 md:px-2"
							>
								<MessageCircle
									aria-hidden="true"
									className="size-[22px] md:size-[21px]"
								/>
								{!post.hideCommentCount && (
									<span>
										{numberFormatter.format(countAllComments(comments))}
									</span>
								)}
							</button>

							<SharePopover
								countLabel={numberFormatter.format(shareCount)}
								postAuthor={post.username}
								onSelectPlatform={(platform) => {
									void handleShare(platform);
								}}
								onDirectShared={(count) =>
									setShareCount((prev) => prev + count)
								}
							/>
						</div>

						<button
							type="button"
							aria-pressed={isSaved}
							aria-label={isSaved ? "Hapus dari tersimpan" : "Simpan"}
							onClick={() => {
								const next = toggleSave(post.id);
								toast.success(
									next
										? "Postingan disimpan."
										: "Postingan dihapus dari tersimpan.",
								);
							}}
							className="inline-flex min-h-11 min-w-11 items-center justify-center rounded-full text-foreground transition-colors hover:bg-muted md:min-h-10 md:min-w-10"
						>
							<Bookmark
								aria-hidden="true"
								className={cn(
									"size-[23px] md:size-[22px]",
									isSaved && "fill-current",
								)}
							/>
						</button>
					</div>

					<div className="mt-1.5 space-y-1 px-1.5">
						{post.title && (
							<h2 className="text-sm font-semibold leading-snug text-foreground">
								{post.title}
							</h2>
						)}
						<p className="text-sm leading-relaxed text-muted-foreground">
							<AuthorLink
								username={post.username}
								className="font-semibold text-foreground hover:underline"
							>
								{post.username}
							</AuthorLink>{" "}
							{renderRichText(localizedDescription, {
								currentUserHandle: currentUser.handle,
							})}
							{post.hashtag && !localizedDescription.includes("#") && (
								<>
									{" "}
									<span className="text-blue-600 dark:text-sky-400">
										{post.hashtag}
									</span>
								</>
							)}
						</p>
					</div>

					{/* Highlighted comments (with nested reply preview on the feed) */}
					<div className="mt-2 space-y-1.5 px-1.5">
						{countAllComments(comments) > 2 && (
							<button
								type="button"
								onClick={() => setIsCommentsOpen(true)}
								className="text-xs font-medium text-muted-foreground transition-colors hover:text-foreground"
							>
								Lihat semua {numberFormatter.format(countAllComments(comments))}{" "}
								komentar
							</button>
						)}

						{highlightComments.map((comment) => {
							const latestReply = comment.replies?.at(-1);
							const commentDisplayName =
								comment.username === CURRENT_USER_USERNAME
									? currentUser.handle
									: comment.username;
							const localizedCommentText = getLocalizedCommentText(
								comment.id,
								comment.text,
								language,
							);
							const localizedReplyText = latestReply
								? getLocalizedCommentText(
										latestReply.id,
										latestReply.text,
										language,
									)
								: "";

							return (
								<div key={comment.id} className="space-y-1">
									<p className="text-[13px] leading-snug text-foreground/85">
										<AuthorLink
											username={comment.username}
											className="font-semibold text-foreground hover:underline"
										>
											{commentDisplayName}
										</AuthorLink>
										{localizedCommentText ? " " : ""}
										{localizedCommentText
											? renderRichText(localizedCommentText, {
													currentUserHandle: currentUser.handle,
												})
											: null}{" "}
										{comment.mediaSrc && (
											<span className="inline-block rounded bg-muted px-1.5 py-0.5 text-[10px] font-semibold text-muted-foreground">
												{comment.mediaIsGif ? "GIF" : "Foto"}
											</span>
										)}
									</p>

									{latestReply && (
										<p className="ml-2 border-l-2 border-border pl-2.5 text-xs leading-snug text-muted-foreground">
											<AuthorLink
												username={latestReply.username}
												className="font-semibold text-foreground/90 hover:underline"
											>
												{latestReply.username === CURRENT_USER_USERNAME
													? currentUser.handle
													: latestReply.username}
											</AuthorLink>{" "}
											{renderRichText(localizedReplyText, {
												currentUserHandle: currentUser.handle,
											})}
										</p>
									)}
								</div>
							);
						})}

						{countAllComments(comments) <= 2 && (
							<button
								type="button"
								onClick={() => setIsCommentsOpen(true)}
								className="text-xs font-medium text-muted-foreground transition-colors hover:text-foreground"
							>
								{comments.length === 0
									? "Tulis komentar pertama..."
									: "Lihat & tulis komentar"}
							</button>
						)}
					</div>

					<p className="mt-1.5 px-1.5 text-xs text-muted-foreground">
						{localizedTimeAgo}
					</p>
				</div>
			</article>

			<PostCommentsModal
				open={isCommentsOpen}
				post={post}
				comments={comments}
				isLiked={isLiked}
				isSaved={isSaved}
				likeCount={likeCount}
				shareCount={shareCount}
				onClose={() => setIsCommentsOpen(false)}
				onToggleLike={() => toggleLike(post.id)}
				onToggleSave={handleToggleSave}
				onShare={handleShare}
				onDirectShared={(count) => setShareCount((prev) => prev + count)}
				onAddComment={handleAddComment}
			/>
		</>
	);
}
