import { Link, useNavigate } from "@tanstack/react-router";
import { Clapperboard, MessageCircle } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { toast } from "sonner";
import likeColored from "#/assets/images/umastagram-like-colored.png";
import umaLogo from "#/assets/images/umastagram-logo.png";
import {
	appendCommentOrReply,
	CURRENT_USER_USERNAME,
	countAllComments,
	getUmaAutoReply,
	type PostComment,
	type PostMockupData,
	pickReplyAuthor,
	USER_PROFILES,
} from "#/data/mock-data";
import { useUiStore } from "#/stores/use-ui-store";
import { type NewCommentPayload, PostCommentsModal } from "./PostCommentsModal";
import type { SharePlatform } from "./SharePopover";

const exactNumber = new Intl.NumberFormat("id-ID");

interface PostGridSectionProps {
	posts: PostMockupData[];
	emptyTitle: string;
	emptyDescription: string;
}

export function PostGridSection({
	posts,
	emptyTitle,
	emptyDescription,
}: PostGridSectionProps) {
	const likedPosts = useUiStore((state) => state.likedPosts);
	const savedPosts = useUiStore((state) => state.savedPosts);
	const currentUser = useUiStore((state) => state.currentUser);
	const addActivity = useUiStore((state) => state.addActivity);
	const toggleLike = useUiStore((state) => state.toggleLike);
	const toggleSave = useUiStore((state) => state.toggleSave);
	const setFocusedReelId = useUiStore((state) => state.setFocusedReelId);
	const navigate = useNavigate();

	const [selectedPost, setSelectedPost] = useState<PostMockupData | null>(null);
	const [shareDeltaMap, setShareDeltaMap] = useState<Record<string, number>>(
		{},
	);
	const [commentsMap, setCommentsMap] = useState<Record<string, PostComment[]>>(
		{},
	);
	const replyTimersRef = useRef<number[]>([]);

	useEffect(() => {
		return () => {
			for (const timer of replyTimersRef.current) {
				window.clearTimeout(timer);
			}
		};
	}, []);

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

	function handleSharePlatform(platform: SharePlatform) {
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
		const userCommentId = `${postId}-g-${Date.now()}`;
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
								id: `${postId}-gr-${Date.now()}`,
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

	if (posts.length === 0) {
		return (
			<div className="flex flex-col items-center justify-center gap-3 rounded-2xl border border-dashed border-border bg-card/50 px-6 py-16 text-center">
				<p className="text-sm font-semibold text-foreground">{emptyTitle}</p>
				<p className="max-w-sm text-xs leading-relaxed text-muted-foreground">
					{emptyDescription}
				</p>
				<Link
					to="/"
					className="mt-1 inline-flex min-h-9 items-center rounded-full bg-primary px-4 text-xs font-semibold text-primary-foreground transition-opacity hover:opacity-90"
				>
					Jelajahi Beranda
				</Link>
			</div>
		);
	}

	return (
		<>
			<div className="grid grid-cols-2 gap-2.5 sm:grid-cols-3 sm:gap-3.5">
				{posts.map((post) => {
					const postComments = commentsMap[post.id] ?? post.initialComments;
					const postLikes = post.initialLikes + (likedPosts[post.id] ? 1 : 0);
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
									className={`size-full object-cover transition-transform duration-300 group-hover:scale-[1.04] ${post.mediaFilter ?? ""}`}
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
									className={`size-full object-cover transition-transform duration-300 group-hover:scale-[1.04] ${post.mediaFilter ?? ""}`}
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
										<MessageCircle aria-hidden="true" className="size-4" />
										{exactNumber.format(countAllComments(postComments))}
									</span>
								)}
							</div>
						</button>
					);
				})}
			</div>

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
							next
								? "Postingan disimpan."
								: "Postingan dihapus dari tersimpan.",
						);
					}}
					onShare={handleSharePlatform}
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
