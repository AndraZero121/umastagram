import { Link } from "@tanstack/react-router";
import { ArrowLeft } from "lucide-react";
import type { ReactNode } from "react";
import type { AppLanguage } from "#/lib/i18n";
import { useUiStore } from "#/stores/use-ui-store";

const LEGAL_LAYOUT_COPY: Record<
	AppLanguage,
	{ backToHome: string; lastUpdated: string }
> = {
	id: {
		backToHome: "Kembali ke Beranda",
		lastUpdated: "Terakhir diperbarui:",
	},
	en: {
		backToHome: "Back to Home",
		lastUpdated: "Last updated:",
	},
	ja: {
		backToHome: "ホームに戻る",
		lastUpdated: "最終更新日:",
	},
};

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
	const language = useUiStore((state) => state.language);
	const t = LEGAL_LAYOUT_COPY[language];

	return (
		<main
			id="main-content"
			tabIndex={-1}
			className="flex min-w-0 flex-1 justify-center overflow-x-clip px-3.5 pt-4 pb-20 outline-none sm:px-6 sm:py-8 lg:px-10 lg:py-10"
		>
			<article className="flex w-full min-w-0 max-w-3xl flex-col gap-5 sm:gap-6">
				<div>
					<Link
						to="/"
						className="inline-flex min-h-10 items-center gap-1.5 rounded-full px-3 text-xs font-semibold text-muted-foreground transition-colors hover:bg-muted hover:text-foreground sm:min-h-9"
					>
						<ArrowLeft aria-hidden="true" className="size-4" />
						<span>{t.backToHome}</span>
					</Link>
				</div>

				<header className="border-b border-border pb-4 sm:pb-5">
					<h1 className="text-xl font-bold tracking-tight sm:text-3xl">
						{title}
					</h1>
					{updatedAt && (
						<p className="mt-2 text-xs text-muted-foreground">
							{t.lastUpdated} {updatedAt}
						</p>
					)}
				</header>

				<div className="space-y-5 text-[13.5px] leading-relaxed text-foreground/90 sm:space-y-6 sm:text-sm">
					{children}
				</div>
			</article>
		</main>
	);
}
