import { Link } from "@tanstack/react-router";
import {
	Check,
	Coffee,
	Database,
	Globe,
	Info,
	ShieldAlert,
} from "lucide-react";
import { useEffect, useId, useRef, useState } from "react";
import { siGithub } from "simple-icons";
import umaLogo from "#/assets/images/umastagram-logo.png";
import type { AppLanguage } from "#/lib/i18n";
import { useUiStore } from "#/stores/use-ui-store";

const DISCLAIMER_STORAGE_KEY = "umastagram-disclaimer-accepted-v1";

const DISCLAIMER_COPY: Record<
	AppLanguage,
	{
		title: string;
		subtitle: string;
		fanTitle: string;
		fanBodyBefore: string;
		fanBodyEmphasis: string;
		fanBodyAfter: string;
		ipTitle: string;
		ipBodyBefore: string;
		ipBodyAfter: string;
		mockTitle: string;
		mockBodyBefore: string;
		mockBodyEmphasis: string;
		mockBodyAfter: string;
		cta: string;
	}
> = {
	id: {
		title: "Selamat datang di Umastagram",
		subtitle: "Informasi penting sebelum masuk",
		fanTitle: "Fan Project:",
		fanBodyBefore:
			"Aplikasi ini adalah proyek penggemar non-komersial bertema ",
		fanBodyEmphasis: "tidak berafiliasi resmi",
		fanBodyAfter:
			" dengan Cygames, Inc. maupun Instagram / Meta Platforms, Inc.",
		ipTitle: "Hak Cipta & Aset:",
		ipBodyBefore:
			"Seluruh karakter, gambar, video, merek dagang, dan konsep platform asli dikembalikan sepenuhnya kepada pemilik masing-masing (",
		ipBodyAfter: " (kode sumber berlisensi MIT).",
		mockTitle: "Mode Mockup (Tanpa Database):",
		mockBodyBefore: "Seluruh fitur masih berupa demo antarmuka. ",
		mockBodyEmphasis:
			"Tidak ada data yang dikirim atau disimpan ke database server",
		mockBodyAfter: " — perubahan hanya tersimpan lokal di browser ini.",
		cta: "OK, Masuk ke Umastagram",
	},
	en: {
		title: "Welcome to Umastagram",
		subtitle: "Important notice before entering",
		fanTitle: "Fan Project:",
		fanBodyBefore: "This is a non-commercial fan project themed around ",
		fanBodyEmphasis: "not officially affiliated",
		fanBodyAfter: " with Cygames, Inc. or Instagram / Meta Platforms, Inc.",
		ipTitle: "Copyright & Assets:",
		ipBodyBefore:
			"All characters, images, videos, trademarks, and original platform concepts belong strictly to their respective owners (",
		ipBodyAfter: " (MIT-licensed source code).",
		mockTitle: "Mockup Mode (No Database):",
		mockBodyBefore: "All features are UI-only demos. ",
		mockBodyEmphasis: "No data is sent to or stored on any server database",
		mockBodyAfter: " — changes stay local inside this browser.",
		cta: "OK, Enter Umastagram",
	},
	ja: {
		title: "Umastagram へようこそ",
		subtitle: "ご利用前の重要なお知らせ",
		fanTitle: "ファンプロジェクト:",
		fanBodyBefore: "本アプリは ",
		fanBodyEmphasis: "公式とは一切関係ありません",
		fanBodyAfter:
			"（Cygames, Inc. および Instagram / Meta Platforms, Inc. 非公認の非営利ファンメイド作品です）。",
		ipTitle: "著作権・アセット:",
		ipBodyBefore:
			"キャラクター・画像・動画・商標・元プラットフォームのコンセプトはすべて各権利者（",
		ipBodyAfter: "（ソースコードは MIT ライセンス）。",
		mockTitle: "モックアップモード（DBなし）:",
		mockBodyBefore: "すべての機能は UI デモです。",
		mockBodyEmphasis: "サーバーのデータベースへ送信・保存されません",
		mockBodyAfter: "。変更はこのブラウザ内のみに保存されます。",
		cta: "OK、Umastagram へ進む",
	},
};

function hasAcceptedDisclaimer(): boolean {
	if (typeof window === "undefined") {
		return true;
	}
	try {
		return localStorage.getItem(DISCLAIMER_STORAGE_KEY) === "1";
	} catch {
		return false;
	}
}

export function DisclaimerModal() {
	const language = useUiStore((state) => state.language);
	const t = DISCLAIMER_COPY[language];
	const [isOpen, setIsOpen] = useState(false);
	const dialogRef = useRef<HTMLDialogElement>(null);
	const titleId = useId();

	useEffect(() => {
		if (!hasAcceptedDisclaimer()) {
			setIsOpen(true);
		}
	}, []);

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

		const preventEscape = (event: Event) => {
			event.preventDefault();
		};
		dialog.addEventListener("cancel", preventEscape);
		return () => dialog.removeEventListener("cancel", preventEscape);
	}, []);

	function handleAccept() {
		try {
			localStorage.setItem(DISCLAIMER_STORAGE_KEY, "1");
		} catch {
			// Abaikan jika penyimpanan lokal dibatasi browser.
		}
		setIsOpen(false);
	}

	return (
		<dialog
			ref={dialogRef}
			aria-labelledby={titleId}
			className="m-auto max-h-[min(90dvh,42rem)] w-[min(30rem,calc(100vw-1.25rem))] overflow-hidden rounded-2xl border border-border bg-card p-0 text-card-foreground shadow-2xl backdrop:bg-black/75 backdrop:backdrop-blur-xs open:flex open:flex-col sm:w-[min(30rem,calc(100vw-2rem))]"
		>
			{/* Pinned Header */}
			<div className="flex shrink-0 items-center gap-3 border-b border-border px-4 py-3.5 sm:px-6 sm:py-4">
				<span className="flex size-10 shrink-0 items-center justify-center rounded-xl border border-border bg-muted sm:size-11">
					<img
						src={umaLogo}
						alt=""
						width={28}
						height={28}
						className="size-6 object-contain invert sm:size-7 dark:invert-0"
					/>
				</span>
				<div className="min-w-0">
					<h2
						id={titleId}
						className="text-[15px] font-bold tracking-tight leading-snug text-foreground sm:text-lg"
					>
						{t.title}
					</h2>
					<p className="text-xs text-muted-foreground">{t.subtitle}</p>
				</div>
			</div>

			{/* Scrollable Body */}
			<div className="min-h-0 flex-1 space-y-2.5 overflow-y-auto overscroll-contain px-4 py-3.5 text-[12.5px] leading-relaxed text-muted-foreground sm:px-6 sm:py-4 sm:text-[13px]">
				<div className="flex items-start gap-2.5 rounded-xl border border-border bg-muted/40 p-3">
					<Info
						aria-hidden="true"
						className="mt-0.5 size-4 shrink-0 text-blue-600 dark:text-sky-400"
					/>
					<p className="min-w-0">
						<strong className="font-semibold text-foreground">
							{t.fanTitle}
						</strong>{" "}
						{t.fanBodyBefore}
						<em>Umamusume: Pretty Derby</em>{" "}
						{language === "id"
							? "yang terinspirasi oleh "
							: language === "ja"
								? "および "
								: "inspired by "}
						<strong className="font-semibold text-foreground">Instagram</strong>
						{language === "id"
							? ", dan "
							: language === "ja"
								? " — "
								: ", and "}
						<strong className="font-semibold text-foreground">
							{t.fanBodyEmphasis}
						</strong>
						{t.fanBodyAfter}
					</p>
				</div>

				<div className="flex items-start gap-2.5 rounded-xl border border-border bg-muted/40 p-3">
					<ShieldAlert
						aria-hidden="true"
						className="mt-0.5 size-4 shrink-0 text-amber-600 dark:text-amber-400"
					/>
					<p className="min-w-0">
						<strong className="font-semibold text-foreground">
							{t.ipTitle}
						</strong>{" "}
						{t.ipBodyBefore}
						<strong className="font-semibold text-foreground">
							Cygames, Inc.
						</strong>
						,{" "}
						<strong className="font-semibold text-foreground">
							Instagram / Meta Platforms, Inc.
						</strong>
						{language === "id"
							? ", dan kreator terkait). © 2026 "
							: language === "ja"
								? "、各制作者）に帰属します。© 2026 "
								: ", and respective creators). © 2026 "}
						<strong className="font-semibold text-foreground">
							Umastagram, Made By AndraZero121
						</strong>
						{t.ipBodyAfter}
					</p>
				</div>

				<div className="flex items-start gap-2.5 rounded-xl border border-border bg-muted/40 p-3">
					<Database
						aria-hidden="true"
						className="mt-0.5 size-4 shrink-0 text-emerald-600 dark:text-emerald-400"
					/>
					<p className="min-w-0">
						<strong className="font-semibold text-foreground">
							{t.mockTitle}
						</strong>{" "}
						{t.mockBodyBefore}
						<strong className="font-semibold text-foreground">
							{t.mockBodyEmphasis}
						</strong>
						{t.mockBodyAfter}
					</p>
				</div>
			</div>

			{/* Pinned Footer with comfortable mobile tap targets & safe-area padding */}
			<div className="shrink-0 space-y-3 border-t border-border bg-card px-4 pt-3 pb-[max(1rem,env(safe-area-inset-bottom))] sm:px-6 sm:pb-5">
				<div className="flex flex-col gap-2 text-[11px] text-muted-foreground sm:flex-row sm:flex-wrap sm:items-center sm:justify-between">
					<div className="flex flex-wrap items-center gap-x-3 gap-y-0.5">
						<Link
							to="/privacy"
							onClick={handleAccept}
							className="inline-flex min-h-8 items-center hover:text-foreground hover:underline sm:min-h-0"
						>
							Privacy Policy
						</Link>
						<Link
							to="/terms"
							onClick={handleAccept}
							className="inline-flex min-h-8 items-center hover:text-foreground hover:underline sm:min-h-0"
						>
							Terms Of Service
						</Link>
						<Link
							to="/license"
							onClick={handleAccept}
							className="inline-flex min-h-8 items-center hover:text-foreground hover:underline sm:min-h-0"
						>
							LICENSE
						</Link>
					</div>

					<div className="flex items-center gap-1">
						<a
							href="https://github.com/AndraZero121/umastagram"
							target="_blank"
							rel="noopener noreferrer"
							aria-label="GitHub Umastagram"
							className="inline-flex size-10 items-center justify-center rounded-xl transition-colors hover:bg-muted hover:text-foreground sm:size-8 sm:rounded-lg"
						>
							<svg
								aria-hidden="true"
								viewBox="0 0 24 24"
								className="size-4.5 fill-current sm:size-3.5"
							>
								<path d={siGithub.path} />
							</svg>
							<span className="sr-only">GitHub Umastagram</span>
						</a>
						<a
							href="https://andrazero121.my.id"
							target="_blank"
							rel="noopener noreferrer"
							aria-label="Website andrazero121.my.id"
							title="Web"
							className="inline-flex size-10 items-center justify-center rounded-xl transition-colors hover:bg-muted hover:text-foreground sm:size-8 sm:rounded-lg"
						>
							<Globe aria-hidden="true" className="size-4.5 sm:size-3.5" />
						</a>
						<a
							href="https://saweria.co/AndraZero121"
							target="_blank"
							rel="noopener noreferrer"
							aria-label="Support via Saweria"
							title="Support / Saweria"
							className="inline-flex size-10 items-center justify-center rounded-xl transition-colors hover:bg-amber-500/15 hover:text-amber-600 sm:size-8 sm:rounded-lg dark:hover:text-amber-400"
						>
							<Coffee aria-hidden="true" className="size-4.5 sm:size-3.5" />
						</a>
					</div>
				</div>

				<button
					type="button"
					onClick={handleAccept}
					className="inline-flex min-h-11 w-full items-center justify-center gap-2 rounded-full bg-primary px-5 text-sm font-semibold text-primary-foreground transition-opacity hover:opacity-90 sm:min-h-10"
				>
					<Check aria-hidden="true" className="size-4" />
					<span>{t.cta}</span>
				</button>
			</div>
		</dialog>
	);
}
