import { TanStackDevtools } from "@tanstack/react-devtools";
import { createRootRoute, Outlet } from "@tanstack/react-router";
import { TanStackRouterDevtoolsPanel } from "@tanstack/react-router-devtools";
import { MotionConfig } from "motion/react";
import { useEffect } from "react";
import { Toaster } from "sonner";
import { AppSidebar } from "#/components/AppSidebar";
import { ChatWidget } from "#/components/ChatWidget";
import { DisclaimerModal } from "#/components/DisclaimerModal";
import { detectLanguageByIp, hasSavedLanguage } from "#/lib/i18n";
import { type ThemeMode, useUiStore } from "#/stores/use-ui-store";

import "../styles.css";

export const Route = createRootRoute({
	component: RootComponent,
});

function RootComponent() {
	const theme = useUiStore((state) => state.theme);

	useEffect(() => {
		if (
			typeof window === "undefined" ||
			typeof window.matchMedia !== "function"
		) {
			return;
		}
		const media = window.matchMedia("(prefers-color-scheme: dark)");
		const syncSystemTheme = (isDark: boolean) => {
			try {
				if (localStorage.getItem("umastagram-theme")) return;
			} catch {
				// Abaikan jika penyimpanan lokal dibatasi browser.
			}
			const nextTheme: ThemeMode = isDark ? "dark" : "light";
			document.documentElement.classList.toggle("dark", isDark);
			useUiStore.setState({ theme: nextTheme });
		};
		syncSystemTheme(media.matches);
		const handleChange = (event: MediaQueryListEvent) => {
			syncSystemTheme(event.matches);
		};
		media.addEventListener("change", handleChange);
		return () => media.removeEventListener("change", handleChange);
	}, []);

	useEffect(() => {
		if (hasSavedLanguage()) return;
		let cancelled = false;
		void detectLanguageByIp().then((detected) => {
			if (cancelled || hasSavedLanguage()) return;
			document.documentElement.lang = detected;
			useUiStore.setState({ language: detected });
		});
		return () => {
			cancelled = true;
		};
	}, []);

	return (
		<MotionConfig reducedMotion="user">
			<a
				href="#main-content"
				className="visually-hidden fixed top-3 left-3 z-50 rounded-xl bg-primary px-4 py-2 text-sm font-semibold text-primary-foreground shadow-lg"
			>
				Lewati ke konten utama
			</a>

			<div className="uma-ambient-canvas flex min-h-dvh w-full max-w-full flex-col overflow-x-clip md:flex-row">
				<AppSidebar />
				<div className="flex min-w-0 flex-1 flex-col overflow-x-clip pb-16 md:pb-0">
					<Outlet />
				</div>
			</div>

			<ChatWidget />
			<DisclaimerModal />
			<Toaster position="top-center" richColors theme={theme} />

			<TanStackDevtools
				config={{
					position: "top-right",
				}}
				plugins={[
					{
						name: "TanStack Router",
						render: <TanStackRouterDevtoolsPanel />,
					},
				]}
			/>
		</MotionConfig>
	);
}
