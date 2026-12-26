import { Link } from "@tanstack/react-router";
import {
	Check,
	ChevronLeft,
	ChevronRight,
	Pause,
	Play,
	Plus,
	Send,
	User,
	X,
} from "lucide-react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import {
	type FormEvent,
	useCallback,
	useEffect,
	useId,
	useMemo,
	useRef,
	useState,
} from "react";
import { CURRENT_USER_USERNAME } from "#/data/mock-data";
import {
	formatLocalizedTimeAgo,
	getLocalizedStatusCaption,
} from "#/data/mock-translations";
import type { AppLanguage } from "#/lib/i18n";
import { mediaImage, mediaVideo } from "#/lib/media";
import { cn } from "#/lib/utils";
import { useUiStore } from "#/stores/use-ui-store";
import { renderRichText } from "./CreateMediaHelpers";
import { VideoPlayer } from "./VideoPlayer";

const STATUS_BAR_COPY: Record<
	AppLanguage,
	{
		sectionLabel: string;
		yourStatus: string;
		viewYourStatus: string;
		createStatus: string;
		addStatus: string;
		editNote: string;
		prevStatus: string;
		nextStatus: string;
		pauseStatus: string;
		resumeStatus: string;
		closeStatus: string;
		replyAriaPrefix: string;
		replyPlaceholderPrefix: string;
		sendReply: string;
		sentToPrefix: string;
	}
> = {
	id: {
		sectionLabel: "Status terbaru",
		yourStatus: "Statusmu",
		viewYourStatus: "Lihat statusmu",
		createStatus: "Buat status baru",
		addStatus: "Tambah status",
		editNote: "Ubah atau hapus catatan",
		prevStatus: "Status sebelumnya",
		nextStatus: "Status berikutnya",
		pauseStatus: "Jeda status",
		resumeStatus: "Lanjutkan status",
		closeStatus: "Tutup status",
		replyAriaPrefix: "Kirim pesan untuk",
		replyPlaceholderPrefix: "Balas status",
		sendReply: "Kirim pesan status",
		sentToPrefix: "Terkirim ke",
	},
	en: {
		sectionLabel: "Latest statuses",
		yourStatus: "Your status",
		viewYourStatus: "View your status",
		createStatus: "Create a new status",
		addStatus: "Add status",
		editNote: "Edit or delete note",
		prevStatus: "Previous status",
		nextStatus: "Next status",
		pauseStatus: "Pause status",
		resumeStatus: "Resume status",
		closeStatus: "Close status",
		replyAriaPrefix: "Send a message to",
		replyPlaceholderPrefix: "Reply to",
		sendReply: "Send status reply",
		sentToPrefix: "Sent to",
	},
	ja: {
		sectionLabel: "最新ステータス",
		yourStatus: "自分のステータス",
		viewYourStatus: "自分のステータスを見る",
		createStatus: "新しいステータスを作成",
		addStatus: "ステータスを追加",
		editNote: "ノートを編集または削除",
		prevStatus: "前のステータス",
		nextStatus: "次のステータス",
		pauseStatus: "一時停止",
		resumeStatus: "再生",
		closeStatus: "ステータスを閉じる",
		replyAriaPrefix: "メッセージを送信:",
		replyPlaceholderPrefix: "返信:",
		sendReply: "ステータスに返信",
		sentToPrefix: "送信しました:",
	},
};

interface StatusItem {
	id: string;
	username: string;
	label: string;
	avatarSrc?: string;
	avatarPosition?: string;
	previewSrc?: string;
	videoSrc?: string;
	mediaFilter?: string;
	mediaFilterStyle?: string;
	mediaZoom?: number;
	bgGradient?: string;
	caption: string;
	textPosition?: "top" | "center" | "bottom";
	textSize?: "sm" | "md" | "lg";
	timeAgo: string;
	isSelf?: boolean;
}

const DEFAULT_STATUS_ITEMS: StatusItem[] = [
	{
		id: "st-curren",
		username: "curren_chan",
		label: "curren_chan",
		avatarSrc: mediaImage("curren-chan-avatar.jpg"),
		avatarPosition: "object-[50%_32%]",
		previewSrc: mediaImage("curren-chan-gaooo.jpg"),
		caption: "Lagi latihan pose gaooo buat Torena~ (＞///＜)✨",
		timeAgo: "12 mnt lalu",
	},
	{
		id: "st-kitasan",
		username: "kitasan_black",
		label: "kitasan",
		avatarSrc: mediaImage("kitasan-black-avatar.png"),
		avatarPosition: "object-[50%_22%]",
		videoSrc: mediaVideo("kitasanig.mp4"),
		caption: "Teh pahit @nicenature masih kebayang rasanya 😭🍵",
		timeAgo: "28 mnt lalu",
	},
	{
		id: "st-falco",
		username: "smart_falcon_umadol",
		label: "smart_falcon",
		avatarSrc: mediaImage("smart-falcon-avatar.png"),
		avatarPosition: "object-[50%_20%]",
		previewSrc: mediaImage("smart-falcon-post.jpg"),
		caption: "Istirahat sore dulu di kafe tepi laut ☆",
		timeAgo: "45 mnt lalu",
	},
	{
		id: "st-teio",
		username: "tokaiteio_hachimi",
		label: "tokaiteio",
		avatarSrc: mediaImage("tokai-teio-avatar.jpg"),
		avatarPosition: "object-[50%_25%]",
		previewSrc: mediaImage("tokai-teio-post.jpg"),
		caption: "Teio mini siap nemenin latihan hari ini! 🍯✨",
		timeAgo: "1 jam lalu",
	},
	{
		id: "st-tachyon",
		username: "agnes_tachyon_lab",
		label: "tachyon",
		avatarSrc: mediaImage("agnes-tachyon-avatar.jpg"),
		avatarPosition: "object-[50%_28%]",
		previewSrc: mediaImage("agnes-tachyon-speed.jpg"),
		caption: "99% Failure? Tantangan menarik buat Guinea Pig! 🧪",
		timeAgo: "2 jam lalu",
	},
	{
		id: "st-cafe",
		username: "manhattan_cafe",
		label: "manhattan",
		avatarSrc: mediaImage("manhattan-cafe-avatar.png"),
		avatarPosition: "object-[50%_22%]",
		previewSrc: mediaImage("manhattan-cafe-tuna.jpg"),
		caption: "Kopi sore hari ini tenang sekali... sama tuna juga. ☕🐟",
		timeAgo: "2 jam lalu",
	},
	{
		id: "st-rice",
		username: "riceshower",
		label: "riceshower",
		avatarSrc: mediaImage("rice-shower-avatar.png"),
		avatarPosition: "object-[50%_24%]",
		previewSrc: mediaImage("rice-shower-winter.jpg"),
		caption: "Ngedate di tengah salju bareng @torena-san ❄️💙",
		timeAgo: "3 jam lalu",
	},
	{
		id: "st-bourbon",
		username: "mihonobourbon67",
		label: "bourbon67",
		avatarSrc: mediaImage("mihono-bourbon-avatar.jpg"),
		avatarPosition: "object-[50%_24%]",
		previewSrc: mediaImage("mihono-bourbon-1st.jpg"),
		caption: "Target 1st place tercapai. Kembali ke protokol istirahat.",
		timeAgo: "4 jam lalu",
	},
	{
		id: "st-mcqueen",
		username: "mejiro_mcqueen",
		label: "mcqueen",
		avatarSrc: mediaImage("mejiro-mcqueen-avatar.png"),
		avatarPosition: "object-[50%_22%]",
		previewSrc: mediaImage("mejiro-mcqueen-post.jpg"),
		caption: "Seragamnya beneran menyusut desuwa... jangan ditertawakan! 😤",
		timeAgo: "5 jam lalu",
	},
	{
		id: "st-nature",
		username: "nicenature",
		label: "nicenature",
		avatarSrc: mediaImage("nice-nature-avatar.png"),
		avatarPosition: "object-[50%_22%]",
		previewSrc: mediaImage("nice-nature-post.jpg"),
		caption: "Dipuji baik terus sih senang, tapi ya sudahlah... 🍵",
		timeAgo: "6 jam lalu",
	},
	{
		id: "st-urara",
		username: "haru_urara",
		label: "haru_urara",
		avatarSrc: mediaImage("haru-urara-avatar.jpg"),
		avatarPosition: "object-[50%_30%]",
		previewSrc: mediaImage("haru-urara-post.jpg"),
		caption: "Besok lomba lagi! Semangat terus sampai garis finis 🌸",
		timeAgo: "7 jam lalu",
	},
	{
		id: "st-machan",
		username: "astonmachan",
		label: "machan",
		avatarSrc: mediaImage("aston-machan-post.jpg"),
		avatarPosition: "object-[50%_35%]",
		previewSrc: mediaImage("aston-machan-avatar.jpg"),
		caption: "Istirahat sambil minum jus... jangan lupa sama Machan ya 📸",
		timeAgo: "8 jam lalu",
	},
];

let supportsDisplayTransition: boolean | undefined;

function canTransitionDisplay(): boolean {
	if (supportsDisplayTransition !== undefined) {
		return supportsDisplayTransition;
	}
	if (
		typeof window === "undefined" ||
		!window.CSS?.supports?.("transition-behavior", "allow-discrete") ||
		!document.body
	) {
		return false;
	}
	const probe = document.createElement("div");
	probe.style.cssText =
		"transition: display 1s allow-discrete !important; display: block;";
	document.body.appendChild(probe);
	getComputedStyle(probe).display;
	probe.style.display = "none";
	supportsDisplayTransition = getComputedStyle(probe).display === "block";
	probe.remove();
	return supportsDisplayTransition;
}

function supportsTopLayerExit(): boolean {
	return (
		typeof window !== "undefined" &&
		Boolean(window.CSS?.supports?.("overlay", "auto")) &&
		canTransitionDisplay()
	);
}

const slideVariants = {
	enter: (dir: number) => ({
		opacity: 0,
		x: dir >= 0 ? 44 : -44,
		scale: 0.98,
	}),
	center: {
		opacity: 1,
		x: 0,
		scale: 1,
	},
	exit: (dir: number) => ({
		opacity: 0,
		x: dir >= 0 ? -44 : 44,
		scale: 0.98,
	}),
};

export function StatusBar() {
	const sendMessageToUser = useUiStore((state) => state.sendMessageToUser);
	const currentUser = useUiStore((state) => state.currentUser);
	const userStatuses = useUiStore((state) => state.userStatuses);
	const userNote = useUiStore((state) => state.userNote);
	const followedUsers = useUiStore((state) => state.followedUsers);
	const openCreateModal = useUiStore((state) => state.openCreateModal);
	const language = useUiStore((state) => state.language);
	const t = STATUS_BAR_COPY[language];
	const prefersReducedMotion = useReducedMotion() ?? false;

	const ownStatusItems: StatusItem[] = useMemo(
		() =>
			userStatuses.map((status) => ({
				id: status.id,
				username: CURRENT_USER_USERNAME,
				label: currentUser.handle,
				avatarSrc: currentUser.avatarSrc,
				avatarPosition: currentUser.avatarPosition,
				previewSrc: status.previewSrc,
				videoSrc: status.videoSrc,
				mediaFilter: status.mediaFilter,
				mediaFilterStyle: status.mediaFilterStyle,
				mediaZoom: status.mediaZoom,
				bgGradient: status.bgGradient,
				caption: status.caption,
				textPosition: status.textPosition,
				textSize: status.textSize,
				timeAgo: status.timeAgo,
				isSelf: true,
			})),
		[
			userStatuses,
			currentUser.handle,
			currentUser.avatarSrc,
			currentUser.avatarPosition,
		],
	);

	const orderedStatusItems = useMemo(() => {
		const followed: StatusItem[] = [];
		const others: StatusItem[] = [];
		for (const item of DEFAULT_STATUS_ITEMS) {
			if (followedUsers[item.username]) {
				followed.push(item);
			} else {
				others.push(item);
			}
		}
		return [...followed, ...others];
	}, [followedUsers]);

	const viewableStatuses = useMemo(
		() => [...ownStatusItems, ...orderedStatusItems],
		[ownStatusItems, orderedStatusItems],
	);

	const [seenIds, setSeenIds] = useState<Set<string>>(() => new Set());
	const [activeIndex, setActiveIndex] = useState<number | null>(null);
	const [slideDirection, setSlideDirection] = useState<1 | -1>(1);
	const [isPaused, setIsPaused] = useState(false);
	const [isInputFocused, setIsInputFocused] = useState(false);
	const [replyDraft, setReplyDraft] = useState("");
	const [sentNotice, setSentNotice] = useState<string | null>(null);

	const dialogRef = useRef<HTMLDialogElement>(null);
	const isClosingRef = useRef(false);
	const noticeTimerRef = useRef<number | null>(null);
	const titleId = useId();
	const replyInputId = useId();

	const activeStatus =
		activeIndex !== null ? (viewableStatuses[activeIndex] ?? null) : null;
	const isTimerPaused = isPaused || isInputFocused || prefersReducedMotion;

	const markSeen = useCallback((id: string) => {
		setSeenIds((prev) => {
			if (prev.has(id)) return prev;
			const next = new Set(prev);
			next.add(id);
			return next;
		});
	}, []);

	const closeStatusViewer = useCallback(async () => {
		const dialog = dialogRef.current;
		if (!dialog || isClosingRef.current) return;
		isClosingRef.current = true;
		setIsInputFocused(false);

		const finishReset = () => {
			if (!isClosingRef.current) return;
			setActiveIndex(null);
			setIsPaused(false);
			setReplyDraft("");
			setSentNotice(null);
			isClosingRef.current = false;
		};

		if (!dialog.open) {
			finishReset();
			return;
		}

		if (supportsTopLayerExit()) {
			dialog.close();
			const animations = dialog.getAnimations();
			if (animations.length > 0) {
				await Promise.race([
					Promise.allSettled(animations.map((anim) => anim.finished)),
					new Promise<void>((resolve) => {
						window.setTimeout(resolve, 350);
					}),
				]);
			}
			finishReset();
			return;
		}

		dialog.setAttribute("data-closing", "");
		const animations = dialog.getAnimations();
		if (animations.length > 0) {
			await Promise.race([
				Promise.allSettled(animations.map((anim) => anim.finished)),
				new Promise<void>((resolve) => {
					window.setTimeout(resolve, 350);
				}),
			]);
		}
		dialog.removeAttribute("data-closing");
		if (!isClosingRef.current) return;
		if (dialog.open) {
			dialog.close();
		}
		finishReset();
	}, []);

	const goToStatus = useCallback(
		(nextIndex: number, direction: 1 | -1) => {
			if (isClosingRef.current || nextIndex < 0) return;
			if (nextIndex >= viewableStatuses.length) {
				void closeStatusViewer();
				return;
			}
			const nextStatus = viewableStatuses[nextIndex];
			if (!nextStatus) return;
			setSlideDirection(direction);
			setActiveIndex(nextIndex);
			setReplyDraft("");
			setSentNotice(null);
			markSeen(nextStatus.id);
		},
		[closeStatusViewer, markSeen, viewableStatuses],
	);

	useEffect(() => {
		const dialog = dialogRef.current;
		if (!dialog) return;

		if (activeIndex !== null) {
			dialog.removeAttribute("data-closing");
			if (!dialog.open) {
				dialog.showModal();
			}
		}
	}, [activeIndex]);

	useEffect(() => {
		const dialog = dialogRef.current;
		if (!dialog) return;

		const handleCancel = (event: Event) => {
			event.preventDefault();
			void closeStatusViewer();
		};

		const handleBackdropClick = (event: MouseEvent) => {
			if (event.target === dialog) {
				void closeStatusViewer();
			}
		};

		dialog.addEventListener("cancel", handleCancel);
		dialog.addEventListener("click", handleBackdropClick);
		return () => {
			dialog.removeEventListener("cancel", handleCancel);
			dialog.removeEventListener("click", handleBackdropClick);
		};
	}, [closeStatusViewer]);

	useEffect(() => {
		if (activeIndex === null) return;

		const handleKeyDown = (event: KeyboardEvent) => {
			const target = event.target as HTMLElement | null;
			const isTyping =
				target !== null &&
				(target.tagName === "INPUT" ||
					target.tagName === "TEXTAREA" ||
					target.isContentEditable);

			if (isTyping) return;

			if (event.key === "ArrowRight") {
				event.preventDefault();
				goToStatus(activeIndex + 1, 1);
			} else if (event.key === "ArrowLeft") {
				event.preventDefault();
				goToStatus(Math.max(0, activeIndex - 1), -1);
			} else if (event.key === " " && target?.tagName !== "BUTTON") {
				event.preventDefault();
				setIsPaused((prev) => !prev);
			}
		};

		window.addEventListener("keydown", handleKeyDown);
		return () => window.removeEventListener("keydown", handleKeyDown);
	}, [activeIndex, goToStatus]);

	useEffect(() => {
		return () => {
			if (noticeTimerRef.current !== null) {
				window.clearTimeout(noticeTimerRef.current);
			}
		};
	}, []);

	function handleOpenStatusById(id: string) {
		const targetIndex = viewableStatuses.findIndex(
			(status) => status.id === id,
		);
		if (targetIndex < 0) return;

		isClosingRef.current = false;
		setSlideDirection(1);
		setIsPaused(!currentUser.autoPlayStatus);
		setIsInputFocused(false);
		setReplyDraft("");
		setSentNotice(null);
		markSeen(id);
		setActiveIndex(targetIndex);
	}

	function handleSendReply(event: FormEvent<HTMLFormElement>) {
		event.preventDefault();
		if (!activeStatus) return;
		const text = replyDraft.trim();
		if (!text) return;

		sendMessageToUser(activeStatus.username, text, { replyTo: "status" });
		setReplyDraft("");
		setSentNotice(`${t.sentToPrefix} @${activeStatus.username}`);

		if (noticeTimerRef.current !== null) {
			window.clearTimeout(noticeTimerRef.current);
		}
		noticeTimerRef.current = window.setTimeout(() => {
			setSentNotice(null);
		}, 2400);
	}

	const canGoPrev = activeIndex !== null && activeIndex > 0;
	const canGoNext =
		activeIndex !== null && activeIndex < viewableStatuses.length - 1;
	const hasOwnStatus = ownStatusItems.length > 0;
	const ownStatusUnseen = ownStatusItems.some((item) => !seenIds.has(item.id));

	const activeDisplayUsername = activeStatus?.isSelf
		? currentUser.handle
		: activeStatus?.username;
	const activeCaption = activeStatus
		? activeStatus.isSelf
			? activeStatus.caption
			: getLocalizedStatusCaption(
					activeStatus.id,
					activeStatus.caption,
					language,
				)
		: "";
	const activeTimeAgo = activeStatus
		? formatLocalizedTimeAgo(activeStatus.timeAgo, language)
		: "";

	return (
		<>
			<section
				aria-label={t.sectionLabel}
				className="flex w-full max-w-full items-start gap-3.5 overflow-x-auto overscroll-x-contain pt-4 pb-1 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
			>
				{/* Self status avatar + optional Note bubble + '+' create button */}
				<div className="relative flex w-[72px] shrink-0 flex-col items-center gap-1.5 text-center">
					{userNote && (
						<button
							type="button"
							onClick={() => openCreateModal("note")}
							title={t.editNote}
							className="absolute -top-4 left-1/2 z-10 max-w-[96px] -translate-x-1/2 truncate rounded-full border border-border bg-popover px-2 py-0.5 text-[10px] font-medium text-popover-foreground shadow-sm transition-transform hover:scale-105"
						>
							{userNote.text}
						</button>
					)}

					<div className="relative flex size-16 items-center justify-center rounded-full">
						<button
							type="button"
							onClick={() => {
								if (hasOwnStatus && ownStatusItems[0]) {
									handleOpenStatusById(ownStatusItems[0].id);
								} else {
									openCreateModal("status");
								}
							}}
							aria-label={hasOwnStatus ? t.viewYourStatus : t.createStatus}
							className="group flex size-16 items-center justify-center rounded-full transition-transform duration-150 active:scale-95"
						>
							<span
								className={cn(
									"flex size-16 items-center justify-center rounded-full transition-all duration-200 group-hover:scale-[1.05]",
									hasOwnStatus && ownStatusUnseen
										? "uma-gradient-bg p-[2.5px] shadow-xs group-hover:shadow-md"
										: "border border-border bg-muted/40 p-[2px]",
								)}
							>
								<span className="flex size-full overflow-hidden rounded-full border-2 border-background bg-white/90">
									<img
										src={currentUser.avatarSrc}
										alt=""
										width={56}
										height={56}
										className={cn(
											"size-full object-cover transition-transform duration-200 group-hover:scale-105",
											currentUser.avatarPosition,
										)}
									/>
								</span>
							</span>
						</button>

						<button
							type="button"
							aria-label={t.addStatus}
							title={t.addStatus}
							onClick={() => openCreateModal("status")}
							className="absolute right-0 bottom-0 flex size-5 items-center justify-center rounded-full border-2 border-background bg-primary text-primary-foreground transition-transform hover:scale-110"
						>
							<Plus aria-hidden="true" className="size-3" strokeWidth={2.75} />
						</button>
					</div>

					<span className="w-full truncate text-[11px] font-medium text-foreground/90">
						{t.yourStatus}
					</span>
				</div>

				{/* Other users' statuses (followed accounts prioritized first) */}
				{orderedStatusItems.map((item) => {
					const isSeen = seenIds.has(item.id);

					return (
						<button
							key={item.id}
							type="button"
							onClick={() => handleOpenStatusById(item.id)}
							className="group flex w-[68px] shrink-0 flex-col items-center gap-1.5 text-center transition-transform duration-150 active:scale-95"
						>
							<span className="relative flex size-16 items-center justify-center rounded-full">
								<span
									className={cn(
										"flex size-16 items-center justify-center rounded-full transition-all duration-200 group-hover:scale-[1.05]",
										isSeen
											? "border border-border bg-muted/40 p-[2px]"
											: "uma-gradient-bg p-[2.5px] shadow-xs group-hover:shadow-md",
									)}
								>
									<span className="flex size-full overflow-hidden rounded-full border-2 border-background bg-white/90">
										{item.avatarSrc ? (
											<img
												src={item.avatarSrc}
												alt=""
												width={56}
												height={56}
												className={cn(
													"size-full object-cover transition-transform duration-200 group-hover:scale-105",
													item.avatarPosition ?? "object-center",
												)}
											/>
										) : (
											<span className="flex size-full items-center justify-center bg-muted text-muted-foreground">
												<User aria-hidden="true" className="size-6" />
											</span>
										)}
									</span>
								</span>
							</span>

							<span className="w-full truncate text-[11px] font-medium text-foreground/90">
								{item.label}
							</span>
						</button>
					);
				})}
			</section>

			{/* Status viewer modal with entry/exit animation, progress timer & message reply */}
			<dialog
				ref={dialogRef}
				aria-labelledby={titleId}
				className="uma-status-dialog m-auto w-[min(24.5rem,calc(100vw-2rem))] overflow-visible rounded-2xl border-0 bg-transparent p-0 text-white open:flex open:items-center open:justify-center"
			>
				{activeStatus && activeIndex !== null && (
					<div className="relative flex w-full items-center justify-center">
						{/* Previous status button */}
						<button
							type="button"
							aria-label={t.prevStatus}
							disabled={!canGoPrev}
							onClick={() => goToStatus(activeIndex - 1, -1)}
							className="absolute -left-12 z-20 hidden size-9 items-center justify-center rounded-full border border-white/25 bg-black/45 text-white backdrop-blur-xs transition-all hover:scale-105 hover:bg-black/65 disabled:pointer-events-none disabled:opacity-0 sm:inline-flex"
						>
							<ChevronLeft aria-hidden="true" className="size-5" />
						</button>

						<div className="relative flex aspect-[9/16] max-h-[84dvh] w-full flex-col justify-between overflow-hidden rounded-2xl border border-white/15 bg-black shadow-2xl">
							{/* Animated media & caption slide */}
							<AnimatePresence
								initial={false}
								custom={slideDirection}
								mode="popLayout"
							>
								<motion.div
									key={activeStatus.id}
									custom={slideDirection}
									variants={prefersReducedMotion ? undefined : slideVariants}
									initial={prefersReducedMotion ? { opacity: 0 } : "enter"}
									animate={prefersReducedMotion ? { opacity: 1 } : "center"}
									exit={prefersReducedMotion ? { opacity: 0 } : "exit"}
									transition={{
										duration: prefersReducedMotion ? 0.12 : 0.28,
										ease: [0.22, 1, 0.36, 1],
									}}
									className="absolute inset-0"
								>
									{activeStatus.videoSrc ? (
										<VideoPlayer
											src={activeStatus.videoSrc}
											autoPlay
											compact
											style={{
												filter: activeStatus.mediaFilterStyle,
												transform: activeStatus.mediaZoom
													? `scale(${activeStatus.mediaZoom})`
													: undefined,
											}}
											className={activeStatus.mediaFilter}
										/>
									) : activeStatus.previewSrc ? (
										<img
											src={activeStatus.previewSrc}
											alt={activeCaption}
											style={{
												animationPlayState: isTimerPaused
													? "paused"
													: "running",
												filter: activeStatus.mediaFilterStyle,
												transform: activeStatus.mediaZoom
													? `scale(${activeStatus.mediaZoom})`
													: undefined,
											}}
											className={cn(
												"uma-status-media-zoom size-full object-cover",
												activeStatus.mediaFilter,
											)}
										/>
									) : (
										<div
											className={cn(
												"size-full opacity-95",
												activeStatus.bgGradient ?? "uma-gradient-bg",
											)}
										/>
									)}

									<div
										aria-hidden="true"
										className="pointer-events-none absolute inset-x-0 top-0 h-28 bg-linear-to-b from-black/75 via-black/30 to-transparent"
									/>
									<div
										aria-hidden="true"
										className="pointer-events-none absolute inset-x-0 bottom-0 h-44 bg-linear-to-t from-black/85 via-black/45 to-transparent"
									/>

									{/* Centered / top custom caption for self statuses */}
									{activeStatus.isSelf &&
										activeCaption &&
										activeStatus.textPosition !== "bottom" && (
											<div
												className={cn(
													"pointer-events-none absolute inset-x-5 z-10 flex flex-col items-center text-center text-white",
													activeStatus.textPosition === "top"
														? "top-24"
														: "inset-y-0 justify-center",
												)}
											>
												<p
													className={cn(
														"pointer-events-auto leading-snug drop-shadow-sm",
														activeStatus.textSize === "lg"
															? "text-xl font-bold"
															: activeStatus.textSize === "sm"
																? "text-xs font-medium"
																: "text-base font-semibold",
													)}
												>
													{renderRichText(activeCaption, {
														onMentionClick: () => {
															void closeStatusViewer();
														},
														currentUserHandle: currentUser.handle,
														linkClassName:
															"font-semibold text-sky-200 underline-offset-2 hover:underline",
														hashtagClassName: "text-sky-200",
													})}
												</p>
											</div>
										)}

									{/* Tap zones inside media frame */}
									<button
										type="button"
										tabIndex={-1}
										aria-label={t.prevStatus}
										disabled={!canGoPrev}
										onClick={() => goToStatus(activeIndex - 1, -1)}
										className="absolute inset-y-20 left-0 z-10 w-1/3 cursor-pointer disabled:cursor-default"
									/>
									<button
										type="button"
										tabIndex={-1}
										aria-label={t.nextStatus}
										onClick={() => goToStatus(activeIndex + 1, 1)}
										className="absolute inset-y-20 right-0 z-10 w-1/3 cursor-pointer"
									/>
								</motion.div>
							</AnimatePresence>

							{/* Top segmented progress + header */}
							<div className="relative z-20 p-3.5">
								<div
									aria-hidden="true"
									className="mb-3 flex items-center gap-1"
								>
									{viewableStatuses.map((status, idx) => {
										const isPast = idx < activeIndex;
										const isCurrent = idx === activeIndex;

										return (
											<div
												key={status.id}
												className="h-0.5 flex-1 overflow-hidden rounded-full bg-white/30"
											>
												{isPast && (
													<div className="size-full rounded-full bg-white" />
												)}
												{isCurrent && (
													<div
														key={status.id}
														style={{
															animationPlayState: isTimerPaused
																? "paused"
																: "running",
														}}
														onAnimationEnd={() =>
															goToStatus(activeIndex + 1, 1)
														}
														className="uma-status-progress-active size-full rounded-full bg-white"
													/>
												)}
											</div>
										);
									})}
								</div>

								<div className="flex items-center justify-between gap-2">
									<Link
										to={activeStatus.isSelf ? "/profile" : "/profile/$username"}
										params={
											activeStatus.isSelf
												? undefined
												: { username: activeStatus.username }
										}
										onClick={() => {
											void closeStatusViewer();
										}}
										className="group flex min-w-0 items-center gap-2.5"
									>
										{activeStatus.avatarSrc ? (
											<span className="flex size-8 shrink-0 overflow-hidden rounded-full border border-white/75 bg-white/85">
												<img
													src={activeStatus.avatarSrc}
													alt=""
													width={32}
													height={32}
													className={cn(
														"size-full object-cover",
														activeStatus.avatarPosition ?? "object-center",
													)}
												/>
											</span>
										) : (
											<span className="flex size-8 shrink-0 items-center justify-center rounded-full border border-white/40 bg-black/40 text-white">
												<User aria-hidden="true" className="size-4" />
											</span>
										)}
										<div className="min-w-0">
											<p
												id={titleId}
												className="truncate text-sm font-semibold group-hover:underline"
											>
												{activeDisplayUsername}
											</p>
											<p className="text-[11px] text-white/75">
												{activeTimeAgo}
											</p>
										</div>
									</Link>

									<div className="flex shrink-0 items-center gap-1">
										<button
											type="button"
											aria-label={isPaused ? t.resumeStatus : t.pauseStatus}
											onClick={() => setIsPaused((prev) => !prev)}
											className="inline-flex size-8 items-center justify-center rounded-full text-white transition-colors hover:bg-white/20"
										>
											{isPaused ? (
												<Play aria-hidden="true" className="size-4" />
											) : (
												<Pause aria-hidden="true" className="size-4" />
											)}
										</button>

										<button
											type="button"
											aria-label={t.closeStatus}
											onClick={() => {
												void closeStatusViewer();
											}}
											className="inline-flex size-8 items-center justify-center rounded-full text-white transition-colors hover:bg-white/20"
										>
											<X aria-hidden="true" className="size-5" />
										</button>
									</div>
								</div>
							</div>

							{/* Bottom caption + reply input */}
							<div className="relative z-20 flex flex-col gap-3 p-4">
								{(!activeStatus.isSelf ||
									activeStatus.textPosition === "bottom") &&
									activeCaption && (
										<AnimatePresence mode="wait">
											<motion.p
												key={activeStatus.id}
												initial={
													prefersReducedMotion
														? { opacity: 0 }
														: { opacity: 0, y: 8 }
												}
												animate={{ opacity: 1, y: 0 }}
												exit={
													prefersReducedMotion
														? { opacity: 0 }
														: { opacity: 0, y: -6 }
												}
												transition={{
													duration: prefersReducedMotion ? 0.1 : 0.22,
													ease: "easeOut",
												}}
												className="text-sm leading-relaxed text-white drop-shadow-xs"
											>
												{renderRichText(activeCaption, {
													onMentionClick: () => {
														void closeStatusViewer();
													},
													currentUserHandle: currentUser.handle,
													linkClassName:
														"font-semibold text-sky-200 underline-offset-2 hover:underline",
													hashtagClassName: "text-sky-200",
												})}
											</motion.p>
										</AnimatePresence>
									)}

								{!activeStatus.isSelf && (
									<>
										<AnimatePresence>
											{sentNotice && (
												<motion.div
													key={sentNotice}
													role="status"
													aria-live="polite"
													initial={
														prefersReducedMotion
															? { opacity: 0 }
															: { opacity: 0, y: 8, scale: 0.96 }
													}
													animate={{ opacity: 1, y: 0, scale: 1 }}
													exit={
														prefersReducedMotion
															? { opacity: 0 }
															: { opacity: 0, y: -6, scale: 0.96 }
													}
													transition={{ duration: 0.2, ease: "easeOut" }}
													className="inline-flex w-fit items-center gap-1.5 rounded-full bg-white/95 px-3 py-1 text-xs font-semibold text-neutral-900 shadow-md"
												>
													<Check
														aria-hidden="true"
														className="size-3.5 text-emerald-600"
														strokeWidth={2.75}
													/>
													<span>{sentNotice}</span>
												</motion.div>
											)}
										</AnimatePresence>

										<form
											onSubmit={handleSendReply}
											className="flex items-center gap-2"
										>
											<label htmlFor={replyInputId} className="sr-only">
												{t.replyAriaPrefix} {activeStatus.username}
											</label>
											<input
												id={replyInputId}
												type="text"
												value={replyDraft}
												onChange={(event) => setReplyDraft(event.target.value)}
												onFocus={() => setIsInputFocused(true)}
												onBlur={() => setIsInputFocused(false)}
												placeholder={`${t.replyPlaceholderPrefix} ${activeStatus.username}...`}
												className="h-10 min-w-0 flex-1 rounded-full border border-white/35 bg-black/40 px-4 text-xs text-white placeholder:text-white/70 backdrop-blur-xs transition-colors focus:border-white/75 focus:bg-black/55 focus-visible:outline-2 focus-visible:outline-white"
											/>
											<button
												type="submit"
												disabled={!replyDraft.trim()}
												aria-label={t.sendReply}
												className="inline-flex size-10 shrink-0 items-center justify-center rounded-full bg-white text-neutral-950 transition-all hover:scale-105 active:scale-95 disabled:scale-100 disabled:opacity-45"
											>
												<Send aria-hidden="true" className="size-4" />
											</button>
										</form>
									</>
								)}
							</div>
						</div>

						{/* Next status button */}
						<button
							type="button"
							aria-label={t.nextStatus}
							disabled={!canGoNext}
							onClick={() => goToStatus(activeIndex + 1, 1)}
							className="absolute -right-12 z-20 hidden size-9 items-center justify-center rounded-full border border-white/25 bg-black/45 text-white backdrop-blur-xs transition-all hover:scale-105 hover:bg-black/65 disabled:pointer-events-none disabled:opacity-0 sm:inline-flex"
						>
							<ChevronRight aria-hidden="true" className="size-5" />
						</button>
					</div>
				)}
			</dialog>
		</>
	);
}
