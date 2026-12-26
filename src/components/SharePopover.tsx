import { Check, ChevronLeft, Link2, Send, User, UserPlus } from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import { type FormEvent, useEffect, useId, useRef, useState } from "react";
import { toast } from "sonner";
import umabookIcon from "#/assets/images/share-umabook.webp";
import umatterIcon from "#/assets/images/share-umatter.webp";
import umatubeIcon from "#/assets/images/share-umatube.webp";
import { CURRENT_USER_USERNAME, USER_PROFILES } from "#/data/mock-data";
import type { AppLanguage } from "#/lib/i18n";
import { cn } from "#/lib/utils";
import { useUiStore } from "#/stores/use-ui-store";

const SHARE_COPY: Record<
	AppLanguage,
	{
		shareLabel: string;
		copyLink: string;
		sendToFriend: string;
		backLabel: string;
		messagePlaceholder: string;
		send: string;
		shareToPrefix: string;
		sentPrefix: string;
		sharedNotePrefix: string;
	}
> = {
	id: {
		shareLabel: "Bagikan",
		copyLink: "Copy link",
		sendToFriend: "Kirim ke orang lain",
		backLabel: "Kembali ke pilihan share",
		messagePlaceholder: "Tulis pesan...",
		send: "Kirim",
		shareToPrefix: "Bagikan ke",
		sentPrefix: "Postingan dikirim ke",
		sharedNotePrefix: "Membagikan postingan",
	},
	en: {
		shareLabel: "Share",
		copyLink: "Copy link",
		sendToFriend: "Send to friend",
		backLabel: "Back to share options",
		messagePlaceholder: "Write a message...",
		send: "Send",
		shareToPrefix: "Share to",
		sentPrefix: "Post sent to",
		sharedNotePrefix: "Shared a post by",
	},
	ja: {
		shareLabel: "シェア",
		copyLink: "リンクをコピー",
		sendToFriend: "友達に送信",
		backLabel: "シェア選択に戻る",
		messagePlaceholder: "メッセージを入力...",
		send: "送信",
		shareToPrefix: "シェア先:",
		sentPrefix: "投稿を送信しました:",
		sharedNotePrefix: "投稿をシェア:",
	},
};

export type SharePlatform = "Umabook" | "Umatter" | "Umatube";

const SHARE_PLATFORMS: {
	id: string;
	name: SharePlatform;
	icon: string;
}[] = [
	{ id: "umabook", name: "Umabook", icon: umabookIcon },
	{ id: "umatter", name: "Umatter", icon: umatterIcon },
	{ id: "umatube", name: "Umatube", icon: umatubeIcon },
];

const SHARE_RECIPIENTS = Object.values(USER_PROFILES).filter(
	(profile) =>
		profile.username !== CURRENT_USER_USERNAME &&
		["curren_chan", "smart_falcon_umadol", "manhattan_cafe"].includes(
			profile.username,
		),
);

interface SharePopoverProps {
	countLabel: string;
	postAuthor: string;
	onSelectPlatform: (platform: SharePlatform) => void;
	onDirectShared?: (recipientCount: number) => void;
	onCopyLink?: () => void;
	compact?: boolean;
	align?: "center" | "left" | "right";
	orientation?: "horizontal" | "vertical";
	overlayOnMobile?: boolean;
}

export function SharePopover({
	countLabel,
	postAuthor,
	onSelectPlatform,
	onDirectShared,
	onCopyLink,
	compact = false,
	align = "center",
	orientation = "horizontal",
	overlayOnMobile = false,
}: SharePopoverProps) {
	const sendSharedPost = useUiStore((state) => state.sendSharedPost);
	const language = useUiStore((state) => state.language);
	const t = SHARE_COPY[language];

	const [isOpen, setIsOpen] = useState(false);
	const [mode, setMode] = useState<"oval" | "send">("oval");
	const [selectedUsers, setSelectedUsers] = useState<string[]>([]);
	const [messageText, setMessageText] = useState("");

	const containerRef = useRef<HTMLDivElement>(null);
	const triggerRef = useRef<HTMLButtonElement>(null);
	const panelId = useId();
	const messageInputId = useId();

	const closePopover = () => {
		setIsOpen(false);
		setMode("oval");
		setSelectedUsers([]);
		setMessageText("");
	};

	useEffect(() => {
		if (!isOpen) return;

		const handlePointerDown = (event: PointerEvent) => {
			if (
				event.target instanceof Node &&
				!containerRef.current?.contains(event.target)
			) {
				setIsOpen(false);
				setMode("oval");
				setSelectedUsers([]);
				setMessageText("");
			}
		};

		const handleKeyDown = (event: KeyboardEvent) => {
			if (event.key === "Escape") {
				event.preventDefault();
				event.stopPropagation();
				setIsOpen(false);
				setMode("oval");
				setSelectedUsers([]);
				setMessageText("");
				triggerRef.current?.focus();
			}
		};

		document.addEventListener("pointerdown", handlePointerDown);
		document.addEventListener("keydown", handleKeyDown, true);

		return () => {
			document.removeEventListener("pointerdown", handlePointerDown);
			document.removeEventListener("keydown", handleKeyDown, true);
		};
	}, [isOpen]);

	function toggleRecipient(username: string) {
		setSelectedUsers((prev) =>
			prev.includes(username)
				? prev.filter((item) => item !== username)
				: [...prev, username],
		);
	}

	function handleDirectSubmit(event: FormEvent<HTMLFormElement>) {
		event.preventDefault();
		if (selectedUsers.length === 0) return;

		const note = messageText.trim();
		const formatted = note
			? `${t.sharedNotePrefix} @${postAuthor} — ${note}`
			: `${t.sharedNotePrefix} @${postAuthor}`;

		sendSharedPost(selectedUsers, formatted);
		onDirectShared?.(selectedUsers.length);
		toast.success(`${t.sentPrefix} ${selectedUsers.join(", ")}.`);
		closePopover();
	}

	return (
		<div ref={containerRef} className="relative inline-flex">
			<button
				ref={triggerRef}
				type="button"
				onClick={() => {
					if (isOpen) {
						closePopover();
					} else {
						setMode("oval");
						setIsOpen(true);
					}
				}}
				aria-expanded={isOpen}
				aria-controls={panelId}
				aria-label={`${t.shareLabel}, ${countLabel}`}
				className={cn(
					"inline-flex items-center justify-center rounded-full font-medium tabular-nums transition-colors",
					overlayOnMobile
						? "text-white drop-shadow-xs md:text-foreground md:drop-shadow-none md:hover:bg-muted"
						: "text-foreground hover:bg-muted",
					orientation === "vertical"
						? "flex-col gap-0.5 px-0.5 py-0.5 text-[11px] sm:gap-1 sm:px-1 sm:py-1 sm:text-xs"
						: compact
							? "min-h-10 gap-1.5 px-2 text-[13px] md:min-h-9"
							: "min-h-11 gap-1.5 px-2.5 text-sm md:min-h-10 md:px-2",
					isOpen && (overlayOnMobile ? "md:bg-muted" : "bg-muted"),
				)}
			>
				{orientation === "vertical" ? (
					<span
						className={cn(
							"flex items-center justify-center rounded-full border shadow-xs transition-colors",
							overlayOnMobile
								? "size-11 border-white/25 bg-black/45 text-white backdrop-blur-xs hover:bg-black/65 md:border-border md:bg-card md:text-foreground md:backdrop-blur-none md:hover:bg-muted"
								: "size-11 border-border bg-card",
						)}
					>
						<Send aria-hidden="true" className="size-5" />
					</span>
				) : (
					<Send
						aria-hidden="true"
						className={compact ? "size-4" : "size-[19px]"}
					/>
				)}
				<span>{countLabel}</span>
			</button>

			<AnimatePresence>
				{isOpen && mode === "oval" && (
					<motion.div
						key="share-oval"
						id={panelId}
						initial={{ opacity: 0, y: 6, scale: 0.92 }}
						animate={{ opacity: 1, y: 0, scale: 1 }}
						exit={{ opacity: 0, y: 4, scale: 0.94 }}
						transition={{ duration: 0.15, ease: "easeOut" }}
						className={cn(
							"absolute bottom-[calc(100%+0.5rem)] z-40 flex items-center gap-1 rounded-full border border-border bg-popover/95 px-2 py-1.5 shadow-lg backdrop-blur-md",
							align === "center"
								? "left-1/2 -translate-x-1/2"
								: align === "right"
									? "right-0"
									: "left-0",
						)}
					>
						{SHARE_PLATFORMS.map((platform) => (
							<button
								key={platform.id}
								type="button"
								aria-label={`${t.shareToPrefix} ${platform.name}`}
								title={platform.name}
								onClick={() => {
									closePopover();
									onSelectPlatform(platform.name);
								}}
								className="inline-flex size-10 shrink-0 items-center justify-center rounded-full transition-transform duration-150 hover:scale-110 hover:bg-muted active:scale-95"
							>
								<img
									src={platform.icon}
									alt=""
									width={32}
									height={32}
									fetchPriority="low"
									className="size-8 rounded-lg object-contain"
								/>
							</button>
						))}

						<span
							aria-hidden="true"
							className="mx-0.5 h-6 w-px shrink-0 bg-border"
						/>

						{onCopyLink && (
							<button
								type="button"
								aria-label={t.copyLink}
								title={t.copyLink}
								onClick={() => {
									closePopover();
									onCopyLink();
								}}
								className="inline-flex size-10 shrink-0 items-center justify-center rounded-full bg-muted text-foreground transition-transform duration-150 hover:scale-105 hover:bg-accent active:scale-95"
							>
								<Link2 aria-hidden="true" className="size-4" />
							</button>
						)}

						<button
							type="button"
							aria-label={t.sendToFriend}
							title={t.sendToFriend}
							onClick={() => setMode("send")}
							className="inline-flex size-10 shrink-0 items-center justify-center rounded-full bg-muted text-foreground transition-transform duration-150 hover:scale-105 hover:bg-accent active:scale-95"
						>
							<UserPlus aria-hidden="true" className="size-4" />
						</button>
					</motion.div>
				)}

				{isOpen && mode === "send" && (
					<motion.form
						key="share-send"
						id={panelId}
						onSubmit={handleDirectSubmit}
						initial={{ opacity: 0, y: 6, scale: 0.95 }}
						animate={{ opacity: 1, y: 0, scale: 1 }}
						exit={{ opacity: 0, y: 4, scale: 0.95 }}
						transition={{ duration: 0.16, ease: "easeOut" }}
						className={cn(
							"absolute bottom-[calc(100%+0.5rem)] z-40 w-64 overflow-hidden rounded-2xl border border-border bg-popover text-popover-foreground shadow-xl",
							align === "center"
								? "left-1/2 -translate-x-1/2"
								: align === "right"
									? "right-0"
									: "left-0",
						)}
					>
						<div className="flex items-center gap-1.5 border-b border-border px-2.5 py-2">
							<button
								type="button"
								aria-label={t.backLabel}
								onClick={() => setMode("oval")}
								className="inline-flex size-7 shrink-0 items-center justify-center rounded-full text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
							>
								<ChevronLeft aria-hidden="true" className="size-4" />
							</button>
							<p className="text-xs font-semibold">{t.sendToFriend}</p>
						</div>

						<ul className="flex flex-col gap-0.5 p-1.5">
							{SHARE_RECIPIENTS.map((user) => {
								const isSelected = selectedUsers.includes(user.username);
								return (
									<li key={user.username}>
										<button
											type="button"
											aria-pressed={isSelected}
											onClick={() => toggleRecipient(user.username)}
											className={cn(
												"flex min-h-10 w-full items-center justify-between gap-2.5 rounded-xl px-2 text-left transition-colors",
												isSelected ? "bg-accent" : "hover:bg-muted",
											)}
										>
											<span className="flex min-w-0 items-center gap-2.5">
												{user.avatarSrc ? (
													<span className="flex size-7 shrink-0 overflow-hidden rounded-full border border-border bg-white/85">
														<img
															src={user.avatarSrc}
															alt=""
															width={28}
															height={28}
															className={cn(
																"size-full object-cover",
																user.avatarPosition ?? "object-center",
															)}
														/>
													</span>
												) : (
													<span className="flex size-7 shrink-0 items-center justify-center rounded-full border border-border bg-muted text-muted-foreground">
														<User aria-hidden="true" className="size-3.5" />
													</span>
												)}
												<span className="truncate text-xs font-semibold">
													{user.username}
												</span>
											</span>

											<span
												aria-hidden="true"
												className={cn(
													"flex size-5 shrink-0 items-center justify-center rounded-full border transition-colors",
													isSelected
														? "border-primary bg-primary text-primary-foreground"
														: "border-border",
												)}
											>
												{isSelected && <Check className="size-3" />}
											</span>
										</button>
									</li>
								);
							})}
						</ul>

						<div className="flex flex-col gap-2 border-t border-border p-2.5">
							<label htmlFor={messageInputId} className="sr-only">
								Tulis pesan bersama postingan
							</label>
							<input
								id={messageInputId}
								type="text"
								value={messageText}
								onChange={(event) => setMessageText(event.target.value)}
								placeholder={t.messagePlaceholder}
								className="h-8 w-full rounded-full border border-input bg-muted/50 px-3 text-xs text-foreground placeholder:text-muted-foreground focus-visible:outline-2 focus-visible:outline-ring"
							/>
							<button
								type="submit"
								disabled={selectedUsers.length === 0}
								className="inline-flex min-h-8 w-full items-center justify-center gap-1.5 rounded-full bg-primary px-3 text-xs font-semibold text-primary-foreground transition-opacity hover:opacity-90 disabled:opacity-40"
							>
								<Send aria-hidden="true" className="size-3.5" />
								<span>
									{t.send}
									{selectedUsers.length > 0 ? ` (${selectedUsers.length})` : ""}
								</span>
							</button>
						</div>
					</motion.form>
				)}
			</AnimatePresence>
		</div>
	);
}
