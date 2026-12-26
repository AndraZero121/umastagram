import { createFileRoute, Link } from "@tanstack/react-router";
import {
	Clock,
	Hash,
	Image as ImageIcon,
	LayoutGrid,
	RotateCcw,
	Search,
	SlidersHorizontal,
	TrendingUp,
	User,
	Users,
	X,
} from "lucide-react";
import { useEffect, useId, useRef, useState } from "react";
import { toast } from "sonner";
import { PostGridSection } from "#/components/PostGridSection";
import {
	CURRENT_USER_USERNAME,
	MOCKUP_POSTS,
	type PostMockupData,
	USER_PROFILES,
	type UserProfile,
} from "#/data/mock-data";
import { cn } from "#/lib/utils";
import { useUiStore } from "#/stores/use-ui-store";

export const Route = createFileRoute("/search")({
	component: SearchPage,
});

type SearchTab = "semua" | "akun" | "hashtag" | "postingan";
type PostSortMode = "baru" | "trending";

const MAX_ACCOUNTS = 3;
const MAX_HASHTAGS = 3;

interface HashtagEntry {
	tag: string;
	count: number;
	score: number;
}

interface MatchedAccount {
	profile: UserProfile;
	matchReason?: string;
}

const ALL_PROFILES = Object.values(USER_PROFILES);

function extractHashtags(hashtagText: string): string[] {
	return (hashtagText.match(/#[\p{L}\p{N}_]+/gu) ?? []).map((tag) =>
		tag.toLowerCase(),
	);
}

const ALL_HASHTAGS: HashtagEntry[] = (() => {
	const map = new Map<string, { count: number; score: number }>();
	for (const post of MOCKUP_POSTS) {
		const engagement = post.initialLikes + post.initialShares;
		const uniqueInPost = new Set(extractHashtags(post.hashtag));
		for (const tag of uniqueInPost) {
			const prev = map.get(tag) ?? { count: 0, score: 0 };
			map.set(tag, {
				count: prev.count + 1,
				score: prev.score + engagement,
			});
		}
	}
	return Array.from(map.entries())
		.map(([tag, stats]) => ({ tag, count: stats.count, score: stats.score }))
		.sort(
			(a, b) =>
				b.count - a.count || b.score - a.score || a.tag.localeCompare(b.tag),
		);
})();

function matchesText(
	value: string | undefined,
	cleanQuery: string,
	compactQuery: string,
): boolean {
	if (!value) return false;
	const lower = value.toLowerCase();
	if (lower.includes(cleanQuery)) return true;
	if (compactQuery.length >= 2) {
		return lower.replace(/[\s_#-]+/g, "").includes(compactQuery);
	}
	return false;
}

function findMatchingPosts(
	posts: PostMockupData[],
	rawQuery: string,
	cleanQuery: string,
	compactQuery: string,
): PostMockupData[] {
	if (!cleanQuery) return posts;
	const isHashtagOnly = rawQuery.startsWith("#");

	return posts.filter((post) => {
		const tags = extractHashtags(post.hashtag);
		if (isHashtagOnly) {
			return tags.some((tag) => matchesText(tag, cleanQuery, compactQuery));
		}

		const author = USER_PROFILES[post.username];
		return (
			matchesText(post.username, cleanQuery, compactQuery) ||
			matchesText(author?.displayName, cleanQuery, compactQuery) ||
			matchesText(post.title, cleanQuery, compactQuery) ||
			matchesText(post.subtitle, cleanQuery, compactQuery) ||
			matchesText(post.description, cleanQuery, compactQuery) ||
			tags.some((tag) => matchesText(tag, cleanQuery, compactQuery))
		);
	});
}

function findMatchingHashtags(
	cleanQuery: string,
	compactQuery: string,
): HashtagEntry[] {
	if (!cleanQuery) return ALL_HASHTAGS;
	return ALL_HASHTAGS.filter((entry) =>
		matchesText(entry.tag, cleanQuery, compactQuery),
	);
}

function findMatchingAccounts(
	rawQuery: string,
	cleanQuery: string,
	compactQuery: string,
	matchingPosts: PostMockupData[],
): MatchedAccount[] {
	if (!cleanQuery) {
		return ALL_PROFILES.map((profile) => ({ profile }));
	}

	const isHashtagOnly = rawQuery.startsWith("#");
	const matchedMap = new Map<string, MatchedAccount>();

	// 1. Direct account matches first (username, displayName, bio, badge)
	if (!isHashtagOnly) {
		for (const profile of ALL_PROFILES) {
			if (
				matchesText(profile.username, cleanQuery, compactQuery) ||
				matchesText(profile.displayName, cleanQuery, compactQuery) ||
				matchesText(profile.bio, cleanQuery, compactQuery) ||
				matchesText(profile.badge, cleanQuery, compactQuery)
			) {
				matchedMap.set(profile.username, { profile });
			}
		}
	}

	// 2. Surface author accounts from matching posts or hashtags
	for (const post of matchingPosts) {
		if (matchedMap.has(post.username)) continue;
		const profile = USER_PROFILES[post.username];
		if (!profile) continue;

		const matchedTag = extractHashtags(post.hashtag).find((tag) =>
			matchesText(tag, cleanQuery, compactQuery),
		);
		matchedMap.set(post.username, {
			profile,
			matchReason: matchedTag ? `Terkait ${matchedTag}` : "Terkait postingan",
		});
	}

	return Array.from(matchedMap.values());
}

function SearchPage() {
	const [query, setQuery] = useState("");
	const [activeTab, setActiveTab] = useState<SearchTab>("semua");
	const [postSort, setPostSort] = useState<PostSortMode>("baru");
	const [isFilterOpen, setIsFilterOpen] = useState(false);

	const inputId = useId();
	const filterPanelId = useId();
	const filterContainerRef = useRef<HTMLDivElement>(null);
	const filterButtonRef = useRef<HTMLButtonElement>(null);

	const followedUsers = useUiStore((state) => state.followedUsers);
	const toggleFollow = useUiStore((state) => state.toggleFollow);
	const likedPosts = useUiStore((state) => state.likedPosts);
	const userPosts = useUiStore((state) => state.userPosts);
	const allPosts = [...userPosts, ...MOCKUP_POSTS];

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

	const rawQuery = query.trim().toLowerCase();
	const cleanQuery = rawQuery.replace(/^[@#]+/, "");
	const compactQuery = cleanQuery.replace(/[\s_-]+/g, "");

	const matchingPosts = findMatchingPosts(
		allPosts,
		rawQuery,
		cleanQuery,
		compactQuery,
	);
	const sortedPosts =
		postSort === "trending"
			? [...matchingPosts].sort((a, b) => {
					const scoreA =
						a.initialLikes + (likedPosts[a.id] ? 1 : 0) + a.initialShares;
					const scoreB =
						b.initialLikes + (likedPosts[b.id] ? 1 : 0) + b.initialShares;
					return scoreB - scoreA;
				})
			: matchingPosts;

	const allMatchingHashtags = findMatchingHashtags(cleanQuery, compactQuery);
	const visibleHashtags = allMatchingHashtags.slice(0, MAX_HASHTAGS);

	const allMatchingAccounts = findMatchingAccounts(
		rawQuery,
		cleanQuery,
		compactQuery,
		matchingPosts,
	);
	const visibleAccounts = allMatchingAccounts.slice(0, MAX_ACCOUNTS);

	const showAccounts = activeTab === "semua" || activeTab === "akun";
	const showHashtags = activeTab === "semua" || activeTab === "hashtag";
	const showPosts = activeTab === "semua" || activeTab === "postingan";

	const hasCustomFilter = activeTab !== "semua" || postSort !== "baru";

	const categoryOptions = [
		{ id: "semua" as const, label: "Semua", icon: LayoutGrid },
		{
			id: "akun" as const,
			label: "Akun",
			icon: Users,
			count: visibleAccounts.length,
		},
		{
			id: "hashtag" as const,
			label: "Hashtag",
			icon: Hash,
			count: visibleHashtags.length,
		},
		{
			id: "postingan" as const,
			label: "Postingan",
			icon: ImageIcon,
			count: sortedPosts.length,
		},
	];

	const sortOptions = [
		{ id: "baru" as const, label: "Baru", icon: Clock },
		{ id: "trending" as const, label: "Trending", icon: TrendingUp },
	];

	function handleSelectHashtag(tag: string) {
		setQuery(tag);
		setActiveTab("semua");
	}

	return (
		<main
			id="main-content"
			tabIndex={-1}
			className="flex min-w-0 flex-1 justify-center overflow-x-clip px-3.5 pt-4 pb-20 outline-none sm:px-6 sm:py-6 lg:px-10 lg:py-8"
		>
			<div className="flex w-full min-w-0 max-w-[820px] flex-col gap-5 sm:gap-6">
				<header className="space-y-3.5 sm:space-y-4">
					<h1 className="flex items-center gap-2 text-xl font-bold tracking-tight sm:text-2xl">
						<Search aria-hidden="true" className="size-5 shrink-0 sm:size-6" />
						<span>Search</span>
					</h1>

					<div className="flex items-center gap-2 sm:gap-2.5">
						<div className="relative flex min-w-0 flex-1 items-center">
							<Search
								aria-hidden="true"
								className="pointer-events-none absolute left-3.5 size-4 text-muted-foreground"
							/>
							<label htmlFor={inputId} className="sr-only">
								Cari akun, postingan, atau hashtag
							</label>
							<input
								id={inputId}
								type="search"
								value={query}
								onChange={(event) => setQuery(event.target.value)}
								placeholder="Cari akun, postingan, atau #hashtag..."
								className="h-11 w-full rounded-full border border-input bg-card pr-10 pl-10 text-sm text-foreground shadow-xs placeholder:text-muted-foreground focus-visible:outline-2 focus-visible:outline-ring"
							/>
							{query && (
								<button
									type="button"
									aria-label="Hapus pencarian"
									onClick={() => setQuery("")}
									className="absolute right-1.5 inline-flex size-9 items-center justify-center rounded-full text-muted-foreground transition-colors hover:bg-muted hover:text-foreground sm:right-2 sm:size-8"
								>
									<X aria-hidden="true" className="size-4" />
								</button>
							)}
						</div>

						{/* Filter button + dropdown */}
						<div ref={filterContainerRef} className="relative shrink-0">
							<button
								ref={filterButtonRef}
								type="button"
								aria-expanded={isFilterOpen}
								aria-controls={filterPanelId}
								onClick={() => setIsFilterOpen((prev) => !prev)}
								className={cn(
									"inline-flex h-11 items-center gap-1.5 rounded-full border px-3.5 text-xs font-semibold shadow-xs transition-colors sm:gap-2 sm:px-4 sm:text-sm",
									isFilterOpen || hasCustomFilter
										? "border-primary bg-primary text-primary-foreground"
										: "border-input bg-card text-foreground hover:bg-muted",
								)}
							>
								<SlidersHorizontal aria-hidden="true" className="size-4" />
								<span>Filter</span>
								{hasCustomFilter && (
									<span
										aria-hidden="true"
										className="size-1.5 rounded-full bg-current opacity-85"
									/>
								)}
							</button>

							{isFilterOpen && (
								<div
									id={filterPanelId}
									className="absolute top-full right-0 z-30 mt-2 w-[min(15.5rem,calc(100vw-1.75rem))] rounded-2xl border border-border bg-popover p-3 text-popover-foreground shadow-xl"
								>
									<div className="space-y-2">
										<p className="px-1 text-[11px] font-semibold tracking-wide text-muted-foreground uppercase">
											Tampilkan
										</p>
										<div className="flex flex-col gap-0.5">
											{categoryOptions.map((option) => {
												const isActive = activeTab === option.id;
												const Icon = option.icon;

												return (
													<button
														key={option.id}
														type="button"
														aria-pressed={isActive}
														onClick={() => {
															setActiveTab(option.id);
															setIsFilterOpen(false);
														}}
														className={cn(
															"flex min-h-10 w-full items-center justify-between gap-2 rounded-xl px-2.5 py-2 text-left text-xs font-semibold transition-colors sm:min-h-0",
															isActive
																? "bg-primary text-primary-foreground"
																: "text-foreground hover:bg-muted",
														)}
													>
														<span className="flex items-center gap-2">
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
														</span>
														{option.count !== undefined && (
															<span
																className={cn(
																	"tabular-nums",
																	isActive
																		? "text-primary-foreground/80"
																		: "text-muted-foreground",
																)}
															>
																{option.count}
															</span>
														)}
													</button>
												);
											})}
										</div>
									</div>

									<div className="my-2.5 border-t border-border" />

									<div className="space-y-2">
										<p className="px-1 text-[11px] font-semibold tracking-wide text-muted-foreground uppercase">
											Urutan Postingan
										</p>
										<div className="grid grid-cols-2 gap-1.5">
											{sortOptions.map((mode) => {
												const isActive = postSort === mode.id;
												const Icon = mode.icon;

												return (
													<button
														key={mode.id}
														type="button"
														aria-pressed={isActive}
														onClick={() => {
															setPostSort(mode.id);
															setIsFilterOpen(false);
														}}
														className={cn(
															"inline-flex min-h-10 items-center justify-center gap-1.5 rounded-xl border text-xs font-semibold transition-colors sm:min-h-8",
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
														<span>{mode.label}</span>
													</button>
												);
											})}
										</div>
									</div>

									{hasCustomFilter && (
										<>
											<div className="my-2.5 border-t border-border" />
											<button
												type="button"
												onClick={() => {
													setActiveTab("semua");
													setPostSort("baru");
													setIsFilterOpen(false);
												}}
												className="flex min-h-10 w-full items-center justify-center gap-1.5 rounded-xl px-2.5 py-1.5 text-xs font-medium text-muted-foreground transition-colors hover:bg-muted hover:text-foreground sm:min-h-0"
											>
												<RotateCcw aria-hidden="true" className="size-3.5" />
												<span>Reset filter</span>
											</button>
										</>
									)}
								</div>
							)}
						</div>
					</div>
				</header>

				{/* Top 3 matching accounts (direct + related authors) */}
				{showAccounts && (
					<section className="space-y-3">
						<div className="flex items-center justify-between gap-2">
							<h2 className="text-sm font-bold tracking-tight text-foreground">
								Akun ({visibleAccounts.length})
							</h2>
							{allMatchingAccounts.length > MAX_ACCOUNTS && (
								<span className="text-[11px] text-muted-foreground">
									3 teratas dari {allMatchingAccounts.length} akun
								</span>
							)}
						</div>

						{visibleAccounts.length > 0 ? (
							<ul className="flex flex-col gap-2">
								{visibleAccounts.map(({ profile, matchReason }) => {
									const isSelf = profile.username === CURRENT_USER_USERNAME;
									const isFollowing = followedUsers[profile.username] ?? false;

									return (
										<li
											key={profile.username}
											className="flex items-center justify-between gap-3 rounded-2xl border border-border bg-card px-3.5 py-2.5 shadow-xs"
										>
											<Link
												to={isSelf ? "/profile" : "/profile/$username"}
												params={
													isSelf ? undefined : { username: profile.username }
												}
												className="group flex min-w-0 items-center gap-3"
											>
												{profile.avatarSrc ? (
													<span className="flex size-10 shrink-0 overflow-hidden rounded-full border border-border bg-white/85">
														<img
															src={profile.avatarSrc}
															alt=""
															width={40}
															height={40}
															className={cn(
																"size-full object-cover",
																profile.avatarPosition ?? "object-center",
															)}
														/>
													</span>
												) : (
													<span className="flex size-10 shrink-0 items-center justify-center rounded-full border border-border bg-muted text-muted-foreground">
														<User aria-hidden="true" className="size-4" />
													</span>
												)}
												<div className="min-w-0">
													<p className="truncate text-sm font-semibold group-hover:underline">
														{profile.username}
													</p>
													<p className="truncate text-xs text-muted-foreground">
														{profile.displayName}
													</p>
													{matchReason && (
														<p className="truncate text-[11px] font-medium text-blue-600 dark:text-sky-400">
															{matchReason}
														</p>
													)}
												</div>
											</Link>

											{!isSelf && (
												<button
													type="button"
													aria-pressed={isFollowing}
													onClick={() => {
														const next = toggleFollow(profile.username);
														if (next) {
															toast.success(
																`Sekarang mengikuti ${profile.username}.`,
															);
														} else {
															toast.info(
																`Berhenti mengikuti ${profile.username}.`,
															);
														}
													}}
													className={cn(
														"inline-flex min-h-9 shrink-0 items-center rounded-full px-3.5 text-xs font-semibold transition-colors sm:min-h-8 sm:px-3",
														isFollowing
															? "border border-border bg-muted text-foreground hover:bg-accent"
															: "bg-primary text-primary-foreground hover:opacity-90",
													)}
												>
													{isFollowing ? "Following" : "Follow"}
												</button>
											)}
										</li>
									);
								})}
							</ul>
						) : (
							<p className="rounded-2xl border border-dashed border-border bg-card/50 px-4 py-6 text-center text-xs text-muted-foreground">
								Tidak ada akun yang cocok dengan &ldquo;{query}&rdquo;.
							</p>
						)}
					</section>
				)}

				{/* Top 3 trending hashtags */}
				{showHashtags && (
					<section
						className={cn(
							"space-y-3",
							showAccounts && "border-t border-border pt-6",
						)}
					>
						<h2 className="text-sm font-bold tracking-tight text-foreground">
							{cleanQuery ? "Hashtag" : "Hashtag Trending"} (
							{visibleHashtags.length})
						</h2>

						{visibleHashtags.length > 0 ? (
							<ul className="flex flex-wrap gap-2">
								{visibleHashtags.map((entry) => {
									const isSelected = rawQuery === entry.tag;

									return (
										<li key={entry.tag}>
											<button
												type="button"
												aria-pressed={isSelected}
												onClick={() => handleSelectHashtag(entry.tag)}
												className={cn(
													"inline-flex min-h-10 items-center gap-1.5 rounded-full border px-3.5 text-xs font-semibold transition-colors sm:min-h-9",
													isSelected
														? "border-blue-600 bg-blue-600 text-white dark:border-sky-400 dark:bg-sky-500 dark:text-neutral-950"
														: "border-border bg-card text-foreground hover:bg-muted",
												)}
											>
												<Hash
													aria-hidden="true"
													className={cn(
														"size-3.5",
														isSelected
															? "text-current"
															: "text-blue-600 dark:text-sky-400",
													)}
												/>
												<span
													className={
														isSelected
															? undefined
															: "text-blue-600 dark:text-sky-400"
													}
												>
													{entry.tag.slice(1)}
												</span>
												<span
													className={cn(
														"text-[11px] font-medium tabular-nums",
														isSelected
															? "text-current/80"
															: "text-muted-foreground",
													)}
												>
													· {entry.count} post
												</span>
											</button>
										</li>
									);
								})}
							</ul>
						) : (
							<p className="rounded-2xl border border-dashed border-border bg-card/50 px-4 py-6 text-center text-xs text-muted-foreground">
								Tidak ada hashtag yang cocok dengan &ldquo;{query}&rdquo;.
							</p>
						)}
					</section>
				)}

				{/* New / Trending posts */}
				{showPosts && (
					<section
						className={cn(
							"space-y-3",
							(showAccounts || showHashtags) && "border-t border-border pt-6",
						)}
					>
						<div className="flex flex-wrap items-center justify-between gap-2">
							<h2 className="text-sm font-bold tracking-tight text-foreground">
								{postSort === "trending"
									? "Postingan Trending"
									: "Postingan Baru"}{" "}
								({sortedPosts.length})
							</h2>

							<fieldset
								aria-label="Urutan postingan"
								className="inline-flex rounded-full border border-border bg-card p-0.5"
							>
								{sortOptions.map((mode) => {
									const isActive = postSort === mode.id;
									const Icon = mode.icon;

									return (
										<button
											key={mode.id}
											type="button"
											aria-pressed={isActive}
											onClick={() => setPostSort(mode.id)}
											className={cn(
												"inline-flex min-h-8 items-center gap-1.5 rounded-full px-3 text-[11px] font-semibold transition-colors sm:min-h-7",
												isActive
													? "bg-primary text-primary-foreground"
													: "text-muted-foreground hover:text-foreground",
											)}
										>
											<Icon aria-hidden="true" className="size-3" />
											<span>{mode.label}</span>
										</button>
									);
								})}
							</fieldset>
						</div>

						<PostGridSection
							posts={sortedPosts}
							emptyTitle="Postingan tidak ditemukan"
							emptyDescription="Coba kata kunci akun, isi postingan, atau hashtag lain seperti #currenchan atau #umadol."
						/>
					</section>
				)}
			</div>
		</main>
	);
}
