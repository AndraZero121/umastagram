import type { AppLanguage } from "#/lib/i18n";
import { cn } from "#/lib/utils";

interface LanguageFlagProps {
	language: AppLanguage;
	className?: string;
}

export function LanguageFlag({ language, className }: LanguageFlagProps) {
	if (language === "id") {
		return (
			<svg
				aria-hidden="true"
				viewBox="0 0 24 16"
				className={cn(
					"h-4 w-6 shrink-0 rounded-[3px] border border-black/15 object-cover shadow-2xs dark:border-white/20",
					className,
				)}
			>
				<rect width="24" height="8" fill="#CE1126" />
				<rect y="8" width="24" height="8" fill="#FFFFFF" />
			</svg>
		);
	}

	if (language === "ja") {
		return (
			<svg
				aria-hidden="true"
				viewBox="0 0 24 16"
				className={cn(
					"h-4 w-6 shrink-0 rounded-[3px] border border-black/15 object-cover shadow-2xs dark:border-white/20",
					className,
				)}
			>
				<rect width="24" height="16" fill="#FFFFFF" />
				<circle cx="12" cy="8" r="4.6" fill="#BC002D" />
			</svg>
		);
	}

	// English (United Kingdom Union Jack)
	return (
		<svg
			aria-hidden="true"
			viewBox="0 0 24 16"
			className={cn(
				"h-4 w-6 shrink-0 rounded-[3px] border border-black/15 object-cover shadow-2xs dark:border-white/20",
				className,
			)}
		>
			<rect width="24" height="16" fill="#012169" />
			<path d="M0 0L24 16M24 0L0 16" stroke="#FFFFFF" strokeWidth="3.2" />
			<path d="M0 0L24 16M24 0L0 16" stroke="#C8102E" strokeWidth="1.6" />
			<path d="M12 0V16M0 8H24" stroke="#FFFFFF" strokeWidth="5.2" />
			<path d="M12 0V16M0 8H24" stroke="#C8102E" strokeWidth="3" />
		</svg>
	);
}
