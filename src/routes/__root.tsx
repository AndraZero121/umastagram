import { TanStackDevtools } from "@tanstack/react-devtools";
import { createRootRoute, Outlet } from "@tanstack/react-router";
import { TanStackRouterDevtoolsPanel } from "@tanstack/react-router-devtools";
import { MotionConfig } from "motion/react";
import { Toaster } from "sonner";
import { AppSidebar } from "#/components/AppSidebar";
import { ChatWidget } from "#/components/ChatWidget";
import { DisclaimerModal } from "#/components/DisclaimerModal";
import { useUiStore } from "#/stores/use-ui-store";

import "../styles.css";

export const Route = createRootRoute({
	component: RootComponent,
});

function RootComponent() {
	const theme = useUiStore((state) => state.theme);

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
