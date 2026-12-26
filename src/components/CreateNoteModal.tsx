import { MessageSquareText, Trash2, X } from "lucide-react";
import { type FormEvent, useEffect, useId, useRef, useState } from "react";
import { toast } from "sonner";
import type { AppLanguage } from "#/lib/i18n";
import { cn } from "#/lib/utils";
import { useUiStore } from "#/stores/use-ui-store";
import {
	extractHashtagsFromText,
	extractMentionsFromText,
	MentionTextarea,
	renderRichText,
} from "./CreateMediaHelpers";

const NOTE_EMOJIS = ["✨", "☕", "🎶", "🔥", "💖", "💤"];

const NOTE_MODAL_COPY: Record<
	AppLanguage,
	{
		title: string;
		closeLabel: string;
		previewFallback: string;
		fieldLabel: string;
		placeholder: string;
		detectedPrefix: string;
		deleteLabel: string;
		cancelLabel: string;
		submitLabel: string;
		emptyWarning: string;
		postedToast: string;
		deletedToast: string;
	}
> = {
	id: {
		title: "Catatan Baru",
		closeLabel: "Tutup catatan baru",
		previewFallback: "Lagi ngopi sore di kafe...",
		fieldLabel: "Pesan singkat",
		placeholder: "Apa yang lagi kamu pikirkan? Tag dengan @akun",
		detectedPrefix: "Terdeteksi:",
		deleteLabel: "Hapus",
		cancelLabel: "Batal",
		submitLabel: "Pasang",
		emptyWarning: "Tulis catatan singkat terlebih dahulu.",
		postedToast: "Catatan baru dipasang!",
		deletedToast: "Catatan dihapus.",
	},
	en: {
		title: "New Note",
		closeLabel: "Close new note",
		previewFallback: "Grabbing afternoon coffee at the café...",
		fieldLabel: "Short message",
		placeholder: "What's on your mind? Tag with @user",
		detectedPrefix: "Detected:",
		deleteLabel: "Delete",
		cancelLabel: "Cancel",
		submitLabel: "Post",
		emptyWarning: "Write a short note first.",
		postedToast: "New note posted!",
		deletedToast: "Note deleted.",
	},
	ja: {
		title: "新しいノート",
		closeLabel: "新しいノートを閉じる",
		previewFallback: "カフェで午後のコーヒー中…",
		fieldLabel: "ひとことメッセージ",
		placeholder: "いまどうしてる？@ユーザー でメンション",
		detectedPrefix: "検出:",
		deleteLabel: "削除",
		cancelLabel: "キャンセル",
		submitLabel: "投稿",
		emptyWarning: "ひとことメッセージを入力してください。",
		postedToast: "新しいノートを投稿しました！",
		deletedToast: "ノートを削除しました。",
	},
};

export function CreateNoteModal() {
	const isOpen = useUiStore((state) => state.activeCreateModal === "note");
	const closeCreateModal = useUiStore((state) => state.closeCreateModal);
	const currentUser = useUiStore((state) => state.currentUser);
	const userNote = useUiStore((state) => state.userNote);
	const setUserNote = useUiStore((state) => state.setUserNote);
	const clearUserNote = useUiStore((state) => state.clearUserNote);
	const language = useUiStore((state) => state.language);
	const t = NOTE_MODAL_COPY[language];

	const [draft, setDraft] = useState(userNote?.text ?? "");
	const detectedSummary = [
		extractMentionsFromText(draft),
		extractHashtagsFromText(draft),
	]
		.filter(Boolean)
		.join(" ");

	const dialogRef = useRef<HTMLDialogElement>(null);
	const headingId = useId();
	const inputId = useId();

	useEffect(() => {
		const dialog = dialogRef.current;
		if (!dialog) return;

		if (isOpen) {
			setDraft(userNote?.text ?? "");
			if (!dialog.open) dialog.showModal();
		} else if (dialog.open) {
			dialog.close();
		}
	}, [isOpen, userNote?.text]);

	useEffect(() => {
		const dialog = dialogRef.current;
		if (!dialog) return;
		const handleBackdropClick = (event: MouseEvent) => {
			if (event.target === dialog) closeCreateModal();
		};
		dialog.addEventListener("click", handleBackdropClick);
		return () => dialog.removeEventListener("click", handleBackdropClick);
	}, [closeCreateModal]);

	function handleSubmit(event: FormEvent<HTMLFormElement>) {
		event.preventDefault();
		const trimmed = draft.trim();
		if (!trimmed) {
			toast.warning(t.emptyWarning);
			return;
		}
		setUserNote(trimmed);
		closeCreateModal();
		toast.success(t.postedToast);
	}

	return (
		<dialog
			ref={dialogRef}
			aria-labelledby={headingId}
			onClose={closeCreateModal}
			className="m-auto w-[min(26rem,calc(100vw-2rem))] overflow-hidden rounded-2xl border border-border bg-card p-0 text-card-foreground shadow-2xl backdrop:bg-black/65 backdrop:backdrop-blur-[2px] open:flex open:flex-col"
		>
			<header className="flex items-center justify-between gap-2 border-b border-border px-4 py-3">
				<div className="flex items-center gap-2">
					<MessageSquareText
						aria-hidden="true"
						className="size-4 text-foreground"
					/>
					<h2 id={headingId} className="text-sm font-bold tracking-tight">
						{t.title}
					</h2>
				</div>
				<button
					type="button"
					aria-label={t.closeLabel}
					onClick={closeCreateModal}
					className="inline-flex size-8 items-center justify-center rounded-full text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
				>
					<X aria-hidden="true" className="size-4" />
				</button>
			</header>

			<form onSubmit={handleSubmit} className="space-y-4 p-5">
				{/* Bubble preview */}
				<div className="flex flex-col items-center gap-2.5 py-2">
					<div className="relative max-w-[230px] rounded-2xl border border-border bg-muted/40 px-4 py-2 text-center shadow-xs">
						<p className="text-xs leading-snug text-foreground">
							{draft.trim() || t.previewFallback}
						</p>
						<span
							aria-hidden="true"
							className="absolute -bottom-1.5 left-1/2 size-3 -translate-x-1/2 rotate-45 border-r border-b border-border bg-muted/40"
						/>
					</div>
					<span className="flex size-16 overflow-hidden rounded-full border-2 border-background bg-muted shadow-sm">
						<img
							src={currentUser.avatarSrc}
							alt={currentUser.displayName}
							width={64}
							height={64}
							className={cn(
								"size-full object-cover",
								currentUser.avatarPosition,
							)}
						/>
					</span>
				</div>

				<div className="space-y-1.5">
					<div className="flex items-center justify-between">
						<label
							htmlFor={inputId}
							className="text-xs font-semibold text-foreground"
						>
							{t.fieldLabel}
						</label>
						<span className="text-[11px] text-muted-foreground tabular-nums">
							{draft.length}/60
						</span>
					</div>
					<MentionTextarea
						id={inputId}
						rows={2}
						maxLength={60}
						value={draft}
						onChange={setDraft}
						placeholder={t.placeholder}
						className="w-full resize-none rounded-xl border border-input bg-background px-3 py-2 text-sm text-foreground placeholder:text-muted-foreground focus-visible:outline-2 focus-visible:outline-ring"
					/>
					{detectedSummary && (
						<p className="text-[11px] text-muted-foreground">
							{t.detectedPrefix} {renderRichText(detectedSummary)}
						</p>
					)}
				</div>

				<div className="flex flex-wrap items-center gap-1.5">
					{NOTE_EMOJIS.map((emoji) => (
						<button
							key={emoji}
							type="button"
							onClick={() => setDraft((prev) => `${prev}${emoji}`.slice(0, 60))}
							className="inline-flex size-8 items-center justify-center rounded-full border border-border bg-muted/50 text-sm transition-colors hover:bg-muted"
						>
							{emoji}
						</button>
					))}
				</div>

				<div className="flex items-center justify-between gap-2 border-t border-border pt-3">
					{userNote ? (
						<button
							type="button"
							onClick={() => {
								clearUserNote();
								setDraft("");
								closeCreateModal();
								toast.info(t.deletedToast);
							}}
							className="inline-flex min-h-8 items-center gap-1 rounded-full border border-destructive/35 px-3 text-xs font-semibold text-destructive transition-colors hover:bg-destructive/10"
						>
							<Trash2 aria-hidden="true" className="size-3.5" />
							<span>{t.deleteLabel}</span>
						</button>
					) : (
						<span />
					)}

					<div className="flex items-center gap-2">
						<button
							type="button"
							onClick={closeCreateModal}
							className="inline-flex min-h-9 items-center rounded-full border border-border bg-card px-4 text-xs font-semibold text-foreground transition-colors hover:bg-muted"
						>
							{t.cancelLabel}
						</button>
						<button
							type="submit"
							className="inline-flex min-h-9 items-center rounded-full bg-primary px-4 text-xs font-semibold text-primary-foreground transition-opacity hover:opacity-90"
						>
							{t.submitLabel}
						</button>
					</div>
				</div>
			</form>
		</dialog>
	);
}
