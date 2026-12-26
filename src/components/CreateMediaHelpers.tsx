import { Link } from "@tanstack/react-router";
import { RotateCcw, Sliders, User } from "lucide-react";
import {
	type KeyboardEvent,
	type ReactNode,
	useId,
	useRef,
	useState,
} from "react";
import {
	CURRENT_USER_USERNAME,
	type PostAspectRatio,
	USER_PROFILES,
} from "#/data/mock-data";
import { cn } from "#/lib/utils";
import { useUiStore } from "#/stores/use-ui-store";

export interface MediaAdjustments {
	brightness: number;
	contrast: number;
	saturate: number;
	sepia: number;
	zoom: number;
}

export const DEFAULT_ADJUSTMENTS: MediaAdjustments = {
	brightness: 100,
	contrast: 100,
	saturate: 100,
	sepia: 0,
	zoom: 1,
};

export interface FilterPreset {
	id: string;
	label: string;
	values: Omit<MediaAdjustments, "zoom">;
}

export const FILTER_PRESETS: FilterPreset[] = [
	{
		id: "normal",
		label: "Normal",
		values: { brightness: 100, contrast: 100, saturate: 100, sepia: 0 },
	},
	{
		id: "warm",
		label: "Hangat",
		values: { brightness: 104, contrast: 104, saturate: 122, sepia: 26 },
	},
	{
		id: "cool",
		label: "Sejuk",
		values: { brightness: 102, contrast: 108, saturate: 92, sepia: 0 },
	},
	{
		id: "bw",
		label: "B&W",
		values: { brightness: 102, contrast: 118, saturate: 0, sepia: 0 },
	},
	{
		id: "vintage",
		label: "Vintage",
		values: { brightness: 96, contrast: 92, saturate: 85, sepia: 46 },
	},
	{
		id: "bright",
		label: "Cerah",
		values: { brightness: 112, contrast: 106, saturate: 118, sepia: 0 },
	},
];

export const ASPECT_OPTIONS: PostAspectRatio[] = [
	"1:1",
	"4:3",
	"16:9",
	"3:4",
	"9:16",
];

export const ASPECT_CLASS_MAP: Record<PostAspectRatio, string> = {
	"1:1": "aspect-square",
	"16:9": "aspect-video",
	"9:16": "aspect-[9/16]",
	"4:3": "aspect-[4/3]",
	"3:4": "aspect-[3/4]",
};

export const STATUS_GRADIENTS = [
	{
		id: "uma",
		label: "Umastagram",
		className: "bg-linear-to-br from-[#405de6] via-[#c13584] to-[#fcaf45]",
	},
	{
		id: "sunset",
		label: "Sunset",
		className: "bg-linear-to-br from-orange-500 via-rose-500 to-purple-700",
	},
	{
		id: "ocean",
		label: "Ocean",
		className: "bg-linear-to-br from-cyan-500 via-blue-600 to-indigo-800",
	},
	{
		id: "sakura",
		label: "Sakura",
		className: "bg-linear-to-br from-pink-400 via-fuchsia-400 to-indigo-400",
	},
	{
		id: "forest",
		label: "Forest",
		className: "bg-linear-to-br from-emerald-500 via-teal-600 to-slate-800",
	},
	{
		id: "midnight",
		label: "Midnight",
		className: "bg-linear-to-br from-zinc-900 via-slate-800 to-indigo-950",
	},
];

export const MAX_PERSIST_IMAGE_BYTES = 1.2 * 1024 * 1024;

export function buildFilterCss(
	adjustments: MediaAdjustments,
): string | undefined {
	const isDefault =
		adjustments.brightness === 100 &&
		adjustments.contrast === 100 &&
		adjustments.saturate === 100 &&
		adjustments.sepia === 0;
	if (isDefault) return undefined;
	return `brightness(${adjustments.brightness}%) contrast(${adjustments.contrast}%) saturate(${adjustments.saturate}%) sepia(${adjustments.sepia}%)`;
}

export function detectClosestAspectRatio(
	width: number,
	height: number,
): PostAspectRatio {
	if (!width || !height) return "1:1";
	const actual = width / height;
	const candidates: { ratio: PostAspectRatio; value: number }[] = [
		{ ratio: "1:1", value: 1 },
		{ ratio: "4:3", value: 4 / 3 },
		{ ratio: "16:9", value: 16 / 9 },
		{ ratio: "3:4", value: 3 / 4 },
		{ ratio: "9:16", value: 9 / 16 },
	];
	let best = candidates[0];
	let bestDiff = Math.abs(actual - best.value);
	for (const candidate of candidates) {
		const diff = Math.abs(actual - candidate.value);
		if (diff < bestDiff) {
			best = candidate;
			bestDiff = diff;
		}
	}
	return best.ratio;
}

const RICH_TOKEN_PATTERN =
	/(#[\p{L}\p{N}_]+|@[\p{L}\p{N}_](?:[\p{L}\p{N}._-]*[\p{L}\p{N}_])?)/gu;

export function extractHashtagsFromText(text: string): string {
	const matches = text.match(/#[\p{L}\p{N}_]+/gu) ?? [];
	return Array.from(new Set(matches.map((tag) => tag.toLowerCase()))).join(" ");
}

export function extractMentionsFromText(text: string): string {
	const matches =
		text.match(/@[\p{L}\p{N}_](?:[\p{L}\p{N}._-]*[\p{L}\p{N}_])?/gu) ?? [];
	return Array.from(new Set(matches.map((tag) => tag.toLowerCase()))).join(" ");
}

interface RichTextOptions {
	onMentionClick?: () => void;
	currentUserHandle?: string;
	linkClassName?: string;
	hashtagClassName?: string;
}

export function renderRichText(
	text: string,
	options?: RichTextOptions,
): ReactNode {
	const parts = text.split(RICH_TOKEN_PATTERN);
	const tagClass =
		options?.hashtagClassName ?? "text-blue-600 dark:text-sky-400";
	const mentionClass =
		options?.linkClassName ??
		"font-medium text-blue-600 hover:underline dark:text-sky-400";

	return parts.map((part, index) => {
		if (/^#[\p{L}\p{N}_]+$/u.test(part)) {
			return (
				<span
					// biome-ignore lint/suspicious/noArrayIndexKey: token statis dari teks yang sama
					key={`tag-${part}-${index}`}
					className={tagClass}
				>
					{part}
				</span>
			);
		}

		if (/^@[\p{L}\p{N}_](?:[\p{L}\p{N}._-]*[\p{L}\p{N}_])?$/u.test(part)) {
			const handle = part.slice(1).toLowerCase();
			const ownHandle = options?.currentUserHandle?.toLowerCase();
			const isSelf =
				handle === CURRENT_USER_USERNAME.toLowerCase() ||
				(ownHandle !== undefined && handle === ownHandle);

			if (isSelf) {
				return (
					<Link
						// biome-ignore lint/suspicious/noArrayIndexKey: token statis dari teks yang sama
						key={`mention-${part}-${index}`}
						to="/profile"
						onClick={options?.onMentionClick}
						className={mentionClass}
					>
						{part}
					</Link>
				);
			}

			const matchedProfileKey = Object.keys(USER_PROFILES).find(
				(key) => key.toLowerCase() === handle,
			);
			if (matchedProfileKey) {
				return (
					<Link
						// biome-ignore lint/suspicious/noArrayIndexKey: token statis dari teks yang sama
						key={`mention-${part}-${index}`}
						to="/profile/$username"
						params={{ username: matchedProfileKey }}
						onClick={options?.onMentionClick}
						className={mentionClass}
					>
						{part}
					</Link>
				);
			}

			return (
				<span
					// biome-ignore lint/suspicious/noArrayIndexKey: token statis dari teks yang sama
					key={`mention-${part}-${index}`}
					className={tagClass}
				>
					{part}
				</span>
			);
		}

		return part;
	});
}

export function renderTextWithHashtags(text: string): ReactNode {
	return renderRichText(text);
}

interface MentionCandidate {
	handle: string;
	displayName: string;
	avatarSrc?: string;
	avatarPosition?: string;
}

interface MentionTextareaProps {
	id?: string;
	rows?: number;
	maxLength?: number;
	value: string;
	onChange: (value: string) => void;
	placeholder?: string;
	className?: string;
}

function getActiveMentionToken(
	text: string,
	caret: number,
): { start: number; query: string } | null {
	const beforeCaret = text.slice(0, caret);
	const match = /(^|[\s(])@([\p{L}\p{N}._-]*)$/u.exec(beforeCaret);
	if (!match) return null;
	const prefixLen = match[1]?.length ?? 0;
	return {
		start: match.index + prefixLen,
		query: (match[2] ?? "").toLowerCase(),
	};
}

export function MentionTextarea({
	id,
	rows = 3,
	maxLength,
	value,
	onChange,
	placeholder,
	className,
}: MentionTextareaProps) {
	const currentUser = useUiStore((state) => state.currentUser);
	const textareaRef = useRef<HTMLTextAreaElement>(null);
	const listboxId = useId();

	const [mentionState, setMentionState] = useState<{
		start: number;
		end: number;
		query: string;
	} | null>(null);
	const [highlightedIndex, setHighlightedIndex] = useState(0);

	const candidates: MentionCandidate[] = Object.values(USER_PROFILES).map(
		(profile) => {
			if (profile.username === CURRENT_USER_USERNAME) {
				return {
					handle: currentUser.handle,
					displayName: currentUser.displayName,
					avatarSrc: currentUser.avatarSrc,
					avatarPosition: currentUser.avatarPosition,
				};
			}
			return {
				handle: profile.username,
				displayName: profile.displayName,
				avatarSrc: profile.avatarSrc,
				avatarPosition: profile.avatarPosition,
			};
		},
	);

	const suggestions = mentionState
		? candidates
				.filter((item) => {
					if (!mentionState.query) return true;
					return (
						item.handle.toLowerCase().includes(mentionState.query) ||
						item.displayName.toLowerCase().includes(mentionState.query)
					);
				})
				.slice(0, 5)
		: [];

	function refreshMentionState(nextText: string, caret: number) {
		const token = getActiveMentionToken(nextText, caret);
		if (!token) {
			setMentionState(null);
			return;
		}
		setMentionState({ start: token.start, end: caret, query: token.query });
		setHighlightedIndex(0);
	}

	function insertMention(handle: string) {
		if (!mentionState) return;
		const insertion = `@${handle} `;
		const rawNext =
			value.slice(0, mentionState.start) +
			insertion +
			value.slice(mentionState.end);
		const nextValue = maxLength ? rawNext.slice(0, maxLength) : rawNext;
		const nextCaret = Math.min(
			mentionState.start + insertion.length,
			nextValue.length,
		);

		onChange(nextValue);
		setMentionState(null);

		window.requestAnimationFrame(() => {
			const el = textareaRef.current;
			if (!el) return;
			el.focus();
			el.setSelectionRange(nextCaret, nextCaret);
		});
	}

	function handleKeyDown(event: KeyboardEvent<HTMLTextAreaElement>) {
		if (suggestions.length === 0 || !mentionState) return;

		if (event.key === "ArrowDown") {
			event.preventDefault();
			setHighlightedIndex((prev) => (prev + 1) % suggestions.length);
		} else if (event.key === "ArrowUp") {
			event.preventDefault();
			setHighlightedIndex(
				(prev) => (prev - 1 + suggestions.length) % suggestions.length,
			);
		} else if (event.key === "Enter" || event.key === "Tab") {
			const chosen = suggestions[highlightedIndex];
			if (chosen) {
				event.preventDefault();
				insertMention(chosen.handle);
			}
		} else if (event.key === "Escape") {
			event.preventDefault();
			event.stopPropagation();
			setMentionState(null);
		}
	}

	return (
		<div className="relative">
			<textarea
				ref={textareaRef}
				id={id}
				rows={rows}
				maxLength={maxLength}
				value={value}
				placeholder={placeholder}
				aria-autocomplete="list"
				aria-controls={suggestions.length > 0 ? listboxId : undefined}
				aria-expanded={suggestions.length > 0}
				onChange={(event) => {
					const nextVal = event.target.value;
					const caret = event.target.selectionStart ?? nextVal.length;
					onChange(nextVal);
					refreshMentionState(nextVal, caret);
				}}
				onClick={(event) => {
					const caret = event.currentTarget.selectionStart ?? value.length;
					refreshMentionState(value, caret);
				}}
				onKeyUp={(event) => {
					if (
						event.key === "ArrowLeft" ||
						event.key === "ArrowRight" ||
						event.key === "Home" ||
						event.key === "End"
					) {
						const caret = event.currentTarget.selectionStart ?? value.length;
						refreshMentionState(value, caret);
					}
				}}
				onKeyDown={handleKeyDown}
				onBlur={() => {
					window.setTimeout(() => setMentionState(null), 120);
				}}
				className={className}
			/>

			{suggestions.length > 0 && (
				<div
					id={listboxId}
					className="absolute top-full right-0 left-0 z-40 mt-1 overflow-hidden rounded-xl border border-border bg-popover p-1 text-popover-foreground shadow-lg"
				>
					{suggestions.map((item, idx) => (
						<button
							key={item.handle}
							type="button"
							onMouseDown={(event) => {
								event.preventDefault();
								insertMention(item.handle);
							}}
							onMouseEnter={() => setHighlightedIndex(idx)}
							className={cn(
								"flex w-full items-center gap-2.5 rounded-lg px-2.5 py-1.5 text-left text-xs transition-colors",
								idx === highlightedIndex
									? "bg-muted text-foreground"
									: "text-popover-foreground hover:bg-muted/70",
							)}
						>
							{item.avatarSrc ? (
								<span className="flex size-7 shrink-0 overflow-hidden rounded-full border border-border bg-white/85">
									<img
										src={item.avatarSrc}
										alt=""
										width={28}
										height={28}
										className={cn(
											"size-full object-cover",
											item.avatarPosition ?? "object-center",
										)}
									/>
								</span>
							) : (
								<span className="flex size-7 shrink-0 items-center justify-center rounded-full border border-border bg-muted text-muted-foreground">
									<User aria-hidden="true" className="size-3.5" />
								</span>
							)}
							<span className="min-w-0 flex-1">
								<span className="block truncate font-semibold">
									@{item.handle}
								</span>
								<span className="block truncate text-[11px] text-muted-foreground">
									{item.displayName}
								</span>
							</span>
						</button>
					))}
				</div>
			)}
		</div>
	);
}

export interface LoadedMediaFile {
	src: string;
	isVideo: boolean;
	name: string;
	sessionOnly: boolean;
}

export function loadMediaFile(file: File): Promise<LoadedMediaFile> {
	const isVideo = file.type.startsWith("video/");
	const isImage = file.type.startsWith("image/");

	if (isImage && file.size <= MAX_PERSIST_IMAGE_BYTES) {
		return new Promise((resolve, reject) => {
			const reader = new FileReader();
			reader.onload = () => {
				if (typeof reader.result === "string") {
					resolve({
						src: reader.result,
						isVideo: false,
						name: file.name,
						sessionOnly: false,
					});
				} else {
					reject(new Error("Invalid reader result"));
				}
			};
			reader.onerror = () => reject(reader.error);
			reader.readAsDataURL(file);
		});
	}

	return Promise.resolve({
		src: URL.createObjectURL(file),
		isVideo,
		name: file.name,
		sessionOnly: true,
	});
}

interface SwitchRowProps {
	icon: ReactNode;
	label: string;
	description?: string;
	checked: boolean;
	onToggle: () => void;
}

export function SwitchRow({
	icon,
	label,
	description,
	checked,
	onToggle,
}: SwitchRowProps) {
	return (
		<div className="flex items-center justify-between gap-3 py-2">
			<div className="flex min-w-0 items-start gap-2.5">
				<span className="mt-0.5 shrink-0 text-muted-foreground">{icon}</span>
				<div className="min-w-0">
					<p className="text-xs font-semibold text-foreground">{label}</p>
					{description && (
						<p className="text-[11px] leading-snug text-muted-foreground">
							{description}
						</p>
					)}
				</div>
			</div>
			<button
				type="button"
				role="switch"
				aria-checked={checked}
				aria-label={label}
				onClick={onToggle}
				className={cn(
					"relative inline-flex h-6 w-11 shrink-0 items-center rounded-full border border-transparent transition-colors focus-visible:outline-2 focus-visible:outline-ring",
					checked ? "bg-primary" : "bg-muted-foreground/30",
				)}
			>
				<span
					aria-hidden="true"
					className={cn(
						"pointer-events-none inline-block size-5 rounded-full bg-background shadow-xs transition-transform",
						checked ? "translate-x-5" : "translate-x-0.5",
					)}
				/>
			</button>
		</div>
	);
}

interface MediaAdjustmentPanelProps {
	adjustments: MediaAdjustments;
	activePresetId: string;
	onSelectPreset: (preset: FilterPreset) => void;
	onChangeAdjustment: (
		key: keyof Omit<MediaAdjustments, "zoom">,
		value: number,
	) => void;
	onReset: () => void;
}

export function MediaAdjustmentPanel({
	adjustments,
	activePresetId,
	onSelectPreset,
	onChangeAdjustment,
	onReset,
}: MediaAdjustmentPanelProps) {
	const sliders: {
		key: keyof Omit<MediaAdjustments, "zoom">;
		label: string;
		min: number;
		max: number;
		unit: string;
	}[] = [
		{
			key: "brightness",
			label: "Kecerahan",
			min: 50,
			max: 150,
			unit: "%",
		},
		{ key: "contrast", label: "Kontras", min: 50, max: 150, unit: "%" },
		{ key: "saturate", label: "Saturasi", min: 0, max: 200, unit: "%" },
		{ key: "sepia", label: "Kehangatan", min: 0, max: 80, unit: "%" },
	];

	return (
		<div className="space-y-3 rounded-xl border border-border bg-muted/30 p-3">
			<div className="flex items-center justify-between gap-2">
				<span className="flex items-center gap-1.5 text-xs font-semibold text-foreground">
					<Sliders aria-hidden="true" className="size-3.5" />
					<span>Filter &amp; Penyesuaian</span>
				</span>
				<button
					type="button"
					onClick={onReset}
					className="inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[11px] font-medium text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
				>
					<RotateCcw aria-hidden="true" className="size-3" />
					<span>Reset</span>
				</button>
			</div>

			{/* Filter presets */}
			<div className="flex flex-wrap gap-1.5">
				{FILTER_PRESETS.map((preset) => {
					const isActive = activePresetId === preset.id;
					return (
						<button
							key={preset.id}
							type="button"
							aria-pressed={isActive}
							onClick={() => onSelectPreset(preset)}
							className={cn(
								"inline-flex min-h-7 items-center rounded-full border px-2.5 text-[11px] font-semibold transition-colors",
								isActive
									? "border-primary bg-primary text-primary-foreground"
									: "border-border bg-card text-foreground hover:bg-muted",
							)}
						>
							{preset.label}
						</button>
					);
				})}
			</div>

			{/* Manual sliders */}
			<div className="grid gap-2 sm:grid-cols-2">
				{sliders.map((slider) => (
					<label key={slider.key} className="space-y-1">
						<span className="flex items-center justify-between text-[11px] font-medium text-muted-foreground">
							<span>{slider.label}</span>
							<span className="tabular-nums text-foreground">
								{adjustments[slider.key]}
								{slider.unit}
							</span>
						</span>
						<input
							type="range"
							min={slider.min}
							max={slider.max}
							value={adjustments[slider.key]}
							onChange={(event) =>
								onChangeAdjustment(slider.key, Number(event.target.value))
							}
							className="h-1.5 w-full cursor-pointer appearance-none rounded-full bg-border accent-primary"
						/>
					</label>
				))}
			</div>
		</div>
	);
}
