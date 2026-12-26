import { createFileRoute, Link } from "@tanstack/react-router";
import {
	Bookmark,
	ChevronDown,
	ChevronUp,
	Flag,
	Link2,
	MessageCircle,
	User,
} from "lucide-react";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { toast } from "sonner";
import likeColored from "#/assets/images/umastagram-like-colored.png";
import likeGrey from "#/assets/images/umastagram-like-grey.png";
import umaLogo from "#/assets/images/umastagram-logo.png";
import { renderRichText } from "#/components/CreateMediaHelpers";
import {
	type NewCommentPayload,
	PostCommentsModal,
} from "#/components/PostCommentsModal";
import { type SharePlatform, SharePopover } from "#/components/SharePopover";
import { VideoPlayer } from "#/components/VideoPlayer";
import {
	appendCommentOrReply,
	countAllComments,
	CURRENT_USER_USERNAME,
	getUmaAutoReply,
	MOCKUP_POSTS,
	pickReplyAuthor,
	type PostComment,
	type PostMockupData,
	USER_PROFILES,
} from "#/data/mock-data";
import { cn } from "#/lib/utils";
import { useUiStore } from "#/stores/use-ui-store";

export const Route = createFileRoute("/reels")({
	component: ReelsPage,
});

const numberFormatter = new Intl.NumberFormat("id-ID");

function extractTagsSet(post: PostMockupData): Set<string> {
	const raw = `${post.hashtag} ${post.description}`;
	const matches = raw.match(/#[\p{L}\p{N}_]+/gu) ?? [];
	return new Set(matches.map((tag) => tag.toLowerCase()));
}

function rankAlgorithmicReels(
	posts: PostMockupData[],
	pinnedId: string | null,
	likedSnapshot: Record<string, boolean>,
	followedSnapshot: Record<string, boolean>,
): PostMockupData[] {
	const reelOnlyPosts = posts.filter((post) =>
		Boolean(post.isReel || post.aspectRatio === "9:16"),
	);
	const pinnedPost = pinnedId
		? (reelOnlyPosts.find((post) => post.id === pinnedId) ?? null)
		: null;
	const remaining = pinnedPost
		? reelOnlyPosts.filter((post) => post.id !== pinnedPost.id)
		: [...reelOnlyPosts];

	// Collect hashtag & author affinity from liked posts and pinned reel
	const preferredTags = new Set<string>();
	const likedAuthors = new Set<string>();
	for (const post of reelOnlyPosts) {
		if (likedSnapshot[post.id] || post.id === pinnedId) {
			likedAuthors.add(post.username);
			for (const tag of extractTagsSet(post)) {
				preferredTags.add(tag);
			}
		}
	}

	const scored = remaining.map((post) => {
		const engagement = post.initialLikes + post.initialShares * 2;
		const normalizedEngagement = Math.min(1, engagement / 6000);
		const followBoost = followedSnapshot[post.username] ? 0.35 : 0;
		const authorAffinity = likedAuthors.has(post.username) ? 0.2 : 0;

		let tagOverlap = 0;
		for (const tag of extractTagsSet(post)) {
			if (preferredTags.has(tag)) tagOverlap += 1;
		}
		const tagBoost = Math.min(0.3, tagOverlap * 0.12);

		// Weighted random jitter so every visit/click shuffles fresh reels
		const randomJitter = Math.random() * 0.85;

		return {
			post,
			score:
				normalizedEngagement * 0.45 +
				followBoost +
				authorAffinity +
				tagBoost +
				randomJitter,
		};
	});

	scored.sort((a, b) => b.score - a.score);
	const ranked = scored.map((entry) => entry.post);
	return pinnedPost ? [pinnedPost, ...ranked] : ranked;
}

function ReelsPage() {
	const likedPosts = useUiStore((state) => state.likedPosts);
	const savedPosts = useUiStore((state) => state.savedPosts);
	const toggleLike = useUiStore((state) => state.toggleLike);
	const toggleSave = useUiStore((state) => state.toggleSave);
	const followedUsers = useUiStore((state) => state.followedUsers);
	const toggleFollow = useUiStore((state) => state.toggleFollow);
	const userPosts = useUiStore((state) => state.userPosts);
	const currentUser = useUiStore((state) => state.currentUser);
	const addActivity = useUiStore((state) => state.addActivity);
	const focusedReelId = useUiStore((state) => state.focusedReelId);
	const setFocusedReelId = useUiStore((state) => state.setFocusedReelId);

	const initialHashId =
		typeof window !== "undefined"
			? window.location.hash.replace(/^#/, "") || null
			: null;
	const pinnedId = focusedReelId ?? initialHashId;

	// Snapshot signals so liking/following while scrolling never re-shuffles the list
	const signalsRef = useRef({
		liked: likedPosts,
		followed: followedUsers,
	});

	const [shareDeltaMap, setShareDeltaMap] = useState<Record<string, number>>(
		{},
	);
	const [commentsMap, setCommentsMap] = useState<Record<string, PostComment[]>>(
		{},
	);
	const [selectedCommentPost, setSelectedCommentPost] =
		useState<PostMockupData | null>(null);
	const [activeAudioMenuId, setActiveAudioMenuId] = useState<string | null>(
		null,
	);
	const [expandedCaptions, setExpandedCaptions] = useState<
		Record<string, boolean>
	>({});
	const [activeIndex, setActiveIndex] = useState(0);

	const scrollerRef = useRef<HTMLDivElement>(null);
	const slideRefs = useRef<(HTMLElement | null)[]>([]);
	const replyTimersRef = useRef<number[]>([]);

	useEffect(() => {
		return () => {
			for (const timer of replyTimersRef.current) {
				window.clearTimeout(timer);
			}
		};
	}, []);

	// Recompute order only when the clicked/pinned reel or created post count changes
	const userPostsCount = userPosts.length;
	const reelsOrder = useMemo(() => {
		const combinedPosts = [...userPosts, ...MOCKUP_POSTS];
		return rankAlgorithmicReels(
			combinedPosts,
			pinnedId,
			signalsRef.current.liked,
			signalsRef.current.followed,
		);
		// eslint-disable-next-line react-hooks/exhaustive-deps
	}, [pinnedId, userPostsCount]);

	useEffect(() => {
		setActiveIndex(0);
		if (scrollerRef.current) {
			scrollerRef.current.scrollTo({ top: 0, behavior: "instant" });
		}
		return () => {
			setFocusedReelId(null);
		};
	}, [pinnedId, setFocusedReelId]);

	const reelsOrderLength = reelsOrder.length;

	const scrollToReel = useCallback(
		(index: number) => {
			const clamped = Math.max(0, Math.min(reelsOrderLength - 1, index));
			const target = slideRefs.current[clamped];
			if (!target) return;
			setActiveIndex(clamped);
			target.scrollIntoView({ behavior: "smooth", block: "start" });
		},
		[reelsOrderLength],
	);

	useEffect(() => {
		const scroller = scrollerRef.current;
		if (!scroller) return;

		const observer = new IntersectionObserver(
			(entries) => {
				for (const entry of entries) {
					if (entry.isIntersecting) {
						const idxAttr = entry.target.getAttribute("data-reel-index");
						if (idxAttr !== null) {
							setActiveIndex(Number(idxAttr));
						}
					}
				}
			},
			{ root: scroller, threshold: 0.6 },
		);

		for (const slide of slideRefs.current) {
			if (slide) observer.observe(slide);
		}

		return () => observer.disconnect();
	}, [reelsOrder]);

	useEffect(() => {
		const handleKeyDown = (event: KeyboardEvent) => {
			if (document.querySelector("dialog[open]")) return;
			const target = event.target as HTMLElement | null;
			if (
				target &&
				(target.tagName === "INPUT" ||
					target.tagName === "TEXTAREA" ||
					target.isContentEditable)
			) {
				return;
			}
			if (event.key === "ArrowDown") {
				event.preventDefault();
				scrollToReel(activeIndex + 1);
			} else if (event.key === "ArrowUp") {
				event.preventDefault();
				scrollToReel(activeIndex - 1);
			}
		};

		window.addEventListener("keydown", handleKeyDown);
		return () => window.removeEventListener("keydown", handleKeyDown);
	}, [activeIndex, scrollToReel]);

	function handleShare(postId: string, platform: SharePlatform) {
		setShareDeltaMap((prev) => ({
			...prev,
			[postId]: (prev[postId] ?? 0) + 1,
		}));
		toast.success(`Dibagikan ke ${platform} (mockup).`);
	}

	async function handleCopyLink(postId: string) {
		try {
			await navigator.clipboard.writeText(
				`${window.location.origin}/reels#${postId}`,
			);
			toast.success("Link UmaReels disalin.");
		} catch {
			toast.error("Gagal menyalin link.");
		}
	}

	function handleReport() {
		toast.warning("Laporan UmaReels diterima (mockup).");
	}

	function handleAddComment(payload: NewCommentPayload) {
		if (!selectedCommentPost) return;
		const post = selectedCommentPost;
		const postId = post.id;
		const userCommentId = `${postId}-rc-${Date.now()}`;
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
								id: `${postId}-rr-${Date.now()}`,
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
						: `Pada UmaReels @${post.username}`,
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

	const activeCommentList = selectedCommentPost
		? (commentsMap[selectedCommentPost.id] ??
			selectedCommentPost.initialComments)
		: [];
	const activeCommentLiked = selectedCommentPost
		? (likedPosts[selectedCommentPost.id] ?? false)
		: false;
	const activeCommentSaved = selectedCommentPost
		? (savedPosts[selectedCommentPost.id] ?? false)
		: false;
	const activeCommentLikeCount = selectedCommentPost
		? selectedCommentPost.initialLikes + (activeCommentLiked ? 1 : 0)
		: 0;
	const activeCommentShareCount = selectedCommentPost
		? selectedCommentPost.initialShares +
			(shareDeltaMap[selectedCommentPost.id] ?? 0)
		: 0;

	return (
		<>
		<main
			id="main-content"
			tabIndex={-1}
			className="relative h-[calc(100dvh-7.75rem)] w-full max-w-full overflow-hidden touch-pan-y overscroll-x-none outline-none md:h-dvh"
		>
			{/* Snap-scroll viewport fitting exactly one reel per screen */}
			<div
				ref={scrollerRef}
				className="h-full w-full max-w-full snap-y snap-mandatory overflow-x-hidden overflow-y-auto touch-pan-y overscroll-x-none overscroll-y-contain [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
			>
				{reelsOrder.map((reel, index) => {
					const isLiked = likedPosts[reel.id] ?? false;
					const isSaved = savedPosts[reel.id] ?? false;
					const isAudioMenuOpen = activeAudioMenuId === reel.id;
					const isCaptionExpanded = expandedCaptions[reel.id] ?? false;
					const reelComments = commentsMap[reel.id] ?? reel.initialComments;
					const reelCommentCount = countAllComments(reelComments);
					const isOwnReel = reel.username === CURRENT_USER_USERNAME;
					const displayUsername = isOwnReel
						? currentUser.handle
						: reel.username;
					const displayAvatar = isOwnReel
						? currentUser.avatarSrc
						: reel.avatarSrc;
					const displayAvatarPos = isOwnReel
						? currentUser.avatarPosition
						: reel.avatarPosition;
					const isFollowing = followedUsers[reel.username] ?? false;
					const likeCount = reel.initialLikes + (isLiked ? 1 : 0);
					const shareCount =
						reel.initialShares + (shareDeltaMap[reel.id] ?? 0);

					return (
						<section
							key={reel.id}
							id={reel.id}
							data-reel-index={index}
							ref={(el) => {
								slideRefs.current[index] = el;
							}}
							aria-label={`UmaReels oleh ${displayUsername}`}
							className="flex h-full w-full max-w-full snap-start items-center justify-center overflow-hidden px-2 py-1.5 sm:px-6 sm:py-4 md:justify-start md:pl-8 lg:pl-14 xl:pl-20"
						>
							<div className="relative flex max-h-[calc(100dvh-8.5rem)] w-full max-w-[min(100%,calc((100dvh-8.5rem)*9/16))] items-end justify-center md:h-full md:w-auto md:max-h-[calc(100dvh-2.5rem)] md:max-w-none md:gap-5 lg:gap-7">
								{/* Desktop left panel: author, Follow button, title, description */}
								<div className="hidden w-[240px] shrink-0 flex-col gap-3 self-end pb-3 md:flex lg:w-[270px]">
									<div className="flex items-center justify-between gap-2.5">
										<Link
											to={isOwnReel ? "/profile" : "/profile/$username"}
											params={
												isOwnReel ? undefined : { username: reel.username }
											}
											className="group flex min-w-0 items-center gap-2.5"
										>
											{displayAvatar ? (
												<span className="flex size-9 shrink-0 overflow-hidden rounded-full border border-border bg-white/85">
													<img
														src={displayAvatar}
														alt=""
														width={36}
														height={36}
														className={cn(
															"size-full object-cover",
															displayAvatarPos ?? "object-center",
														)}
													/>
												</span>
											) : (
												<span className="flex size-9 shrink-0 items-center justify-center rounded-full border border-border bg-muted text-muted-foreground">
													<User aria-hidden="true" className="size-4" />
												</span>
											)}
											<span className="truncate text-sm font-semibold text-foreground group-hover:underline">
												{displayUsername}
											</span>
										</Link>

										{!isOwnReel && (
											<button
												type="button"
												aria-pressed={isFollowing}
												onClick={() => {
													const next = toggleFollow(reel.username);
													if (next) {
														toast.success(
															`Sekarang mengikuti ${reel.username}.`,
														);
													} else {
														toast.info(
															`Berhenti mengikuti ${reel.username}.`,
														);
													}
												}}
												className={cn(
													"inline-flex min-h-8 shrink-0 items-center justify-center rounded-full px-3.5 text-xs font-semibold transition-colors",
													isFollowing
														? "border border-border bg-muted text-foreground hover:bg-accent"
														: "bg-primary text-primary-foreground hover:opacity-90",
												)}
											>
												{isFollowing ? "Following" : "Follow"}
											</button>
										)}
									</div>

									{reel.title && (
										<h2 className="text-base font-bold tracking-tight leading-snug text-foreground lg:text-lg">
											{reel.title}
										</h2>
									)}

									<p className="text-sm leading-relaxed text-muted-foreground">
										{renderRichText(reel.description, {
											currentUserHandle: currentUser.handle,
										})}
										{reel.hashtag && !reel.description.includes("#") && (
											<>
												{" "}
												<span className="text-blue-600 dark:text-sky-400">
													{reel.hashtag}
												</span>
											</>
										)}
									</p>

									<p className="text-xs text-muted-foreground/80">
										{reel.location ? `${reel.location} · ` : ""}
										{reel.timeAgo}
									</p>
								</div>

								{/* Vertical 9:16 Reel frame sized to fit viewport height & width */}
								<div className="relative aspect-[9/16] max-h-full w-full overflow-hidden rounded-2xl border border-border bg-card shadow-sm md:h-full md:w-auto">
									{reel.videoSrc ? (
										<VideoPlayer
											src={reel.videoSrc}
											autoPlay={index === activeIndex}
											onAudioMenuOpenChange={(open) =>
												setActiveAudioMenuId((prev) =>
													open ? reel.id : prev === reel.id ? null : prev,
												)
											}
											style={{
												filter: reel.mediaFilterStyle,
												transform: reel.mediaZoom
													? `scale(${reel.mediaZoom})`
													: undefined,
											}}
											className={reel.mediaFilter}
										/>
									) : reel.imageSrc ? (
										<img
											src={reel.imageSrc}
											alt={reel.imageAlt ?? displayUsername}
											loading={index === 0 ? undefined : "lazy"}
											fetchPriority={index === 0 ? "high" : undefined}
											style={{
												filter: reel.mediaFilterStyle,
												transform: reel.mediaZoom
													? `scale(${reel.mediaZoom})`
													: undefined,
											}}
											className={cn(
												"size-full object-cover",
												reel.mediaFilter,
											)}
										/>
									) : (
										<div className="flex size-full flex-col items-center justify-center gap-3 bg-muted/60 px-6 text-center">
											<img
												src={umaLogo}
												alt=""
												width={64}
												height={64}
												className="size-16 object-contain opacity-20 invert dark:invert-0"
											/>
											<span className="rounded-full border border-border bg-background/80 px-2.5 py-0.5 text-[11px] font-semibold text-muted-foreground">
												{reel.aspectRatio}
											</span>
											<p className="text-xs text-muted-foreground">
												Slot video UmaReels · public/media/videos/
											</p>
										</div>
									)}

									{/* Mobile-only overlay (desktop shows title, follow & description on the left) */}
									<div
										aria-hidden="true"
										className={cn(
											"pointer-events-none absolute inset-x-0 bottom-0 h-64 bg-linear-to-t from-black/85 via-black/45 to-transparent transition-opacity duration-150 md:hidden",
											isAudioMenuOpen && "opacity-0",
										)}
									/>

									<div
										className={cn(
											"absolute inset-x-0 z-10 pb-3.5 pl-3.5 text-white transition-opacity duration-150 md:hidden",
											isCaptionExpanded ? "pr-3.5" : "pr-17",
											reel.videoSrc ? "bottom-[4.75rem]" : "bottom-0",
											isAudioMenuOpen && "pointer-events-none opacity-0",
										)}
									>
										<div className="flex items-center gap-2">
											<Link
												to="/profile/$username"
												params={{ username: reel.username }}
												className="group inline-flex min-w-0 items-center gap-2"
											>
												{reel.avatarSrc ? (
													<span className="flex size-9 shrink-0 overflow-hidden rounded-full border border-white/75 bg-white/85">
														<img
															src={reel.avatarSrc}
															alt=""
															width={36}
															height={36}
															className={cn(
																"size-full object-cover",
																reel.avatarPosition ?? "object-center",
															)}
														/>
													</span>
												) : (
													<span className="flex size-9 shrink-0 items-center justify-center rounded-full border border-white/30 bg-black/40 text-white">
														<User aria-hidden="true" className="size-4" />
													</span>
												)}
												<span className="truncate text-[15px] font-semibold drop-shadow-xs group-hover:underline">
													{reel.username}
												</span>
											</Link>

											{!isOwnReel && (
												<button
													type="button"
													aria-pressed={isFollowing}
													onClick={() => {
														const next = toggleFollow(reel.username);
														if (next) {
															toast.success(
																`Sekarang mengikuti ${reel.username}.`,
															);
														} else {
															toast.info(
																`Berhenti mengikuti ${reel.username}.`,
															);
														}
													}}
													className={cn(
														"inline-flex min-h-8.5 shrink-0 items-center rounded-full border px-3.5 text-xs font-semibold transition-colors",
														isFollowing
															? "border-white/50 bg-black/40 text-white"
															: "border-white bg-white text-black",
													)}
												>
													{isFollowing ? "Following" : "Follow"}
												</button>
											)}
										</div>

										{isCaptionExpanded ? (
											<div className="mt-2.5 max-h-[38dvh] overflow-y-auto overscroll-contain rounded-xl border border-white/15 bg-black/70 p-3 backdrop-blur-md">
												{reel.title && (
													<p className="mb-1 text-[15px] font-bold leading-snug text-white">
														{reel.title}
													</p>
												)}
												<p className="text-sm leading-relaxed text-white/95">
													{renderRichText(reel.description, {
														currentUserHandle: currentUser.handle,
														linkClassName:
															"font-semibold text-sky-300 underline-offset-2 hover:underline",
														hashtagClassName: "text-sky-300",
													})}
													{reel.hashtag && !reel.description.includes("#") && (
														<>
															{" "}
															<span className="text-sky-300">
																{reel.hashtag}
															</span>
														</>
													)}
												</p>
												<p className="mt-1.5 text-xs text-white/70">
													{reel.location ? `${reel.location} · ` : ""}
													{reel.timeAgo}
												</p>
												<button
													type="button"
													aria-expanded
													onClick={() =>
														setExpandedCaptions((prev) => ({
															...prev,
															[reel.id]: false,
														}))
													}
													className="mt-2 inline-flex min-h-8 items-center rounded-full bg-white/15 px-3 text-xs font-semibold text-white transition-colors hover:bg-white/25"
												>
													Tutup caption
												</button>
											</div>
										) : (
											<button
												type="button"
												aria-expanded={false}
												aria-label="Lihat caption lengkap"
												onClick={() =>
													setExpandedCaptions((prev) => ({
														...prev,
														[reel.id]: true,
													}))
												}
												className="mt-2 block w-full text-left"
											>
												{reel.title && (
													<span className="block text-[15px] font-bold leading-snug drop-shadow-xs">
														{reel.title}
													</span>
												)}
												<span className="mt-0.5 line-clamp-2 block text-[13.5px] leading-relaxed text-white/95 drop-shadow-xs">
													{reel.description}
												</span>
												<span className="mt-0.5 inline-block text-xs font-semibold text-white/75">
													Selengkapnya
												</span>
											</button>
										)}
									</div>
								</div>

								{/* Action column: overlaid on video bottom-right on mobile, beside frame on desktop */}
								<div
									className={cn(
										"absolute right-2.5 z-20 flex flex-col items-center gap-2 pb-0.5 transition-opacity duration-150 md:static md:z-auto md:pb-1",
										reel.videoSrc ? "bottom-20" : "bottom-3.5",
										(isAudioMenuOpen || isCaptionExpanded) &&
											"pointer-events-none opacity-0 md:pointer-events-auto md:opacity-100",
									)}
								>
									<button
										type="button"
										aria-pressed={isLiked}
										aria-label={isLiked ? "Batal suka" : "Suka"}
										onClick={() => toggleLike(reel.id)}
										className="group inline-flex flex-col items-center gap-0.5 rounded-full px-0.5 py-0.5 text-[11px] font-semibold text-white tabular-nums drop-shadow-xs transition-transform active:scale-90 sm:gap-1 sm:px-1 sm:py-1 sm:text-xs md:text-foreground md:drop-shadow-none"
									>
										<span className="flex size-11 items-center justify-center rounded-full border border-white/25 bg-black/45 shadow-xs backdrop-blur-xs transition-colors group-hover:bg-black/65 md:border-border md:bg-card md:backdrop-blur-none md:group-hover:bg-muted">
											<img
												src={isLiked ? likeColored : likeGrey}
												alt=""
												width={24}
												height={24}
												className="size-6 object-contain"
											/>
										</span>
										{!reel.hideLikeCount && (
											<span>{numberFormatter.format(likeCount)}</span>
										)}
									</button>

									<button
										type="button"
										aria-label={`Buka ${reelCommentCount} komentar`}
										title="Komentar"
										onClick={() => setSelectedCommentPost(reel)}
										className="group inline-flex flex-col items-center gap-0.5 rounded-full px-0.5 py-0.5 text-[11px] font-medium text-white tabular-nums drop-shadow-xs transition-colors sm:gap-1 sm:px-1 sm:py-1 md:text-muted-foreground md:drop-shadow-none md:hover:text-foreground"
									>
										<span className="flex size-11 items-center justify-center rounded-full border border-white/25 bg-black/45 text-white shadow-xs backdrop-blur-xs transition-colors group-hover:bg-black/65 md:border-border md:bg-card md:text-foreground md:backdrop-blur-none md:group-hover:bg-muted">
											<MessageCircle
												aria-hidden="true"
												className="size-5"
											/>
										</span>
										{!reel.hideCommentCount && (
											<span>{numberFormatter.format(reelCommentCount)}</span>
										)}
									</button>

									<button
										type="button"
										aria-pressed={isSaved}
										aria-label={
											isSaved ? "Hapus dari tersimpan" : "Simpan UmaReels"
										}
										title={isSaved ? "Tersimpan" : "Simpan"}
										onClick={() => {
											const next = toggleSave(reel.id);
											toast.success(
												next
													? "UmaReels disimpan."
													: "UmaReels dihapus dari tersimpan.",
											);
										}}
										className="group inline-flex flex-col items-center gap-0.5 rounded-full px-0.5 py-0.5 text-[10.5px] font-medium text-white drop-shadow-xs transition-colors sm:gap-1 sm:px-1 sm:py-1 sm:text-[11px] md:text-muted-foreground md:drop-shadow-none md:hover:text-foreground"
									>
										<span className="flex size-11 items-center justify-center rounded-full border border-white/25 bg-black/45 text-white shadow-xs backdrop-blur-xs transition-colors group-hover:bg-black/65 md:border-border md:bg-card md:text-foreground md:backdrop-blur-none md:group-hover:bg-muted">
											<Bookmark
												aria-hidden="true"
												className={cn(
													"size-5",
													isSaved && "fill-current",
												)}
											/>
										</span>
										<span>{isSaved ? "Tersimpan" : "Simpan"}</span>
									</button>

									<SharePopover
										countLabel={numberFormatter.format(shareCount)}
										postAuthor={reel.username}
										align="right"
										orientation="vertical"
										overlayOnMobile
										onSelectPlatform={(platform) =>
											handleShare(reel.id, platform)
										}
										onDirectShared={(count) =>
											setShareDeltaMap((prev) => ({
												...prev,
												[reel.id]: (prev[reel.id] ?? 0) + count,
											}))
										}
									/>

									<button
										type="button"
										aria-label="Copy link"
										title="Copy link"
										onClick={() => {
											void handleCopyLink(reel.id);
										}}
										className="group inline-flex flex-col items-center gap-0.5 rounded-full px-0.5 py-0.5 text-[10.5px] font-medium text-white drop-shadow-xs transition-colors sm:gap-1 sm:px-1 sm:py-1 sm:text-[11px] md:text-muted-foreground md:drop-shadow-none md:hover:text-foreground"
									>
										<span className="flex size-11 items-center justify-center rounded-full border border-white/25 bg-black/45 text-white shadow-xs backdrop-blur-xs transition-colors group-hover:bg-black/65 md:border-border md:bg-card md:text-foreground md:backdrop-blur-none md:group-hover:bg-muted">
											<Link2
												aria-hidden="true"
												className="size-5"
											/>
										</span>
										<span>Copy</span>
									</button>

									<button
										type="button"
										aria-label="Report"
										title="Report"
										onClick={handleReport}
										className="group inline-flex flex-col items-center gap-0.5 rounded-full px-0.5 py-0.5 text-[10.5px] font-medium text-white drop-shadow-xs transition-colors hover:text-red-300 sm:gap-1 sm:px-1 sm:py-1 sm:text-[11px] md:text-muted-foreground md:drop-shadow-none md:hover:text-destructive"
									>
										<span className="flex size-11 items-center justify-center rounded-full border border-white/25 bg-black/45 text-white shadow-xs backdrop-blur-xs transition-colors group-hover:border-red-400/50 group-hover:bg-red-500/25 group-hover:text-red-200 md:border-border md:bg-card md:text-foreground md:backdrop-blur-none md:group-hover:border-destructive/40 md:group-hover:bg-destructive/10 md:group-hover:text-destructive">
											<Flag aria-hidden="true" className="size-4.5" />
										</span>
										<span>Report</span>
									</button>
								</div>
							</div>
						</section>
					);
				})}
			</div>

			{/* PC Up / Down navigation arrows */}
			<div className="fixed top-1/2 right-6 z-20 hidden -translate-y-1/2 flex-col gap-3 md:flex">
				<button
					type="button"
					onClick={() => scrollToReel(activeIndex - 1)}
					disabled={activeIndex === 0}
					aria-label="UmaReels sebelumnya"
					title="Sebelumnya (↑)"
					className="inline-flex size-11 items-center justify-center rounded-full border border-border bg-card text-foreground shadow-md transition-colors hover:bg-muted disabled:pointer-events-none disabled:opacity-35"
				>
					<ChevronUp aria-hidden="true" className="size-5" />
				</button>

				<button
					type="button"
					onClick={() => scrollToReel(activeIndex + 1)}
					disabled={activeIndex === reelsOrder.length - 1}
					aria-label="UmaReels berikutnya"
					title="Berikutnya (↓)"
					className="inline-flex size-11 items-center justify-center rounded-full border border-border bg-card text-foreground shadow-md transition-colors hover:bg-muted disabled:pointer-events-none disabled:opacity-35"
				>
					<ChevronDown aria-hidden="true" className="size-5" />
				</button>
			</div>
		</main>

			{selectedCommentPost && (
				<PostCommentsModal
					open
					post={selectedCommentPost}
					comments={activeCommentList}
					isLiked={activeCommentLiked}
					isSaved={activeCommentSaved}
					likeCount={activeCommentLikeCount}
					shareCount={activeCommentShareCount}
					onClose={() => setSelectedCommentPost(null)}
					onToggleLike={() => toggleLike(selectedCommentPost.id)}
					onToggleSave={() => {
						const next = toggleSave(selectedCommentPost.id);
						toast.success(
							next
								? "UmaReels disimpan."
								: "UmaReels dihapus dari tersimpan.",
						);
					}}
					onShare={(platform) => handleShare(selectedCommentPost.id, platform)}
					onDirectShared={(count) =>
						setShareDeltaMap((prev) => ({
							...prev,
							[selectedCommentPost.id]:
								(prev[selectedCommentPost.id] ?? 0) + count,
						}))
					}
					onAddComment={handleAddComment}
				/>
			)}
		</>
	);
}
