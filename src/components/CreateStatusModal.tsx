import { useNavigate } from "@tanstack/react-router";
import { Music2, Sparkles, Upload, X, ZoomIn, ZoomOut } from "lucide-react";
import {
	type ChangeEvent,
	type FormEvent,
	useEffect,
	useId,
	useRef,
	useState,
} from "react";
import { toast } from "sonner";
import { cn } from "#/lib/utils";
import { useUiStore } from "#/stores/use-ui-store";
import {
	buildFilterCss,
	DEFAULT_ADJUSTMENTS,
	extractHashtagsFromText,
	extractMentionsFromText,
	type FilterPreset,
	type LoadedMediaFile,
	loadMediaFile,
	MediaAdjustmentPanel,
	type MediaAdjustments,
	MentionTextarea,
	renderRichText,
	STATUS_GRADIENTS,
} from "./CreateMediaHelpers";
import { VideoPlayer } from "./VideoPlayer";

const ZOOM_STEPS = [1, 1.25, 1.5];

export function CreateStatusModal() {
	const isOpen = useUiStore((state) => state.activeCreateModal === "status");
	const closeCreateModal = useUiStore((state) => state.closeCreateModal);
	const addUserStatus = useUiStore((state) => state.addUserStatus);
	const navigate = useNavigate();

	const [media, setMedia] = useState<LoadedMediaFile | null>(null);
	const [adjustments, setAdjustments] =
		useState<MediaAdjustments>(DEFAULT_ADJUSTMENTS);
	const [activePresetId, setActivePresetId] = useState("normal");
	const [gradientId, setGradientId] = useState("uma");
	const [caption, setCaption] = useState("");
	const [textPosition, setTextPosition] = useState<"top" | "center" | "bottom">(
		"center",
	);
	const [textSize, setTextSize] = useState<"sm" | "md" | "lg">("md");

	const dialogRef = useRef<HTMLDialogElement>(null);
	const fileInputRef = useRef<HTMLInputElement>(null);
	const headingId = useId();
	const captionId = useId();

	const filterCss = buildFilterCss(adjustments);
	const detectedSummary = [
		extractMentionsFromText(caption),
		extractHashtagsFromText(caption),
	]
		.filter(Boolean)
		.join(" ");
	const selectedGradient =
		STATUS_GRADIENTS.find((item) => item.id === gradientId) ??
		STATUS_GRADIENTS[0];

	useEffect(() => {
		const dialog = dialogRef.current;
		if (!dialog) return;
		if (isOpen) {
			if (!dialog.open) dialog.showModal();
		} else if (dialog.open) {
			dialog.close();
		}
	}, [isOpen]);

	useEffect(() => {
		const dialog = dialogRef.current;
		if (!dialog) return;
		const handleBackdropClick = (event: MouseEvent) => {
			if (event.target === dialog) closeCreateModal();
		};
		dialog.addEventListener("click", handleBackdropClick);
		return () => dialog.removeEventListener("click", handleBackdropClick);
	}, [closeCreateModal]);

	function resetForm() {
		setMedia(null);
		setAdjustments(DEFAULT_ADJUSTMENTS);
		setActivePresetId("normal");
		setGradientId("uma");
		setCaption("");
		setTextPosition("center");
		setTextSize("md");
	}

	async function handleFileChange(event: ChangeEvent<HTMLInputElement>) {
		const file = event.target.files?.[0];
		event.target.value = "";
		if (!file) return;
		if (!file.type.startsWith("image/") && !file.type.startsWith("video/")) {
			toast.warning("Format didukung: foto, GIF, atau video.");
			return;
		}
		if (media?.src.startsWith("blob:")) {
			URL.revokeObjectURL(media.src);
		}
		try {
			const loaded = await loadMediaFile(file);
			setMedia(loaded);
		} catch {
			toast.error("Gagal membaca file.");
		}
	}

	function handleSelectPreset(preset: FilterPreset) {
		setActivePresetId(preset.id);
		setAdjustments((prev) => ({ ...preset.values, zoom: prev.zoom }));
	}

	function handleChangeAdjustment(
		key: keyof Omit<MediaAdjustments, "zoom">,
		value: number,
	) {
		setActivePresetId("custom");
		setAdjustments((prev) => ({ ...prev, [key]: value }));
	}

	function handleCycleZoom() {
		setAdjustments((prev) => {
			const idx = ZOOM_STEPS.indexOf(prev.zoom);
			return { ...prev, zoom: ZOOM_STEPS[(idx + 1) % ZOOM_STEPS.length] ?? 1 };
		});
	}

	function handleSubmit(event: FormEvent<HTMLFormElement>) {
		event.preventDefault();
		const trimmed = caption.trim();
		if (!media && !trimmed) {
			toast.warning("Tambahkan teks atau media untuk status.");
			return;
		}

		addUserStatus({
			id: `st-user-${Date.now()}`,
			previewSrc: media && !media.isVideo ? media.src : undefined,
			videoSrc: media && media.isVideo ? media.src : undefined,
			mediaFilterStyle: filterCss,
			mediaZoom: adjustments.zoom > 1 ? adjustments.zoom : undefined,
			bgGradient: selectedGradient.className,
			caption: trimmed,
			textPosition,
			textSize,
			timeAgo: "Baru saja",
		});

		const sessionOnly = media?.sessionOnly;
		resetForm();
		closeCreateModal();
		toast.success(
			sessionOnly
				? "Status ditambahkan (video/file besar hanya untuk sesi ini)."
				: "Status baru berhasil diterbitkan!",
		);
		void navigate({ to: "/" });
	}

	const posClass =
		textPosition === "top"
			? "justify-start pt-10"
			: textPosition === "bottom"
				? "justify-end pb-8"
				: "justify-center";

	const sizeClass =
		textSize === "lg"
			? "text-xl font-bold"
			: textSize === "sm"
				? "text-xs font-medium"
				: "text-base font-semibold";

	return (
		<dialog
			ref={dialogRef}
			aria-labelledby={headingId}
			onClose={closeCreateModal}
			className="m-auto max-h-[92dvh] w-[min(52rem,calc(100vw-1.5rem))] overflow-hidden overscroll-contain rounded-2xl border border-border bg-card p-0 text-card-foreground shadow-2xl backdrop:bg-black/65 backdrop:backdrop-blur-[2px] open:flex open:flex-col"
		>
			<header className="flex items-center justify-between gap-3 border-b border-border px-4 py-3 sm:px-5">
				<div className="flex items-center gap-2">
					<Sparkles aria-hidden="true" className="size-5 text-foreground" />
					<h2 id={headingId} className="text-base font-bold tracking-tight">
						Buat Status
					</h2>
				</div>
				<button
					type="button"
					aria-label="Tutup buat status"
					onClick={closeCreateModal}
					className="inline-flex size-9 items-center justify-center rounded-full text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
				>
					<X aria-hidden="true" className="size-5" />
				</button>
			</header>

			<form
				onSubmit={handleSubmit}
				className="grid min-h-0 flex-1 overflow-y-auto md:grid-cols-[0.9fr_1.1fr]"
			>
				{/* Left: 9:16 status preview */}
				<div className="flex flex-col items-center justify-center gap-3 border-b border-border bg-muted/35 p-5 md:border-r md:border-b-0">
					<div
						className={cn(
							"relative flex aspect-[9/16] h-[min(44dvh,340px)] w-auto items-center justify-center overflow-hidden rounded-2xl border border-border shadow-md",
							selectedGradient.className,
						)}
					>
						{media &&
							(media.isVideo ? (
								<VideoPlayer
									src={media.src}
									autoPlay
									compact
									style={{
										filter: filterCss,
										transform:
											adjustments.zoom > 1
												? `scale(${adjustments.zoom})`
												: undefined,
									}}
								/>
							) : (
								<img
									src={media.src}
									alt={media.name}
									style={{
										filter: filterCss,
										transform:
											adjustments.zoom > 1
												? `scale(${adjustments.zoom})`
												: undefined,
									}}
									className="size-full object-cover transition-transform duration-200"
								/>
							))}

						<div
							className={cn(
								"pointer-events-none absolute inset-0 flex flex-col items-center px-5 text-center text-white",
								media && "bg-black/25",
								posClass,
							)}
						>
							<p className={cn("leading-snug drop-shadow-sm", sizeClass)}>
								{caption.trim() || "Tulis teks statusmu..."}
							</p>
						</div>

						{media && (
							<button
								type="button"
								aria-label="Zoom status"
								title={`Zoom (${adjustments.zoom}x)`}
								onClick={handleCycleZoom}
								className="absolute top-2.5 left-2.5 z-10 inline-flex h-8 min-w-8 items-center justify-center gap-1 rounded-full bg-black/60 px-2 text-[11px] font-semibold text-white backdrop-blur-xs transition-colors hover:bg-black/80"
							>
								{adjustments.zoom > 1.25 ? (
									<ZoomOut aria-hidden="true" className="size-3.5" />
								) : (
									<ZoomIn aria-hidden="true" className="size-3.5" />
								)}
								{adjustments.zoom > 1 && (
									<span className="tabular-nums">{adjustments.zoom}x</span>
								)}
							</button>
						)}
					</div>

					<input
						ref={fileInputRef}
						type="file"
						accept="image/png,image/jpeg,image/webp,image/gif,video/mp4,video/webm,video/quicktime"
						onChange={(event) => {
							void handleFileChange(event);
						}}
						className="sr-only"
					/>
					<div className="flex items-center gap-2">
						<button
							type="button"
							onClick={() => fileInputRef.current?.click()}
							className="inline-flex min-h-9 items-center gap-1.5 rounded-full border border-input bg-card px-4 text-xs font-semibold text-foreground transition-colors hover:bg-muted"
						>
							<Upload aria-hidden="true" className="size-3.5" />
							<span>{media ? "Ganti media" : "Tambah media"}</span>
						</button>
						{media && (
							<button
								type="button"
								onClick={() => {
									if (media.src.startsWith("blob:")) {
										URL.revokeObjectURL(media.src);
									}
									setMedia(null);
								}}
								aria-label="Hapus media"
								className="inline-flex size-9 items-center justify-center rounded-full border border-border bg-card text-muted-foreground hover:bg-muted hover:text-foreground"
							>
								<X aria-hidden="true" className="size-4" />
							</button>
						)}
					</div>

					{/* Filter & manual adjustment panel directly below status preview */}
					{media && (
						<div className="w-full max-w-[340px]">
							<MediaAdjustmentPanel
								adjustments={adjustments}
								activePresetId={activePresetId}
								onSelectPreset={handleSelectPreset}
								onChangeAdjustment={handleChangeAdjustment}
								onReset={() => {
									setActivePresetId("normal");
									setAdjustments(DEFAULT_ADJUSTMENTS);
								}}
							/>
						</div>
					)}
				</div>

				{/* Right: Controls */}
				<div className="flex flex-col justify-between gap-4 p-4 sm:p-5">
					<div className="space-y-4">
						<div className="space-y-1.5">
							<label
								htmlFor={captionId}
								className="text-xs font-semibold text-foreground"
							>
								Teks Status
							</label>
							<MentionTextarea
								id={captionId}
								rows={3}
								maxLength={220}
								value={caption}
								onChange={setCaption}
								placeholder="Bagikan cerita... gunakan @akun atau #hashtag"
								className="w-full resize-none rounded-xl border border-input bg-background px-3 py-2 text-sm text-foreground placeholder:text-muted-foreground focus-visible:outline-2 focus-visible:outline-ring"
							/>
							{detectedSummary && (
								<p className="text-[11px] text-muted-foreground">
									Terdeteksi: {renderRichText(detectedSummary)}
								</p>
							)}
						</div>

						<div className="space-y-1.5">
							<p className="text-xs font-semibold text-foreground">
								Latar Gradien
							</p>
							<div className="flex flex-wrap gap-2">
								{STATUS_GRADIENTS.map((grad) => (
									<button
										key={grad.id}
										type="button"
										aria-label={grad.label}
										aria-pressed={gradientId === grad.id}
										onClick={() => setGradientId(grad.id)}
										className={cn(
											"size-7 rounded-full border-2 transition-transform hover:scale-105",
											grad.className,
											gradientId === grad.id
												? "border-foreground ring-2 ring-ring"
												: "border-transparent",
										)}
									/>
								))}
							</div>
						</div>

						<div className="grid grid-cols-2 gap-3">
							<div className="space-y-1.5">
								<p className="text-xs font-semibold text-foreground">
									Posisi Teks
								</p>
								<div className="flex gap-1">
									{(
										[
											{ id: "top", label: "Atas" },
											{ id: "center", label: "Tengah" },
											{ id: "bottom", label: "Bawah" },
										] as const
									).map((pos) => (
										<button
											key={pos.id}
											type="button"
											aria-pressed={textPosition === pos.id}
											onClick={() => setTextPosition(pos.id)}
											className={cn(
												"flex-1 rounded-lg border py-1 text-[11px] font-semibold transition-colors",
												textPosition === pos.id
													? "border-primary bg-primary text-primary-foreground"
													: "border-border bg-background text-foreground hover:bg-muted",
											)}
										>
											{pos.label}
										</button>
									))}
								</div>
							</div>

							<div className="space-y-1.5">
								<p className="text-xs font-semibold text-foreground">
									Ukuran Teks
								</p>
								<div className="flex gap-1">
									{(
										[
											{ id: "sm", label: "S" },
											{ id: "md", label: "M" },
											{ id: "lg", label: "L" },
										] as const
									).map((sz) => (
										<button
											key={sz.id}
											type="button"
											aria-pressed={textSize === sz.id}
											onClick={() => setTextSize(sz.id)}
											className={cn(
												"flex-1 rounded-lg border py-1 text-[11px] font-semibold transition-colors",
												textSize === sz.id
													? "border-primary bg-primary text-primary-foreground"
													: "border-border bg-background text-foreground hover:bg-muted",
											)}
										>
											{sz.label}
										</button>
									))}
								</div>
							</div>
						</div>

						<button
							type="button"
							onClick={() => toast.info("Fitur tambah musik segera hadir.")}
							className="flex h-9 w-full items-center justify-between rounded-xl border border-dashed border-border bg-muted/40 px-3 text-xs text-muted-foreground transition-colors hover:bg-muted"
						>
							<span className="flex items-center gap-2">
								<Music2 aria-hidden="true" className="size-3.5" />
								<span>Tambah musik...</span>
							</span>
							<span className="text-[10px] font-semibold">Segera</span>
						</button>
					</div>

					<div className="flex items-center justify-end gap-2 border-t border-border pt-3">
						<button
							type="button"
							onClick={closeCreateModal}
							className="inline-flex min-h-9 items-center rounded-full border border-border bg-card px-4 text-xs font-semibold text-foreground transition-colors hover:bg-muted"
						>
							Batal
						</button>
						<button
							type="submit"
							className="inline-flex min-h-9 items-center gap-1.5 rounded-full bg-primary px-5 text-xs font-semibold text-primary-foreground transition-opacity hover:opacity-90"
						>
							<Sparkles aria-hidden="true" className="size-3.5" />
							<span>Terbitkan Status</span>
						</button>
					</div>
				</div>
			</form>
		</dialog>
	);
}
