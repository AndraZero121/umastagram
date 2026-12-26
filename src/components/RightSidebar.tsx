import { Link } from "@tanstack/react-router";
import { Bell, Coffee, Globe, User, Users } from "lucide-react";
import { useMemo, useState } from "react";
import { siGithub } from "simple-icons";
import { toast } from "sonner";
import {
	CURRENT_USER_USERNAME,
	MOCKUP_POSTS,
	type PostMockupData,
	USER_PROFILES,
} from "#/data/mock-data";
import {
	getLocalizedActivityItem,
	translateSuggestionReason,
} from "#/data/mock-translations";
import type { AppLanguage } from "#/lib/i18n";
import { cn } from "#/lib/utils";
import { useUiStore } from "#/stores/use-ui-store";
import { ActivityBadge, ActivityModal } from "./ActivityModal";

const RIGHT_SIDEBAR_COPY: Record<
	AppLanguage,
	{
		asideLabel: string;
		recentActivity: string;
		seeAll: string;
		suggestedForYou: string;
		allFollowed: string;
		follow: string;
		following: string;
		followAriaPrefix: string;
		unfollowAriaPrefix: string;
		followedToastPrefix: string;
		unfollowedToastPrefix: string;
		legalNavLabel: string;
	}
> = {
	id: {
		asideLabel: "Aktivitas terbaru dan saran pengguna",
		recentActivity: "Aktivitas Terbaru",
		seeAll: "Semua",
		suggestedForYou: "Saran untuk diikuti",
		allFollowed: "Semua akun di Umastagram sudah kamu ikuti.",
		follow: "Follow",
		following: "Following",
		followAriaPrefix: "Ikuti",
		unfollowAriaPrefix: "Berhenti mengikuti",
		followedToastPrefix: "Sekarang mengikuti",
		unfollowedToastPrefix: "Berhenti mengikuti",
		legalNavLabel: "Informasi legal",
	},
	en: {
		asideLabel: "Recent activity and suggested users",
		recentActivity: "Recent Activity",
		seeAll: "See all",
		suggestedForYou: "Suggested for you",
		allFollowed: "You are already following everyone on Umastagram.",
		follow: "Follow",
		following: "Following",
		followAriaPrefix: "Follow",
		unfollowAriaPrefix: "Unfollow",
		followedToastPrefix: "Now following",
		unfollowedToastPrefix: "Unfollowed",
		legalNavLabel: "Legal information",
	},
	ja: {
		asideLabel: "最近のアクティビティとおすすめユーザー",
		recentActivity: "最近のアクティビティ",
		seeAll: "すべて表示",
		suggestedForYou: "おすすめユーザー",
		allFollowed: "Umastagramのアカウントはすべてフォロー済みです。",
		follow: "フォロー",
		following: "フォロー中",
		followAriaPrefix: "フォロー:",
		unfollowAriaPrefix: "フォロー解除:",
		followedToastPrefix: "フォローしました:",
		unfollowedToastPrefix: "フォロー解除しました:",
		legalNavLabel: "法的情報",
	},
};

interface SuggestedUser {
	id: string;
	username: string;
	reason: string;
	avatarSrc?: string;
	avatarPosition?: string;
}

const GENERIC_HASHTAGS = new Set(["#umastagram", "#umamusume", "#umareels"]);

function extractMeaningfulTags(post: PostMockupData): string[] {
	const raw = `${post.hashtag} ${post.description}`;
	const matches = raw.match(/#[\p{L}\p{N}_]+/gu) ?? [];
	const unique = new Set<string>();
	for (const match of matches) {
		const normalized = match.toLowerCase();
		if (!GENERIC_HASHTAGS.has(normalized)) {
			unique.add(normalized);
		}
	}
	return [...unique];
}

function extractMentionedUsers(text: string): string[] {
	const matches = text.matchAll(
		/@([\p{L}\p{N}_](?:[\p{L}\p{N}._-]*[\p{L}\p{N}_])?)/gu,
	);
	const found: string[] = [];
	for (const match of matches) {
		if (match[1]) found.push(match[1]);
	}
	return found;
}

function computeDynamicSuggestions(
	posts: PostMockupData[],
	followedUsers: Record<string, boolean>,
	likedPosts: Record<string, boolean>,
	savedPosts: Record<string, boolean>,
	limit = 4,
): SuggestedUser[] {
	const likedAuthors = new Set<string>();
	const savedAuthors = new Set<string>();
	const affinityTags = new Set<string>();
	const peerByCandidate = new Map<string, string>();
	const postsByAuthor = new Map<string, PostMockupData[]>();

	for (const post of posts) {
		const existing = postsByAuthor.get(post.username) ?? [];
		existing.push(post);
		postsByAuthor.set(post.username, existing);

		const isLiked = Boolean(likedPosts[post.id]);
		const isSaved = Boolean(savedPosts[post.id]);
		const isFollowedAuthor = Boolean(followedUsers[post.username]);

		if (isLiked) likedAuthors.add(post.username);
		if (isSaved) savedAuthors.add(post.username);

		if (isLiked || isSaved || isFollowedAuthor) {
			for (const tag of extractMeaningfulTags(post)) {
				affinityTags.add(tag);
			}
		}

		// Record social circle links between followed users and mentioned/commenting peers
		if (isFollowedAuthor) {
			for (const mentioned of extractMentionedUsers(post.description)) {
				if (
					mentioned !== CURRENT_USER_USERNAME &&
					!followedUsers[mentioned] &&
					USER_PROFILES[mentioned] &&
					!peerByCandidate.has(mentioned)
				) {
					peerByCandidate.set(mentioned, post.username);
				}
			}
			for (const comment of post.initialComments) {
				if (
					comment.username !== CURRENT_USER_USERNAME &&
					!followedUsers[comment.username] &&
					USER_PROFILES[comment.username] &&
					!peerByCandidate.has(comment.username)
				) {
					peerByCandidate.set(comment.username, post.username);
				}
			}
		} else if (
			post.username !== CURRENT_USER_USERNAME &&
			USER_PROFILES[post.username]
		) {
			const followedMention = extractMentionedUsers(post.description).find(
				(u) => followedUsers[u],
			);
			const followedCommenter = post.initialComments.find(
				(c) => followedUsers[c.username],
			)?.username;
			const peer = followedMention ?? followedCommenter;
			if (peer && !peerByCandidate.has(post.username)) {
				peerByCandidate.set(post.username, peer);
			}
		}
	}

	const candidates = Object.values(USER_PROFILES).filter(
		(profile) =>
			profile.username !== CURRENT_USER_USERNAME &&
			!followedUsers[profile.username],
	);

	const scored = candidates.map((profile) => {
		const authorPosts = postsByAuthor.get(profile.username) ?? [];
		const hasLikedAuthor = likedAuthors.has(profile.username);
		const hasSavedAuthor = savedAuthors.has(profile.username);
		const socialPeer = peerByCandidate.get(profile.username);

		let matchingTag: string | null = null;
		let tagOverlapCount = 0;
		for (const post of authorPosts) {
			for (const tag of extractMeaningfulTags(post)) {
				if (affinityTags.has(tag)) {
					if (!matchingTag) matchingTag = tag;
					tagOverlapCount += 1;
				}
			}
		}

		// Engagement intensity across candidate's own posts
		const totalEngagement = authorPosts.reduce(
			(sum, p) => sum + p.initialLikes + p.initialShares * 2,
			0,
		);
		const popularityScore = Math.min(1.5, profile.followersCount / 110000);
		const engagementScore = Math.min(1, totalEngagement / 10000);

		const score =
			popularityScore +
			engagementScore * 0.6 +
			(hasLikedAuthor ? 4 : 0) +
			(hasSavedAuthor ? 3 : 0) +
			(socialPeer ? 2.2 : 0) +
			tagOverlapCount * 0.8;

		let reason = "Disarankan untuk Torena";
		if (hasLikedAuthor) {
			reason = "Dari postingan yang kamu sukai";
		} else if (hasSavedAuthor) {
			reason = "Dari postingan yang kamu simpan";
		} else if (socialPeer) {
			reason = `Satu lingkaran dengan @${socialPeer}`;
		} else if (matchingTag) {
			reason = `Mirip topik ${matchingTag}`;
		} else if (profile.followersCount >= 115000) {
			reason = "Populer di Umastagram";
		}

		return {
			id: `suggest-${profile.username}`,
			username: profile.username,
			reason,
			avatarSrc: profile.avatarSrc,
			avatarPosition: profile.avatarPosition,
			score,
		};
	});

	scored.sort((a, b) => b.score - a.score);
	return scored.slice(0, limit);
}

export function RightSidebar() {
	const followedUsers = useUiStore((state) => state.followedUsers);
	const likedPosts = useUiStore((state) => state.likedPosts);
	const savedPosts = useUiStore((state) => state.savedPosts);
	const userPosts = useUiStore((state) => state.userPosts);
	const activities = useUiStore((state) => state.activities);
	const markActivityRead = useUiStore((state) => state.markActivityRead);
	const toggleFollow = useUiStore((state) => state.toggleFollow);
	const language = useUiStore((state) => state.language);
	const t = RIGHT_SIDEBAR_COPY[language];
	const [isActivityOpen, setIsActivityOpen] = useState(false);

	const suggestedUsers = useMemo(
		() =>
			computeDynamicSuggestions(
				[...userPosts, ...MOCKUP_POSTS],
				followedUsers,
				likedPosts,
				savedPosts,
				4,
			),
		[userPosts, followedUsers, likedPosts, savedPosts],
	);

	const latestActivities = activities.slice(0, 3);
	const unreadCount = activities.filter((activity) => activity.unread).length;

	function handleFollowClick(username: string) {
		const isNowFollowing = toggleFollow(username);
		if (isNowFollowing) {
			toast.success(`${t.followedToastPrefix} ${username}.`);
		} else {
			toast.info(`${t.unfollowedToastPrefix} ${username}.`);
		}
	}

	return (
		<>
			<aside
				aria-label={t.asideLabel}
				className="sticky top-6 hidden w-[296px] shrink-0 flex-col gap-5 self-start lg:flex xl:w-[320px]"
			>
				{/* Recent Activity Card */}
				<section className="rounded-2xl border border-border bg-card p-4 shadow-xs">
					<div className="flex items-center justify-between gap-2 pb-3">
						<div className="flex items-center gap-2">
							<Bell
								aria-hidden="true"
								className="size-4 text-foreground"
								strokeWidth={2.2}
							/>
							<h2 className="text-sm font-bold tracking-tight">
								{t.recentActivity}
							</h2>
							{unreadCount > 0 && (
								<span className="flex size-4.5 items-center justify-center rounded-full bg-[#c13584] text-[10px] font-bold text-white tabular-nums">
									{unreadCount}
								</span>
							)}
						</div>

						<button
							type="button"
							onClick={() => setIsActivityOpen(true)}
							className="text-[11px] font-semibold text-muted-foreground transition-colors hover:text-foreground hover:underline"
						>
							{t.seeAll}
						</button>
					</div>

					<ul className="flex flex-col gap-1">
						{latestActivities.map((activity) => {
							const localized = getLocalizedActivityItem(activity, language);
							return (
								<li key={activity.id}>
									<button
										type="button"
										onClick={() => {
											markActivityRead(activity.id);
											setIsActivityOpen(true);
										}}
										className={cn(
											"group flex w-full items-center gap-2.5 rounded-xl px-2 py-2 text-left transition-colors hover:bg-muted",
											activity.unread && "bg-muted/45",
										)}
									>
										<span className="relative shrink-0">
											{activity.avatarSrc ? (
												<span className="flex size-9 overflow-hidden rounded-full border border-border bg-white/85">
													<img
														src={activity.avatarSrc}
														alt=""
														width={36}
														height={36}
														loading="lazy"
														className={cn(
															"size-full object-cover",
															activity.avatarPosition ?? "object-center",
														)}
													/>
												</span>
											) : (
												<span className="flex size-9 items-center justify-center rounded-full border border-border bg-muted text-muted-foreground">
													<User aria-hidden="true" className="size-4" />
												</span>
											)}
											<ActivityBadge kind={activity.kind} />
										</span>

										<div className="min-w-0 flex-1">
											<p className="text-xs leading-snug text-foreground">
												<span className="font-semibold group-hover:underline">
													{activity.username}
												</span>{" "}
												<span className="text-muted-foreground">
													{localized.action}
												</span>
											</p>
											{localized.snippet ? (
												<p className="truncate text-[11px] text-foreground/80">
													&ldquo;{localized.snippet}&rdquo; ·{" "}
													{localized.timeAgo}
												</p>
											) : (
												<p className="text-[11px] text-muted-foreground">
													{localized.timeAgo}
												</p>
											)}
										</div>

										{activity.thumbSrc ? (
											<span className="relative size-9 shrink-0 overflow-hidden rounded-lg border border-border bg-muted">
												<img
													src={activity.thumbSrc}
													alt=""
													width={36}
													height={36}
													loading="lazy"
													className="size-full object-cover"
												/>
												{activity.unread && (
													<span
														aria-hidden="true"
														className="absolute top-1 right-1 size-1.5 rounded-full bg-[#c13584] ring-1 ring-white"
													/>
												)}
											</span>
										) : (
											activity.unread && (
												<span
													aria-hidden="true"
													className="size-2 shrink-0 rounded-full bg-[#c13584]"
												/>
											)
										)}
									</button>
								</li>
							);
						})}
					</ul>
				</section>

				{/* Suggested Users Card */}
				<section className="rounded-2xl border border-border bg-card p-4 shadow-xs">
					<div className="flex items-center gap-2 pb-3">
						<Users
							aria-hidden="true"
							className="size-4 text-foreground"
							strokeWidth={2.2}
						/>
						<h2 className="text-sm font-bold tracking-tight">
							{t.suggestedForYou}
						</h2>
					</div>

					{suggestedUsers.length > 0 ? (
						<ul className="flex flex-col gap-3">
							{suggestedUsers.map((user) => {
								const isFollowing = followedUsers[user.username] ?? false;

								return (
									<li
										key={user.id}
										className="flex items-center justify-between gap-2.5"
									>
										<Link
											to="/profile/$username"
											params={{ username: user.username }}
											className="group flex min-w-0 items-center gap-2.5 rounded-lg"
										>
											{user.avatarSrc ? (
												<span className="flex size-9 shrink-0 overflow-hidden rounded-full border border-border bg-white/85 transition-opacity group-hover:opacity-85">
													<img
														src={user.avatarSrc}
														alt=""
														width={36}
														height={36}
														loading="lazy"
														className={cn(
															"size-full object-cover",
															user.avatarPosition ?? "object-center",
														)}
													/>
												</span>
											) : (
												<span className="flex size-9 shrink-0 items-center justify-center rounded-full border border-border bg-muted text-muted-foreground transition-colors group-hover:bg-accent">
													<User aria-hidden="true" className="size-4" />
												</span>
											)}

											<div className="min-w-0">
												<p className="truncate text-[13px] font-semibold leading-tight group-hover:underline">
													{user.username}
												</p>
												<p className="truncate text-[11px] text-muted-foreground leading-tight">
													{translateSuggestionReason(user.reason, language)}
												</p>
											</div>
										</Link>

										<button
											type="button"
											aria-pressed={isFollowing}
											aria-label={
												isFollowing
													? `${t.unfollowAriaPrefix} ${user.username}`
													: `${t.followAriaPrefix} ${user.username}`
											}
											onClick={() => handleFollowClick(user.username)}
											className={cn(
												"inline-flex min-h-8 shrink-0 items-center justify-center rounded-full px-3 text-xs font-semibold transition-colors",
												isFollowing
													? "border border-border bg-muted text-foreground hover:bg-accent"
													: "bg-primary text-primary-foreground hover:opacity-90",
											)}
										>
											{isFollowing ? t.following : t.follow}
										</button>
									</li>
								);
							})}
						</ul>
					) : (
						<p className="text-xs text-muted-foreground">{t.allFollowed}</p>
					)}
				</section>

				{/* Legal links & social icons */}
				<footer className="flex flex-col gap-2.5 px-1 text-[11px] leading-snug text-muted-foreground">
					<nav
						aria-label={t.legalNavLabel}
						className="flex flex-wrap items-center gap-x-3 gap-y-1"
					>
						<Link
							to="/privacy"
							className="whitespace-nowrap transition-colors hover:text-foreground hover:underline"
						>
							Privacy Policy
						</Link>
						<Link
							to="/terms"
							className="whitespace-nowrap transition-colors hover:text-foreground hover:underline"
						>
							Terms Of Service
						</Link>
						<Link
							to="/license"
							className="whitespace-nowrap transition-colors hover:text-foreground hover:underline"
						>
							LICENSE
						</Link>
					</nav>

					<div className="flex items-center justify-between gap-2">
						<div className="flex items-center gap-1">
							<a
								href="https://github.com/AndraZero121/umastagram"
								target="_blank"
								rel="noopener noreferrer"
								aria-label="GitHub AndraZero121/umastagram"
								className="inline-flex min-h-8 min-w-8 items-center justify-center rounded-lg text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
							>
								<svg
									aria-hidden="true"
									viewBox="0 0 24 24"
									className="size-4 fill-current"
								>
									<path d={siGithub.path} />
								</svg>
								<span className="sr-only">GitHub AndraZero121/umastagram</span>
							</a>

							<a
								href="https://andrazero121.my.id"
								target="_blank"
								rel="noopener noreferrer"
								aria-label="Web andrazero121.my.id"
								title="Web"
								className="inline-flex min-h-8 min-w-8 items-center justify-center rounded-lg text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
							>
								<Globe aria-hidden="true" className="size-4" />
							</a>

							<a
								href="https://saweria.co/AndraZero121"
								target="_blank"
								rel="noopener noreferrer"
								aria-label="Support via Saweria"
								title="Support / Saweria"
								className="inline-flex min-h-8 min-w-8 items-center justify-center rounded-lg text-muted-foreground transition-colors hover:bg-amber-500/15 hover:text-amber-600 dark:hover:text-amber-400"
							>
								<Coffee aria-hidden="true" className="size-4" />
							</a>
						</div>

						<p className="text-right text-[10.5px] leading-tight text-muted-foreground/80">
							© 2026 Umastagram · Made By AndraZero121
						</p>
					</div>
				</footer>
			</aside>

			<ActivityModal
				open={isActivityOpen}
				onClose={() => setIsActivityOpen(false)}
			/>
		</>
	);
}
