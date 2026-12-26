import { useLocation } from "@tanstack/react-router";
import {
	ChevronLeft,
	ImagePlus,
	MessageCircle,
	Send,
	User,
	X,
} from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import {
	type ChangeEvent,
	type FormEvent,
	useEffect,
	useId,
	useRef,
	useState,
} from "react";
import { toast } from "sonner";
import { getUmaAutoReply, USER_PROFILES } from "#/data/mock-data";
import { cn } from "#/lib/utils";
import { useUiStore } from "#/stores/use-ui-store";

interface PendingAttachment {
	url: string;
	name: string;
	isGif: boolean;
}

function AvatarCircle({
	avatarSrc,
	avatarPosition,
	size = "md",
}: {
	avatarSrc?: string;
	avatarPosition?: string;
	size?: "sm" | "md";
}) {
	const sizeClass = size === "sm" ? "size-8" : "size-10";
	if (avatarSrc) {
		return (
			<span
				className={cn(
					"flex shrink-0 overflow-hidden rounded-full border border-border bg-white/85",
					sizeClass,
				)}
			>
				<img
					src={avatarSrc}
					alt=""
					width={40}
					height={40}
					className={cn(
						"size-full object-cover",
						avatarPosition ?? "object-center",
					)}
				/>
			</span>
		);
	}
	return (
		<span
			className={cn(
				"flex shrink-0 items-center justify-center rounded-full border border-border bg-muted text-muted-foreground",
				sizeClass,
			)}
		>
			<User aria-hidden="true" className="size-4" />
		</span>
	);
}

export function ChatWidget() {
	const [isOpen, setIsOpen] = useState(false);
	const location = useLocation();
	const isReelsPage = location.pathname.startsWith("/reels");
	const conversations = useUiStore((state) => state.conversations);
	const markChatRead = useUiStore((state) => state.markChatRead);
	const sendChatMessage = useUiStore((state) => state.sendChatMessage);
	const receiveChatMessage = useUiStore((state) => state.receiveChatMessage);
	const [activeChatId, setActiveChatId] = useState<string | null>(null);
	const [draft, setDraft] = useState("");
	const [attachment, setAttachment] = useState<PendingAttachment | null>(null);

	const triggerRef = useRef<HTMLButtonElement>(null);
	const fileInputRef = useRef<HTMLInputElement>(null);
	const listEndRef = useRef<HTMLDivElement>(null);
	const replyTimersRef = useRef<number[]>([]);
	const isOpenRef = useRef(isOpen);
	const activeChatIdRef = useRef(activeChatId);
	const panelId = useId();
	const inputId = useId();

	isOpenRef.current = isOpen;
	activeChatIdRef.current = activeChatId;

	const totalUnread = conversations.reduce((sum, c) => sum + c.unread, 0);
	const activeChat = conversations.find((c) => c.id === activeChatId) ?? null;

	useEffect(() => {
		return () => {
			for (const timer of replyTimersRef.current) {
				window.clearTimeout(timer);
			}
		};
	}, []);

	useEffect(() => {
		if (!isOpen) return;

		const handleKeyDown = (event: KeyboardEvent) => {
			if (event.key === "Escape") {
				event.preventDefault();
				setIsOpen(false);
				triggerRef.current?.focus();
			}
		};

		document.addEventListener("keydown", handleKeyDown);
		return () => document.removeEventListener("keydown", handleKeyDown);
	}, [isOpen]);

	useEffect(() => {
		if (activeChatId && isOpen) {
			listEndRef.current?.scrollIntoView({ behavior: "smooth" });
		}
	}, [activeChatId, isOpen]);

	function handleOpenConversation(id: string) {
		setActiveChatId(id);
		markChatRead(id);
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

	function handleSend(event: FormEvent<HTMLFormElement>) {
		event.preventDefault();
		const text = draft.trim();
		if ((!text && !attachment) || !activeChatId || !activeChat) return;

		const targetChatId = activeChatId;
		const targetUsername = activeChat.username;

		sendChatMessage(
			targetChatId,
			text,
			attachment
				? {
						src: attachment.url,
						alt: attachment.name,
						isGif: attachment.isGif,
					}
				: undefined,
		);
		setDraft("");
		setAttachment(null);
		window.requestAnimationFrame(() => {
			listEndRef.current?.scrollIntoView({ behavior: "smooth" });
		});

		if (USER_PROFILES[targetUsername]) {
			const delayMs = 1200 + Math.floor(Math.random() * 500);
			const timer = window.setTimeout(() => {
				replyTimersRef.current = replyTimersRef.current.filter(
					(id) => id !== timer,
				);
				const isViewing =
					isOpenRef.current && activeChatIdRef.current === targetChatId;
				receiveChatMessage(
					targetChatId,
					getUmaAutoReply(targetUsername),
					!isViewing,
				);
				if (isViewing) {
					window.requestAnimationFrame(() => {
						listEndRef.current?.scrollIntoView({ behavior: "smooth" });
					});
				}
			}, delayMs);
			replyTimersRef.current.push(timer);
		}
	}

	return (
		<>
			<AnimatePresence>
				{isOpen && (
					<motion.section
						id={panelId}
						aria-label="Menu chat"
						initial={{ opacity: 0, y: 12, scale: 0.96 }}
						animate={{ opacity: 1, y: 0, scale: 1 }}
						exit={{ opacity: 0, y: 10, scale: 0.97 }}
						transition={{ duration: 0.18, ease: "easeOut" }}
						className="fixed right-3 bottom-[8.75rem] z-40 flex h-[410px] max-h-[calc(100dvh-13.25rem)] w-[min(22rem,calc(100vw-1.5rem))] flex-col overflow-hidden rounded-2xl border border-border bg-card text-card-foreground shadow-xl md:right-5 md:bottom-20 md:h-[430px] md:max-h-[calc(100dvh-7rem)] md:w-[min(22rem,calc(100vw-2.5rem))]"
					>
						{/* Header */}
						<header className="flex items-center justify-between gap-2 border-b border-border px-3.5 py-2.5">
							{activeChat ? (
								<div className="flex min-w-0 items-center gap-2">
									<button
										type="button"
										onClick={() => setActiveChatId(null)}
										aria-label="Kembali ke daftar pesan"
										className="inline-flex min-h-9 min-w-9 shrink-0 items-center justify-center rounded-full text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
									>
										<ChevronLeft aria-hidden="true" className="size-5" />
									</button>
									<AvatarCircle
										avatarSrc={activeChat.avatarSrc}
										avatarPosition={activeChat.avatarPosition}
										size="sm"
									/>
									<p className="truncate text-sm font-semibold">
										{activeChat.username}
									</p>
								</div>
							) : (
								<div className="flex items-center gap-2 pl-1">
									<MessageCircle
										aria-hidden="true"
										className="size-4 text-foreground"
									/>
									<h2 className="text-sm font-bold tracking-tight">Pesan</h2>
								</div>
							)}

							<button
								type="button"
								onClick={() => {
									setIsOpen(false);
									triggerRef.current?.focus();
								}}
								aria-label="Tutup chat"
								className="inline-flex min-h-9 min-w-9 shrink-0 items-center justify-center rounded-full text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
							>
								<X aria-hidden="true" className="size-4" />
							</button>
						</header>

						{/* Body */}
						{activeChat ? (
							<>
								<div className="flex flex-1 flex-col gap-2.5 overflow-y-auto px-3.5 py-3">
									{activeChat.messages.map((msg) => (
										<div
											key={msg.id}
											className={cn(
												"flex flex-col gap-0.5",
												msg.sender === "me" ? "items-end" : "items-start",
											)}
										>
											<div
												className={cn(
													"max-w-[82%] overflow-hidden rounded-2xl",
													msg.sender === "me"
														? "rounded-br-sm bg-primary text-primary-foreground"
														: "rounded-bl-sm bg-muted text-foreground",
												)}
											>
												{msg.mediaSrc && (
													<div className="relative bg-black/10">
														<img
															src={msg.mediaSrc}
															alt={msg.mediaAlt ?? "Lampiran chat"}
															className="max-h-48 w-full max-w-[220px] object-cover"
														/>
														{msg.mediaIsGif && (
															<span className="absolute bottom-1.5 left-1.5 rounded bg-black/70 px-1.5 py-0.5 text-[10px] font-bold tracking-wide text-white">
																GIF
															</span>
														)}
													</div>
												)}
												{msg.replyTo === "status" && (
													<p
														className={cn(
															"px-3 pt-1.5 text-[10px] font-medium",
															msg.sender === "me"
																? "text-primary-foreground/75"
																: "text-muted-foreground",
														)}
													>
														Membalas status
													</p>
												)}
												{msg.text && (
													<p
														className={cn(
															"px-3 pb-2 text-[13px] leading-snug",
															msg.replyTo === "status" ? "pt-0.5" : "pt-2",
														)}
													>
														{msg.text}
													</p>
												)}
											</div>
											<span className="px-1 text-[10px] text-muted-foreground">
												{msg.time}
											</span>
										</div>
									))}
									<div ref={listEndRef} />
								</div>

								{attachment && (
									<div className="flex items-center justify-between gap-2 border-t border-border bg-muted/40 px-3 py-2">
										<div className="flex min-w-0 items-center gap-2">
											<div className="relative size-10 shrink-0 overflow-hidden rounded-lg border border-border bg-card">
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
											className="inline-flex size-7 shrink-0 items-center justify-center rounded-full text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
										>
											<X aria-hidden="true" className="size-3.5" />
										</button>
									</div>
								)}

								<form
									onSubmit={handleSend}
									className="flex items-center gap-1.5 border-t border-border px-2.5 py-2.5"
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
										className="inline-flex min-h-9 min-w-9 shrink-0 items-center justify-center rounded-full text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
									>
										<ImagePlus aria-hidden="true" className="size-4" />
									</button>
									<label htmlFor={inputId} className="sr-only">
										Tulis pesan untuk {activeChat.username}
									</label>
									<input
										id={inputId}
										type="text"
										value={draft}
										onChange={(event) => setDraft(event.target.value)}
										placeholder="Tulis pesan..."
										className="h-9 min-w-0 flex-1 rounded-full border border-input bg-muted/60 px-3.5 text-[13px] text-foreground placeholder:text-muted-foreground focus-visible:outline-2 focus-visible:outline-ring"
									/>
									<button
										type="submit"
										disabled={!draft.trim() && !attachment}
										aria-label="Kirim pesan"
										className="inline-flex min-h-9 min-w-9 shrink-0 items-center justify-center rounded-full bg-primary text-primary-foreground transition-opacity hover:opacity-90 disabled:opacity-40"
									>
										<Send aria-hidden="true" className="size-4" />
									</button>
								</form>
							</>
						) : (
							<ul className="flex flex-1 flex-col overflow-y-auto p-1.5">
								{conversations.map((chat) => {
									const lastMsg = chat.messages.at(-1);
									const previewText = lastMsg?.text
										? lastMsg.text
										: lastMsg?.mediaSrc
											? lastMsg.mediaIsGif
												? "[GIF]"
												: "[Foto]"
											: "";

									return (
										<li key={chat.id}>
											<button
												type="button"
												onClick={() => handleOpenConversation(chat.id)}
												className="flex w-full items-center gap-3 rounded-xl px-2.5 py-2.5 text-left transition-colors hover:bg-muted"
											>
												<AvatarCircle
													avatarSrc={chat.avatarSrc}
													avatarPosition={chat.avatarPosition}
												/>
												<div className="min-w-0 flex-1">
													<div className="flex items-center justify-between gap-2">
														<p className="truncate text-[13px] font-semibold">
															{chat.username}
														</p>
														<span className="shrink-0 text-[11px] text-muted-foreground">
															{chat.lastTime}
														</span>
													</div>
													<p
														className={cn(
															"truncate text-xs",
															chat.unread > 0
																? "font-medium text-foreground"
																: "text-muted-foreground",
														)}
													>
														{lastMsg?.sender === "me" ? "Kamu: " : ""}
														{previewText}
													</p>
												</div>
												{chat.unread > 0 && (
													<span className="flex size-5 shrink-0 items-center justify-center rounded-full bg-[#c13584] text-[10px] font-bold text-white">
														{chat.unread}
													</span>
												)}
											</button>
										</li>
									);
								})}
							</ul>
						)}
					</motion.section>
				)}
			</AnimatePresence>

			{/* Floating bottom-right chat button */}
			<button
				ref={triggerRef}
				type="button"
				onClick={() => setIsOpen((prev) => !prev)}
				aria-expanded={isOpen}
				aria-controls={panelId}
				aria-label={isOpen ? "Tutup menu chat" : "Buka menu chat"}
				className={cn(
					"fixed right-3.5 bottom-[4.75rem] z-30 min-h-12 min-w-12 items-center justify-center gap-2 rounded-full border border-border bg-card px-3.5 text-sm font-semibold text-card-foreground shadow-lg transition-transform hover:scale-[1.03] active:scale-[0.98] sm:px-4 md:right-5 md:bottom-5",
					isReelsPage && !isOpen ? "hidden md:inline-flex" : "inline-flex",
				)}
			>
				{isOpen ? (
					<X aria-hidden="true" className="size-5" />
				) : (
					<MessageCircle aria-hidden="true" className="size-5" />
				)}
				<span className="hidden sm:inline">Chat</span>
				{!isOpen && totalUnread > 0 && (
					<span className="flex size-5 items-center justify-center rounded-full bg-[#c13584] text-[10px] font-bold text-white">
						{totalUnread}
					</span>
				)}
			</button>
		</>
	);
}
