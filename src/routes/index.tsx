import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { PostCardMockup } from "#/components/PostCardMockup";
import { RightSidebar } from "#/components/RightSidebar";
import { StatusBar } from "#/components/StatusBar";
import {
	countAllComments,
	MOCKUP_POSTS,
	type PostMockupData,
} from "#/data/mock-data";
import { useUiStore } from "#/stores/use-ui-store";

export const Route = createFileRoute("/")({ component: Home });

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

function getRecencyBoost(timeAgo: string): number {
	const lower = timeAgo.toLowerCase();
	if (lower.includes("baru saja") || lower.includes("mnt")) return 0.28;
	if (lower.includes("jam")) {
		const hours = Number.parseInt(lower, 10);
		if (Number.isFinite(hours) && hours <= 6) return 0.22;
		return 0.14;
	}
	if (lower.includes("1 hari")) return 0.09;
	return 0.03;
}

function preventConsecutiveRepeats(posts: PostMockupData[]): PostMockupData[] {
	const result = [...posts];
	for (let i = 1; i < result.length; i += 1) {
		const prev = result[i - 1];
		const curr = result[i];
		const sameAuthor = prev.username === curr.username;
		const bothReels =
			Boolean(prev.isReel || prev.aspectRatio === "9:16") &&
			Boolean(curr.isReel || curr.aspectRatio === "9:16");

		if (sameAuthor || bothReels) {
			const swapIdx = result.findIndex(
				(candidate, idx) =>
					idx > i &&
					candidate.username !== prev.username &&
					!(
						Boolean(prev.isReel || prev.aspectRatio === "9:16") &&
						Boolean(candidate.isReel || candidate.aspectRatio === "9:16")
					),
			);
			if (swapIdx !== -1) {
				[result[i], result[swapIdx]] = [result[swapIdx], result[i]];
			}
		}
	}
	return result;
}

function rankAlgorithmicFeed(
	posts: PostMockupData[],
	likedSnapshot: Record<string, boolean>,
	savedSnapshot: Record<string, boolean>,
	followedSnapshot: Record<string, boolean>,
): PostMockupData[] {
	const preferredTags = new Set<string>();
	const engagedAuthors = new Set<string>();

	for (const post of posts) {
		if (
			likedSnapshot[post.id] ||
			savedSnapshot[post.id] ||
			followedSnapshot[post.username]
		) {
			if (likedSnapshot[post.id] || savedSnapshot[post.id]) {
				engagedAuthors.add(post.username);
			}
			for (const tag of extractMeaningfulTags(post)) {
				preferredTags.add(tag);
			}
		}
	}

	const scored = posts.map((post) => {
		const commentCount = countAllComments(post.initialComments);
		const engagement =
			post.initialLikes + post.initialShares * 2 + commentCount * 15;
		const normalizedEngagement = Math.min(1, engagement / 11000);
		const followBoost = followedSnapshot[post.username] ? 0.42 : 0;
		const authorAffinity = engagedAuthors.has(post.username) ? 0.3 : 0;
		const recencyBoost = getRecencyBoost(post.timeAgo);

		let tagOverlap = 0;
		for (const tag of extractMeaningfulTags(post)) {
			if (preferredTags.has(tag)) tagOverlap += 1;
		}
		const tagBoost = Math.min(0.3, tagOverlap * 0.12);

		// Weighted random jitter so every visit shuffles fresh posts around user interests
		const randomJitter = Math.random() * 1.15;

		return {
			post,
			score:
				normalizedEngagement * 0.55 +
				followBoost +
				authorAffinity +
				tagBoost +
				recencyBoost +
				randomJitter,
		};
	});

	scored.sort((a, b) => b.score - a.score);
	return preventConsecutiveRepeats(scored.map((entry) => entry.post));
}

function Home() {
	const userPosts = useUiStore((state) => state.userPosts);
	// Snapshot ranking once per mount so liking/following never jumps the feed mid-scroll
	const [shuffledMockPosts] = useState<PostMockupData[]>(() => {
		const state = useUiStore.getState();
		return rankAlgorithmicFeed(
			MOCKUP_POSTS,
			state.likedPosts,
			state.savedPosts,
			state.followedUsers,
		);
	});

	const allPosts = [...userPosts, ...shuffledMockPosts];

	return (
		<main
			id="main-content"
			tabIndex={-1}
			className="flex min-w-0 flex-1 items-start justify-center overflow-x-clip px-3.5 pt-4 pb-20 outline-none sm:px-6 sm:py-6 lg:px-10 lg:py-8"
		>
			<div className="mx-auto flex w-full min-w-0 max-w-[960px] justify-center gap-8 lg:justify-between lg:gap-12">
				<div className="flex w-full min-w-0 max-w-[480px] flex-col gap-6 sm:gap-8">
					<StatusBar />

					<div className="flex flex-col gap-8 sm:gap-10">
						{allPosts.map((post, index) => (
							<PostCardMockup
								key={post.id}
								post={post}
								priority={index === 0}
							/>
						))}
					</div>
				</div>

				<RightSidebar />
			</div>
		</main>
	);
}
