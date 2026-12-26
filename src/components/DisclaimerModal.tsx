import { Link } from "@tanstack/react-router";
import { Check, Database, Globe, Info, ShieldAlert } from "lucide-react";
import { useEffect, useId, useRef, useState } from "react";
import { siGithub } from "simple-icons";
import umaLogo from "#/assets/images/umastagram-logo.png";

const DISCLAIMER_STORAGE_KEY = "umastagram-disclaimer-accepted-v1";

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
			className="m-auto w-[min(30rem,calc(100vw-2rem))] overflow-hidden rounded-2xl border border-border bg-card p-0 text-card-foreground shadow-2xl backdrop:bg-black/75 backdrop:backdrop-blur-xs open:flex open:flex-col"
		>
			<div className="space-y-4 p-5 sm:p-6">
				<div className="flex items-center gap-3">
					<span className="flex size-11 shrink-0 items-center justify-center rounded-xl border border-border bg-muted">
						<img
							src={umaLogo}
							alt=""
							width={28}
							height={28}
							className="size-7 object-contain invert dark:invert-0"
						/>
					</span>
					<div className="min-w-0">
						<h2
							id={titleId}
							className="text-base font-bold tracking-tight text-foreground sm:text-lg"
						>
							Selamat datang di Umastagram
						</h2>
						<p className="text-xs text-muted-foreground">
							Informasi penting sebelum masuk
						</p>
					</div>
				</div>

				<div className="space-y-2.5 text-xs leading-relaxed text-muted-foreground sm:text-[13px]">
					<div className="flex items-start gap-2.5 rounded-xl border border-border bg-muted/40 p-3">
						<Info
							aria-hidden="true"
							className="mt-0.5 size-4 shrink-0 text-blue-600 dark:text-sky-400"
						/>
						<p>
							<strong className="font-semibold text-foreground">
								Fan Project:
							</strong>{" "}
							Aplikasi ini adalah proyek penggemar non-komersial bertema{" "}
							<em>Umamusume: Pretty Derby</em> yang terinspirasi oleh{" "}
							<strong className="font-semibold text-foreground">
								Instagram
							</strong>
							, dan{" "}
							<strong className="font-semibold text-foreground">
								tidak berafiliasi resmi
							</strong>{" "}
							dengan Cygames, Inc. maupun Instagram / Meta Platforms, Inc.
						</p>
					</div>

					<div className="flex items-start gap-2.5 rounded-xl border border-border bg-muted/40 p-3">
						<ShieldAlert
							aria-hidden="true"
							className="mt-0.5 size-4 shrink-0 text-amber-600 dark:text-amber-400"
						/>
						<p>
							<strong className="font-semibold text-foreground">
								Hak Cipta &amp; Aset:
							</strong>{" "}
							Seluruh karakter, gambar, video, merek dagang, dan konsep platform
							asli dikembalikan sepenuhnya kepada pemilik masing-masing (
							<strong className="font-semibold text-foreground">
								Cygames, Inc.
							</strong>
							,{" "}
							<strong className="font-semibold text-foreground">
								Instagram / Meta Platforms, Inc.
							</strong>
							, dan kreator terkait). © 2026{" "}
							<strong className="font-semibold text-foreground">
								Umastagram, Made By AndraZero121
							</strong>{" "}
							(kode sumber berlisensi MIT).
						</p>
					</div>

					<div className="flex items-start gap-2.5 rounded-xl border border-border bg-muted/40 p-3">
						<Database
							aria-hidden="true"
							className="mt-0.5 size-4 shrink-0 text-emerald-600 dark:text-emerald-400"
						/>
						<p>
							<strong className="font-semibold text-foreground">
								Mode Mockup (Tanpa Database):
							</strong>{" "}
							Seluruh fitur masih berupa demo antarmuka.{" "}
							<strong className="font-semibold text-foreground">
								Tidak ada data yang dikirim atau disimpan ke database server
							</strong>{" "}
							— perubahan hanya tersimpan lokal di browser ini.
						</p>
					</div>
				</div>

				<div className="flex flex-wrap items-center justify-between gap-2 border-t border-border pt-3 text-[11px] text-muted-foreground">
					<div className="flex flex-wrap items-center gap-x-3 gap-y-1">
						<Link
							to="/privacy"
							onClick={handleAccept}
							className="hover:text-foreground hover:underline"
						>
							Privacy Policy
						</Link>
						<Link
							to="/terms"
							onClick={handleAccept}
							className="hover:text-foreground hover:underline"
						>
							Terms Of Service
						</Link>
						<Link
							to="/license"
							onClick={handleAccept}
							className="hover:text-foreground hover:underline"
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
							className="inline-flex size-7 items-center justify-center rounded-lg transition-colors hover:bg-muted hover:text-foreground"
						>
							<svg
								aria-hidden="true"
								viewBox="0 0 24 24"
								className="size-3.5 fill-current"
							>
								<path d={siGithub.path} />
							</svg>
						</a>
						<a
							href="https://andrazero121.my.id"
							target="_blank"
							rel="noopener noreferrer"
							aria-label="Website andrazero121.my.id"
							className="inline-flex size-7 items-center justify-center rounded-lg transition-colors hover:bg-muted hover:text-foreground"
						>
							<Globe aria-hidden="true" className="size-3.5" />
						</a>
					</div>
				</div>

				<button
					type="button"
					onClick={handleAccept}
					className="inline-flex min-h-10 w-full items-center justify-center gap-2 rounded-full bg-primary px-5 text-sm font-semibold text-primary-foreground transition-opacity hover:opacity-90"
				>
					<Check aria-hidden="true" className="size-4" />
					<span>OK, Masuk ke Umastagram</span>
				</button>
			</div>
		</dialog>
	);
}
