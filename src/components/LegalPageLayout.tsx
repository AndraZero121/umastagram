import { Link } from "@tanstack/react-router";
import { ArrowLeft } from "lucide-react";
import type { ReactNode } from "react";

interface LegalPageLayoutProps {
	title: string;
	updatedAt?: string;
	children: ReactNode;
}

export function LegalPageLayout({
	title,
	updatedAt,
	children,
}: LegalPageLayoutProps) {
	return (
		<main
			id="main-content"
			tabIndex={-1}
			className="flex flex-1 justify-center px-4 py-8 outline-none sm:px-6 lg:px-10 lg:py-10"
		>
			<article className="flex w-full max-w-3xl flex-col gap-6">
				<div>
					<Link
						to="/"
						className="inline-flex min-h-9 items-center gap-1.5 rounded-full px-3 text-xs font-semibold text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
					>
						<ArrowLeft aria-hidden="true" className="size-4" />
						<span>Kembali ke Beranda</span>
					</Link>
				</div>

				<header className="border-b border-border pb-5">
					<h1 className="text-2xl font-bold tracking-tight sm:text-3xl">
						{title}
					</h1>
					{updatedAt && (
						<p className="mt-2 text-xs text-muted-foreground">
							Terakhir diperbarui: {updatedAt}
						</p>
					)}
				</header>

				<div className="space-y-6 text-sm leading-relaxed text-foreground/90">
					{children}
				</div>
			</article>
		</main>
	);
}
