import { useNavigate } from "@tanstack/react-router";
import {
	ChevronLeft,
	ChevronRight,
	ChevronsLeftRight,
	EyeOff,
	ImagePlus,
	MapPin,
	MessageCircle,
	Music2,
	Plus,
	Trash2,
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
	ASPECT_OPTIONS,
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
const MAX_POST_MEDIA = 12;

function aspectRatioToNumber(ratio: PostAspectRatio): number {
	switch (ratio) {
		case "16:9":
			return 16 / 9;
		case "4:3":
			return 4 / 3;
		case "1:1":
			return 1;
		case "3:4":
			return 3 / 4;
		default:
			return 9 / 16;
	}
}

export function CreatePostModal() {
	const isOpen = useUiStore((state) => state.activeCreateModal === "post");
	const closeCreateModal = useUiStore((state) => state.closeCreateModal);
	const currentUser = useUiStore((state) => state.currentUser);
	const addUserPost = useUiStore((state) => state.addUserPost);
	const navigate = useNavigate();

	const [mediaList, setMediaList] = useState<LoadedMediaFile[]>([]);
	const [activeSlide, setActiveSlide] = useState(0);
	const [aspectRatio, setAspectRatio] = useState<PostAspectRatio>("1:1");
	const [nativeAspect, setNativeAspect] = useState<number | null>(null);
	const [isAutoRatioSet, setIsAutoRatioSet] = useState(false);
	const [isManualRatio, setIsManualRatio] = useState(false);
	const [isRatioMenuOpen, setIsRatioMenuOpen] = useState(false);
	const [isDragging, setIsDragging] = useState(false);

	const [adjustments, setAdjustments] =
		useState<MediaAdjustments>(DEFAULT_ADJUSTMENTS);
	const [activePresetId, setActivePresetId] = useState("normal");

	const [caption, setCaption] = useState("");
	const [location, setLocation] = useState("");
	const [allowComments, setAllowComments] = useState(true);
	const [hideLikeCount, setHideLikeCount] = useState(false);
	const [hideCommentCount, setHideCommentCount] = useState(false);

	const dialogRef = useRef<HTMLDialogElement>(null);
	const fileInputRef = useRef<HTMLInputElement>(null);
	const titleId = useId();
	const captionId = useId();
	const locationId = useId();

	const filterCss = buildFilterCss(adjustments);
	const currentMedia = mediaList[activeSlide] ?? null;
	const detectedTags = extractHashtagsFromText(caption);
	const detectedMentions = extractMentionsFromText(caption);
	const detectedSummary = [detectedMentions, detectedTags]
		.filter(Boolean)
		.join(" ");

	useEffect(() => {
		const dialog = dialogRef.current;
		if (!dialog) return;

		if (isOpen) {
			if (!dialog.open) {
				dialog.showModal();
			}
		} else if (dialog.open) {
			dialog.close();
		}
	}, [isOpen]);

	useEffect(() => {
		const dialog = dialogRef.current;
		if (!dialog) return;

		const handleBackdropClick = (event: MouseEvent) => {
			if (event.target === dialog) {
				closeCreateModal();
			}
		};

		dialog.addEventListener("click", handleBackdropClick);
		return () => dialog.removeEventListener("click", handleBackdropClick);
	}, [closeCreateModal]);

	function resetForm() {
		setMediaList([]);
		setActiveSlide(0);
		setAspectRatio("1:1");
		setNativeAspect(null);
		setIsAutoRatioSet(false);
		setIsManualRatio(false);
		setIsRatioMenuOpen(false);
		setIsDragging(false);
		setAdjustments(DEFAULT_ADJUSTMENTS);
		setActivePresetId("normal");
		setCaption("");
		setLocation("");
		setAllowComments(true);
		setHideLikeCount(false);
		setHideCommentCount(false);
	}

	async function processIncomingFiles(files: File[]) {
		if (files.length === 0) return;

		const remaining = MAX_POST_MEDIA - mediaList.length;
		if (remaining <= 0) {
			toast.warning(`Maksimal ${MAX_POST_MEDIA} foto/video per postingan.`);
			return;
		}

		const validFiles = files.filter(
			(file) =>
				file.type.startsWith("image/") || file.type.startsWith("video/"),
		);
		if (validFiles.length === 0) {
			toast.warning("Format didukung: foto, GIF, atau video.");
			return;
		}

		const selectedFiles = validFiles.slice(0, remaining);

		try {
			const loaded = await Promise.all(selectedFiles.map(loadMediaFile));
			setMediaList((prev) => {
				const next = [...prev, ...loaded].slice(0, MAX_POST_MEDIA);
				if (prev.length === 0 && next[0]) {
					setActiveSlide(0);
				}
				return next;
			});
			if (validFiles.length < files.length) {
				toast.info("Beberapa file non-media dilewati.");
			}
			if (validFiles.length > remaining) {
				toast.warning(
					`Maksimal ${MAX_POST_MEDIA} media. ${validFiles.length - remaining} file tidak ditambahkan.`,
				);
			}
		} catch {
			toast.error("Gagal membaca file media.");
		}
	}

	async function handleFilesChange(event: ChangeEvent<HTMLInputElement>) {
		const files = Array.from(event.target.files ?? []);
		event.target.value = "";
		await processIncomingFiles(files);
	}

	function handleDragOver(event: DragEvent<HTMLElement>) {
		event.preventDefault();
		if (!isDragging) {
			setIsDragging(true);
		}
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
		const files = Array.from(event.dataTransfer.files ?? []);
		await processIncomingFiles(files);
	}

	function handleRemoveMedia(index: number) {
		setMediaList((prev) => {
			const target = prev[index];
			if (target?.src.startsWith("blob:")) {
				URL.revokeObjectURL(target.src);
			}
			const next = prev.filter((_, idx) => idx !== index);
			setActiveSlide((cur) => Math.max(0, Math.min(cur, next.length - 1)));
			if (next.length === 0) {
				setNativeAspect(null);
				setIsAutoRatioSet(false);
				setIsManualRatio(false);
			}
			return next;
		});
	}

	function handleSelectPreset(preset: FilterPreset) {
		setActivePresetId(preset.id);
		setAdjustments((prev) => ({
			...preset.values,
			zoom: prev.zoom,
		}));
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
			const nextZoom = ZOOM_STEPS[(idx + 1) % ZOOM_STEPS.length] ?? 1;
			return { ...prev, zoom: nextZoom };
		});
	}

	function applyDetectedDimensions(width: number, height: number) {
		if (isAutoRatioSet || activeSlide !== 0 || width <= 0 || height <= 0) {
			return;
		}
		setNativeAspect(Math.max(0.45, Math.min(2.2, width / height)));
		setAspectRatio(detectClosestAspectRatio(width, height));
		setIsAutoRatioSet(true);
	}

	function handleFirstImageLoad(event: React.SyntheticEvent<HTMLImageElement>) {
		const img = event.currentTarget;
		applyDetectedDimensions(img.naturalWidth, img.naturalHeight);
	}

	function handleSubmit(event: FormEvent<HTMLFormElement>) {
		event.preventDefault();
		const trimmedCaption = caption.trim();
		if (mediaList.length === 0 && !trimmedCaption) {
			toast.warning("Tambahkan minimal 1 foto/video atau tulis caption.");
			return;
		}

		const firstMedia = mediaList[0];
		const hasSessionOnly = mediaList.some((item) => item.sessionOnly);

		addUserPost({
			id: `post-user-${Date.now()}`,
			username: CURRENT_USER_USERNAME,
			subtitle: location.trim() || undefined,
			description: trimmedCaption,
			hashtag: detectedTags,
			timeAgo: "Baru saja",
			initialLikes: 0,
			initialShares: 0,
			initialComments: [],
			placeholderLabel: `Postingan ${aspectRatio} buatanmu`,
			aspectRatio,
			avatarSrc: currentUser.avatarSrc,
			avatarPosition: currentUser.avatarPosition,
			imageSrc: firstMedia && !firstMedia.isVideo ? firstMedia.src : undefined,
			imageAlt: trimmedCaption || currentUser.displayName,
			videoSrc: firstMedia && firstMedia.isVideo ? firstMedia.src : undefined,
			mediaItems:
				mediaList.length > 0
					? mediaList.map((item) => ({
							src: item.src,
							isVideo: item.isVideo,
							alt: item.name,
						}))
					: undefined,
			mediaFilterStyle: filterCss,
			mediaZoom: adjustments.zoom > 1 ? adjustments.zoom : undefined,
			location: location.trim() || undefined,
			allowComments,
			hideLikeCount,
			hideCommentCount,
		});

		resetForm();
		closeCreateModal();
		toast.success(
			hasSessionOnly
				? "Postingan diterbitkan (file besar/video hanya untuk sesi ini)."
				: "Postingan baru berhasil dipublikasikan!",
		);
		void navigate({ to: "/" });
	}

	return (
		<dialog
			ref={dialogRef}
			aria-labelledby={titleId}
			onClose={closeCreateModal}
			className="m-auto max-h-[92dvh] w-[min(60rem,calc(100vw-1.5rem))] overflow-hidden overscroll-contain rounded-2xl border border-border bg-card p-0 text-card-foreground shadow-2xl backdrop:bg-black/65 backdrop:backdrop-blur-[2px] open:flex open:flex-col"
		>
			{/* Header */}
			<header className="flex items-center justify-between gap-3 border-b border-border px-4 py-3 sm:px-5">
				<div className="flex items-center gap-2">
					<ImagePlus aria-hidden="true" className="size-5 text-foreground" />
					<h2 id={titleId} className="text-base font-bold tracking-tight">
						Buat Postingan
					</h2>
				</div>

				<button
					type="button"
					aria-label="Tutup buat postingan"
					onClick={closeCreateModal}
					className="inline-flex size-9 items-center justify-center rounded-full text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
				>
					<X aria-hidden="true" className="size-5" />
				</button>
			</header>

			<form
				onSubmit={handleSubmit}
				className="grid min-h-0 flex-1 overflow-y-auto md:grid-cols-[1.1fr_1fr]"
			>
				{/* Left: Minimal dropzone first, then adaptive preview after media is added */}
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
						multiple
						accept="image/png,image/jpeg,image/webp,image/gif,video/mp4,video/webm,video/quicktime"
						onChange={(event) => {
							void handleFilesChange(event);
						}}
						className="sr-only"
					/>

					{currentMedia ? (
						<>
							<div
								style={{
									aspectRatio: String(
										isManualRatio
											? aspectRatioToNumber(aspectRatio)
											: (nativeAspect ?? aspectRatioToNumber(aspectRatio)),
									),
								}}
								className={cn(
									"relative flex max-h-[min(46dvh,360px)] w-full max-w-[380px] items-center justify-center overflow-hidden rounded-2xl border bg-black shadow-sm transition-all duration-200",
									isDragging
										? "border-primary ring-2 ring-primary/30"
										: "border-border",
								)}
							>
								{currentMedia.isVideo ? (
									<VideoPlayer
										src={currentMedia.src}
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
										src={currentMedia.src}
										alt={currentMedia.name}
										onLoad={handleFirstImageLoad}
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

								{/* Carousel Prev / Next buttons */}
								{mediaList.length > 1 && (
									<>
										<button
											type="button"
											aria-label="Foto sebelumnya"
											disabled={activeSlide === 0}
											onClick={() =>
												setActiveSlide((prev) => Math.max(0, prev - 1))
											}
											className="absolute top-1/2 left-2.5 z-10 inline-flex size-8 -translate-y-1/2 items-center justify-center rounded-full bg-black/55 text-white backdrop-blur-xs transition-opacity hover:bg-black/75 disabled:opacity-0"
										>
											<ChevronLeft aria-hidden="true" className="size-4" />
										</button>
										<button
											type="button"
											aria-label="Foto berikutnya"
											disabled={activeSlide === mediaList.length - 1}
											onClick={() =>
												setActiveSlide((prev) =>
													Math.min(mediaList.length - 1, prev + 1),
												)
											}
											className="absolute top-1/2 right-2.5 z-10 inline-flex size-8 -translate-y-1/2 items-center justify-center rounded-full bg-black/55 text-white backdrop-blur-xs transition-opacity hover:bg-black/75 disabled:opacity-0"
										>
											<ChevronRight aria-hidden="true" className="size-4" />
										</button>

										<div className="pointer-events-none absolute inset-x-0 bottom-3 flex justify-center gap-1.5">
											{mediaList.map((item, idx) => (
												<span
													key={item.src}
													className={cn(
														"size-1.5 rounded-full transition-colors",
														idx === activeSlide ? "bg-white" : "bg-white/45",
													)}
												/>
											))}
										</div>
									</>
								)}

								{/* Top-left Instagram-style <> aspect ratio icon + Zoom icon */}
								<div className="absolute top-2.5 left-2.5 z-20 flex items-center gap-1.5">
									<div className="relative">
										<button
											type="button"
											aria-label={`Ubah rasio aspek (saat ini ${aspectRatio})`}
											aria-expanded={isRatioMenuOpen}
											title={`Rasio aspek: ${aspectRatio}`}
											onClick={() => setIsRatioMenuOpen((prev) => !prev)}
											className="inline-flex size-8 items-center justify-center rounded-full bg-black/60 text-white backdrop-blur-xs transition-colors hover:bg-black/80"
										>
											<ChevronsLeftRight
												aria-hidden="true"
												className="size-4"
											/>
										</button>

										{isRatioMenuOpen && (
											<div className="absolute top-full left-0 mt-2 flex flex-col gap-0.5 rounded-xl border border-white/15 bg-neutral-900/90 p-1 text-white shadow-lg backdrop-blur-md">
												{ASPECT_OPTIONS.map((ratio) => (
													<button
														key={ratio}
														type="button"
														aria-pressed={aspectRatio === ratio}
														onClick={() => {
															setAspectRatio(ratio);
															setIsManualRatio(true);
															setIsAutoRatioSet(true);
															setIsRatioMenuOpen(false);
														}}
														className={cn(
															"rounded-lg px-3 py-1 text-left text-xs font-semibold tabular-nums transition-colors",
															aspectRatio === ratio
																? "bg-white text-black"
																: "text-white/85 hover:bg-white/15",
														)}
													>
														{ratio}
													</button>
												))}
											</div>
										)}
									</div>

									<button
										type="button"
										aria-label={
											adjustments.zoom > 1
												? `Zoom ${adjustments.zoom}x`
												: "Zoom gambar"
										}
										title={`Zoom (${adjustments.zoom}x)`}
										onClick={handleCycleZoom}
										className="inline-flex h-8 min-w-8 items-center justify-center gap-1 rounded-full bg-black/60 px-2 text-[11px] font-semibold text-white backdrop-blur-xs transition-colors hover:bg-black/80"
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
								</div>

								{/* Aspect ratio pill badge */}
								<span className="pointer-events-none absolute top-2.5 right-2.5 rounded-full bg-black/55 px-2 py-0.5 text-[10px] font-semibold text-white tabular-nums backdrop-blur-xs">
									{aspectRatio}
								</span>
							</div>

							{/* Multi-media strip (up to 12) + Add button */}
							<div className="flex w-full max-w-[380px] items-center gap-2 overflow-x-auto pb-1">
								{mediaList.map((item, idx) => (
									<div
										key={item.src}
										className={cn(
											"relative size-12 shrink-0 overflow-hidden rounded-lg border-2 bg-card transition-colors",
											idx === activeSlide ? "border-primary" : "border-border",
										)}
									>
										<button
											type="button"
											onClick={() => setActiveSlide(idx)}
											aria-label={`Pilih media ${idx + 1}`}
											className="size-full"
										>
											{item.isVideo ? (
												<video
													src={item.src}
													muted
													playsInline
													preload="metadata"
													className="size-full object-cover"
												>
													<track kind="captions" />
												</video>
											) : (
												<img
													src={item.src}
													alt=""
													className="size-full object-cover"
												/>
											)}
										</button>
										<button
											type="button"
											aria-label={`Hapus media ${idx + 1}`}
											onClick={() => handleRemoveMedia(idx)}
											className="absolute top-0.5 right-0.5 inline-flex size-4 items-center justify-center rounded-full bg-black/75 text-white hover:bg-destructive"
										>
											<Trash2 aria-hidden="true" className="size-2.5" />
										</button>
									</div>
								))}

								{mediaList.length < MAX_POST_MEDIA && (
									<button
										type="button"
										onClick={() => fileInputRef.current?.click()}
										className="inline-flex h-12 shrink-0 items-center gap-1.5 rounded-lg border border-dashed border-border bg-card px-3 text-xs font-semibold text-foreground transition-colors hover:bg-muted"
									>
										<Plus aria-hidden="true" className="size-3.5" />
										<span>Tambah</span>
									</button>
								)}
							</div>

							<p className="w-full max-w-[380px] text-right text-[11px] font-medium text-muted-foreground tabular-nums">
								{mediaList.length}/{MAX_POST_MEDIA} media
							</p>

							{/* Filter & manual adjustment panel directly below preview */}
							<div className="w-full max-w-[380px]">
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
								"flex min-h-44 w-full max-w-[380px] flex-col items-center justify-center gap-2 rounded-2xl border-2 border-dashed px-6 py-10 text-center transition-colors",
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
								Foto, GIF, atau video · maksimal {MAX_POST_MEDIA}
							</p>
						</button>
					)}
				</div>

				{/* Right: Caption, inline hashtags, location, music & switches */}
				<div className="flex flex-col justify-between gap-4 p-4 sm:p-5">
					<div className="space-y-4">
						{/* Caption with inline #hashtags */}
						<div className="space-y-1.5">
							<div className="flex items-center justify-between gap-2">
								<label
									htmlFor={captionId}
									className="text-xs font-semibold text-foreground"
								>
									Deskripsi / Caption
								</label>
								<span className="text-[11px] text-muted-foreground tabular-nums">
									{caption.length}/500
								</span>
							</div>
							<MentionTextarea
								id={captionId}
								rows={3}
								maxLength={500}
								value={caption}
								onChange={setCaption}
								placeholder="Tulis caption... gunakan @akun atau #hashtag langsung"
								className="w-full resize-none rounded-xl border border-input bg-background px-3 py-2 text-sm text-foreground placeholder:text-muted-foreground focus-visible:outline-2 focus-visible:outline-ring"
							/>
							{detectedSummary && (
								<p className="text-[11px] leading-snug text-muted-foreground">
									Terdeteksi: {renderRichText(detectedSummary)}
								</p>
							)}
						</div>

						{/* Location + Music placeholder */}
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

						{/* Switches */}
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
							<ImagePlus aria-hidden="true" className="size-3.5" />
							<span>
								{mediaList.length > 1
									? `Terbitkan (${mediaList.length})`
									: "Terbitkan"}
							</span>
						</button>
					</div>
				</div>
			</form>
		</dialog>
	);
}
