import { createFileRoute } from "@tanstack/react-router";
import { Heart } from "lucide-react";
import { PostGridSection } from "#/components/PostGridSection";
import { MOCKUP_POSTS } from "#/data/mock-data";
import { useUiStore } from "#/stores/use-ui-store";

export const Route = createFileRoute("/likes")({
	component: LikesPage,
});

function LikesPage() {
	const likedPostsMap = useUiStore((state) => state.likedPosts);
	const userPosts = useUiStore((state) => state.userPosts);
	const likedPosts = [...userPosts, ...MOCKUP_POSTS].filter(
		(post) => likedPostsMap[post.id],
	);

	return (
		<main
			id="main-content"
			tabIndex={-1}
			className="flex flex-1 justify-center px-4 py-6 outline-none sm:px-6 lg:px-10 lg:py-8"
		>
			<div className="flex w-full max-w-[820px] flex-col gap-6">
				<header className="flex flex-wrap items-end justify-between gap-2 border-b border-border pb-5">
					<div>
						<h1 className="flex items-center gap-2 text-2xl font-bold tracking-tight">
							<Heart aria-hidden="true" className="size-6" />
							<span>Likes</span>
						</h1>
						<p className="mt-1 text-sm text-muted-foreground">
							Daftar postingan yang kamu sukai.
						</p>
					</div>
					<span className="text-xs font-medium text-muted-foreground tabular-nums">
						{likedPosts.length} postingan
					</span>
				</header>

				<PostGridSection
					posts={likedPosts}
					emptyTitle="Belum ada postingan yang disukai"
					emptyDescription="Tekan ikon suka pada postingan di Beranda, UmaReels, atau Jelajahi untuk mengumpulkannya di sini."
				/>
			</div>
		</main>
	);
}
