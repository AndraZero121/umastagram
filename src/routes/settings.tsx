import { createFileRoute, Link } from "@tanstack/react-router";
import {
	Camera,
	Check,
	ChevronRight,
	ExternalLink,
	Globe,
	Link2,
	Lock,
	Moon,
	PlayCircle,
	RotateCcw,
	Settings,
	Sun,
} from "lucide-react";
import {
	type ChangeEvent,
	type FormEvent,
	useEffect,
	useId,
	useRef,
	useState,
} from "react";
import { siInstagram } from "simple-icons";
import { toast } from "sonner";
import { LanguageFlag } from "#/components/LanguageFlag";
import { LANGUAGE_OPTIONS, SETTINGS_COPY } from "#/lib/i18n";
import { cn } from "#/lib/utils";
import {
	DEFAULT_CURRENT_USER,
	formatInstagramLabel,
	normalizeInstagramUrl,
	normalizeSafeExternalUrl,
	useUiStore,
} from "#/stores/use-ui-store";

export const Route = createFileRoute("/settings")({
	component: SettingsPage,
});

const MAX_DISPLAY_NAME = 40;
const MAX_HANDLE = 28;
const MAX_BIO = 180;
const MAX_BADGE = 24;
const MAX_LINK_LABEL = 32;
const MAX_LINK_URL = 200;
const MAX_AVATAR_BYTES = 1.5 * 1024 * 1024;

function sanitizeHandleInput(raw: string): string {
	return raw
		.toLowerCase()
		.replace(/^@+/, "")
		.replace(/\s+/g, "_")
		.replace(/[^a-z0-9._-]/g, "")
		.slice(0, MAX_HANDLE);
}

function SettingsPage() {
	const theme = useUiStore((state) => state.theme);
	const toggleTheme = useUiStore((state) => state.toggleTheme);
	const language = useUiStore((state) => state.language);
	const setLanguage = useUiStore((state) => state.setLanguage);
	const currentUser = useUiStore((state) => state.currentUser);
	const updateCurrentUser = useUiStore((state) => state.updateCurrentUser);
	const resetMockData = useUiStore((state) => state.resetMockData);
	const t = SETTINGS_COPY[language];

	const [displayName, setDisplayName] = useState(currentUser.displayName);
	const [handle, setHandle] = useState(currentUser.handle);
	const [bio, setBio] = useState(currentUser.bio);
	const [badge, setBadge] = useState(currentUser.badge);
	const [customLinkLabel, setCustomLinkLabel] = useState(
		currentUser.customLinkLabel,
	);
	const [customLinkUrl, setCustomLinkUrl] = useState(currentUser.customLinkUrl);
	const [instagramUrl, setInstagramUrl] = useState(currentUser.instagramUrl);
	const [avatarSrc, setAvatarSrc] = useState(currentUser.avatarSrc);
	const [avatarPosition, setAvatarPosition] = useState(
		currentUser.avatarPosition,
	);

	const fileInputRef = useRef<HTMLInputElement>(null);
	const displayNameId = useId();
	const handleId = useId();
	const badgeId = useId();
	const bioId = useId();
	const customLinkLabelId = useId();
	const customLinkUrlId = useId();
	const instagramUrlId = useId();

	useEffect(() => {
		setDisplayName(currentUser.displayName);
		setHandle(currentUser.handle);
		setBio(currentUser.bio);
		setBadge(currentUser.badge);
		setCustomLinkLabel(currentUser.customLinkLabel);
		setCustomLinkUrl(currentUser.customLinkUrl);
		setInstagramUrl(currentUser.instagramUrl);
		setAvatarSrc(currentUser.avatarSrc);
		setAvatarPosition(currentUser.avatarPosition);
	}, [currentUser]);

	const isDirty =
		displayName !== currentUser.displayName ||
		handle !== currentUser.handle ||
		bio !== currentUser.bio ||
		badge !== currentUser.badge ||
		customLinkLabel !== currentUser.customLinkLabel ||
		customLinkUrl !== currentUser.customLinkUrl ||
		instagramUrl !== currentUser.instagramUrl ||
		avatarSrc !== currentUser.avatarSrc ||
		avatarPosition !== currentUser.avatarPosition;

	const isCustomAvatar = avatarSrc !== DEFAULT_CURRENT_USER.avatarSrc;
	const normalizedInstagramPreview = normalizeInstagramUrl(instagramUrl);

	function handleAvatarChange(event: ChangeEvent<HTMLInputElement>) {
		const file = event.target.files?.[0];
		event.target.value = "";
		if (!file) return;

		if (!file.type.startsWith("image/")) {
			toast.warning(t.toastInvalidImage);
			return;
		}
		if (file.size > MAX_AVATAR_BYTES) {
			toast.warning(t.toastImageTooBig);
			return;
		}

		const reader = new FileReader();
		reader.onload = () => {
			if (typeof reader.result === "string") {
				setAvatarSrc(reader.result);
				setAvatarPosition("object-center");
			}
		};
		reader.onerror = () => {
			toast.error(t.toastReadError);
		};
		reader.readAsDataURL(file);
	}

	function handleResetAvatar() {
		setAvatarSrc(DEFAULT_CURRENT_USER.avatarSrc);
		setAvatarPosition(DEFAULT_CURRENT_USER.avatarPosition);
	}

	function handleCancelEdit() {
		setDisplayName(currentUser.displayName);
		setHandle(currentUser.handle);
		setBio(currentUser.bio);
		setBadge(currentUser.badge);
		setCustomLinkLabel(currentUser.customLinkLabel);
		setCustomLinkUrl(currentUser.customLinkUrl);
		setInstagramUrl(currentUser.instagramUrl);
		setAvatarSrc(currentUser.avatarSrc);
		setAvatarPosition(currentUser.avatarPosition);
	}

	function handleSaveProfile(event: FormEvent<HTMLFormElement>) {
		event.preventDefault();
		const nextName = displayName.trim();
		const nextHandle = sanitizeHandleInput(handle.trim());
		const nextBio = bio.trim();
		const nextBadge = badge.trim();
		const nextCustomLabel = customLinkLabel.trim();
		const rawCustomUrl = customLinkUrl.trim();
		const rawInstagram = instagramUrl.trim();

		if (!nextName) {
			toast.warning(t.toastEmptyName);
			return;
		}
		if (!nextHandle) {
			toast.warning(t.toastEmptyHandle);
			return;
		}

		const nextCustomUrl = rawCustomUrl
			? normalizeSafeExternalUrl(rawCustomUrl)
			: "";
		if (rawCustomUrl && !nextCustomUrl) {
			toast.warning(t.toastInvalidCustomUrl);
			return;
		}

		const nextInstagramUrl = rawInstagram
			? normalizeInstagramUrl(rawInstagram)
			: "";
		if (rawInstagram && !nextInstagramUrl) {
			toast.warning(t.toastInvalidInstagram);
			return;
		}

		updateCurrentUser({
			displayName: nextName,
			handle: nextHandle,
			bio: nextBio,
			badge: nextBadge,
			customLinkLabel: nextCustomUrl ? nextCustomLabel : "",
			customLinkUrl: nextCustomUrl,
			instagramUrl: nextInstagramUrl,
			avatarSrc,
			avatarPosition,
		});
		toast.success(t.toastProfileSaved);
	}

	return (
		<main
			id="main-content"
			tabIndex={-1}
			className="flex min-w-0 flex-1 justify-center overflow-x-clip px-3.5 pt-4 pb-20 outline-none sm:px-6 sm:py-6 lg:px-10 lg:py-8"
		>
			<div className="flex w-full min-w-0 max-w-[680px] flex-col gap-5 sm:gap-6">
				<header className="border-b border-border pb-4 sm:pb-5">
					<h1 className="flex items-center gap-2 text-xl font-bold tracking-tight sm:text-2xl">
						<Settings
							aria-hidden="true"
							className="size-5 shrink-0 sm:size-6"
						/>
						<span>{t.title}</span>
					</h1>
					<p className="mt-1 text-[13px] text-muted-foreground sm:text-sm">
						{t.subtitle}
					</p>
				</header>

				{/* Edit Profile */}
				<section className="rounded-2xl border border-border bg-card p-4 shadow-xs sm:p-5">
					<div className="flex flex-wrap items-center justify-between gap-2">
						<div className="min-w-0">
							<h2 className="text-sm font-semibold text-foreground">
								{t.editProfileTitle}
							</h2>
							<p className="text-xs text-muted-foreground">
								{t.editProfileDesc}
							</p>
						</div>
						<Link
							to="/profile"
							className="inline-flex min-h-9 shrink-0 items-center gap-1.5 rounded-full border border-border bg-muted/60 px-3.5 text-xs font-semibold text-foreground transition-colors hover:bg-muted sm:min-h-8 sm:px-3"
						>
							<span>{t.viewProfile}</span>
							<ExternalLink aria-hidden="true" className="size-3.5" />
						</Link>
					</div>

					<form onSubmit={handleSaveProfile} className="mt-4 space-y-4 sm:mt-5">
						{/* Avatar picker */}
						<div className="flex flex-wrap items-center gap-3.5 rounded-xl border border-border bg-muted/35 p-3 sm:gap-4 sm:p-3.5">
							<span className="flex size-14 shrink-0 overflow-hidden rounded-full border border-border bg-muted sm:size-16">
								<img
									src={avatarSrc}
									alt={displayName || t.photoAlt}
									width={64}
									height={64}
									className={cn("size-full object-cover", avatarPosition)}
								/>
							</span>

							<div className="min-w-0 flex-1 space-y-2">
								<div className="min-w-0">
									<p className="truncate text-sm font-semibold text-foreground">
										{displayName.trim() || currentUser.displayName}
									</p>
									<p className="truncate text-xs text-muted-foreground">
										@{sanitizeHandleInput(handle) || currentUser.handle}
									</p>
								</div>

								<div className="flex flex-wrap items-center gap-2">
									<input
										ref={fileInputRef}
										type="file"
										accept="image/png,image/jpeg,image/webp,image/gif"
										onChange={handleAvatarChange}
										className="sr-only"
									/>
									<button
										type="button"
										onClick={() => fileInputRef.current?.click()}
										className="inline-flex min-h-9 items-center gap-1.5 rounded-full bg-primary px-3.5 text-xs font-semibold text-primary-foreground transition-opacity hover:opacity-90 sm:min-h-8"
									>
										<Camera aria-hidden="true" className="size-3.5" />
										<span>{t.changePhoto}</span>
									</button>

									{isCustomAvatar && (
										<button
											type="button"
											onClick={handleResetAvatar}
											className="inline-flex min-h-9 items-center gap-1.5 rounded-full border border-border bg-card px-3.5 text-xs font-semibold text-foreground transition-colors hover:bg-muted sm:min-h-8 sm:px-3"
										>
											<RotateCcw aria-hidden="true" className="size-3.5" />
											<span>{t.resetPhoto}</span>
										</button>
									)}
								</div>
							</div>
						</div>

						{/* Display name + Handle */}
						<div className="grid gap-4 sm:grid-cols-2">
							<div className="space-y-1.5">
								<div className="flex items-center justify-between gap-2">
									<label
										htmlFor={displayNameId}
										className="text-xs font-semibold text-foreground"
									>
										{t.displayName}
									</label>
									<span className="text-[11px] text-muted-foreground tabular-nums">
										{displayName.length}/{MAX_DISPLAY_NAME}
									</span>
								</div>
								<input
									id={displayNameId}
									type="text"
									maxLength={MAX_DISPLAY_NAME}
									value={displayName}
									onChange={(event) => setDisplayName(event.target.value)}
									placeholder="Torena"
									className="h-10 w-full rounded-xl border border-input bg-background px-3.5 text-sm text-foreground placeholder:text-muted-foreground focus-visible:outline-2 focus-visible:outline-ring"
								/>
							</div>

							<div className="space-y-1.5">
								<div className="flex items-center justify-between gap-2">
									<label
										htmlFor={handleId}
										className="text-xs font-semibold text-foreground"
									>
										{t.handle}
									</label>
									<span className="text-[11px] text-muted-foreground tabular-nums">
										{handle.length}/{MAX_HANDLE}
									</span>
								</div>
								<div className="relative flex items-center">
									<span
										aria-hidden="true"
										className="pointer-events-none absolute left-3.5 text-sm font-medium text-muted-foreground"
									>
										@
									</span>
									<input
										id={handleId}
										type="text"
										maxLength={MAX_HANDLE}
										value={handle}
										onChange={(event) =>
											setHandle(sanitizeHandleInput(event.target.value))
										}
										placeholder="torena-san"
										className="h-10 w-full rounded-xl border border-input bg-background pr-3.5 pl-7 text-sm text-foreground placeholder:text-muted-foreground focus-visible:outline-2 focus-visible:outline-ring"
									/>
								</div>
							</div>
						</div>

						{/* Optional badge */}
						<div className="space-y-1.5">
							<div className="flex items-center justify-between gap-2">
								<label
									htmlFor={badgeId}
									className="text-xs font-semibold text-foreground"
								>
									{t.badgeLabel}{" "}
									<span className="font-normal text-muted-foreground">
										{t.optional}
									</span>
								</label>
								<span className="text-[11px] text-muted-foreground tabular-nums">
									{badge.length}/{MAX_BADGE}
								</span>
							</div>
							<input
								id={badgeId}
								type="text"
								maxLength={MAX_BADGE}
								value={badge}
								onChange={(event) => setBadge(event.target.value)}
								placeholder="Trainer"
								className="h-10 w-full rounded-xl border border-input bg-background px-3.5 text-sm text-foreground placeholder:text-muted-foreground focus-visible:outline-2 focus-visible:outline-ring"
							/>
						</div>

						{/* Bio */}
						<div className="space-y-1.5">
							<div className="flex items-center justify-between gap-2">
								<label
									htmlFor={bioId}
									className="text-xs font-semibold text-foreground"
								>
									{t.bio}
								</label>
								<span className="text-[11px] text-muted-foreground tabular-nums">
									{bio.length}/{MAX_BIO}
								</span>
							</div>
							<textarea
								id={bioId}
								rows={3}
								maxLength={MAX_BIO}
								value={bio}
								onChange={(event) => setBio(event.target.value)}
								placeholder={t.bioPlaceholder}
								className="w-full resize-none rounded-xl border border-input bg-background px-3.5 py-2.5 text-sm leading-relaxed text-foreground placeholder:text-muted-foreground focus-visible:outline-2 focus-visible:outline-ring"
							/>
						</div>

						{/* Links section */}
						<div className="space-y-4 border-t border-border pt-4">
							<div>
								<h3 className="text-xs font-semibold tracking-wide text-muted-foreground uppercase">
									{t.profileLinksTitle}
								</h3>
								<p className="mt-0.5 text-xs text-muted-foreground">
									{t.profileLinksDesc}
								</p>
							</div>

							{/* Real Instagram link */}
							<div className="space-y-1.5">
								<label
									htmlFor={instagramUrlId}
									className="flex items-center gap-1.5 text-xs font-semibold text-foreground"
								>
									<svg
										aria-hidden="true"
										viewBox="0 0 24 24"
										className="size-3.5 fill-current"
									>
										<path d={siInstagram.path} />
									</svg>
									<span>{t.instagramLabel}</span>
								</label>
								<input
									id={instagramUrlId}
									type="text"
									maxLength={MAX_LINK_URL}
									value={instagramUrl}
									onChange={(event) => setInstagramUrl(event.target.value)}
									placeholder={t.instagramPlaceholder}
									className="h-10 w-full rounded-xl border border-input bg-background px-3.5 text-sm text-foreground placeholder:text-muted-foreground focus-visible:outline-2 focus-visible:outline-ring"
								/>
								{instagramUrl.trim() && (
									<p
										className={cn(
											"truncate text-[11px]",
											normalizedInstagramPreview
												? "text-blue-600 dark:text-sky-400"
												: "text-destructive",
										)}
									>
										{normalizedInstagramPreview
											? `${t.instagramPreviewPrefix} ${formatInstagramLabel(normalizedInstagramPreview)} (${normalizedInstagramPreview})`
											: t.instagramInvalid}
									</p>
								)}
							</div>

							{/* Custom link */}
							<div className="grid gap-3 sm:grid-cols-[180px_1fr]">
								<div className="space-y-1.5">
									<div className="flex items-center justify-between gap-2">
										<label
											htmlFor={customLinkLabelId}
											className="text-xs font-semibold text-foreground"
										>
											{t.customLinkLabel}
										</label>
										<span className="text-[11px] text-muted-foreground tabular-nums">
											{customLinkLabel.length}/{MAX_LINK_LABEL}
										</span>
									</div>
									<input
										id={customLinkLabelId}
										type="text"
										maxLength={MAX_LINK_LABEL}
										value={customLinkLabel}
										onChange={(event) => setCustomLinkLabel(event.target.value)}
										placeholder={t.customLinkLabelPlaceholder}
										className="h-10 w-full rounded-xl border border-input bg-background px-3.5 text-sm text-foreground placeholder:text-muted-foreground focus-visible:outline-2 focus-visible:outline-ring"
									/>
								</div>

								<div className="space-y-1.5">
									<label
										htmlFor={customLinkUrlId}
										className="flex items-center gap-1.5 text-xs font-semibold text-foreground"
									>
										<Link2 aria-hidden="true" className="size-3.5" />
										<span>{t.customLinkUrl}</span>
									</label>
									<input
										id={customLinkUrlId}
										type="text"
										maxLength={MAX_LINK_URL}
										value={customLinkUrl}
										onChange={(event) => setCustomLinkUrl(event.target.value)}
										placeholder="https://example.com"
										className="h-10 w-full rounded-xl border border-input bg-background px-3.5 text-sm text-foreground placeholder:text-muted-foreground focus-visible:outline-2 focus-visible:outline-ring"
									/>
								</div>
							</div>
						</div>

						{/* Actions */}
						<div className="flex flex-wrap items-center justify-end gap-2 pt-1">
							{isDirty && (
								<button
									type="button"
									onClick={handleCancelEdit}
									className="inline-flex min-h-10 items-center rounded-full border border-border bg-card px-4 text-xs font-semibold text-foreground transition-colors hover:bg-muted sm:min-h-9"
								>
									{t.cancel}
								</button>
							)}
							<button
								type="submit"
								disabled={!isDirty}
								className="inline-flex min-h-10 items-center gap-1.5 rounded-full bg-primary px-5 text-xs font-semibold text-primary-foreground transition-opacity hover:opacity-90 disabled:opacity-45 sm:min-h-9"
							>
								<Check aria-hidden="true" className="size-3.5" />
								<span>{t.saveChanges}</span>
							</button>
						</div>
					</form>
				</section>

				{/* Appearance & Preferences */}
				<section className="rounded-2xl border border-border bg-card p-4 shadow-xs sm:p-5">
					<h2 className="text-sm font-semibold text-foreground">
						{t.appearanceTitle}
					</h2>
					<div className="mt-3 flex flex-col divide-y divide-border">
						{/* Language selector */}
						<div className="space-y-3 py-3 first:pt-1">
							<div className="flex items-start gap-2.5">
								<Globe
									aria-hidden="true"
									className="mt-0.5 size-4 shrink-0 text-muted-foreground"
								/>
								<div className="min-w-0">
									<p className="text-sm font-medium">{t.languageTitle}</p>
									<p className="text-xs text-muted-foreground">
										{t.languageDesc}
									</p>
								</div>
							</div>

							<fieldset
								aria-label={t.languageTitle}
								className="grid grid-cols-1 gap-2 sm:grid-cols-3"
							>
								{LANGUAGE_OPTIONS.map((option) => {
									const isActive = language === option.id;

									return (
										<button
											key={option.id}
											type="button"
											aria-pressed={isActive}
											onClick={() => {
												if (isActive) return;
												setLanguage(option.id);
												toast.success(
													SETTINGS_COPY[option.id].languageChangedToast,
												);
											}}
											className={cn(
												"flex min-h-12 items-center justify-between gap-2.5 rounded-xl border px-3.5 py-2.5 text-left transition-colors sm:min-h-11",
												isActive
													? "border-primary bg-primary/8 text-foreground ring-1 ring-primary/20"
													: "border-border bg-background/60 text-foreground hover:bg-muted",
											)}
										>
											<span className="flex min-w-0 items-center gap-2.5">
												<LanguageFlag language={option.id} />
												<span className="min-w-0">
													<span className="block truncate text-xs font-semibold leading-tight">
														{option.localizedNames[language]}
													</span>
													<span className="block truncate text-[11px] text-muted-foreground leading-tight">
														{option.nativeName}
													</span>
												</span>
											</span>
											{isActive && (
												<Check
													aria-hidden="true"
													className="size-4 shrink-0 text-primary"
												/>
											)}
										</button>
									);
								})}
							</fieldset>
						</div>

						{/* Theme */}
						<div className="flex items-center justify-between gap-3 py-3 sm:gap-4">
							<div className="min-w-0">
								<p className="text-sm font-medium">{t.themeTitle}</p>
								<p className="text-xs text-muted-foreground">
									{theme === "dark" ? t.themeDescDark : t.themeDescLight}
								</p>
							</div>
							<button
								type="button"
								onClick={toggleTheme}
								className="inline-flex min-h-10 shrink-0 items-center gap-2 rounded-full border border-border bg-muted px-3.5 text-xs font-semibold transition-colors hover:bg-accent sm:min-h-9 sm:px-4"
							>
								{theme === "dark" ? (
									<>
										<Sun aria-hidden="true" className="size-4" />
										<span>{t.lightMode}</span>
									</>
								) : (
									<>
										<Moon aria-hidden="true" className="size-4" />
										<span>{t.darkMode}</span>
									</>
								)}
							</button>
						</div>

						{/* Private account */}
						<div className="flex items-center justify-between gap-3 py-3 sm:gap-4">
							<div className="flex min-w-0 items-start gap-2.5">
								<Lock
									aria-hidden="true"
									className="mt-0.5 size-4 shrink-0 text-muted-foreground"
								/>
								<div className="min-w-0">
									<p className="text-sm font-medium">{t.privateTitle}</p>
									<p className="text-xs text-muted-foreground">
										{t.privateDesc}
									</p>
								</div>
							</div>
							<button
								type="button"
								aria-pressed={currentUser.isPrivate}
								onClick={() => {
									const next = !currentUser.isPrivate;
									updateCurrentUser({ isPrivate: next });
									toast.info(next ? t.privateOnToast : t.privateOffToast);
								}}
								className={cn(
									"inline-flex min-h-9 shrink-0 items-center rounded-full border px-3.5 text-xs font-semibold transition-colors sm:min-h-8",
									currentUser.isPrivate
										? "border-primary bg-primary text-primary-foreground"
										: "border-border bg-muted text-foreground hover:bg-accent",
								)}
							>
								{currentUser.isPrivate ? t.active : t.inactive}
							</button>
						</div>

						{/* Auto-play status */}
						<div className="flex items-center justify-between gap-3 py-3 last:pb-1 sm:gap-4">
							<div className="flex min-w-0 items-start gap-2.5">
								<PlayCircle
									aria-hidden="true"
									className="mt-0.5 size-4 shrink-0 text-muted-foreground"
								/>
								<div className="min-w-0">
									<p className="text-sm font-medium">{t.autoPlayStatusTitle}</p>
									<p className="text-xs text-muted-foreground">
										{t.autoPlayStatusDesc}
									</p>
								</div>
							</div>
							<button
								type="button"
								aria-pressed={currentUser.autoPlayStatus}
								onClick={() => {
									const next = !currentUser.autoPlayStatus;
									updateCurrentUser({ autoPlayStatus: next });
									toast.info(next ? t.autoPlayOnToast : t.autoPlayOffToast);
								}}
								className={cn(
									"inline-flex min-h-9 shrink-0 items-center rounded-full border px-3.5 text-xs font-semibold transition-colors sm:min-h-8",
									currentUser.autoPlayStatus
										? "border-primary bg-primary text-primary-foreground"
										: "border-border bg-muted text-foreground hover:bg-accent",
								)}
							>
								{currentUser.autoPlayStatus ? t.active : t.inactive}
							</button>
						</div>
					</div>
				</section>

				{/* Legal */}
				<section className="rounded-2xl border border-border bg-card p-4 shadow-xs sm:p-5">
					<h2 className="text-sm font-semibold text-foreground">
						{t.legalTitle}
					</h2>
					<ul className="mt-2 flex flex-col divide-y divide-border">
						{(
							[
								{ label: "Privacy Policy", to: "/privacy" },
								{ label: "Terms Of Service", to: "/terms" },
								{ label: "LICENSE", to: "/license" },
							] as const
						).map((item) => (
							<li key={item.to}>
								<Link
									to={item.to}
									className="flex min-h-11 items-center justify-between gap-3 text-sm font-medium text-foreground transition-colors hover:text-muted-foreground"
								>
									<span>{item.label}</span>
									<ChevronRight
										aria-hidden="true"
										className="size-4 shrink-0 text-muted-foreground"
									/>
								</Link>
							</li>
						))}
					</ul>
				</section>

				{/* Mock data reset */}
				<section className="rounded-2xl border border-border bg-card p-4 shadow-xs sm:p-5">
					<h2 className="text-sm font-semibold text-foreground">
						{t.localDataTitle}
					</h2>
					<div className="mt-3 flex flex-wrap items-center justify-between gap-4">
						<p className="max-w-md text-xs leading-relaxed text-muted-foreground">
							{t.localDataDesc}
						</p>
						<button
							type="button"
							onClick={() => {
								resetMockData();
								toast.success(t.resetMockupToast);
							}}
							className="inline-flex min-h-10 shrink-0 items-center gap-2 rounded-full border border-destructive/40 px-4 text-xs font-semibold text-destructive transition-colors hover:bg-destructive/10 sm:min-h-9"
						>
							<RotateCcw aria-hidden="true" className="size-3.5" />
							<span>{t.resetMockup}</span>
						</button>
					</div>
				</section>
			</div>
		</main>
	);
}
