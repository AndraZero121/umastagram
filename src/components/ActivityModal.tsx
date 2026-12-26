import { Link, useNavigate } from "@tanstack/react-router";
import {
	Bell,
	CheckCheck,
	CornerDownRight,
	LayoutGrid,
	MessageCircle,
	User,
	UserPlus,
	X,
} from "lucide-react";
import { useEffect, useId, useMemo, useRef, useState } from "react";
import { toast } from "sonner";
import likeColored from "#/assets/images/umastagram-like-colored.png";
import {
	appendCommentOrReply,
	CURRENT_USER_USERNAME,
	getUmaAutoReply,
	MOCKUP_POSTS,
	type PostComment,
	type PostMockupData,
	pickReplyAuthor,
	USER_PROFILES,
} from "#/data/mock-data";
import { getLocalizedActivityItem } from "#/data/mock-translations";
import type { AppLanguage } from "#/lib/i18n";
import { cn } from "#/lib/utils";
import { type ActivityKind, useUiStore } from "#/stores/use-ui-store";
import { type NewCommentPayload, PostCommentsModal } from "./PostCommentsModal";

type ActivityFilter = "all" | ActivityKind;

const ACTIVITY_MODAL_COPY: Record<
	AppLanguage,
	{
		title: string;
		newSuffix: string;
		markAllRead: string;
		closeLabel: string;
		newBadge: string;
		emptyTitle: string;
		emptyDescription: string;
		viewProfilePrefix: string;
		openPostPrefix: string;
		savedToast: string;
		unsavedToast: string;
		sharedToastPrefix: string;
		filters: Record<ActivityFilter, string>;
	}
> = {
	id: {
		title: "Aktivitas",
		newSuffix: "baru",
		markAllRead: "Tandai dibaca",
		closeLabel: "Tutup aktivitas",
		newBadge: "Baru",
		emptyTitle: "Belum ada aktivitas di kategori ini",
		emptyDescription:
			"Coba pilih filter lain atau berinteraksi dengan komentar dan postingan.",
		viewProfilePrefix: "Lihat profil",
		openPostPrefix: "Buka postingan terkait aktivitas",
		savedToast: "Postingan disimpan.",
		unsavedToast: "Postingan dihapus dari tersimpan.",
		sharedToastPrefix: "Dibagikan ke",
		filters: {
			all: "Semua",
			reply: "Balasan",
			comment: "Komentar",
			like: "Suka",
			follow: "Ikuti",
		},
	},
	en: {
		title: "Activity",
		newSuffix: "new",
		markAllRead: "Mark all read",
		closeLabel: "Close activity",
		newBadge: "New",
		emptyTitle: "No activity in this category yet",
		emptyDescription: "Try another filter or interact with comments and posts.",
		viewProfilePrefix: "View profile",
		openPostPrefix: "Open post related to activity from",
		savedToast: "Post saved.",
		unsavedToast: "Removed from saved posts.",
		sharedToastPrefix: "Shared to",
		filters: {
			all: "All",
			reply: "Replies",
			comment: "Comments",
			like: "Likes",
			follow: "Follows",
		},
	},
	ja: {
		title: "アクティビティ",
		newSuffix: "件の新着",
		markAllRead: "すべて既読",
		closeLabel: "アクティビティを閉じる",
		newBadge: "新着",
		emptyTitle: "このカテゴリのアクティビティはまだありません",
		emptyDescription:
			"別のフィルターを選ぶか、コメントや投稿にリアクションしてみてください。",
		viewProfilePrefix: "プロフィールを表示:",
		openPostPrefix: "関連する投稿を開く:",
		savedToast: "投稿を保存しました。",
		unsavedToast: "保存から削除しました。",
		sharedToastPrefix: "シェアしました:",
		filters: {
			all: "すべて",
			reply: "返信",
			comment: "コメント",
			like: "いいね",
			follow: "フォロー",
		},
	},
};

const FILTER_IDS: ActivityFilter[] = [
	"all",
	"reply",
	"comment",
	"like",
	"follow",
];

export function ActivityBadge({ kind }: { kind: ActivityKind }) {
	if (kind === "like") {
		return (
			<span
				aria-hidden="true"
				className="absolute -right-0.5 -bottom-0.5 flex size-4 items-center justify-center rounded-full border border-background bg-card shadow-xs"
			>
				<img
					src={likeColored}
					alt=""
					width={12}
					height={12}
					className="size-3 object-contain"
				/>
			</span>
		);
	}

	if (kind === "reply") {
		return (
			<span
				aria-hidden="true"
				className="absolute -right-0.5 -bottom-0.5 flex size-4 items-center justify-center rounded-full border border-background bg-emerald-600 text-white shadow-xs dark:bg-emerald-500"
			>
				<CornerDownRight className="size-2.5" strokeWidth={2.5} />
			</span>
		);
	}

	if (kind === "comment") {
		return (
			<span
				aria-hidden="true"
				className="absolute -right-0.5 -bottom-0.5 flex size-4 items-center justify-center rounded-full border border-background bg-blue-600 text-white shadow-xs dark:bg-sky-500"
			>
				<MessageCircle className="size-2.5" strokeWidth={2.5} />
			</span>
		);
	}

	return (
		<span
			aria-hidden="true"
			className="absolute -right-0.5 -bottom-0.5 flex size-4 items-center justify-center rounded-full border border-background bg-[#c13584] text-white shadow-xs"
		>
			<UserPlus className="size-2.5" strokeWidth={2.5} />
		</span>
	);
}

interface ActivityModalProps {
	open: boolean;
	onClose: () => void;
}

export function ActivityModal({ open, onClose }: ActivityModalProps) {
	const activities = useUiStore((state) => state.activities);
	const addActivity = useUiStore((state) => state.addActivity);
	const markActivityRead = useUiStore((state) => state.markActivityRead);
	const markAllActivitiesRead = useUiStore(
		(state) => state.markAllActivitiesRead,
	);
	const userPosts = useUiStore((state) => state.userPosts);
	const currentUser = useUiStore((state) => state.currentUser);
	const likedPosts = useUiStore((state) => state.likedPosts);
	const savedPosts = useUiStore((state) => state.savedPosts);
	const toggleLike = useUiStore((state) => state.toggleLike);
	const toggleSave = useUiStore((state) => state.toggleSave);
	const language = useUiStore((state) => state.language);
	const t = ACTIVITY_MODAL_COPY[language];
	const navigate = useNavigate();

	const [filter, setFilter] = useState<ActivityFilter>("all");
	const [selectedPost, setSelectedPost] = useState<PostMockupData | null>(null);
	const [commentsMap, setCommentsMap] = useState<Record<string, PostComment[]>>(
		{},
	);
	const [shareDeltaMap, setShareDeltaMap] = useState<Record<string, number>>(
		{},
	);

	const dialogRef = useRef<HTMLDialogElement>(null);
	const replyTimersRef = useRef<number[]>([]);
	const titleId = useId();

	useEffect(() => {
		return () => {
			for (const timer of replyTimersRef.current) {
				window.clearTimeout(timer);
			}
		};
	}, []);

	useEffect(() => {
		const dialog = dialogRef.current;
		if (!dialog) return;

		if (open) {
			if (!dialog.open) {
				dialog.showModal();
			}
		} else if (dialog.open) {
			dialog.close();
		}
	}, [open]);

	useEffect(() => {
		if (!open) return;

		const prevHtmlOverflow = document.documentElement.style.overflow;
		const prevBodyOverflow = document.body.style.overflow;
		document.documentElement.style.overflow = "hidden";
		document.body.style.overflow = "hidden";

		return () => {
			document.documentElement.style.overflow = prevHtmlOverflow;
			document.body.style.overflow = prevBodyOverflow;
		};
	}, [open]);

	useEffect(() => {
		const dialog = dialogRef.current;
		if (!dialog) return;

		const handleBackdropClick = (event: MouseEvent) => {
			if (event.target === dialog) {
				onClose();
			}
		};

		dialog.addEventListener("click", handleBackdropClick);
		return () => dialog.removeEventListener("click", handleBackdropClick);
	}, [onClose]);

	const allPosts = useMemo(() => [...userPosts, ...MOCKUP_POSTS], [userPosts]);

	const unreadCount = useMemo(
		() => activities.filter((item) => item.unread).length,
		[activities],
	);

	const countByFilter = useMemo(() => {
		const counts: Record<ActivityFilter, number> = {
			all: activities.length,
			reply: 0,
			comment: 0,
			like: 0,
			follow: 0,
		};
		for (const item of activities) {
			counts[item.kind] += 1;
		}
		return counts;
	}, [activities]);

	const filteredActivities = useMemo(
		() =>
			filter === "all"
				? activities
				: activities.filter((item) => item.kind === filter),
		[activities, filter],
	);

	function handleOpenActivity(
		activityId: string,
		username: string,
		postId?: string,
	) {
		markActivityRead(activityId);
		if (postId) {
			const post = allPosts.find((p) => p.id === postId);
			if (post) {
				setSelectedPost(post);
				return;
			}
		}
		onClose();
		void navigate({ to: "/profile/$username", params: { username } });
	}

	function handleAddComment(payload: NewCommentPayload) {
		if (!selectedPost) return;
		const post = selectedPost;
		const postId = post.id;
		const userCommentId = `${postId}-ac-${Date.now()}`;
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
								id: `${postId}-ar-${Date.now()}`,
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

	return (
		<>
			<dialog
				ref={dialogRef}
				aria-labelledby={titleId}
				onClose={onClose}
				className="m-auto max-h-[86dvh] w-[min(34rem,calc(100vw-1.5rem))] overflow-hidden overscroll-contain rounded-2xl border border-border bg-card p-0 text-card-foreground shadow-2xl backdrop:bg-black/60 backdrop:backdrop-blur-[2px] open:flex open:flex-col"
			>
				{/* Header */}
				<header className="flex items-center justify-between gap-3 border-b border-border px-4 py-3 sm:px-5">
					<div className="flex items-center gap-2">
						<Bell
							aria-hidden="true"
							className="size-4.5 text-foreground"
							strokeWidth={2.2}
						/>
						<h2 id={titleId} className="text-base font-bold tracking-tight">
							{t.title}
						</h2>
						{unreadCount > 0 && (
							<span className="inline-flex min-w-5 items-center justify-center rounded-full bg-[#c13584] px-1.5 py-0.5 text-[10px] font-bold text-white tabular-nums">
								{unreadCount} {t.newSuffix}
							</span>
						)}
					</div>

					<div className="flex items-center gap-1.5">
						<button
							type="button"
							disabled={unreadCount === 0}
							onClick={markAllActivitiesRead}
							className="inline-flex min-h-8 items-center gap-1.5 rounded-full border border-border bg-muted/50 px-3 text-[11px] font-semibold text-foreground transition-colors hover:bg-muted disabled:pointer-events-none disabled:opacity-45"
						>
							<CheckCheck aria-hidden="true" className="size-3.5" />
							<span>{t.markAllRead}</span>
						</button>
						<button
							type="button"
							onClick={onClose}
							aria-label={t.closeLabel}
							className="inline-flex size-9 items-center justify-center rounded-full text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
						>
							<X aria-hidden="true" className="size-5" />
						</button>
					</div>
				</header>

				{/* Icon-only filter buttons */}
				<div className="flex items-center gap-2 border-b border-border px-4 py-2.5 sm:px-5">
					{FILTER_IDS.map((filterId) => {
						const isSelected = filter === filterId;
						const label = `${t.filters[filterId]} (${countByFilter[filterId]})`;
						return (
							<button
								key={filterId}
								type="button"
								aria-pressed={isSelected}
								aria-label={label}
								title={label}
								onClick={() => setFilter(filterId)}
								className={cn(
									"inline-flex size-10 shrink-0 items-center justify-center rounded-full transition-colors sm:size-9",
									isSelected
										? "bg-primary text-primary-foreground shadow-xs"
										: "border border-border bg-muted/40 text-muted-foreground hover:bg-muted hover:text-foreground",
								)}
							>
								{filterId === "all" && (
									<LayoutGrid aria-hidden="true" className="size-4" />
								)}
								{filterId === "reply" && (
									<CornerDownRight aria-hidden="true" className="size-4" />
								)}
								{filterId === "comment" && (
									<MessageCircle aria-hidden="true" className="size-4" />
								)}
								{filterId === "like" && (
									<img
										src={likeColored}
										alt=""
										width={18}
										height={18}
										className={cn(
											"size-[18px] object-contain transition-opacity",
											!isSelected && "opacity-65 grayscale",
										)}
									/>
								)}
								{filterId === "follow" && (
									<UserPlus aria-hidden="true" className="size-4" />
								)}
							</button>
						);
					})}
				</div>

				{/* Activity list */}
				<div className="min-h-0 flex-1 overflow-y-auto overscroll-contain p-2 sm:p-3">
					{filteredActivities.length > 0 ? (
						<ul className="flex flex-col gap-1">
							{filteredActivities.map((activity) => {
								const localized = getLocalizedActivityItem(activity, language);
								return (
									<li key={activity.id}>
										<div
											className={cn(
												"flex items-start gap-3 rounded-xl px-2.5 py-2.5 transition-colors hover:bg-muted/80",
												activity.unread && "bg-muted/45",
											)}
										>
											<Link
												to="/profile/$username"
												params={{ username: activity.username }}
												onClick={() => {
													markActivityRead(activity.id);
													onClose();
												}}
												aria-label={`${t.viewProfilePrefix} ${activity.username}`}
												className="relative shrink-0 rounded-full"
											>
												{activity.avatarSrc ? (
													<span className="flex size-10 overflow-hidden rounded-full border border-border bg-white/85">
														<img
															src={activity.avatarSrc}
															alt=""
															width={40}
															height={40}
															loading="lazy"
															className={cn(
																"size-full object-cover",
																activity.avatarPosition ?? "object-center",
															)}
														/>
													</span>
												) : (
													<span className="flex size-10 items-center justify-center rounded-full border border-border bg-muted text-muted-foreground">
														<User aria-hidden="true" className="size-4" />
													</span>
												)}
												<ActivityBadge kind={activity.kind} />
											</Link>

											<button
												type="button"
												onClick={() =>
													handleOpenActivity(
														activity.id,
														activity.username,
														activity.postId,
													)
												}
												className="min-w-0 flex-1 text-left"
											>
												<p className="text-[13px] leading-snug text-foreground">
													<span className="font-semibold">
														{activity.username}
													</span>{" "}
													<span className="text-muted-foreground">
														{localized.action}
													</span>
												</p>
												{localized.snippet && (
													<p className="mt-0.5 text-xs leading-snug text-foreground/90">
														&ldquo;{localized.snippet}&rdquo;
													</p>
												)}
												{localized.contextText && (
													<p className="mt-0.5 truncate text-[11px] text-muted-foreground">
														{localized.contextText}
													</p>
												)}
												<p className="mt-1 flex items-center gap-1.5 text-[11px] text-muted-foreground/85">
													<span>{localized.timeAgo}</span>
													{activity.unread && (
														<span className="inline-flex items-center gap-1 font-semibold text-[#c13584]">
															<span
																aria-hidden="true"
																className="size-1.5 rounded-full bg-[#c13584]"
															/>
															{t.newBadge}
														</span>
													)}
												</p>
											</button>

											{activity.thumbSrc ? (
												<button
													type="button"
													onClick={() =>
														handleOpenActivity(
															activity.id,
															activity.username,
															activity.postId,
														)
													}
													aria-label={`${t.openPostPrefix} ${activity.username}`}
													className="relative size-11 shrink-0 overflow-hidden rounded-lg border border-border bg-muted transition-opacity hover:opacity-85"
												>
													<img
														src={activity.thumbSrc}
														alt=""
														width={44}
														height={44}
														loading="lazy"
														className="size-full object-cover"
													/>
												</button>
											) : (
												activity.unread && (
													<span
														aria-hidden="true"
														className="mt-2 size-2 shrink-0 rounded-full bg-[#c13584]"
													/>
												)
											)}
										</div>
									</li>
								);
							})}
						</ul>
					) : (
						<div className="flex flex-col items-center justify-center gap-2 px-6 py-14 text-center">
							<p className="text-sm font-semibold text-foreground">
								{t.emptyTitle}
							</p>
							<p className="text-xs text-muted-foreground">
								{t.emptyDescription}
							</p>
						</div>
					)}
				</div>
			</dialog>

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
					onToggleLike={() => toggleLike(selectedPost.id)}
					onToggleSave={() => {
						const next = toggleSave(selectedPost.id);
						toast.success(next ? t.savedToast : t.unsavedToast);
					}}
					onShare={(platform) => {
						setShareDeltaMap((prev) => ({
							...prev,
							[selectedPost.id]: (prev[selectedPost.id] ?? 0) + 1,
						}));
						toast.success(`${t.sharedToastPrefix} ${platform} (mockup).`);
					}}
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
