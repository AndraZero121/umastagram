import {
	Pause,
	Play,
	Repeat,
	SlidersHorizontal,
	Volume1,
	Volume2,
	VolumeX,
} from "lucide-react";
import { type CSSProperties, useEffect, useId, useRef, useState } from "react";
import { cn } from "#/lib/utils";
import { useUiStore } from "#/stores/use-ui-store";

const SPEED_OPTIONS = [0.75, 1, 1.25, 1.5, 2];

// Shared across mounted & remounted players so videos hand off seamlessly
// between Beranda, UmaReels, and the comments modal.
const videoTimeRegistry = new Map<string, number>();

function saveVideoTime(src: string, time: number) {
	if (Number.isFinite(time) && time > 0) {
		videoTimeRegistry.set(src, time);
	}
}

function restoreVideoTime(video: HTMLVideoElement, src: string): number | null {
	const saved = videoTimeRegistry.get(src);
	if (saved === undefined || !Number.isFinite(saved) || saved <= 0) {
		return null;
	}
	const target =
		Number.isFinite(video.duration) && video.duration > 0
			? Math.min(saved, Math.max(0, video.duration - 0.1))
			: saved;
	if (Math.abs(video.currentTime - target) > 0.25) {
		try {
			video.currentTime = target;
		} catch {
			return null;
		}
	}
	return target;
}

function formatVideoTime(seconds: number): string {
	if (!Number.isFinite(seconds) || seconds < 0) return "0:00";
	const total = Math.floor(seconds);
	const mins = Math.floor(total / 60);
	const secs = total % 60;
	return `${mins}:${String(secs).padStart(2, "0")}`;
}

interface VideoPlayerProps {
	src: string;
	className?: string;
	style?: CSSProperties;
	autoPlay?: boolean;
	autoPlayWhenVisible?: boolean;
	paused?: boolean;
	initialLoop?: boolean;
	compact?: boolean;
	minimalControls?: boolean;
	onVideoClick?: () => void;
	onAudioMenuOpenChange?: (open: boolean) => void;
	onVideoMetadata?: (meta: {
		width: number;
		height: number;
		aspectRatio: number;
	}) => void;
}

export function VideoPlayer({
	src,
	className,
	style,
	autoPlay = false,
	autoPlayWhenVisible = false,
	paused = false,
	initialLoop = true,
	compact = false,
	minimalControls = false,
	onVideoClick,
	onAudioMenuOpenChange,
	onVideoMetadata,
}: VideoPlayerProps) {
	const containerRef = useRef<HTMLDivElement>(null);
	const videoRef = useRef<HTMLVideoElement>(null);
	const settingsRef = useRef<HTMLDivElement>(null);
	const lastTimeRef = useRef(0);
	const settingsPanelId = useId();

	const isMuted = useUiStore((state) => state.isVideoMuted);
	const volume = useUiStore((state) => state.videoVolume);
	const toggleVideoMute = useUiStore((state) => state.toggleVideoMute);
	const setVideoVolume = useUiStore((state) => state.setVideoVolume);

	const [isPlaying, setIsPlaying] = useState(false);
	const [isInView, setIsInView] = useState(false);
	const [isAudioBlocked, setIsAudioBlocked] = useState(false);
	const [currentTime, setCurrentTime] = useState(0);
	const [duration, setDuration] = useState(0);
	const [playbackRate, setPlaybackRate] = useState(1);
	const [isLooping, setIsLooping] = useState(initialLoop);
	const [isAudioMenuOpen, setIsAudioMenuOpen] = useState(false);

	const isMutedRef = useRef(isMuted);
	const volumeRef = useRef(volume);
	const onAudioMenuOpenChangeRef = useRef(onAudioMenuOpenChange);
	const onVideoMetadataRef = useRef(onVideoMetadata);
	isMutedRef.current = isMuted;
	volumeRef.current = volume;
	onAudioMenuOpenChangeRef.current = onAudioMenuOpenChange;
	onVideoMetadataRef.current = onVideoMetadata;

	const shouldPlay = !paused && (autoPlay || (autoPlayWhenVisible && isInView));

	useEffect(() => {
		onAudioMenuOpenChangeRef.current?.(isAudioMenuOpen);
	}, [isAudioMenuOpen]);

	useEffect(() => {
		return () => {
			onAudioMenuOpenChangeRef.current?.(false);
		};
	}, []);

	useEffect(() => {
		if (!autoPlayWhenVisible) {
			setIsInView(false);
			return;
		}
		const node = containerRef.current;
		if (!node || typeof IntersectionObserver === "undefined") {
			setIsInView(true);
			return;
		}
		const observer = new IntersectionObserver(
			(entries) => {
				const entry = entries[0];
				if (!entry) return;
				setIsInView(entry.isIntersecting && entry.intersectionRatio >= 0.45);
			},
			{ threshold: [0, 0.45, 0.7] },
		);
		observer.observe(node);
		return () => observer.disconnect();
	}, [autoPlayWhenVisible]);

	useEffect(() => {
		const video = videoRef.current;
		if (!video) return;
		video.muted = isMuted;
		video.volume = isMuted ? 0 : volume;
		video.playbackRate = playbackRate;
		video.loop = isLooping;
		if (isMuted) {
			setIsAudioBlocked(false);
		}
	}, [isMuted, volume, playbackRate, isLooping]);

	function attemptPlay(video: HTMLVideoElement) {
		video.muted = isMutedRef.current;
		video.volume = isMutedRef.current ? 0 : volumeRef.current;
		const playPromise = video.play();
		if (playPromise && typeof playPromise.catch === "function") {
			void playPromise.catch(() => {
				// If browser autoplay policy blocks unmuted playback on this element,
				// fall back to local muted autoplay without flipping global speaker state.
				if (!video.muted) {
					setIsAudioBlocked(true);
					video.muted = true;
					void video.play().catch(() => {
						setIsPlaying(false);
					});
				} else {
					setIsPlaying(false);
				}
			});
		}
	}

	// biome-ignore lint/correctness/useExhaustiveDependencies: attemptPlay reads latest audio prefs via refs so toggling mute never restarts a paused video
	useEffect(() => {
		const video = videoRef.current;
		if (!video) return;
		if (shouldPlay) {
			if (video.readyState >= 1) {
				const restored = restoreVideoTime(video, src);
				if (restored !== null) {
					lastTimeRef.current = restored;
					setCurrentTime(restored);
				}
			}
			attemptPlay(video);
		} else {
			const time =
				video.currentTime > 0 ? video.currentTime : lastTimeRef.current;
			saveVideoTime(src, time);
			video.pause();
		}
	}, [shouldPlay, src]);

	useEffect(() => {
		lastTimeRef.current = 0;
		const video = videoRef.current;
		return () => {
			if (!video) return;
			const time =
				video.currentTime > 0 ? video.currentTime : lastTimeRef.current;
			saveVideoTime(src, time);
			video.pause();
		};
	}, [src]);

	useEffect(() => {
		if (!isAudioMenuOpen) return;

		const handlePointerDown = (event: MouseEvent) => {
			if (
				settingsRef.current &&
				!settingsRef.current.contains(event.target as Node)
			) {
				setIsAudioMenuOpen(false);
			}
		};

		const handleKeyDown = (event: KeyboardEvent) => {
			if (event.key === "Escape") {
				event.stopPropagation();
				setIsAudioMenuOpen(false);
			}
		};

		document.addEventListener("mousedown", handlePointerDown);
		document.addEventListener("keydown", handleKeyDown);
		return () => {
			document.removeEventListener("mousedown", handlePointerDown);
			document.removeEventListener("keydown", handleKeyDown);
		};
	}, [isAudioMenuOpen]);

	function togglePlay() {
		const video = videoRef.current;
		if (!video) return;
		if (video.paused) {
			if (video.readyState >= 1) {
				const restored = restoreVideoTime(video, src);
				if (restored !== null) {
					lastTimeRef.current = restored;
					setCurrentTime(restored);
				}
			}
			attemptPlay(video);
		} else {
			saveVideoTime(src, video.currentTime);
			video.pause();
		}
	}

	function toggleMute() {
		const video = videoRef.current;
		if (isAudioBlocked && !isMuted) {
			setIsAudioBlocked(false);
			if (video) {
				const activeVol = volume > 0 ? volume : 0.8;
				video.muted = false;
				video.volume = activeVol;
				if (video.paused && shouldPlay) {
					void video.play().catch(() => {
						setIsPlaying(false);
					});
				}
			}
			return;
		}
		setIsAudioBlocked(false);
		toggleVideoMute();
	}

	function handleVolumeChange(nextVol: number) {
		setIsAudioBlocked(false);
		setVideoVolume(nextVol);
	}

	function handleSeek(nextTime: number) {
		const video = videoRef.current;
		if (!video) return;
		video.currentTime = nextTime;
		lastTimeRef.current = nextTime;
		videoTimeRegistry.set(src, nextTime);
		setCurrentTime(nextTime);
	}

	const effectivelyMuted = isMuted || isAudioBlocked || volume <= 0;
	const VolumeIcon = effectivelyMuted
		? VolumeX
		: volume < 0.5
			? Volume1
			: Volume2;

	return (
		// biome-ignore lint/a11y/noStaticElementInteractions: wrapper mencegah klik & tombol kontrol video merambat ke kartu induk
		<div
			ref={containerRef}
			className="group/video relative size-full overflow-hidden bg-black"
			onClick={(event) => event.stopPropagation()}
			onKeyDown={(event) => event.stopPropagation()}
		>
			<video
				ref={videoRef}
				src={src}
				muted={effectivelyMuted}
				loop={isLooping}
				playsInline
				preload="metadata"
				onClick={() => {
					const video = videoRef.current;
					if (onVideoClick) {
						if (video) {
							const time =
								video.currentTime > 0 ? video.currentTime : lastTimeRef.current;
							saveVideoTime(src, time);
						}
						onVideoClick();
					} else {
						togglePlay();
					}
				}}
				onPlay={() => setIsPlaying(true)}
				onPause={(event) => {
					setIsPlaying(false);
					saveVideoTime(src, event.currentTarget.currentTime);
				}}
				onLoadedMetadata={(event) => {
					const video = event.currentTarget;
					setDuration(video.duration || 0);
					if (video.videoWidth > 0 && video.videoHeight > 0) {
						onVideoMetadataRef.current?.({
							width: video.videoWidth,
							height: video.videoHeight,
							aspectRatio: video.videoWidth / video.videoHeight,
						});
					}
					const restored = restoreVideoTime(video, src);
					if (restored !== null) {
						lastTimeRef.current = restored;
						setCurrentTime(restored);
					}
					if (shouldPlay && video.paused) {
						attemptPlay(video);
					}
				}}
				onTimeUpdate={(event) => {
					const nextTime = event.currentTarget.currentTime || 0;
					lastTimeRef.current = nextTime;
					saveVideoTime(src, nextTime);
					setCurrentTime(nextTime);
				}}
				style={style}
				className={cn("size-full cursor-pointer object-cover", className)}
			>
				<track kind="captions" />
			</video>

			{minimalControls ? (
				<button
					type="button"
					aria-label={effectivelyMuted ? "Aktifkan suara" : "Bisukan suara"}
					aria-pressed={effectivelyMuted}
					onClick={(event) => {
						event.stopPropagation();
						toggleMute();
					}}
					className="absolute right-3 bottom-3 z-20 inline-flex size-10 items-center justify-center rounded-full bg-black/55 text-white backdrop-blur-xs transition-colors hover:bg-black/75 md:size-9"
				>
					<VolumeIcon aria-hidden="true" className="size-4.5 md:size-4" />
				</button>
			) : (
				<>
					{/* Bottom gradient scrim */}
					<div
						aria-hidden="true"
						className="pointer-events-none absolute inset-x-0 bottom-0 h-24 bg-linear-to-t from-black/80 via-black/35 to-transparent"
					/>

					{/* Custom video controls: slider, mute & audio settings */}
					<div
						className={cn(
							"absolute inset-x-0 bottom-0 z-20 flex flex-col gap-1.5 text-white",
							compact ? "px-2.5 pb-2.5" : "px-3 pb-3 md:pb-2.5",
						)}
					>
						{/* Seek / Progress Slider */}
						<div className="flex min-h-6 items-center gap-2.5">
							<input
								type="range"
								aria-label="Geser posisi video"
								min={0}
								max={duration > 0 ? duration : 1}
								step={0.1}
								value={Math.min(currentTime, duration > 0 ? duration : 1)}
								onChange={(event) => handleSeek(Number(event.target.value))}
								className="h-2 flex-1 cursor-pointer appearance-none rounded-full bg-white/35 accent-white md:h-1.5"
							/>
							<span className="shrink-0 text-[11px] font-medium tabular-nums text-white/95 md:text-[10px]">
								{formatVideoTime(currentTime)}/{formatVideoTime(duration)}
							</span>
						</div>

						{/* Buttons row */}
						<div className="flex items-center justify-between gap-2">
							<button
								type="button"
								aria-label={isPlaying ? "Jeda video" : "Putar video"}
								onClick={togglePlay}
								className="inline-flex size-9.5 items-center justify-center rounded-full bg-black/50 text-white backdrop-blur-xs transition-colors hover:bg-black/75 md:size-8"
							>
								{isPlaying ? (
									<Pause aria-hidden="true" className="size-4.5 md:size-3.5" />
								) : (
									<Play aria-hidden="true" className="size-4.5 md:size-3.5" />
								)}
							</button>

							<div className="flex items-center gap-2 md:gap-1.5">
								<button
									type="button"
									aria-label={
										effectivelyMuted ? "Aktifkan suara" : "Bisukan suara"
									}
									aria-pressed={effectivelyMuted}
									onClick={toggleMute}
									className="inline-flex size-9.5 items-center justify-center rounded-full bg-black/50 text-white backdrop-blur-xs transition-colors hover:bg-black/75 md:size-8"
								>
									<VolumeIcon
										aria-hidden="true"
										className="size-4.5 md:size-3.5"
									/>
								</button>

								<div ref={settingsRef} className="relative">
									<button
										type="button"
										aria-label="Pengaturan audio video"
										aria-expanded={isAudioMenuOpen}
										aria-controls={settingsPanelId}
										onClick={() => setIsAudioMenuOpen((prev) => !prev)}
										className={cn(
											"inline-flex size-9.5 items-center justify-center rounded-full backdrop-blur-xs transition-colors md:size-8",
											isAudioMenuOpen
												? "bg-white text-black"
												: "bg-black/50 text-white hover:bg-black/75",
										)}
									>
										<SlidersHorizontal
											aria-hidden="true"
											className="size-4.5 md:size-3.5"
										/>
									</button>

									{isAudioMenuOpen && (
										<div
											id={settingsPanelId}
											className="absolute right-0 bottom-full z-50 mb-2.5 w-52 space-y-3 rounded-xl border border-white/20 bg-neutral-900/95 p-3.5 text-white shadow-2xl backdrop-blur-md md:mb-2 md:w-48 md:space-y-2.5 md:p-3"
										>
											{/* Volume slider */}
											<label className="block space-y-1.5">
												<span className="flex items-center justify-between text-xs font-medium text-white/85 md:text-[11px]">
													<span>Volume</span>
													<span className="tabular-nums text-white">
														{Math.round((effectivelyMuted ? 0 : volume) * 100)}%
													</span>
												</span>
												<input
													type="range"
													min={0}
													max={1}
													step={0.05}
													value={effectivelyMuted ? 0 : volume}
													onChange={(event) =>
														handleVolumeChange(Number(event.target.value))
													}
													className="h-2 w-full cursor-pointer appearance-none rounded-full bg-white/30 accent-white md:h-1.5"
												/>
											</label>

											{/* Speed */}
											<div className="space-y-1.5">
												<p className="text-xs font-medium text-white/85 md:text-[11px]">
													Kecepatan
												</p>
												<div className="flex flex-wrap gap-1.5 md:gap-1">
													{SPEED_OPTIONS.map((speed) => (
														<button
															key={speed}
															type="button"
															aria-pressed={playbackRate === speed}
															onClick={() => setPlaybackRate(speed)}
															className={cn(
																"min-h-8 rounded-lg px-2.5 py-1 text-xs font-semibold tabular-nums transition-colors md:min-h-0 md:rounded-md md:px-1.5 md:py-0.5 md:text-[10px]",
																playbackRate === speed
																	? "bg-white text-black"
																	: "bg-white/15 text-white/85 hover:bg-white/25",
															)}
														>
															{speed}x
														</button>
													))}
												</div>
											</div>

											{/* Loop */}
											<button
												type="button"
												aria-pressed={isLooping}
												onClick={() => setIsLooping((prev) => !prev)}
												className="flex min-h-9 w-full items-center justify-between rounded-lg bg-white/10 px-2.5 py-1.5 text-xs font-medium transition-colors hover:bg-white/20 md:min-h-0 md:px-2 md:text-[11px]"
											>
												<span className="flex items-center gap-1.5">
													<Repeat
														aria-hidden="true"
														className="size-3.5 md:size-3"
													/>
													<span>Putar ulang</span>
												</span>
												<span className="text-[11px] font-bold md:text-[10px]">
													{isLooping ? "ON" : "OFF"}
												</span>
											</button>
										</div>
									)}
								</div>
							</div>
						</div>
					</div>
				</>
			)}
		</div>
	);
}
