import { createFileRoute } from "@tanstack/react-router";
import {
	Clock,
	Compass,
	Film,
	Flame,
	Hash,
	Heart,
	Image as ImageIcon,
	LayoutGrid,
	MessageCircle,
	Monitor,
	RectangleHorizontal,
	RectangleVertical,
	RotateCcw,
	SlidersHorizontal,
	Smartphone,
	Square,
	Users,
	X,
} from "lucide-react";
import { useEffect, useId, useRef, useState } from "react";
import { PostGridSection } from "#/components/PostGridSection";
import { MOCKUP_POSTS, type PostAspectRatio } from "#/data/mock-data";
import { cn } from "#/lib/utils";
import { useUiStore } from "#/stores/use-ui-store";

export const Route = createFileRoute("/explore")({
	component: ExplorePage,
});

type SortMode = "terbaru" | "populer" | "suka" | "komentar";
type MediaFilter = "all" | "with-media" | "placeholder";
type RatioFilter = "all" | PostAspectRatio;

function extractHashtags(hashtagText: string): string[] {
	return (hashtagText.match(/#[\p{L}\p{N}_]+/gu) ?? []).map((tag) =>
		tag.toLowerCase(),
	);
}

const SORT_OPTIONS = [
	{ id: "terbaru" as const, label: "Terbaru", icon: Clock },
	{ id: "populer" as const, label: "Populer", icon: Flame },
	{ id: "suka" as const, label: "Paling disukai", icon: Heart },
	{ id: "komentar" as const, label: "Banyak komentar", icon: MessageCircle },
];

const MEDIA_OPTIONS = [
	{ id: "all" as const, label: "Semua", icon: LayoutGrid },
	{ id: "with-media" as const, label: "Ada media", icon: ImageIcon },
	{ id: "placeholder" as const, label: "Slot video / draf", icon: Film },
];

const RATIO_OPTIONS = [
	{ id: "all" as const, label: "Semua", icon: LayoutGrid },
	{ id: "4:3" as const, label: "4:3", icon: RectangleHorizontal },
	{ id: "16:9" as const, label: "16:9", icon: Monitor },
	{ id: "9:16" as const, label: "9:16", icon: Smartphone },
	{ id: "1:1" as const, label: "1:1", icon: Square },
	{ id: "3:4" as const, label: "3:4", icon: RectangleVertical },
];

function ExplorePage() {
	const [sortMode, setSortMode] = useState<SortMode>("terbaru");
	const [mediaFilter, setMediaFilter] = useState<MediaFilter>("all");
	const [selectedRatio, setSelectedRatio] = useState<RatioFilter>("all");
	const [selectedTopic, setSelectedTopic] = useState<string>("all");
	const [onlyFollowed, setOnlyFollowed] = useState(false);
	const [isFilterOpen, setIsFilterOpen] = useState(false);

	const filterPanelId = useId();
	const filterContainerRef = useRef<HTMLDivElement>(null);
	const filterButtonRef = useRef<HTMLButtonElement>(null);

	const likedPosts = useUiStore((state) => state.likedPosts);
	const followedUsers = useUiStore((state) => state.followedUsers);
	const userPosts = useUiStore((state) => state.userPosts);
	const allPosts = [...userPosts, ...MOCKUP_POSTS];

	const allTopics = (() => {
		const counts = new Map<string, number>();
		for (const post of allPosts) {
			for (const tag of new Set(extractHashtags(post.hashtag))) {
				counts.set(tag, (counts.get(tag) ?? 0) + 1);
			}
		}
		return Array.from(counts.entries())
			.sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0]))
			.map(([tag]) => tag);
	})();

	useEffect(() => {
		if (!isFilterOpen) return;

		const handlePointerDown = (event: MouseEvent) => {
			if (
				filterContainerRef.current &&
				!filterContainerRef.current.contains(event.target as Node)
			) {
				setIsFilterOpen(false);
			}
		};

		const handleKeyDown = (event: KeyboardEvent) => {
			if (event.key === "Escape") {
				setIsFilterOpen(false);
				filterButtonRef.current?.focus();
			}
		};

		document.addEventListener("mousedown", handlePointerDown);
		document.addEventListener("keydown", handleKeyDown);
		return () => {
			document.removeEventListener("mousedown", handlePointerDown);
			document.removeEventListener("keydown", handleKeyDown);
		};
	}, [isFilterOpen]);

	const activeFilterCount =
		(sortMode !== "terbaru" ? 1 : 0) +
		(mediaFilter !== "all" ? 1 : 0) +
		(selectedRatio !== "all" ? 1 : 0) +
		(selectedTopic !== "all" ? 1 : 0) +
		(onlyFollowed ? 1 : 0);

	function handleResetFilters() {
		setSortMode("terbaru");
		setMediaFilter("all");
		setSelectedRatio("all");
		setSelectedTopic("all");
		setOnlyFollowed(false);
	}

	const filteredPosts = allPosts.filter((post) => {
		const hasMedia = Boolean(post.imageSrc || post.videoSrc);
		if (mediaFilter === "with-media" && !hasMedia) return false;
		if (mediaFilter === "placeholder" && hasMedia) return false;
		if (selectedRatio !== "all" && post.aspectRatio !== selectedRatio) {
			return false;
		}
		if (
			selectedTopic !== "all" &&
			!extractHashtags(post.hashtag).includes(selectedTopic)
		) {
			return false;
		}
		if (onlyFollowed && !(followedUsers[post.username] ?? false)) {
			return false;
		}
		return true;
	});

	const displayedPosts = [...filteredPosts].sort((a, b) => {
		const likesA = a.initialLikes + (likedPosts[a.id] ? 1 : 0);
		const likesB = b.initialLikes + (likedPosts[b.id] ? 1 : 0);
		if (sortMode === "populer") {
			return likesB + b.initialShares - (likesA + a.initialShares);
		}
		if (sortMode === "suka") {
			return likesB - likesA;
		}
		if (sortMode === "komentar") {
			return b.initialComments.length - a.initialComments.length;
		}
		return 0;
	});

	const activeChips: { key: string; label: string; onRemove: () => void }[] =
		[];
	if (sortMode !== "terbaru") {
		const label =
			SORT_OPTIONS.find((item) => item.id === sortMode)?.label ?? sortMode;
		activeChips.push({
			key: "sort",
			label: `Urutan: ${label}`,
			onRemove: () => setSortMode("terbaru"),
		});
	}
	if (mediaFilter !== "all") {
		const label =
			MEDIA_OPTIONS.find((item) => item.id === mediaFilter)?.label ??
			mediaFilter;
		activeChips.push({
			key: "media",
			label,
			onRemove: () => setMediaFilter("all"),
		});
	}
	if (selectedRatio !== "all") {
		activeChips.push({
			key: "ratio",
			label: `Rasio ${selectedRatio}`,
			onRemove: () => setSelectedRatio("all"),
		});
	}
	if (selectedTopic !== "all") {
		activeChips.push({
			key: "topic",
			label: selectedTopic,
			onRemove: () => setSelectedTopic("all"),
		});
	}
	if (onlyFollowed) {
		activeChips.push({
			key: "followed",
			label: "Akun yang diikuti",
			onRemove: () => setOnlyFollowed(false),
		});
	}

	return (
		<main
			id="main-content"
			tabIndex={-1}
			className="flex min-w-0 flex-1 justify-center overflow-x-clip px-3.5 pt-4 pb-20 outline-none sm:px-6 sm:py-6 lg:px-10 lg:py-8"
		>
			<div className="flex w-full min-w-0 max-w-[820px] flex-col gap-5 sm:gap-6">
				<header className="space-y-3.5 border-b border-border pb-4 sm:space-y-4 sm:pb-5">
					<div className="flex items-start justify-between gap-3 sm:gap-4">
						<div className="min-w-0">
							<h1 className="flex items-center gap-2 text-xl font-bold tracking-tight sm:text-2xl">
								<Compass
									aria-hidden="true"
									className="size-5 shrink-0 sm:size-6"
								/>
								<span>Jelajahi</span>
							</h1>
							<p className="mt-1 text-[13px] text-muted-foreground sm:text-sm">
								Temukan postingan berdasarkan urutan, format, rasio, dan topik.
							</p>
						</div>

						{/* Specific Filter button + dropdown */}
						<div ref={filterContainerRef} className="relative shrink-0">
							<button
								ref={filterButtonRef}
								type="button"
								aria-expanded={isFilterOpen}
								aria-controls={filterPanelId}
								onClick={() => setIsFilterOpen((prev) => !prev)}
								className={cn(
									"inline-flex min-h-10 items-center gap-1.5 rounded-full border px-3.5 text-xs font-semibold shadow-xs transition-colors sm:h-10 sm:gap-2 sm:px-4 sm:text-sm",
									isFilterOpen || activeFilterCount > 0
										? "border-primary bg-primary text-primary-foreground"
										: "border-input bg-card text-foreground hover:bg-muted",
								)}
							>
								<SlidersHorizontal aria-hidden="true" className="size-4" />
								<span>Filter</span>
								{activeFilterCount > 0 && (
									<span className="flex size-5 items-center justify-center rounded-full bg-primary-foreground text-[11px] font-bold text-primary tabular-nums">
										{activeFilterCount}
									</span>
								)}
							</button>

							{isFilterOpen && (
								<div
									id={filterPanelId}
									className="absolute top-full right-0 z-30 mt-2 max-h-[72dvh] w-[min(19rem,calc(100vw-1.75rem))] overflow-y-auto overscroll-contain rounded-2xl border border-border bg-popover p-3.5 text-popover-foreground shadow-xl"
								>
									{/* Sort */}
									<div className="space-y-2">
										<p className="px-1 text-[11px] font-semibold tracking-wide text-muted-foreground uppercase">
											Urutkan
										</p>
										<div className="grid grid-cols-2 gap-1.5">
											{SORT_OPTIONS.map((option) => {
												const isActive = sortMode === option.id;
												const Icon = option.icon;

												return (
													<button
														key={option.id}
														type="button"
														aria-pressed={isActive}
														onClick={() => setSortMode(option.id)}
														className={cn(
															"flex min-h-10 items-center gap-1.5 rounded-xl border px-2.5 text-left text-[11px] font-semibold transition-colors sm:min-h-8",
															isActive
																? "border-primary bg-primary text-primary-foreground"
																: "border-border bg-card text-foreground hover:bg-muted",
														)}
													>
														<Icon
															aria-hidden="true"
															className={cn(
																"size-3.5 shrink-0",
																isActive
																	? "text-current"
																	: "text-muted-foreground",
															)}
														/>
														<span className="truncate">{option.label}</span>
													</button>
												);
											})}
										</div>
									</div>

									<div className="my-3 border-t border-border" />

									{/* Media format */}
									<div className="space-y-2">
										<p className="px-1 text-[11px] font-semibold tracking-wide text-muted-foreground uppercase">
											Format Konten
										</p>
										<div className="flex flex-col gap-0.5">
											{MEDIA_OPTIONS.map((option) => {
												const isActive = mediaFilter === option.id;
												const Icon = option.icon;

												return (
													<button
														key={option.id}
														type="button"
														aria-pressed={isActive}
														onClick={() => setMediaFilter(option.id)}
														className={cn(
															"flex min-h-10 w-full items-center gap-2 rounded-xl px-2.5 py-2 text-left text-xs font-semibold transition-colors sm:min-h-0",
															isActive
																? "bg-primary text-primary-foreground"
																: "text-foreground hover:bg-muted",
														)}
													>
														<Icon
															aria-hidden="true"
															className={cn(
																"size-3.5 shrink-0",
																isActive
																	? "text-current"
																	: "text-muted-foreground",
															)}
														/>
														<span>{option.label}</span>
													</button>
												);
											})}
										</div>
									</div>

									<div className="my-3 border-t border-border" />

									{/* Aspect ratio */}
									<div className="space-y-2">
										<p className="px-1 text-[11px] font-semibold tracking-wide text-muted-foreground uppercase">
											Rasio Aspek
										</p>
										<div className="grid grid-cols-3 gap-1.5">
											{RATIO_OPTIONS.map((option) => {
												const isActive = selectedRatio === option.id;
												const Icon = option.icon;

												return (
													<button
														key={option.id}
														type="button"
														aria-pressed={isActive}
														onClick={() => setSelectedRatio(option.id)}
														className={cn(
															"inline-flex min-h-10 items-center justify-center gap-1 rounded-xl border px-2 text-[11px] font-semibold tabular-nums transition-colors sm:min-h-8",
															isActive
																? "border-primary bg-primary text-primary-foreground"
																: "border-border bg-card text-foreground hover:bg-muted",
														)}
													>
														<Icon
															aria-hidden="true"
															className={cn(
																"size-3 shrink-0",
																isActive
																	? "text-current"
																	: "text-muted-foreground",
															)}
														/>
														<span>{option.label}</span>
													</button>
												);
											})}
										</div>
									</div>

									<div className="my-3 border-t border-border" />

									{/* Topic / Hashtag */}
									<div className="space-y-2">
										<p className="px-1 text-[11px] font-semibold tracking-wide text-muted-foreground uppercase">
											Topik / Hashtag
										</p>
										<div className="flex flex-wrap gap-1.5">
											<button
												type="button"
												aria-pressed={selectedTopic === "all"}
												onClick={() => setSelectedTopic("all")}
												className={cn(
													"inline-flex min-h-9 items-center gap-1 rounded-full border px-3 text-[11px] font-semibold transition-colors sm:min-h-7 sm:px-2.5",
													selectedTopic === "all"
														? "border-primary bg-primary text-primary-foreground"
														: "border-border bg-card text-foreground hover:bg-muted",
												)}
											>
												<LayoutGrid aria-hidden="true" className="size-3" />
												<span>Semua</span>
											</button>

											{allTopics.map((tag) => {
												const isActive = selectedTopic === tag;

												return (
													<button
														key={tag}
														type="button"
														aria-pressed={isActive}
														onClick={() => setSelectedTopic(tag)}
														className={cn(
															"inline-flex min-h-9 items-center gap-1 rounded-full border px-3 text-[11px] font-semibold transition-colors sm:min-h-7 sm:px-2.5",
															isActive
																? "border-blue-600 bg-blue-600 text-white dark:border-sky-400 dark:bg-sky-500 dark:text-neutral-950"
																: "border-border bg-card text-blue-600 hover:bg-muted dark:text-sky-400",
														)}
													>
														<Hash aria-hidden="true" className="size-3" />
														<span>{tag.slice(1)}</span>
													</button>
												);
											})}
										</div>
									</div>

									<div className="my-3 border-t border-border" />

									{/* Following toggle */}
									<button
										type="button"
										aria-pressed={onlyFollowed}
										onClick={() => setOnlyFollowed((prev) => !prev)}
										className={cn(
											"flex min-h-10 w-full items-center gap-2 rounded-xl border px-2.5 py-2 text-left text-xs font-semibold transition-colors sm:min-h-0",
											onlyFollowed
												? "border-primary bg-primary text-primary-foreground"
												: "border-border bg-card text-foreground hover:bg-muted",
										)}
									>
										<Users
											aria-hidden="true"
											className={cn(
												"size-3.5 shrink-0",
												onlyFollowed ? "text-current" : "text-muted-foreground",
											)}
										/>
										<span>Hanya akun yang diikuti</span>
									</button>

									{activeFilterCount > 0 && (
										<>
											<div className="my-2.5 border-t border-border" />
											<button
												type="button"
												onClick={handleResetFilters}
												className="flex min-h-10 w-full items-center justify-center gap-1.5 rounded-xl px-2.5 py-1.5 text-xs font-medium text-muted-foreground transition-colors hover:bg-muted hover:text-foreground sm:min-h-0"
											>
												<RotateCcw aria-hidden="true" className="size-3.5" />
												<span>Reset semua filter</span>
											</button>
										</>
									)}
								</div>
							)}
						</div>
					</div>

					{/* Active filter summary chips + live count */}
					<div className="flex flex-wrap items-center justify-between gap-2">
						<div className="flex flex-wrap items-center gap-1.5">
							{activeChips.map((chip) => (
								<button
									key={chip.key}
									type="button"
									onClick={chip.onRemove}
									className="inline-flex min-h-8 items-center gap-1 rounded-full border border-border bg-muted/70 px-2.5 text-[11px] font-medium text-foreground transition-colors hover:bg-muted sm:min-h-7"
								>
									<span>{chip.label}</span>
									<X
										aria-hidden="true"
										className="size-3 text-muted-foreground"
									/>
								</button>
							))}
							{activeChips.length > 1 && (
								<button
									type="button"
									onClick={handleResetFilters}
									className="px-1.5 text-[11px] font-semibold text-muted-foreground transition-colors hover:text-foreground hover:underline"
								>
									Hapus semua
								</button>
							)}
						</div>

						<p className="text-xs text-muted-foreground tabular-nums">
							Menampilkan {displayedPosts.length} dari {allPosts.length}{" "}
							postingan
						</p>
					</div>
				</header>

				<PostGridSection
					posts={displayedPosts}
					emptyTitle="Tidak ada postingan yang cocok"
					emptyDescription="Ubah atau reset filter di menu Filter untuk melihat postingan lainnya."
				/>
			</div>
		</main>
	);
}
