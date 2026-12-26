import { Link } from "@tanstack/react-router";
import {
	Bookmark,
	ChevronLeft,
	ChevronRight,
	CornerDownRight,
	ImagePlus,
	MessageCircle,
	User,
	X,
} from "lucide-react";
import {
	type ChangeEvent,
	type FormEvent,
	useEffect,
	useId,
	useRef,
	useState,
} from "react";
import { toast } from "sonner";
import likeColored from "#/assets/images/umastagram-like-colored.png";
import likeGrey from "#/assets/images/umastagram-like-grey.png";
import umaLogo from "#/assets/images/umastagram-logo.png";
import {
	CURRENT_USER_USERNAME,
	countAllComments,
	type PostComment,
	type PostMockupData,
} from "#/data/mock-data";
import {
	formatLocalizedTimeAgo,
	getLocalizedCommentText,
	getLocalizedPostDescription,
} from "#/data/mock-translations";
import { cn } from "#/lib/utils";
import { useUiStore } from "#/stores/use-ui-store";
import { renderRichText } from "./CreateMediaHelpers";
import { type SharePlatform, SharePopover } from "./SharePopover";
import { VideoPlayer } from "./VideoPlayer";

const numberFormatter = new Intl.NumberFormat("id-ID");

export interface NewCommentPayload {
	text: string;
	mediaSrc?: string;
	mediaAlt?: string;
	mediaIsGif?: boolean;
	parentCommentId?: string;
	replyToUsername?: string;
}

interface ReplyTarget {
	parentCommentId: string;
	rawUsername: string;
	displayUsername: string;
	snippet: string;
}

interface PendingAttachment {
	url: string;
	name: string;
	isGif: boolean;
}

interface PostCommentsModalProps {
	open: boolean;
	post: PostMockupData;
	comments: PostComment[];
	isLiked: boolean;
	isSaved: boolean;
	likeCount: number;
	shareCount: number;
	onClose: () => void;
	onToggleLike: () => void;
	onToggleSave: () => void;
	onShare: (platform: SharePlatform) => void;
	onDirectShared?: (recipientCount: number) => void;
	onAddComment: (payload: NewCommentPayload) => void;
}

function ModalAvatar({
	src,
	position,
	size = "sm",
}: {
	src?: string;
	position?: string;
	size?: "xs" | "sm" | "md";
}) {
	const sizeClass =
		size === "xs" ? "size-6" : size === "sm" ? "size-8" : "size-9";
	if (src) {
		return (
			<span
				className={cn(
					"flex shrink-0 overflow-hidden rounded-full border border-border bg-white/85 transition-opacity hover:opacity-85",
					sizeClass,
				)}
			>
				<img
					src={src}
					alt=""
					width={36}
					height={36}
					className={cn("size-full object-cover", position ?? "object-center")}
				/>
			</span>
		);
	}
	return (
		<span
			className={cn(
				"flex shrink-0 items-center justify-center rounded-full border border-border bg-muted text-muted-foreground transition-colors hover:bg-accent",
				sizeClass,
			)}
		>
			<User
				aria-hidden="true"
				className={size === "xs" ? "size-3" : "size-4"}
			/>
		</span>
	);
}

function ProfileLink({
	username,
	onNavigate,
	children,
	className,
	ariaLabel,
}: {
	username: string;
	onNavigate: () => void;
	children: React.ReactNode;
	className?: string;
	ariaLabel?: string;
}) {
	if (username === CURRENT_USER_USERNAME) {
		return (
			<Link
				to="/profile"
				onClick={onNavigate}
				aria-label={ariaLabel}
				className={className}
			>
				{children}
			</Link>
		);
	}
	return (
		<Link
			to="/profile/$username"
			params={{ username }}
			onClick={onNavigate}
			aria-label={ariaLabel}
			className={className}
		>
			{children}
		</Link>
	);
}

export function PostCommentsModal({
	open,
	post,
	comments,
	isLiked,
	isSaved,
	likeCount,
	shareCount,
	onClose,
	onToggleLike,
	onToggleSave,
	onShare,
	onDirectShared,
	onAddComment,
}: PostCommentsModalProps) {
	const currentUser = useUiStore((state) => state.currentUser);
	const language = useUiStore((state) => state.language);
	const localizedDescription = getLocalizedPostDescription(
		post.id,
		post.description,
		language,
	);
	const localizedPostTimeAgo = formatLocalizedTimeAgo(post.timeAgo, language);
	const [draft, setDraft] = useState("");
	const [activeSlide, setActiveSlide] = useState(0);
	const [attachment, setAttachment] = useState<PendingAttachment | null>(null);
	const [replyTarget, setReplyTarget] = useState<ReplyTarget | null>(null);
	const [collapsedThreads, setCollapsedThreads] = useState<
		Record<string, boolean>
	>({});

	const mediaSlides =
		post.mediaItems && post.mediaItems.length > 0
			? post.mediaItems
			: post.videoSrc
				? [{ src: post.videoSrc, isVideo: true, alt: post.imageAlt }]
				: post.imageSrc
					? [{ src: post.imageSrc, isVideo: false, alt: post.imageAlt }]
					: [];
	const currentSlide = mediaSlides[activeSlide] ?? mediaSlides[0] ?? null;
	const dialogRef = useRef<HTMLDialogElement>(null);
	const fileInputRef = useRef<HTMLInputElement>(null);
	const inputRef = useRef<HTMLInputElement>(null);
	const commentsEndRef = useRef<HTMLDivElement>(null);
	const inputId = useId();
	const titleId = useId();
	const totalCommentCount = countAllComments(comments);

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
		if (!open) {
			setReplyTarget(null);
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

	function handleStartReply(
		parentCommentId: string,
		rawUsername: string,
		displayUsername: string,
		snippet: string,
	) {
		setReplyTarget({
			parentCommentId,
			rawUsername,
			displayUsername,
			snippet,
		});
		window.requestAnimationFrame(() => {
			inputRef.current?.focus();
		});
	}

	function handleToggleThread(commentId: string) {
		setCollapsedThreads((prev) => ({
			...prev,
			[commentId]: !prev[commentId],
		}));
	}

	function handleFileChange(event: ChangeEvent<HTMLInputElement>) {
		const file = event.target.files?.[0];
		event.target.value = "";
		if (!file) return;

		if (!file.type.startsWith("image/")) {
			toast.warning("Hanya file foto atau GIF yang didukung.");
			return;
		}

		if (attachment) {
			URL.revokeObjectURL(attachment.url);
		}
		setAttachment({
			url: URL.createObjectURL(file),
			name: file.name,
			isGif: file.type === "image/gif",
		});
	}

	function handleClearAttachment() {
		if (attachment) {
			URL.revokeObjectURL(attachment.url);
			setAttachment(null);
		}
	}

	function handleSubmit(event: FormEvent<HTMLFormElement>) {
		event.preventDefault();
		const text = draft.trim();
		if (!text && !attachment) return;

		if (replyTarget) {
			setCollapsedThreads((prev) => ({
				...prev,
				[replyTarget.parentCommentId]: false,
			}));
		}

		onAddComment({
			text,
			mediaSrc: attachment?.url,
			mediaAlt: attachment?.name,
			mediaIsGif: attachment?.isGif,
			parentCommentId: replyTarget?.parentCommentId,
			replyToUsername: replyTarget?.rawUsername,
		});
		setDraft("");
		setAttachment(null);
		setReplyTarget(null);
		toast.success(
			replyTarget
				? `Balasan ke @${replyTarget.displayUsername} dikirim.`
				: "Komentar ditambahkan.",
		);
		window.requestAnimationFrame(() => {
			commentsEndRef.current?.scrollIntoView({ behavior: "smooth" });
		});
	}

	return (
		<dialog
			ref={dialogRef}
			aria-labelledby={titleId}
			onClose={onClose}
			className="m-auto max-h-[92dvh] w-[min(58rem,calc(100vw-1rem))] overflow-hidden overscroll-contain rounded-2xl border border-border bg-card p-0 text-card-foreground shadow-2xl backdrop:bg-black/65 backdrop:backdrop-blur-[2px] open:flex open:flex-col sm:max-h-[88dvh] sm:w-[min(58rem,calc(100vw-2rem))] md:open:flex-row"
		>
			{/* Left: Post image / video / carousel */}
			<div className="relative flex h-[38dvh] w-full min-w-0 shrink-0 items-center justify-center overflow-hidden bg-black/95 sm:h-[42dvh] md:h-auto md:max-h-[88dvh] md:min-h-[480px] md:flex-[1.15] md:shrink">
				{currentSlide ? (
					currentSlide.isVideo ? (
						open ? (
							<VideoPlayer
								src={currentSlide.src}
								autoPlay
								style={{
									filter: post.mediaFilterStyle,
									transform: post.mediaZoom
										? `scale(${post.mediaZoom})`
										: undefined,
								}}
								className={cn("object-contain", post.mediaFilter)}
							/>
						) : null
					) : (
						<img
							src={currentSlide.src}
							alt={
								currentSlide.alt ??
								post.imageAlt ??
								post.title ??
								`Postingan ${post.username}`
							}
							style={{
								filter: post.mediaFilterStyle,
								transform: post.mediaZoom
									? `scale(${post.mediaZoom})`
									: undefined,
							}}
							className={cn(
								"max-h-full w-full object-contain",
								post.mediaFilter,
							)}
						/>
					)
				) : (
					<div className="flex flex-col items-center justify-center gap-3 px-6 py-12 text-center">
						<img
							src={umaLogo}
							alt=""
							width={64}
							height={64}
							className="size-16 object-contain opacity-25"
						/>
						<span className="inline-block rounded-full border border-white/20 bg-white/10 px-2.5 py-0.5 text-[11px] font-semibold tabular-nums text-white/75">
							{post.aspectRatio}
						</span>
						<p className="text-sm font-medium text-white/70">
							{post.placeholderLabel}
						</p>
					</div>
				)}

				{mediaSlides.length > 1 && (
					<>
						<button
							type="button"
							aria-label="Foto sebelumnya"
							disabled={activeSlide === 0}
							onClick={() => setActiveSlide((prev) => Math.max(0, prev - 1))}
							className="absolute top-1/2 left-3 z-10 inline-flex size-9 -translate-y-1/2 items-center justify-center rounded-full bg-black/55 text-white backdrop-blur-xs transition-opacity hover:bg-black/75 disabled:opacity-0"
						>
							<ChevronLeft aria-hidden="true" className="size-5" />
						</button>
						<button
							type="button"
							aria-label="Foto berikutnya"
							disabled={activeSlide === mediaSlides.length - 1}
							onClick={() =>
								setActiveSlide((prev) =>
									Math.min(mediaSlides.length - 1, prev + 1),
								)
							}
							className="absolute top-1/2 right-3 z-10 inline-flex size-9 -translate-y-1/2 items-center justify-center rounded-full bg-black/55 text-white backdrop-blur-xs transition-opacity hover:bg-black/75 disabled:opacity-0"
						>
							<ChevronRight aria-hidden="true" className="size-5" />
						</button>
						<div className="pointer-events-none absolute inset-x-0 bottom-3 flex justify-center gap-1.5">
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
			</div>

			{/* Right: Comments panel */}
			<div className="flex min-h-0 flex-1 flex-col bg-card md:w-[370px] md:flex-none lg:w-[390px]">
				{/* Header */}
				<div className="flex items-center justify-between gap-3 border-b border-border px-4 py-3">
					<ProfileLink
						username={post.username}
						onNavigate={onClose}
						className="flex min-w-0 items-center gap-2.5 rounded-lg transition-opacity hover:opacity-90"
					>
						<ModalAvatar
							src={post.avatarSrc}
							position={post.avatarPosition}
							size="sm"
						/>
						<div className="min-w-0">
							<h2
								id={titleId}
								className="truncate text-sm font-semibold hover:underline"
							>
								{post.username}
							</h2>
							{post.subtitle && (
								<p className="truncate text-[11px] text-muted-foreground">
									{post.subtitle}
								</p>
							)}
						</div>
					</ProfileLink>
					<button
						type="button"
						onClick={onClose}
						aria-label="Tutup komentar"
						className="inline-flex min-h-10 min-w-10 shrink-0 items-center justify-center rounded-full text-muted-foreground transition-colors hover:bg-muted hover:text-foreground sm:min-h-9 sm:min-w-9"
					>
						<X aria-hidden="true" className="size-5" />
					</button>
				</div>

				{/* Caption + Comments list */}
				<div className="flex min-h-0 flex-1 flex-col gap-4 overflow-y-auto overscroll-contain px-4 py-3.5">
					{/* Original caption */}
					<div className="flex items-start gap-2.5 border-b border-border pb-3.5">
						<ProfileLink
							username={post.username}
							onNavigate={onClose}
							ariaLabel={`Lihat profil ${post.username}`}
							className="shrink-0 rounded-full"
						>
							<ModalAvatar
								src={post.avatarSrc}
								position={post.avatarPosition}
								size="sm"
							/>
						</ProfileLink>
						<div className="min-w-0 flex-1">
							<p className="text-[13px] leading-relaxed text-muted-foreground">
								<ProfileLink
									username={post.username}
									onNavigate={onClose}
									className="font-semibold text-foreground hover:underline"
								>
									{post.username}
								</ProfileLink>{" "}
								{renderRichText(localizedDescription, {
									onMentionClick: onClose,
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
							<p className="mt-1 text-[11px] text-muted-foreground">
								{localizedPostTimeAgo}
							</p>
						</div>
					</div>

					{/* Comment items with threaded replies */}
					{comments.length > 0 ? (
						<ul className="flex flex-col gap-3.5">
							{comments.map((comment) => {
								const isOwnComment = comment.username === CURRENT_USER_USERNAME;
								const displayUsername = isOwnComment
									? currentUser.handle
									: comment.username;
								const displayAvatar = isOwnComment
									? currentUser.avatarSrc
									: comment.avatarSrc;
								const displayAvatarPos = isOwnComment
									? currentUser.avatarPosition
									: comment.avatarPosition;
								const replies = comment.replies ?? [];
								const isCollapsed = collapsedThreads[comment.id] ?? false;
								const localizedCommentText = getLocalizedCommentText(
									comment.id,
									comment.text,
									language,
								);
								const localizedCommentTimeAgo = formatLocalizedTimeAgo(
									comment.timeAgo,
									language,
								);

								return (
									<li key={comment.id} className="flex flex-col">
										<div className="flex items-start gap-2.5">
											<ProfileLink
												username={comment.username}
												onNavigate={onClose}
												ariaLabel={`Lihat profil ${displayUsername}`}
												className="shrink-0 rounded-full"
											>
												<ModalAvatar
													src={displayAvatar}
													position={displayAvatarPos}
													size="sm"
												/>
											</ProfileLink>
											<div className="min-w-0 flex-1">
												<p className="text-[13px] leading-snug text-foreground/90">
													<ProfileLink
														username={comment.username}
														onNavigate={onClose}
														className="font-semibold text-foreground hover:underline"
													>
														{displayUsername}
													</ProfileLink>
													{localizedCommentText ? " " : ""}
													{localizedCommentText
														? renderRichText(localizedCommentText, {
																onMentionClick: onClose,
																currentUserHandle: currentUser.handle,
															})
														: null}
												</p>
												{comment.mediaSrc && (
													<div className="relative mt-1.5 inline-block max-w-[200px] overflow-hidden rounded-xl border border-border bg-muted/40">
														<img
															src={comment.mediaSrc}
															alt={comment.mediaAlt ?? "Lampiran komentar"}
															className="max-h-44 w-full object-cover"
														/>
														{comment.mediaIsGif && (
															<span className="absolute bottom-1.5 left-1.5 rounded bg-black/70 px-1.5 py-0.5 text-[10px] font-bold tracking-wide text-white">
																GIF
															</span>
														)}
													</div>
												)}
												<div className="mt-1 flex items-center gap-3 text-[11px] text-muted-foreground">
													<span>{localizedCommentTimeAgo}</span>
													{post.allowComments !== false && (
														<button
															type="button"
															onClick={() =>
																handleStartReply(
																	comment.id,
																	comment.username,
																	displayUsername,
																	localizedCommentText,
																)
															}
															className="font-semibold transition-colors hover:text-foreground"
														>
															Balas
														</button>
													)}
												</div>
											</div>
										</div>

										{/* Nested replies thread */}
										{replies.length > 0 && (
											<div className="mt-2 ml-10">
												<button
													type="button"
													onClick={() => handleToggleThread(comment.id)}
													aria-expanded={!isCollapsed}
													className="mb-2 inline-flex items-center gap-1.5 text-[11px] font-semibold text-muted-foreground transition-colors hover:text-foreground"
												>
													<span
														aria-hidden="true"
														className="inline-block h-px w-4 bg-border"
													/>
													<span>
														{isCollapsed
															? `Lihat ${replies.length} balasan`
															: "Sembunyikan balasan"}
													</span>
												</button>

												{!isCollapsed && (
													<ul className="space-y-2.5 border-l-2 border-border/80 pl-3">
														{replies.map((reply) => {
															const isOwnReply =
																reply.username === CURRENT_USER_USERNAME;
															const replyDisplayUsername = isOwnReply
																? currentUser.handle
																: reply.username;
															const replyDisplayAvatar = isOwnReply
																? currentUser.avatarSrc
																: reply.avatarSrc;
															const replyDisplayAvatarPos = isOwnReply
																? currentUser.avatarPosition
																: reply.avatarPosition;
															const replyTargetHandle =
																reply.replyToUsername === CURRENT_USER_USERNAME
																	? currentUser.handle
																	: reply.replyToUsername;
															const localizedReplyText =
																getLocalizedCommentText(
																	reply.id,
																	reply.text,
																	language,
																);
															const localizedReplyTimeAgo =
																formatLocalizedTimeAgo(reply.timeAgo, language);
															const showLeadMention =
																replyTargetHandle &&
																!localizedReplyText
																	.toLowerCase()
																	.startsWith(
																		`@${replyTargetHandle.toLowerCase()}`,
																	);

															return (
																<li
																	key={reply.id}
																	className="flex items-start gap-2"
																>
																	<ProfileLink
																		username={reply.username}
																		onNavigate={onClose}
																		ariaLabel={`Lihat profil ${replyDisplayUsername}`}
																		className="shrink-0 rounded-full"
																	>
																		<ModalAvatar
																			src={replyDisplayAvatar}
																			position={replyDisplayAvatarPos}
																			size="xs"
																		/>
																	</ProfileLink>
																	<div className="min-w-0 flex-1">
																		<p className="text-[12.5px] leading-snug text-foreground/90">
																			<ProfileLink
																				username={reply.username}
																				onNavigate={onClose}
																				className="font-semibold text-foreground hover:underline"
																			>
																				{replyDisplayUsername}
																			</ProfileLink>{" "}
																			{showLeadMention &&
																				reply.replyToUsername && (
																					<>
																						<ProfileLink
																							username={reply.replyToUsername}
																							onNavigate={onClose}
																							className="font-medium text-blue-600 hover:underline dark:text-sky-400"
																						>
																							@{replyTargetHandle}
																						</ProfileLink>{" "}
																					</>
																				)}
																			{localizedReplyText
																				? renderRichText(localizedReplyText, {
																						onMentionClick: onClose,
																						currentUserHandle:
																							currentUser.handle,
																					})
																				: null}
																		</p>
																		{reply.mediaSrc && (
																			<div className="relative mt-1 inline-block max-w-[170px] overflow-hidden rounded-lg border border-border bg-muted/40">
																				<img
																					src={reply.mediaSrc}
																					alt={
																						reply.mediaAlt ?? "Lampiran balasan"
																					}
																					className="max-h-36 w-full object-cover"
																				/>
																				{reply.mediaIsGif && (
																					<span className="absolute bottom-1 left-1 rounded bg-black/70 px-1 py-0.5 text-[9px] font-bold text-white">
																						GIF
																					</span>
																				)}
																			</div>
																		)}
																		<div className="mt-0.5 flex items-center gap-3 text-[10.5px] text-muted-foreground">
																			<span>{localizedReplyTimeAgo}</span>
																			{post.allowComments !== false && (
																				<button
																					type="button"
																					onClick={() =>
																						handleStartReply(
																							comment.id,
																							reply.username,
																							replyDisplayUsername,
																							localizedReplyText,
																						)
																					}
																					className="font-semibold transition-colors hover:text-foreground"
																				>
																					Balas
																				</button>
																			)}
																		</div>
																	</div>
																</li>
															);
														})}
													</ul>
												)}
											</div>
										)}
									</li>
								);
							})}
						</ul>
					) : (
						<p className="py-6 text-center text-xs text-muted-foreground">
							Belum ada komentar. Jadilah yang pertama berkomentar!
						</p>
					)}
					<div ref={commentsEndRef} />
				</div>

				{/* Action bar + counts */}
				<div className="flex items-center justify-between border-t border-border px-3 py-2">
					<div className="flex items-center gap-2">
						<button
							type="button"
							aria-pressed={isLiked}
							aria-label={isLiked ? "Batal suka" : "Suka"}
							onClick={onToggleLike}
							className="inline-flex min-h-9 items-center gap-1.5 rounded-full px-2 text-[13px] font-semibold tabular-nums transition-colors hover:bg-muted"
						>
							<img
								src={isLiked ? likeColored : likeGrey}
								alt=""
								width={22}
								height={22}
								className="size-[22px] object-contain"
							/>
							{!post.hideLikeCount && (
								<span>{numberFormatter.format(likeCount)}</span>
							)}
						</button>

						<span className="inline-flex min-h-9 items-center gap-1.5 px-2 text-[13px] font-medium text-muted-foreground tabular-nums">
							<MessageCircle aria-hidden="true" className="size-4" />
							{!post.hideCommentCount && (
								<span>{numberFormatter.format(totalCommentCount)}</span>
							)}
						</span>

						<SharePopover
							countLabel={numberFormatter.format(shareCount)}
							postAuthor={post.username}
							compact
							align="left"
							onSelectPlatform={onShare}
							onDirectShared={onDirectShared}
						/>
					</div>

					<button
						type="button"
						aria-pressed={isSaved}
						aria-label={isSaved ? "Hapus dari tersimpan" : "Simpan"}
						onClick={onToggleSave}
						className="inline-flex min-h-9 min-w-9 items-center justify-center rounded-full text-foreground transition-colors hover:bg-muted"
					>
						<Bookmark
							aria-hidden="true"
							className={cn("size-5", isSaved && "fill-current")}
						/>
					</button>
				</div>

				{/* Pending reply target indicator */}
				{replyTarget && post.allowComments !== false && (
					<div className="flex items-center justify-between gap-2 border-t border-border bg-muted/45 px-3.5 py-2 text-xs">
						<div className="flex min-w-0 items-center gap-2 text-muted-foreground">
							<CornerDownRight
								aria-hidden="true"
								className="size-3.5 shrink-0 text-foreground"
							/>
							<p className="truncate">
								Membalas{" "}
								<span className="font-semibold text-foreground">
									@{replyTarget.displayUsername}
								</span>
								{replyTarget.snippet ? `: "${replyTarget.snippet}"` : ""}
							</p>
						</div>
						<button
							type="button"
							onClick={() => setReplyTarget(null)}
							aria-label="Batalkan balasan"
							className="inline-flex size-6 shrink-0 items-center justify-center rounded-full text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
						>
							<X aria-hidden="true" className="size-3.5" />
						</button>
					</div>
				)}

				{/* Pending photo/GIF preview */}
				{attachment && (
					<div className="flex items-center justify-between gap-2.5 border-t border-border bg-muted/40 px-3.5 py-2">
						<div className="flex min-w-0 items-center gap-2.5">
							<div className="relative size-11 shrink-0 overflow-hidden rounded-lg border border-border bg-card">
								<img
									src={attachment.url}
									alt={attachment.name}
									className="size-full object-cover"
								/>
								{attachment.isGif && (
									<span className="absolute right-0.5 bottom-0.5 rounded bg-black/75 px-1 text-[8px] font-bold text-white">
										GIF
									</span>
								)}
							</div>
							<p className="truncate text-xs font-medium text-foreground">
								{attachment.name}
							</p>
						</div>
						<button
							type="button"
							onClick={handleClearAttachment}
							aria-label="Hapus lampiran foto atau GIF"
							className="inline-flex size-8 shrink-0 items-center justify-center rounded-full text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
						>
							<X aria-hidden="true" className="size-4" />
						</button>
					</div>
				)}

				{/* Add comment input (or disabled notice) */}
				{post.allowComments === false ? (
					<div className="border-t border-border px-4 py-3 text-center text-xs text-muted-foreground">
						Komentar dinonaktifkan untuk postingan ini.
					</div>
				) : (
					<form
						onSubmit={handleSubmit}
						className="flex items-center gap-2 border-t border-border px-3 py-2.5"
					>
						<input
							ref={fileInputRef}
							type="file"
							accept="image/gif,image/png,image/jpeg,image/webp,image/avif"
							onChange={handleFileChange}
							className="sr-only"
						/>
						<button
							type="button"
							aria-label="Lampirkan foto atau GIF"
							title="Kirim foto / GIF"
							onClick={() => fileInputRef.current?.click()}
							className="inline-flex min-h-10 min-w-10 shrink-0 items-center justify-center rounded-full text-muted-foreground transition-colors hover:bg-muted hover:text-foreground sm:min-h-9 sm:min-w-9"
						>
							<ImagePlus aria-hidden="true" className="size-4.5 sm:size-4" />
						</button>
						<label htmlFor={inputId} className="sr-only">
							{replyTarget
								? `Balas komentar @${replyTarget.displayUsername}`
								: `Tulis komentar sebagai ${currentUser.displayName}`}
						</label>
						<input
							ref={inputRef}
							id={inputId}
							type="text"
							value={draft}
							onChange={(event) => setDraft(event.target.value)}
							placeholder={
								replyTarget
									? `Balas @${replyTarget.displayUsername}...`
									: "Tulis komentar..."
							}
							className="h-10 min-w-0 flex-1 rounded-full border border-input bg-muted/50 px-3.5 text-[13px] text-foreground placeholder:text-muted-foreground focus-visible:outline-2 focus-visible:outline-ring sm:h-9"
						/>
						<button
							type="submit"
							disabled={!draft.trim() && !attachment}
							className="inline-flex min-h-10 shrink-0 items-center justify-center rounded-full bg-primary px-4 text-xs font-semibold text-primary-foreground transition-opacity hover:opacity-90 disabled:opacity-40 sm:min-h-9 sm:px-3.5"
						>
							{replyTarget ? "Balas" : "Kirim"}
						</button>
					</form>
				)}
			</div>
		</dialog>
	);
}
