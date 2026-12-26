import { Link, useLocation, useNavigate } from "@tanstack/react-router";
import {
	Bell,
	Bookmark,
	ChevronsUpDown,
	Clapperboard,
	Coffee,
	Compass,
	Globe,
	Heart,
	Home,
	ImagePlus,
	type LucideIcon,
	Menu,
	Moon,
	PanelLeftClose,
	PanelLeftOpen,
	Search,
	Settings,
	Sparkles,
	SquarePlus,
	Sun,
	User,
	X,
} from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import { useCallback, useEffect, useId, useRef, useState } from "react";
import { siGithub } from "simple-icons";
import umaLogo from "#/assets/images/umastagram-logo.png";
import umaWordmark from "#/assets/images/umastagram-wordmark.png";
import { NAV_COPY, type NavCopy } from "#/lib/i18n";
import { cn } from "#/lib/utils";
import {
	type CreateContentType,
	type NavSection,
	useUiStore,
} from "#/stores/use-ui-store";
import { ActivityModal } from "./ActivityModal";
import { CreateNoteModal } from "./CreateNoteModal";
import { CreatePostModal } from "./CreatePostModal";
import { CreateReelsModal } from "./CreateReelsModal";
import { CreateStatusModal } from "./CreateStatusModal";

interface NavItem {
	id: NavSection;
	labelKey: keyof Pick<
		NavCopy,
		"beranda" | "jelajahi" | "reels" | "search" | "likes" | "tersimpan"
	>;
	icon: LucideIcon;
	to: "/" | "/explore" | "/reels" | "/search" | "/likes" | "/saved";
}

const NAV_ITEMS: NavItem[] = [
	{ id: "beranda", labelKey: "beranda", icon: Home, to: "/" },
	{ id: "jelajahi", labelKey: "jelajahi", icon: Compass, to: "/explore" },
	{ id: "reels", labelKey: "reels", icon: Clapperboard, to: "/reels" },
	{ id: "search", labelKey: "search", icon: Search, to: "/search" },
	{ id: "likes", labelKey: "likes", icon: Heart, to: "/likes" },
	{ id: "tersimpan", labelKey: "tersimpan", icon: Bookmark, to: "/saved" },
];

interface BrandMarkProps {
	expanded: boolean;
	isDesktop: boolean;
	onNavigate?: () => void;
}

function BrandMark({ expanded, isDesktop, onNavigate }: BrandMarkProps) {
	return (
		<Link
			to="/"
			onClick={onNavigate}
			aria-label={expanded ? undefined : "Umastagram"}
			className={cn(
				"group relative flex min-h-11 min-w-11 shrink-0 items-center rounded-xl transition-colors hover:bg-sidebar-accent",
				expanded ? "gap-2.5 px-2.5 pr-3" : "justify-center px-0",
			)}
		>
			<img
				src={umaLogo}
				alt={expanded ? "" : "Umastagram"}
				width={28}
				height={28}
				fetchPriority={isDesktop ? "high" : undefined}
				className="size-7 shrink-0 object-contain invert transition-transform duration-200 group-hover:scale-[1.05] dark:invert-0"
			/>
			<span
				aria-hidden={!expanded}
				className={cn(
					"overflow-hidden transition-[max-width,opacity,transform] duration-300 ease-out motion-reduce:transition-none",
					expanded
						? "max-w-[148px] translate-x-0 opacity-100"
						: "pointer-events-none max-w-0 -translate-x-2 opacity-0",
				)}
			>
				<img
					src={umaWordmark}
					alt={expanded ? "Umastagram" : ""}
					width={317}
					height={90}
					fetchPriority="low"
					className="h-7 w-auto max-w-none shrink-0 object-contain dark:invert"
				/>
			</span>
		</Link>
	);
}

interface SidebarNavButtonProps {
	item: NavItem;
	expanded: boolean;
	onSelect?: () => void;
}

function SidebarNavButton({ item, expanded, onSelect }: SidebarNavButtonProps) {
	const setActiveSection = useUiStore((state) => state.setActiveSection);
	const language = useUiStore((state) => state.language);
	const location = useLocation();
	const navigate = useNavigate();
	const Icon = item.icon;
	const label = NAV_COPY[language][item.labelKey];
	const isActive =
		item.to === "/"
			? location.pathname === "/"
			: location.pathname.startsWith(item.to);

	return (
		<button
			type="button"
			aria-label={expanded ? undefined : label}
			aria-current={isActive ? "page" : undefined}
			onClick={() => {
				setActiveSection(item.id);
				if (location.pathname !== item.to) {
					void navigate({ to: item.to });
				}
				onSelect?.();
			}}
			className={cn(
				"group relative flex min-h-11 w-full items-center rounded-xl text-sm font-medium transition-colors",
				expanded ? "gap-3.5 px-3" : "justify-center px-0",
				isActive
					? "bg-sidebar-accent font-semibold text-sidebar-accent-foreground"
					: "text-muted-foreground hover:bg-sidebar-accent/70 hover:text-sidebar-foreground",
			)}
		>
			<Icon
				aria-hidden="true"
				className="size-5 shrink-0 transition-transform duration-200 group-hover:scale-105"
				strokeWidth={isActive ? 2.25 : 1.9}
			/>
			<span
				aria-hidden={!expanded}
				className={cn(
					"overflow-hidden whitespace-nowrap transition-[max-width,opacity,transform] duration-250 ease-out motion-reduce:transition-none",
					expanded
						? "max-w-[160px] translate-x-0 opacity-100"
						: "pointer-events-none max-w-0 -translate-x-1 opacity-0",
				)}
			>
				{label}
			</span>
			{!expanded && (
				<span
					aria-hidden="true"
					className="pointer-events-none absolute left-[calc(100%+0.75rem)] z-40 whitespace-nowrap rounded-lg border border-border bg-popover px-2.5 py-1.5 text-xs font-medium text-popover-foreground opacity-0 shadow-md transition-opacity duration-150 group-hover:opacity-100 group-focus-visible:opacity-100"
				>
					{label}
				</span>
			)}
		</button>
	);
}

interface SidebarNavListProps {
	expanded: boolean;
	onSelect?: () => void;
}

const CREATE_MENU_ITEMS: {
	id: Exclude<CreateContentType, "note">;
	labelKey: keyof Pick<NavCopy, "status" | "post" | "reels">;
	icon: LucideIcon;
}[] = [
	{ id: "status", labelKey: "status", icon: Sparkles },
	{ id: "post", labelKey: "post", icon: ImagePlus },
	{ id: "reels", labelKey: "reels", icon: Clapperboard },
];

function SidebarNavList({ expanded, onSelect }: SidebarNavListProps) {
	const openCreateModal = useUiStore((state) => state.openCreateModal);
	const activeCreateModal = useUiStore((state) => state.activeCreateModal);
	const language = useUiStore((state) => state.language);
	const nav = NAV_COPY[language];

	const [isCreateMenuOpen, setIsCreateMenuOpen] = useState(false);
	const createContainerRef = useRef<HTMLLIElement>(null);
	const createTriggerRef = useRef<HTMLButtonElement>(null);
	const createMenuId = useId();

	useEffect(() => {
		if (!isCreateMenuOpen) return;

		const handlePointerDown = (event: PointerEvent) => {
			if (
				event.target instanceof Node &&
				!createContainerRef.current?.contains(event.target)
			) {
				setIsCreateMenuOpen(false);
			}
		};

		const handleKeyDown = (event: KeyboardEvent) => {
			if (event.key === "Escape") {
				event.preventDefault();
				event.stopPropagation();
				setIsCreateMenuOpen(false);
				createTriggerRef.current?.focus();
			}
		};

		document.addEventListener("pointerdown", handlePointerDown);
		document.addEventListener("keydown", handleKeyDown, true);
		return () => {
			document.removeEventListener("pointerdown", handlePointerDown);
			document.removeEventListener("keydown", handleKeyDown, true);
		};
	}, [isCreateMenuOpen]);

	const isBuatActive = isCreateMenuOpen || activeCreateModal !== null;

	return (
		<nav aria-label="Utama" className="flex-1 px-2.5 py-3">
			<ul className="flex flex-col gap-1.5">
				{NAV_ITEMS.map((item) => (
					<li key={item.id}>
						<SidebarNavButton
							item={item}
							expanded={expanded}
							onSelect={onSelect}
						/>
					</li>
				))}
				<li ref={createContainerRef} className="relative">
					<button
						ref={createTriggerRef}
						type="button"
						aria-label={expanded ? undefined : nav.buat}
						aria-expanded={isCreateMenuOpen}
						aria-controls={createMenuId}
						onClick={() => setIsCreateMenuOpen((prev) => !prev)}
						className={cn(
							"group relative flex min-h-11 w-full items-center rounded-xl text-sm font-semibold transition-colors",
							expanded ? "gap-3.5 px-3" : "justify-center px-0",
							isBuatActive
								? "bg-primary text-primary-foreground"
								: "text-foreground hover:bg-sidebar-accent",
						)}
					>
						<SquarePlus
							aria-hidden="true"
							className="size-5 shrink-0 transition-transform duration-200 group-hover:scale-105"
							strokeWidth={2.1}
						/>
						<span
							aria-hidden={!expanded}
							className={cn(
								"overflow-hidden whitespace-nowrap transition-[max-width,opacity,transform] duration-250 ease-out motion-reduce:transition-none",
								expanded
									? "max-w-[160px] translate-x-0 opacity-100"
									: "pointer-events-none max-w-0 -translate-x-1 opacity-0",
							)}
						>
							{nav.buat}
						</span>
						{!expanded && !isCreateMenuOpen && (
							<span
								aria-hidden="true"
								className="pointer-events-none absolute left-[calc(100%+0.75rem)] z-40 whitespace-nowrap rounded-lg border border-border bg-popover px-2.5 py-1.5 text-xs font-medium text-popover-foreground opacity-0 shadow-md transition-opacity duration-150 group-hover:opacity-100 group-focus-visible:opacity-100"
							>
								{nav.buat}
							</span>
						)}
					</button>

					<AnimatePresence>
						{isCreateMenuOpen && (
							<motion.div
								id={createMenuId}
								initial={{
									opacity: 0,
									y: expanded ? 6 : 0,
									x: expanded ? 0 : -6,
								}}
								animate={{ opacity: 1, y: 0, x: 0 }}
								exit={{
									opacity: 0,
									y: expanded ? 4 : 0,
									x: expanded ? 0 : -4,
								}}
								transition={{ duration: 0.14, ease: "easeOut" }}
								className={cn(
									"z-40 flex flex-col gap-0.5 rounded-2xl border border-border bg-popover p-1.5 text-popover-foreground shadow-lg",
									expanded
										? "absolute top-[calc(100%+0.35rem)] right-0 left-0"
										: "absolute top-0 left-[calc(100%+0.75rem)] w-44",
								)}
							>
								{CREATE_MENU_ITEMS.map((entry) => {
									const Icon = entry.icon;
									return (
										<button
											key={entry.id}
											type="button"
											onClick={() => {
												setIsCreateMenuOpen(false);
												openCreateModal(entry.id);
												onSelect?.();
											}}
											className="flex min-h-11 w-full items-center gap-2.5 rounded-xl px-3 text-left text-sm font-semibold text-popover-foreground transition-colors hover:bg-muted md:min-h-9 md:px-2.5 md:text-xs"
										>
											<Icon
												aria-hidden="true"
												className="size-4 shrink-0 text-muted-foreground"
											/>
											<span>{nav[entry.labelKey]}</span>
										</button>
									);
								})}
							</motion.div>
						)}
					</AnimatePresence>
				</li>
			</ul>
		</nav>
	);
}

interface SidebarProfileMenuProps {
	expanded: boolean;
	onAfterAction?: () => void;
}

function SidebarProfileMenu({
	expanded,
	onAfterAction,
}: SidebarProfileMenuProps) {
	const setActiveSection = useUiStore((state) => state.setActiveSection);
	const theme = useUiStore((state) => state.theme);
	const toggleTheme = useUiStore((state) => state.toggleTheme);
	const language = useUiStore((state) => state.language);
	const currentUser = useUiStore((state) => state.currentUser);
	const location = useLocation();
	const navigate = useNavigate();

	const [isOpen, setIsOpen] = useState(false);
	const containerRef = useRef<HTMLDivElement>(null);
	const triggerRef = useRef<HTMLButtonElement>(null);
	const panelId = useId();
	const nav = NAV_COPY[language];

	const themeLabel = theme === "dark" ? nav.lightMode : nav.darkMode;
	const isProfileActive =
		location.pathname === "/profile" ||
		location.pathname === "/profile/torena-san";
	const isSettingsActive = location.pathname === "/settings";

	useEffect(() => {
		if (!isOpen) return;

		const handlePointerDown = (event: PointerEvent) => {
			if (
				event.target instanceof Node &&
				!containerRef.current?.contains(event.target)
			) {
				setIsOpen(false);
			}
		};

		const handleKeyDown = (event: KeyboardEvent) => {
			if (event.key === "Escape") {
				event.preventDefault();
				event.stopPropagation();
				setIsOpen(false);
				triggerRef.current?.focus();
			}
		};

		document.addEventListener("pointerdown", handlePointerDown);
		document.addEventListener("keydown", handleKeyDown, true);

		return () => {
			document.removeEventListener("pointerdown", handlePointerDown);
			document.removeEventListener("keydown", handleKeyDown, true);
		};
	}, [isOpen]);

	const handleNavigateSection = (section: "profil" | "settings") => {
		setActiveSection(section);
		if (section === "profil") {
			void navigate({ to: "/profile" });
		} else {
			void navigate({ to: "/settings" });
		}
		setIsOpen(false);
		onAfterAction?.();
	};

	return (
		<div className="border-t border-sidebar-border px-2.5 py-3">
			<div ref={containerRef} className="relative">
				<AnimatePresence>
					{isOpen && (
						<motion.div
							id={panelId}
							initial={{
								opacity: 0,
								y: expanded ? 6 : 0,
								x: expanded ? 0 : -6,
							}}
							animate={{ opacity: 1, y: 0, x: 0 }}
							exit={{ opacity: 0, y: expanded ? 4 : 0, x: expanded ? 0 : -4 }}
							transition={{ duration: 0.16, ease: "easeOut" }}
							className={cn(
								"z-40 overflow-hidden rounded-2xl border border-border bg-popover text-popover-foreground shadow-lg",
								expanded
									? "absolute right-0 bottom-[calc(100%+0.5rem)] left-0"
									: "absolute bottom-0 left-[calc(100%+0.75rem)] w-56",
							)}
						>
							<div className="flex items-center gap-2.5 border-b border-border px-3 py-2.5">
								<span className="flex size-9 shrink-0 overflow-hidden rounded-full border border-border bg-muted">
									<img
										src={currentUser.avatarSrc}
										alt=""
										width={36}
										height={36}
										fetchPriority="low"
										className={cn(
											"size-full object-cover",
											currentUser.avatarPosition,
										)}
									/>
								</span>
								<div className="min-w-0">
									<p className="truncate text-sm font-semibold leading-tight">
										{currentUser.displayName}
									</p>
									<p className="truncate text-xs text-muted-foreground">
										@{currentUser.handle}
									</p>
								</div>
							</div>

							<div className="flex flex-col gap-0.5 p-1.5">
								<button
									type="button"
									aria-current={isProfileActive ? "page" : undefined}
									onClick={() => handleNavigateSection("profil")}
									className={cn(
										"flex min-h-10 w-full items-center gap-3 rounded-xl px-2.5 text-sm font-medium transition-colors",
										isProfileActive
											? "bg-accent font-semibold text-accent-foreground"
											: "text-popover-foreground hover:bg-muted",
									)}
								>
									<User aria-hidden="true" className="size-4 shrink-0" />
									<span>{nav.profil}</span>
								</button>

								<button
									type="button"
									onClick={toggleTheme}
									className="flex min-h-10 w-full items-center gap-3 rounded-xl px-2.5 text-sm font-medium text-popover-foreground transition-colors hover:bg-muted"
								>
									{theme === "dark" ? (
										<Sun aria-hidden="true" className="size-4 shrink-0" />
									) : (
										<Moon aria-hidden="true" className="size-4 shrink-0" />
									)}
									<span>{themeLabel}</span>
								</button>

								<button
									type="button"
									aria-current={isSettingsActive ? "page" : undefined}
									onClick={() => handleNavigateSection("settings")}
									className={cn(
										"flex min-h-10 w-full items-center gap-3 rounded-xl px-2.5 text-sm font-medium transition-colors",
										isSettingsActive
											? "bg-accent font-semibold text-accent-foreground"
											: "text-popover-foreground hover:bg-muted",
									)}
								>
									<Settings aria-hidden="true" className="size-4 shrink-0" />
									<span>{nav.settings}</span>
								</button>
							</div>
						</motion.div>
					)}
				</AnimatePresence>

				<button
					ref={triggerRef}
					type="button"
					onClick={() => setIsOpen((prev) => !prev)}
					aria-expanded={isOpen}
					aria-controls={panelId}
					aria-label={expanded ? undefined : currentUser.displayName}
					className={cn(
						"group relative flex min-h-11 w-full items-center rounded-xl transition-colors",
						expanded ? "gap-3 px-2.5 py-1.5" : "justify-center p-0",
						isOpen || isProfileActive || isSettingsActive
							? "bg-sidebar-accent text-sidebar-accent-foreground"
							: "text-sidebar-foreground hover:bg-sidebar-accent/70",
					)}
				>
					<span className="flex size-9 shrink-0 overflow-hidden rounded-full border border-sidebar-border bg-muted">
						<img
							src={currentUser.avatarSrc}
							alt=""
							width={36}
							height={36}
							className={cn(
								"size-full object-cover",
								currentUser.avatarPosition,
							)}
						/>
					</span>

					<span
						aria-hidden={!expanded}
						className={cn(
							"flex min-w-0 flex-1 items-center justify-between gap-2 overflow-hidden transition-[max-width,opacity,transform] duration-250 ease-out motion-reduce:transition-none",
							expanded
								? "max-w-[180px] translate-x-0 opacity-100"
								: "pointer-events-none max-w-0 -translate-x-1 opacity-0",
						)}
					>
						<span className="min-w-0 text-left">
							<span className="block truncate text-sm font-semibold leading-tight">
								{currentUser.displayName}
							</span>
							<span className="block truncate text-xs text-muted-foreground leading-tight">
								@{currentUser.handle}
							</span>
						</span>
						<ChevronsUpDown
							aria-hidden="true"
							className="size-4 shrink-0 text-muted-foreground"
						/>
					</span>

					{!expanded && !isOpen && (
						<span
							aria-hidden="true"
							className="pointer-events-none absolute left-[calc(100%+0.75rem)] z-40 whitespace-nowrap rounded-lg border border-border bg-popover px-2.5 py-1.5 text-xs font-medium text-popover-foreground opacity-0 shadow-md transition-opacity duration-150 group-hover:opacity-100 group-focus-visible:opacity-100"
						>
							{currentUser.displayName}
						</span>
					)}
				</button>
			</div>
		</div>
	);
}

export function AppSidebar() {
	const isSidebarOpen = useUiStore((state) => state.isSidebarOpen);
	const toggleSidebar = useUiStore((state) => state.toggleSidebar);
	const setActiveSection = useUiStore((state) => state.setActiveSection);
	const openCreateModal = useUiStore((state) => state.openCreateModal);
	const language = useUiStore((state) => state.language);
	const currentUser = useUiStore((state) => state.currentUser);
	const activities = useUiStore((state) => state.activities);
	const location = useLocation();
	const nav = NAV_COPY[language];

	const dialogRef = useRef<HTMLDialogElement>(null);
	const scrollerRef = useRef<HTMLDivElement>(null);
	const sheetRef = useRef<HTMLElement>(null);
	const closeBtnRef = useRef<HTMLButtonElement>(null);
	const mobileCreateRef = useRef<HTMLDivElement>(null);
	const mobileCreateMenuId = useId();
	const [isMobileDrawerOpen, setIsMobileDrawerOpen] = useState(false);
	const [isActivityOpen, setIsActivityOpen] = useState(false);
	const [isMobileCreateOpen, setIsMobileCreateOpen] = useState(false);

	const unreadActivityCount = activities.filter((item) => item.unread).length;

	useEffect(() => {
		if (!isMobileCreateOpen) return;

		const handlePointerDown = (event: PointerEvent) => {
			if (
				event.target instanceof Node &&
				!mobileCreateRef.current?.contains(event.target)
			) {
				setIsMobileCreateOpen(false);
			}
		};

		const handleKeyDown = (event: KeyboardEvent) => {
			if (event.key === "Escape") {
				setIsMobileCreateOpen(false);
			}
		};

		document.addEventListener("pointerdown", handlePointerDown);
		document.addEventListener("keydown", handleKeyDown);
		return () => {
			document.removeEventListener("pointerdown", handlePointerDown);
			document.removeEventListener("keydown", handleKeyDown);
		};
	}, [isMobileCreateOpen]);

	const closeMobileDrawer = useCallback(() => {
		const scroller = scrollerRef.current;
		if (!scroller) return;
		scroller.scrollTo({ left: scroller.offsetWidth, behavior: "auto" });
	}, []);

	const openMobileDrawer = useCallback(async () => {
		const dialog = dialogRef.current;
		const scroller = scrollerRef.current;
		if (!dialog || !scroller) return;

		if (!dialog.open) {
			dialog.showModal();
		}

		if (
			typeof CSS !== "undefined" &&
			!CSS.supports("scroll-initial-target", "nearest")
		) {
			scroller.scrollTo({ left: scroller.offsetWidth, behavior: "instant" });
			await new Promise<void>((resolve) => {
				requestAnimationFrame(() => requestAnimationFrame(() => resolve()));
			});
		}

		closeBtnRef.current?.focus({ preventScroll: true });
		scroller.scrollTo({ left: 0, behavior: "auto" });
	}, []);

	useEffect(() => {
		const dialog = dialogRef.current;
		const scroller = scrollerRef.current;
		const sheet = sheetRef.current;
		if (!dialog || !scroller || !sheet) return;

		const visibleThreshold = Math.min(0.05, 1 / Math.max(window.innerWidth, 1));

		const observer = new IntersectionObserver(
			(entries) => {
				const entry = entries.at(-1);
				if (!entry) return;

				if (entry.intersectionRatio < visibleThreshold) {
					if (dialog.open) {
						dialog.close();
					}
					setIsMobileDrawerOpen(false);
				}
				if (entry.intersectionRatio >= 0.99) {
					setIsMobileDrawerOpen(true);
				}
			},
			{ root: dialog, threshold: [visibleThreshold, 1] },
		);
		observer.observe(sheet);

		const handleBackdropScroll = () => {
			if (sheet.offsetWidth <= 0) return;
			const ratio = Math.max(
				0,
				Math.min(1, 1 - scroller.scrollLeft / sheet.offsetWidth),
			);
			dialog.style.setProperty("--drawer-backdrop", String(ratio));
		};

		const supportsScrollTimeline =
			typeof CSS !== "undefined" &&
			CSS.supports("animation-timeline: scroll()");
		if (!supportsScrollTimeline) {
			scroller.addEventListener("scroll", handleBackdropScroll, {
				passive: true,
			});
		}

		const handleDialogClick = (event: MouseEvent) => {
			if (event.target instanceof Node && !sheet.contains(event.target)) {
				closeMobileDrawer();
			}
		};

		const handleDialogCancel = (event: Event) => {
			if (event.cancelable) {
				event.preventDefault();
				closeMobileDrawer();
			}
		};

		const handleDialogClose = () => {
			setIsMobileDrawerOpen(false);
		};

		dialog.addEventListener("click", handleDialogClick);
		dialog.addEventListener("cancel", handleDialogCancel);
		dialog.addEventListener("close", handleDialogClose);

		return () => {
			observer.disconnect();
			if (!supportsScrollTimeline) {
				scroller.removeEventListener("scroll", handleBackdropScroll);
			}
			dialog.removeEventListener("click", handleDialogClick);
			dialog.removeEventListener("cancel", handleDialogCancel);
			dialog.removeEventListener("close", handleDialogClose);
		};
	}, [closeMobileDrawer]);

	return (
		<>
			{/* Mobile compact header: menu + logo + quick Search & Aktivitas */}
			<header className="sticky top-0 z-30 flex h-[60px] items-center justify-between border-b border-border bg-sidebar/92 px-2.5 backdrop-blur-md md:hidden">
				<div className="flex items-center gap-1.5">
					<button
						type="button"
						onClick={openMobileDrawer}
						aria-label="Buka menu navigasi"
						aria-expanded={isMobileDrawerOpen}
						aria-controls="umastagram-mobile-drawer"
						className="inline-flex min-h-11 min-w-11 items-center justify-center rounded-xl text-foreground transition-colors hover:bg-sidebar-accent"
					>
						<Menu aria-hidden="true" className="size-5.5" />
					</button>
					<BrandMark
						expanded={false}
						isDesktop={false}
						onNavigate={() => setActiveSection("beranda")}
					/>
				</div>

				<div className="flex items-center gap-1">
					<Link
						to="/search"
						aria-label="Cari di Umastagram"
						onClick={() => setActiveSection("search")}
						className={cn(
							"inline-flex min-h-11 min-w-11 items-center justify-center rounded-xl transition-colors hover:bg-sidebar-accent",
							location.pathname.startsWith("/search")
								? "bg-sidebar-accent text-foreground"
								: "text-muted-foreground",
						)}
					>
						<Search aria-hidden="true" className="size-5.5" />
					</Link>

					<button
						type="button"
						onClick={() => setIsActivityOpen(true)}
						aria-label={
							unreadActivityCount > 0
								? `Buka aktivitas, ${unreadActivityCount} belum dibaca`
								: "Buka aktivitas"
						}
						className="relative inline-flex min-h-11 min-w-11 items-center justify-center rounded-xl text-foreground transition-colors hover:bg-sidebar-accent"
					>
						<Bell aria-hidden="true" className="size-5.5" />
						{unreadActivityCount > 0 && (
							<span className="absolute top-1.5 right-1.5 flex min-w-4 items-center justify-center rounded-full bg-[#c13584] px-1 text-[9px] font-bold leading-4 text-white tabular-nums">
								{unreadActivityCount > 9 ? "9+" : unreadActivityCount}
							</span>
						)}
					</button>
				</div>
			</header>

			{/* Mobile bottom navigation bar */}
			<nav
				aria-label="Navigasi bawah mobile"
				className="fixed inset-x-0 bottom-0 z-30 flex h-[calc(4rem+env(safe-area-inset-bottom))] items-center justify-around border-t border-border bg-sidebar/95 px-1.5 pb-[env(safe-area-inset-bottom)] backdrop-blur-md md:hidden"
			>
				<Link
					to="/"
					aria-label="Beranda"
					aria-current={location.pathname === "/" ? "page" : undefined}
					onClick={() => setActiveSection("beranda")}
					className={cn(
						"inline-flex min-h-12 min-w-12 items-center justify-center rounded-xl transition-colors",
						location.pathname === "/"
							? "text-foreground"
							: "text-muted-foreground hover:text-foreground",
					)}
				>
					<Home
						aria-hidden="true"
						className="size-6"
						strokeWidth={location.pathname === "/" ? 2.4 : 1.9}
					/>
				</Link>

				<Link
					to="/explore"
					aria-label="Jelajahi"
					aria-current={
						location.pathname.startsWith("/explore") ? "page" : undefined
					}
					onClick={() => setActiveSection("jelajahi")}
					className={cn(
						"inline-flex min-h-12 min-w-12 items-center justify-center rounded-xl transition-colors",
						location.pathname.startsWith("/explore")
							? "text-foreground"
							: "text-muted-foreground hover:text-foreground",
					)}
				>
					<Compass
						aria-hidden="true"
						className="size-6"
						strokeWidth={location.pathname.startsWith("/explore") ? 2.4 : 1.9}
					/>
				</Link>

				<div ref={mobileCreateRef} className="relative">
					<button
						type="button"
						aria-label="Buat konten"
						aria-expanded={isMobileCreateOpen}
						aria-controls={mobileCreateMenuId}
						onClick={() => setIsMobileCreateOpen((prev) => !prev)}
						className={cn(
							"inline-flex min-h-12 min-w-12 items-center justify-center rounded-xl transition-colors",
							isMobileCreateOpen
								? "bg-sidebar-accent text-foreground"
								: "text-muted-foreground hover:text-foreground",
						)}
					>
						<SquarePlus
							aria-hidden="true"
							className="size-6"
							strokeWidth={isMobileCreateOpen ? 2.4 : 1.9}
						/>
					</button>

					<AnimatePresence>
						{isMobileCreateOpen && (
							<motion.div
								id={mobileCreateMenuId}
								initial={{ opacity: 0, y: 8, scale: 0.96 }}
								animate={{ opacity: 1, y: 0, scale: 1 }}
								exit={{ opacity: 0, y: 6, scale: 0.96 }}
								transition={{ duration: 0.14, ease: "easeOut" }}
								className="absolute bottom-[calc(100%+0.75rem)] left-1/2 z-40 w-52 -translate-x-1/2 rounded-2xl border border-border bg-popover p-2 text-popover-foreground shadow-xl"
							>
								{CREATE_MENU_ITEMS.map((item) => {
									const ItemIcon = item.icon;
									return (
										<button
											key={item.id}
											type="button"
											onClick={() => {
												setIsMobileCreateOpen(false);
												openCreateModal(item.id);
											}}
											className="flex min-h-12 w-full items-center gap-3 rounded-xl px-3.5 text-left text-sm font-semibold text-foreground transition-colors hover:bg-muted"
										>
											<ItemIcon
												aria-hidden="true"
												className="size-4.5 shrink-0 text-muted-foreground"
											/>
											<span>{nav[item.labelKey]}</span>
										</button>
									);
								})}
							</motion.div>
						)}
					</AnimatePresence>
				</div>

				<Link
					to="/reels"
					aria-label="UmaReels"
					aria-current={
						location.pathname.startsWith("/reels") ? "page" : undefined
					}
					onClick={() => setActiveSection("reels")}
					className={cn(
						"inline-flex min-h-12 min-w-12 items-center justify-center rounded-xl transition-colors",
						location.pathname.startsWith("/reels")
							? "text-foreground"
							: "text-muted-foreground hover:text-foreground",
					)}
				>
					<Clapperboard
						aria-hidden="true"
						className="size-6"
						strokeWidth={location.pathname.startsWith("/reels") ? 2.4 : 1.9}
					/>
				</Link>

				<Link
					to="/profile"
					aria-label="Profil"
					aria-current={location.pathname === "/profile" ? "page" : undefined}
					onClick={() => setActiveSection("profil")}
					className="inline-flex min-h-12 min-w-12 items-center justify-center rounded-xl transition-opacity hover:opacity-85"
				>
					<span
						className={cn(
							"flex size-8 overflow-hidden rounded-full border bg-white/90",
							location.pathname === "/profile"
								? "border-foreground ring-2 ring-foreground/20"
								: "border-border",
						)}
					>
						<img
							src={currentUser.avatarSrc}
							alt=""
							width={32}
							height={32}
							className={cn(
								"size-full object-cover",
								currentUser.avatarPosition,
							)}
						/>
					</span>
				</Link>
			</nav>

			{/* Mobile modal swipe drawer */}
			<dialog
				ref={dialogRef}
				id="umastagram-mobile-drawer"
				aria-label="Menu navigasi Umastagram"
				className="uma-drawer md:hidden"
			>
				<div ref={scrollerRef} className="uma-drawer-scroller">
					<aside ref={sheetRef} className="uma-drawer-sheet">
						<div className="flex items-center justify-between border-b border-sidebar-border px-3 py-3">
							<BrandMark
								expanded
								isDesktop={false}
								onNavigate={() => {
									setActiveSection("beranda");
									closeMobileDrawer();
								}}
							/>
							<button
								ref={closeBtnRef}
								type="button"
								onClick={closeMobileDrawer}
								aria-label="Tutup menu navigasi"
								className="inline-flex min-h-11 min-w-11 shrink-0 items-center justify-center rounded-xl text-muted-foreground transition-colors hover:bg-sidebar-accent hover:text-sidebar-foreground"
							>
								<X aria-hidden="true" className="size-5" />
							</button>
						</div>

						<SidebarNavList expanded onSelect={closeMobileDrawer} />

						<footer className="mt-auto flex flex-col gap-2 border-t border-sidebar-border px-4 py-3 text-[11px] text-muted-foreground">
							<nav
								aria-label="Informasi legal"
								className="flex flex-wrap items-center gap-x-3 gap-y-0.5"
							>
								<Link
									to="/privacy"
									onClick={closeMobileDrawer}
									className="inline-flex min-h-8 items-center whitespace-nowrap transition-colors hover:text-sidebar-foreground hover:underline"
								>
									Privacy Policy
								</Link>
								<Link
									to="/terms"
									onClick={closeMobileDrawer}
									className="inline-flex min-h-8 items-center whitespace-nowrap transition-colors hover:text-sidebar-foreground hover:underline"
								>
									Terms Of Service
								</Link>
								<Link
									to="/license"
									onClick={closeMobileDrawer}
									className="inline-flex min-h-8 items-center whitespace-nowrap transition-colors hover:text-sidebar-foreground hover:underline"
								>
									LICENSE
								</Link>
							</nav>

							<div className="flex items-center justify-between gap-2">
								<div className="flex items-center gap-1">
									<a
										href="https://github.com/AndraZero121/umastagram"
										target="_blank"
										rel="noopener noreferrer"
										aria-label="GitHub AndraZero121/umastagram"
										className="inline-flex size-10 items-center justify-center rounded-xl text-muted-foreground transition-colors hover:bg-sidebar-accent hover:text-sidebar-foreground"
									>
										<svg
											aria-hidden="true"
											viewBox="0 0 24 24"
											className="size-5 fill-current"
										>
											<path d={siGithub.path} />
										</svg>
										<span className="sr-only">
											GitHub AndraZero121/umastagram
										</span>
									</a>
									<a
										href="https://andrazero121.my.id"
										target="_blank"
										rel="noopener noreferrer"
										aria-label="Web andrazero121.my.id"
										title="Web"
										className="inline-flex size-10 items-center justify-center rounded-xl text-muted-foreground transition-colors hover:bg-sidebar-accent hover:text-sidebar-foreground"
									>
										<Globe aria-hidden="true" className="size-5" />
									</a>
									<a
										href="https://saweria.co/AndraZero121"
										target="_blank"
										rel="noopener noreferrer"
										aria-label="Support via Saweria"
										title="Support / Saweria"
										className="inline-flex size-10 items-center justify-center rounded-xl text-muted-foreground transition-colors hover:bg-amber-500/15 hover:text-amber-600 dark:hover:text-amber-400"
									>
										<Coffee aria-hidden="true" className="size-5" />
									</a>
								</div>

								<p className="text-right text-[10px] leading-tight text-muted-foreground/80">
									© 2026 Umastagram
									<br />
									Made By AndraZero121
								</p>
							</div>
						</footer>

						<SidebarProfileMenu expanded onAfterAction={closeMobileDrawer} />
					</aside>
				</div>
			</dialog>

			{/* Desktop collapsible rail sidebar (collapsed by default: horseshoe logo only) */}
			<aside
				id="umastagram-sidebar"
				data-expanded={isSidebarOpen}
				className={cn(
					"sticky top-0 z-20 hidden h-dvh shrink-0 flex-col border-r border-sidebar-border bg-sidebar transition-[width] duration-300 ease-out motion-reduce:transition-none md:flex",
					isSidebarOpen ? "w-[252px]" : "w-[72px]",
				)}
			>
				<div
					className={cn(
						"flex border-b border-sidebar-border px-2.5 py-3 transition-all duration-300",
						isSidebarOpen
							? "flex-row items-center justify-between gap-2"
							: "flex-col items-center gap-2",
					)}
				>
					<BrandMark
						expanded={isSidebarOpen}
						isDesktop
						onNavigate={() => setActiveSection("beranda")}
					/>
					<button
						type="button"
						onClick={toggleSidebar}
						aria-expanded={isSidebarOpen}
						aria-controls="umastagram-sidebar"
						aria-label={isSidebarOpen ? nav.closeSidebar : nav.openSidebar}
						className="group relative inline-flex min-h-11 min-w-11 shrink-0 items-center justify-center rounded-xl text-muted-foreground transition-colors hover:bg-sidebar-accent hover:text-sidebar-foreground"
					>
						{isSidebarOpen ? (
							<PanelLeftClose aria-hidden="true" className="size-5" />
						) : (
							<PanelLeftOpen aria-hidden="true" className="size-5" />
						)}
						{!isSidebarOpen && (
							<span
								aria-hidden="true"
								className="pointer-events-none absolute left-[calc(100%+0.75rem)] z-40 whitespace-nowrap rounded-lg border border-border bg-popover px-2.5 py-1.5 text-xs font-medium text-popover-foreground opacity-0 shadow-md transition-opacity duration-150 group-hover:opacity-100 group-focus-visible:opacity-100"
							>
								{nav.openSidebar}
							</span>
						)}
					</button>
				</div>

				<SidebarNavList expanded={isSidebarOpen} />
				<SidebarProfileMenu expanded={isSidebarOpen} />
			</aside>

			<CreatePostModal />
			<CreateReelsModal />
			<CreateStatusModal />
			<CreateNoteModal />
			<ActivityModal
				open={isActivityOpen}
				onClose={() => setIsActivityOpen(false)}
			/>
		</>
	);
}
