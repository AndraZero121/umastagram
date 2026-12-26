import { useNavigate } from "@tanstack/react-router";
import {
	Clapperboard,
	EyeOff,
	MapPin,
	MessageCircle,
	Music2,
	Upload,
	X,
	ZoomIn,
	ZoomOut,
} from "lucide-react";
import {
	type ChangeEvent,
	type DragEvent,
	type FormEvent,
	useEffect,
	useId,
	useRef,
	useState,
} from "react";
import { toast } from "sonner";
import { CURRENT_USER_USERNAME, type PostAspectRatio } from "#/data/mock-data";
import { cn } from "#/lib/utils";
import { useUiStore } from "#/stores/use-ui-store";
import {
	buildFilterCss,
	DEFAULT_ADJUSTMENTS,
	detectClosestAspectRatio,
	extractHashtagsFromText,
	extractMentionsFromText,
	type FilterPreset,
	type LoadedMediaFile,
	loadMediaFile,
	MediaAdjustmentPanel,
	type MediaAdjustments,
	MentionTextarea,
	renderRichText,
	SwitchRow,
} from "./CreateMediaHelpers";
import { VideoPlayer } from "./VideoPlayer";

const ZOOM_STEPS = [1, 1.25, 1.5];

export function CreateReelsModal() {
	const isOpen = useUiStore((state) => state.activeCreateModal === "reels");
	const closeCreateModal = useUiStore((state) => state.closeCreateModal);
	const currentUser = useUiStore((state) => state.currentUser);
	const addUserPost = useUiStore((state) => state.addUserPost);
	const navigate = useNavigate();

	const [media, setMedia] = useState<LoadedMediaFile | null>(null);
	const [aspectRatio, setAspectRatio] = useState<PostAspectRatio>("9:16");
	const [nativeAspect, setNativeAspect] = useState<number | null>(null);
	const [isDragging, setIsDragging] = useState(false);
	const [adjustments, setAdjustments] =
		useState<MediaAdjustments>(DEFAULT_ADJUSTMENTS);
	const [activePresetId, setActivePresetId] = useState("normal");
	const [title, setTitle] = useState("");
	const [caption, setCaption] = useState("");
	const [location, setLocation] = useState("");
	const [allowComments, setAllowComments] = useState(true);
	const [hideLikeCount, setHideLikeCount] = useState(false);
	const [hideCommentCount, setHideCommentCount] = useState(false);

	const dialogRef = useRef<HTMLDialogElement>(null);
	const fileInputRef = useRef<HTMLInputElement>(null);
	const headingId = useId();
	const titleInputId = useId();
	const captionId = useId();
	const locationId = useId();

	const filterCss = buildFilterCss(adjustments);
	const detectedTags = extractHashtagsFromText(caption);
	const detectedMentions = extractMentionsFromText(caption);
	const detectedSummary = [detectedMentions, detectedTags]
		.filter(Boolean)
		.join(" ");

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
		setAspectRatio("9:16");
		setNativeAspect(null);
		setIsDragging(false);
		setAdjustments(DEFAULT_ADJUSTMENTS);
		setActivePresetId("normal");
		setTitle("");
		setCaption("");
		setLocation("");
		setAllowComments(true);
		setHideLikeCount(false);
		setHideCommentCount(false);
	}

	async function processIncomingFile(file: File | undefined) {
		if (!file) return;
		if (!file.type.startsWith("video/") && !file.type.startsWith("image/")) {
			toast.warning("Format didukung: video, foto, atau GIF.");
			return;
		}
		if (media?.src.startsWith("blob:")) {
			URL.revokeObjectURL(media.src);
		}
		try {
			const loaded = await loadMediaFile(file);
			setNativeAspect(null);
			setMedia(loaded);
		} catch {
			toast.error("Gagal membaca file.");
		}
	}

	async function handleFileChange(event: ChangeEvent<HTMLInputElement>) {
		const file = event.target.files?.[0];
		event.target.value = "";
		await processIncomingFile(file);
	}

	function handleDragOver(event: DragEvent<HTMLElement>) {
		event.preventDefault();
		if (!isDragging) setIsDragging(true);
	}

	function handleDragLeave(event: DragEvent<HTMLElement>) {
		if (
			event.relatedTarget instanceof Node &&
			event.currentTarget.contains(event.relatedTarget)
		) {
			return;
		}
		setIsDragging(false);
	}

	async function handleDrop(event: DragEvent<HTMLElement>) {
		event.preventDefault();
		setIsDragging(false);
		const file = event.dataTransfer.files?.[0];
		await processIncomingFile(file);
	}

	function applyDetectedDimensions(width: number, height: number) {
		if (width <= 0 || height <= 0) return;
		setNativeAspect(Math.max(0.45, Math.min(2.2, width / height)));
		setAspectRatio(detectClosestAspectRatio(width, height));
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
		const trimmedTitle = title.trim();
		const trimmedCaption = caption.trim();
		if (!media && !trimmedTitle && !trimmedCaption) {
			toast.warning("Tambahkan video/foto atau tulis deskripsi UmaReels.");
			return;
		}

		addUserPost({
			id: `reel-user-${Date.now()}`,
			username: CURRENT_USER_USERNAME,
			subtitle: location.trim() || `UmaReels · ${aspectRatio}`,
			title: trimmedTitle || undefined,
			description: trimmedCaption || "UmaReels baru di Umastagram.",
			hashtag: detectedTags,
			timeAgo: "Baru saja",
			initialLikes: 0,
			initialShares: 0,
			initialComments: [],
			placeholderLabel: "UmaReels buatanmu",
			aspectRatio,
			avatarSrc: currentUser.avatarSrc,
			avatarPosition: currentUser.avatarPosition,
			imageSrc: media && !media.isVideo ? media.src : undefined,
			imageAlt: trimmedTitle || trimmedCaption || currentUser.displayName,
			videoSrc: media && media.isVideo ? media.src : undefined,
			mediaFilterStyle: filterCss,
			mediaZoom: adjustments.zoom > 1 ? adjustments.zoom : undefined,
			location: location.trim() || undefined,
			allowComments,
			hideLikeCount,
			hideCommentCount,
			isReel: true,
		});

		const sessionOnly = media?.sessionOnly;
		resetForm();
		closeCreateModal();
		toast.success(
			sessionOnly
				? "UmaReels diterbitkan (video/file besar hanya untuk sesi ini)."
				: "UmaReels baru berhasil dipublikasikan!",
		);
		void navigate({ to: "/reels" });
	}

	return (
		<dialog
			ref={dialogRef}
			aria-labelledby={headingId}
			onClose={closeCreateModal}
			className="m-auto max-h-[92dvh] w-[min(56rem,calc(100vw-1.5rem))] overflow-hidden overscroll-contain rounded-2xl border border-border bg-card p-0 text-card-foreground shadow-2xl backdrop:bg-black/65 backdrop:backdrop-blur-[2px] open:flex open:flex-col"
		>
			<header className="flex items-center justify-between gap-3 border-b border-border px-4 py-3 sm:px-5">
				<div className="flex items-center gap-2">
					<Clapperboard aria-hidden="true" className="size-5 text-foreground" />
					<h2 id={headingId} className="text-base font-bold tracking-tight">
						Buat UmaReels
					</h2>
				</div>
				<button
					type="button"
					aria-label="Tutup buat UmaReels"
					onClick={closeCreateModal}
					className="inline-flex size-9 items-center justify-center rounded-full text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
				>
					<X aria-hidden="true" className="size-5" />
				</button>
			</header>

			<form
				onSubmit={handleSubmit}
				className="grid min-h-0 flex-1 overflow-y-auto md:grid-cols-[0.95fr_1.05fr]"
			>
				{/* Left: Minimal dropzone first, then adaptive preview matching native aspect ratio */}
				{/* biome-ignore lint/a11y/noStaticElementInteractions: area dropzone menerima seret-lepas file media */}
				<div
					onDragOver={handleDragOver}
					onDragLeave={handleDragLeave}
					onDrop={(event) => {
						void handleDrop(event);
					}}
					className="flex flex-col items-center justify-center gap-3 border-b border-border bg-muted/35 p-4 sm:p-5 md:border-r md:border-b-0"
				>
					<input
						ref={fileInputRef}
						type="file"
						accept="video/mp4,video/webm,video/quicktime,image/png,image/jpeg,image/webp,image/gif"
						onChange={(event) => {
							void handleFileChange(event);
						}}
						className="sr-only"
					/>

					{media ? (
						<>
							<div
								style={{
									aspectRatio: String(nativeAspect ?? 9 / 16),
								}}
								className={cn(
									"relative flex max-h-[min(46dvh,360px)] w-full max-w-[360px] items-center justify-center overflow-hidden rounded-2xl border bg-black shadow-sm transition-all duration-200",
									isDragging
										? "border-primary ring-2 ring-primary/30"
										: "border-border",
								)}
							>
								{media.isVideo ? (
									<VideoPlayer
										src={media.src}
										autoPlay
										onVideoMetadata={({ width, height }) =>
											applyDetectedDimensions(width, height)
										}
										style={{
											filter: filterCss,
											transform:
												adjustments.zoom > 1
													? `scale(${adjustments.zoom})`
													: undefined,
										}}
										className="object-contain"
									/>
								) : (
									<img
										src={media.src}
										alt={media.name}
										onLoad={(event) => {
											const img = event.currentTarget;
											applyDetectedDimensions(
												img.naturalWidth,
												img.naturalHeight,
											);
										}}
										style={{
											filter: filterCss,
											transform:
												adjustments.zoom > 1
													? `scale(${adjustments.zoom})`
													: undefined,
										}}
										className="size-full object-contain transition-transform duration-200"
									/>
								)}

								<button
									type="button"
									aria-label="Zoom UmaReels"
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

								<span className="pointer-events-none absolute top-2.5 right-2.5 rounded-full bg-black/55 px-2 py-0.5 text-[10px] font-semibold text-white tabular-nums backdrop-blur-xs">
									{aspectRatio}
								</span>
							</div>

							<div className="flex items-center gap-2">
								<button
									type="button"
									onClick={() => fileInputRef.current?.click()}
									className="inline-flex min-h-9 items-center gap-1.5 rounded-full border border-input bg-card px-4 text-xs font-semibold text-foreground transition-colors hover:bg-muted"
								>
									<Upload aria-hidden="true" className="size-3.5" />
									<span>Ganti video/foto</span>
								</button>
								<button
									type="button"
									onClick={() => {
										if (media.src.startsWith("blob:")) {
											URL.revokeObjectURL(media.src);
										}
										setMedia(null);
										setNativeAspect(null);
										setAspectRatio("9:16");
									}}
									aria-label="Hapus media"
									className="inline-flex size-9 items-center justify-center rounded-full border border-border bg-card text-muted-foreground hover:bg-muted hover:text-foreground"
								>
									<X aria-hidden="true" className="size-4" />
								</button>
							</div>

							{/* Filter & manual adjustment panel directly below reel preview */}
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
						</>
					) : (
						<button
							type="button"
							onClick={() => fileInputRef.current?.click()}
							className={cn(
								"flex min-h-44 w-full max-w-[340px] flex-col items-center justify-center gap-2 rounded-2xl border-2 border-dashed px-6 py-10 text-center transition-colors",
								isDragging
									? "border-primary bg-primary/8 text-foreground"
									: "border-border bg-card/60 text-foreground hover:border-foreground/35 hover:bg-muted/60",
							)}
						>
							<Upload
								aria-hidden="true"
								className="size-5 text-muted-foreground"
							/>
							<p className="text-sm font-semibold">
								Drop atau klik di sini untuk menambahkan
							</p>
							<p className="text-xs text-muted-foreground">
								Menyesuaikan otomatis ke rasio 9:16, 16:9, 4:3, 3:4, atau 1:1
							</p>
						</button>
					)}
				</div>

				{/* Right: Controls */}
				<div className="flex flex-col justify-between gap-4 p-4 sm:p-5">
					<div className="space-y-4">
						<div className="space-y-1.5">
							<label
								htmlFor={titleInputId}
								className="text-xs font-semibold text-foreground"
							>
								Judul UmaReels
							</label>
							<input
								id={titleInputId}
								type="text"
								maxLength={60}
								value={title}
								onChange={(event) => setTitle(event.target.value)}
								placeholder="Contoh: Latihan sore di lintasan"
								className="h-9 w-full rounded-xl border border-input bg-background px-3 text-sm text-foreground placeholder:text-muted-foreground focus-visible:outline-2 focus-visible:outline-ring"
							/>
						</div>

						<div className="space-y-1.5">
							<label
								htmlFor={captionId}
								className="text-xs font-semibold text-foreground"
							>
								Deskripsi
							</label>
							<MentionTextarea
								id={captionId}
								rows={3}
								maxLength={500}
								value={caption}
								onChange={setCaption}
								placeholder="Tulis deskripsi... gunakan @akun atau #hashtag langsung"
								className="w-full resize-none rounded-xl border border-input bg-background px-3 py-2 text-sm text-foreground placeholder:text-muted-foreground focus-visible:outline-2 focus-visible:outline-ring"
							/>
							{detectedSummary && (
								<p className="text-[11px] text-muted-foreground">
									Terdeteksi: {renderRichText(detectedSummary)}
								</p>
							)}
						</div>

						<div className="grid gap-3 sm:grid-cols-2">
							<div className="space-y-1.5">
								<label
									htmlFor={locationId}
									className="flex items-center gap-1.5 text-xs font-semibold text-foreground"
								>
									<MapPin
										aria-hidden="true"
										className="size-3.5 text-muted-foreground"
									/>
									<span>Lokasi</span>
								</label>
								<input
									id={locationId}
									type="text"
									maxLength={40}
									value={location}
									onChange={(event) => setLocation(event.target.value)}
									placeholder="Tracen Academy"
									className="h-9 w-full rounded-xl border border-input bg-background px-3 text-xs text-foreground placeholder:text-muted-foreground focus-visible:outline-2 focus-visible:outline-ring"
								/>
							</div>

							<div className="space-y-1.5">
								<p className="flex items-center gap-1.5 text-xs font-semibold text-foreground">
									<Music2
										aria-hidden="true"
										className="size-3.5 text-muted-foreground"
									/>
									<span>Musik</span>
								</p>
								<button
									type="button"
									onClick={() => toast.info("Fitur tambah musik segera hadir.")}
									className="flex h-9 w-full items-center justify-between rounded-xl border border-dashed border-border bg-muted/40 px-3 text-xs text-muted-foreground transition-colors hover:bg-muted"
								>
									<span className="truncate">Tambah musik...</span>
									<span className="text-[10px] font-semibold">Segera</span>
								</button>
							</div>
						</div>

						<div className="divide-y divide-border rounded-xl border border-border bg-muted/20 px-3 py-1">
							<SwitchRow
								icon={<MessageCircle aria-hidden="true" className="size-4" />}
								label="Izinkan komentar"
								checked={allowComments}
								onToggle={() => setAllowComments((prev) => !prev)}
							/>
							<SwitchRow
								icon={<EyeOff aria-hidden="true" className="size-4" />}
								label="Sembunyikan jumlah suka"
								checked={hideLikeCount}
								onToggle={() => setHideLikeCount((prev) => !prev)}
							/>
							<SwitchRow
								icon={<EyeOff aria-hidden="true" className="size-4" />}
								label="Sembunyikan jumlah komentar"
								checked={hideCommentCount}
								onToggle={() => setHideCommentCount((prev) => !prev)}
							/>
						</div>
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
							<Clapperboard aria-hidden="true" className="size-3.5" />
							<span>Terbitkan UmaReels</span>
						</button>
					</div>
				</div>
			</form>
		</dialog>
	);
}
