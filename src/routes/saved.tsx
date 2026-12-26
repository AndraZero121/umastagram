import { createFileRoute } from "@tanstack/react-router";
import { Bookmark } from "lucide-react";
import { PostGridSection } from "#/components/PostGridSection";
import { MOCKUP_POSTS } from "#/data/mock-data";
import { useUiStore } from "#/stores/use-ui-store";

export const Route = createFileRoute("/saved")({
	component: SavedPage,
});

function SavedPage() {
	const savedPostsMap = useUiStore((state) => state.savedPosts);
	const userPosts = useUiStore((state) => state.userPosts);
	const savedPosts = [...userPosts, ...MOCKUP_POSTS].filter(
		(post) => savedPostsMap[post.id],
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
							<Bookmark aria-hidden="true" className="size-6" />
							<span>Tersimpan</span>
						</h1>
						<p className="mt-1 text-sm text-muted-foreground">
							Postingan yang kamu simpan untuk dilihat lagi nanti.
						</p>
					</div>
					<span className="text-xs font-medium text-muted-foreground tabular-nums">
						{savedPosts.length} postingan
					</span>
				</header>

				<PostGridSection
					posts={savedPosts}
					emptyTitle="Belum ada postingan tersimpan"
					emptyDescription="Tekan ikon bookmark pada postingan di Beranda, UmaReels, atau Jelajahi agar muncul di halaman ini."
				/>
			</div>
		</main>
	);
}
