import { useEffect, useRef, useState } from "preact/hooks";
import {
	ArrowRight,
	ChevronRight,
	Code2,
	ExternalLink,
	Wrench,
} from "lucide-preact";
import { LiquidGlassButton } from "../UI/apple-tahoe-liquid-glass-button";

export interface ArcProjectItem {
	id: string;
	name: string;
	shortDesc: string;
	desc: string;
	shotSrc: string;
	logoSrc?: string;
	theme: string;
	status: string;
	link: string;
	source?: string;
	detailsHref: string;
	domain: string;
	tech: { title: string; iconSrc: string }[];
}

interface ArcProjectsProps {
	projects: ArcProjectItem[];
	curve?: number;
	spacing?: number;
	visible?: number;
	fade?: number;
	shrink?: number;
	blur?: number;
}

function mod(n: number, m: number): number {
	return ((n % m) + m) % m;
}

function getShortestCircularOffset(index: number, center: number, count: number): number {
	if (count <= 0) return 0;
	let raw = mod(index - center, count);
	if (raw > count / 2) raw -= count;
	return raw;
}

const ArcProjects = ({
	projects,
	curve = 0.55,
	spacing = 62,
	visible = 2,
	fade = 0.36,
	shrink = 0.12,
	blur = 0.8,
}: ArcProjectsProps) => {
	const count = projects.length;
	const [activeIndex, setActiveIndex] = useState(0);
	const [isCompact, setIsCompact] = useState(false);

	const stageRef = useRef<HTMLDivElement | null>(null);
	const arcContainerRef = useRef<HTMLDivElement | null>(null);
	const itemRefs = useRef<(HTMLButtonElement | null)[]>([]);
	const animRef = useRef({
		current: 0,
		target: 0,
		rafId: 0,
		running: false,
		reducedMotion: false,
	});
	const suppressClickRef = useRef(false);
	const snapTimerRef = useRef<number | null>(null);

	useEffect(() => {
		const el = stageRef.current;
		if (!el) return;

		const updateSize = () => {
			setIsCompact(el.clientWidth < 768);
		};
		updateSize();

		const ro = new ResizeObserver(updateSize);
		ro.observe(el);
		return () => ro.disconnect();
	}, []);

	useEffect(() => {
		const motionQuery = window.matchMedia("(prefers-reduced-motion: reduce)");
		animRef.current.reducedMotion = motionQuery.matches;

		const onMotionChange = (e: MediaQueryListEvent) => {
			animRef.current.reducedMotion = e.matches;
		};
		motionQuery.addEventListener("change", onMotionChange);
		return () => motionQuery.removeEventListener("change", onMotionChange);
	}, []);

	const applyArcTransforms = (centerPos: number) => {
		const useCircular = count >= 4;

		if (isCompact) {
			const containerW = arcContainerRef.current?.clientWidth || stageRef.current?.clientWidth || 360;
			const gap = 12;
			const maxSpread = Math.max(200, containerW * 0.58);

			const widths = projects.map((_, idx) => {
				const el = itemRefs.current[idx];
				return el ? Math.max(72, el.offsetWidth) : 120;
			});

			const computeSignedXForIntCenter = (centerIdx: number, targetIdx: number): number => {
				const offset = useCircular
					? getShortestCircularOffset(targetIdx, centerIdx, count)
					: targetIdx - centerIdx;
				if (offset === 0) return 0;

				const stepDir = offset > 0 ? 1 : -1;
				const steps = Math.abs(offset);
				let dist = 0;
				let curr = centerIdx;

				for (let s = 0; s < steps; s++) {
					const next = useCircular ? mod(curr + stepDir, count) : curr + stepDir;
					dist += (widths[curr] * 0.5) + (widths[next] * 0.5) + gap;
					curr = next;
				}
				return stepDir * dist;
			};

			const baseIdx = useCircular ? mod(Math.floor(centerPos), count) : Math.floor(centerPos);
			const nextIdx = useCircular ? mod(baseIdx + 1, count) : Math.min(count - 1, baseIdx + 1);
			const frac = centerPos - Math.floor(centerPos);

			for (let i = 0; i < count; i++) {
				const node = itemRefs.current[i];
				if (!node) continue;

				const x0 = computeSignedXForIntCenter(baseIdx, i);
				const x1 = computeSignedXForIntCenter(nextIdx, i);
				// Avoid interpolating across a circular wrap jump
				const x = Math.abs(x1 - x0) > containerW ? (frac < 0.5 ? x0 : x1) : x0 + (x1 - x0) * frac;

				const u = x / maxSpread;
				const absU = Math.abs(u);

				// U-shape: lowest at center, curving upward on left and right arms
				const y = 14 - Math.min(36, u * u * 28);
				const deg = Math.max(-18, Math.min(18, -u * 15));
				const scale = Math.max(0.78, 1 - absU * 0.16);
				const opacity = absU <= 1.55 ? Math.max(0, 1 - absU * 0.52) : 0;
				const itemBlur = absU > 0.65 ? Math.min(1.8, (absU - 0.55) * blur) : 0;

				node.style.transform = `translate3d(${x.toFixed(2)}px, ${y.toFixed(2)}px, 0) rotate(${deg.toFixed(2)}deg) scale(${scale.toFixed(3)})`;
				node.style.opacity = opacity.toFixed(3);
				node.style.filter = itemBlur > 0.05 ? `blur(${itemBlur.toFixed(2)}px)` : "none";
				node.style.pointerEvents = opacity > 0.12 ? "auto" : "none";
				node.style.zIndex = String(Math.round(10 - absU * 4));
			}
			return;
		}

		const effectiveVisible = visible;
		const radius = 210 / Math.max(0.25, curve);
		const stepAngle = spacing / radius;

		for (let i = 0; i < count; i++) {
			const node = itemRefs.current[i];
			if (!node) continue;

			const offset = useCircular
				? getShortestCircularOffset(i, centerPos, count)
				: i - centerPos;
			const absOffset = Math.abs(offset);

			const isWithinRange = absOffset <= effectiveVisible + 0.6;
			const opacity = isWithinRange ? Math.max(0, 1 - absOffset * fade) : 0;
			const scale = Math.max(0.68, 1 - absOffset * shrink);
			const itemBlur = absOffset > 0.35 ? Math.min(4, absOffset * blur) : 0;

			const theta = offset * stepAngle;
			const x = (Math.cos(theta) - 1) * (radius * 1.35);
			const y = Math.sin(theta) * radius;
			const deg = ((theta * 180) / Math.PI) * 0.98;
			node.style.transform = `translate3d(${x.toFixed(2)}px, ${y.toFixed(2)}px, 0) rotate(${deg.toFixed(2)}deg) scale(${scale.toFixed(3)})`;

			node.style.opacity = opacity.toFixed(3);
			node.style.filter = itemBlur > 0.05 ? `blur(${itemBlur.toFixed(2)}px)` : "none";
			node.style.pointerEvents = opacity > 0.08 ? "auto" : "none";
			node.style.zIndex = String(Math.round(10 - absOffset * 2));
		}
	};

	const startAnimationLoop = () => {
		const state = animRef.current;
		if (state.reducedMotion) {
			state.current = state.target;
			applyArcTransforms(state.current);
			return;
		}
		if (state.running) return;
		state.running = true;

		const tick = () => {
			if (!state.running) return;
			const useCircular = count >= 4;

			const delta = useCircular
				? getShortestCircularOffset(state.target, state.current, count)
				: state.target - state.current;

			if (Math.abs(delta) < 0.0015) {
				state.current = state.target;
				state.running = false;
				applyArcTransforms(state.current);
				return;
			}

			state.current += delta * 0.18;
			if (useCircular) {
				state.current = mod(state.current, count);
			}
			applyArcTransforms(state.current);
			state.rafId = requestAnimationFrame(tick);
		};

		state.rafId = requestAnimationFrame(tick);
	};

	const setTargetPosition = (nextTarget: number, snapDelayMs?: number) => {
		const useCircular = count >= 4;
		const normalizedTarget = useCircular
			? mod(nextTarget, count)
			: Math.max(0, Math.min(count - 1, nextTarget));

		animRef.current.target = normalizedTarget;
		const nearestIndex = useCircular
			? mod(Math.round(normalizedTarget), count)
			: Math.round(normalizedTarget);

		setActiveIndex((prev) => (prev === nearestIndex ? prev : nearestIndex));
		startAnimationLoop();

		if (snapTimerRef.current !== null) {
			window.clearTimeout(snapTimerRef.current);
			snapTimerRef.current = null;
		}

		if (snapDelayMs !== undefined) {
			snapTimerRef.current = window.setTimeout(() => {
				snapTimerRef.current = null;
				const snapped = useCircular
					? mod(Math.round(animRef.current.target), count)
					: Math.round(animRef.current.target);
				animRef.current.target = snapped;
				setActiveIndex(snapped);
				startAnimationLoop();
			}, snapDelayMs);
		}
	};

	useEffect(() => {
		applyArcTransforms(animRef.current.current);
	}, [isCompact, count, curve, spacing, visible, fade, shrink, blur]);

	useEffect(() => {
		const arcEl = arcContainerRef.current;
		if (!arcEl || count === 0) return;

		const handleWheel = (e: WheelEvent) => {
			if (isCompact && Math.abs(e.deltaY) > Math.abs(e.deltaX)) {
				return;
			}
			e.preventDefault();
			e.stopPropagation();

			const rawDelta =
				Math.abs(e.deltaY) >= Math.abs(e.deltaX) ? e.deltaY : e.deltaX;
			const multiplier =
				e.deltaMode === 1 ? 32 : e.deltaMode === 2 ? 240 : 1;
			const deltaPx = rawDelta * multiplier;

			setTargetPosition(animRef.current.target + deltaPx / 75, 130);
		};

		let dragging = false;
		let hasMoved = false;
		let axisLocked: "horizontal" | "vertical" | null = null;
		let startX = 0;
		let startY = 0;
		let startTarget = 0;

		const handlePointerDown = (e: PointerEvent) => {
			if (e.button !== 0 && e.pointerType === "mouse") return;
			dragging = true;
			hasMoved = false;
			axisLocked = isCompact ? null : "vertical";
			startX = e.clientX;
			startY = e.clientY;
			startTarget = animRef.current.target;
			if (snapTimerRef.current !== null) {
				window.clearTimeout(snapTimerRef.current);
				snapTimerRef.current = null;
			}
		};

		const handlePointerMove = (e: PointerEvent) => {
			if (!dragging) return;
			const dx = e.clientX - startX;
			const dy = e.clientY - startY;

			if (axisLocked === null) {
				if (Math.abs(dx) < 6 && Math.abs(dy) < 6) return;
				axisLocked = Math.abs(dx) >= Math.abs(dy) ? "horizontal" : "vertical";
				if (axisLocked === "vertical") {
					dragging = false;
					return;
				}
			}

			const diff = isCompact ? dx : dy;
			if (Math.abs(diff) > 6) {
				hasMoved = true;
			}
			if (hasMoved) {
				const dragScale = isCompact ? 140 : 65;
				setTargetPosition(startTarget - diff / dragScale);
			}
		};

		const finishDrag = () => {
			if (!dragging) return;
			dragging = false;
			if (hasMoved) {
				suppressClickRef.current = true;
				window.setTimeout(() => {
					suppressClickRef.current = false;
				}, 60);
				setTargetPosition(Math.round(animRef.current.target));
			}
		};

		arcEl.addEventListener("wheel", handleWheel, { passive: false });
		arcEl.addEventListener("pointerdown", handlePointerDown);
		window.addEventListener("pointermove", handlePointerMove);
		window.addEventListener("pointerup", finishDrag);
		window.addEventListener("pointercancel", finishDrag);

		return () => {
			arcEl.removeEventListener("wheel", handleWheel);
			arcEl.removeEventListener("pointerdown", handlePointerDown);
			window.removeEventListener("pointermove", handlePointerMove);
			window.removeEventListener("pointerup", finishDrag);
			window.removeEventListener("pointercancel", finishDrag);
		};
	}, [isCompact, count]);

	useEffect(() => {
		return () => {
			animRef.current.running = false;
			cancelAnimationFrame(animRef.current.rafId);
			if (snapTimerRef.current !== null) {
				window.clearTimeout(snapTimerRef.current);
			}
		};
	}, []);

	if (count === 0) return null;

	const activeProject = projects[activeIndex] ?? projects[0];

	const stepProject = (dir: -1 | 1) => {
		const next = mod(activeIndex + dir, count);
		setTargetPosition(next);
	};

	const handleItemClick = (index: number) => {
		if (suppressClickRef.current) return;
		setTargetPosition(index);
	};

	const handleKeyDown = (e: KeyboardEvent) => {
		if (e.key === "ArrowDown" || e.key === "ArrowRight") {
			e.preventDefault();
			stepProject(1);
		} else if (e.key === "ArrowUp" || e.key === "ArrowLeft") {
			e.preventDefault();
			stepProject(-1);
		}
	};

	return (
		<div
			ref={stageRef}
			class="Fade_Up w-full max-w-6xl mx-auto px-0 sm:px-4 lg:px-8 pb-8"
		>
			<div class="flex flex-col md:flex-row items-center gap-6 md:gap-8 lg:gap-12">
				{/* Left Column: Landscape Preview Card + Live Site Button Below */}
				<div class="w-full md:w-[60%] lg:w-[62%] flex flex-col gap-4">
					{/* Landscape Card -> Click to open project description */}
					<a
						href={activeProject.detailsHref}
						aria-label={`Open ${activeProject.name} project description`}
						class="group relative block w-full aspect-[16/10] rounded-2xl overflow-hidden border border-foreground/15 bg-foreground/[0.03] shadow-2xl transition-all duration-500 hover:border-foreground/30 focus:outline-none focus-visible:ring-2 focus-visible:ring-primary"
						style={{
							boxShadow: `0 22px 55px -20px ${activeProject.theme}45`,
						}}
					>
						{projects.map((project, index) => {
							const isActive = index === activeIndex;
							return (
								<img
									key={project.id}
									src={project.shotSrc}
									alt={`${project.name} preview`}
									loading={index === 0 ? "eager" : "lazy"}
									class={`absolute inset-0 w-full h-full object-cover transition-all duration-500 ease-out ${
										isActive
											? "opacity-100 scale-100 group-hover:scale-[1.04]"
											: "opacity-0 scale-[1.04] pointer-events-none"
									}`}
								/>
							);
						})}

						<div class="absolute inset-0 bg-gradient-to-t from-black/75 via-black/15 to-transparent opacity-80 group-hover:opacity-90 transition-opacity duration-300" />

						{activeProject.status === "development" && (
							<div class="absolute top-4 right-4 z-10 inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-black/65 backdrop-blur-md border border-orange-500/40 text-orange-300 text-xs font-medium">
								<Wrench size={12} />
								<span>In Development</span>
							</div>
						)}

						<div class="absolute inset-x-0 bottom-0 p-4 sm:p-5 flex items-end justify-between gap-4 z-10">
							<div class="flex items-center gap-3 min-w-0">
								{activeProject.logoSrc && (
									<div class="p-2 rounded-xl bg-black/50 backdrop-blur-md border border-white/15 shrink-0">
										<img
											src={activeProject.logoSrc}
											alt={`${activeProject.name} logo`}
											class="w-7 h-7 sm:w-8 sm:h-8 object-contain"
										/>
									</div>
								)}
								<div class="min-w-0">
									<p class="font-ubuntu text-lg sm:text-xl font-bold text-white truncate">
										{activeProject.name}
									</p>
									<p class="text-xs sm:text-sm text-white/75 truncate">
										{activeProject.domain}
									</p>
								</div>
							</div>

							<span class="inline-flex items-center gap-1.5 px-2.5 sm:px-3.5 py-1 sm:py-1.5 rounded-full bg-white/15 backdrop-blur-md border border-white/25 text-white text-[11px] sm:text-sm font-medium shrink-0 transition-transform duration-300 group-hover:translate-x-0.5">
								<span class="hidden xs:inline">Project Details</span>
								<span class="xs:hidden">Details</span>
								<ArrowRight size={14} class="transition-transform duration-300 group-hover:translate-x-1" />
							</span>
						</div>
					</a>

					{/* Below Card: Description Summary & Live Site Button */}
					<div class="flex flex-col sm:flex-row sm:items-center justify-between gap-4 px-1">
						<p class="text-sm text-foreground/75 leading-relaxed line-clamp-2 flex-1">
							{activeProject.shortDesc}
						</p>

						<div class="flex items-center gap-2.5 shrink-0">
							{activeProject.source && (
								<LiquidGlassButton
									href={activeProject.source}
									target="_blank"
									rel="noreferrer"
									aria-label={`View source code for ${activeProject.name}`}
									interactive
									appearance="dark"
									material="clear"
									size="sm"
									className="px-4 py-2.5 text-sm font-medium text-foreground"
								>
									<Code2 size={15} />
									<span>Source</span>
								</LiquidGlassButton>
							)}

							<LiquidGlassButton
								href={activeProject.link}
								target="_blank"
								rel="noreferrer"
								interactive
								appearance="dark"
								material="regular"
								tint={/^#[\da-f]{6}$/i.test(activeProject.theme) ? activeProject.theme : undefined}
								size="sm"
								className="px-5 py-2.5 text-sm font-semibold text-white"
							>
								<span>Live Site</span>
								<ExternalLink size={15} />
							</LiquidGlassButton>
						</div>
					</div>
				</div>

				{/* Right Column (or Bottom Strip on Mobile): Scrollable Arc List */}
				<div
					class="w-full md:w-[40%] lg:w-[38%] flex flex-col items-center"
					onKeyDown={handleKeyDown}
				>
					{isCompact ? (
						/* Mobile U-Shape Horizontal Scrollable Arc */
						<div class="w-full flex flex-col items-center gap-2 pt-1">
							<div
								ref={arcContainerRef}
								class="relative w-full h-[120px] overflow-hidden flex items-center justify-center cursor-grab active:cursor-grabbing select-none"
								style={{
									touchAction: "pan-y",
									maskImage:
										"linear-gradient(to right, transparent 0%, black 7%, black 93%, transparent 100%)",
									WebkitMaskImage:
										"linear-gradient(to right, transparent 0%, black 7%, black 93%, transparent 100%)",
								}}
							>
								{projects.map((project, index) => {
									const isActive = index === activeIndex;
									return (
										<button
											key={project.id}
											ref={(el) => {
												itemRefs.current[index] = el;
											}}
											type="button"
											onClick={() => handleItemClick(index)}
											aria-pressed={isActive}
											class="absolute flex flex-col items-center justify-center text-center cursor-pointer focus:outline-none px-2 whitespace-nowrap origin-center will-change-transform transition-colors duration-300"
										>
											<span
												class={`font-ubuntu text-base sm:text-lg font-bold tracking-tight ${
													isActive ? "text-transparent bg-clip-text" : "text-foreground/45 hover:text-foreground/75"
												}`}
												style={
													isActive
														? {
																backgroundImage: `linear-gradient(90deg, ${project.theme}, var(--text) 140%)`,
															}
														: undefined
												}
											>
												{project.name}
											</span>
											<span
												class={`text-[11px] text-foreground/60 mt-0.5 transition-opacity duration-300 ${
													isActive ? "opacity-100" : "opacity-0"
												}`}
											>
												{project.domain}
											</span>
										</button>
									);
								})}
							</div>

							<p class="text-[11px] text-foreground/45 tracking-wide text-center">
								Swipe the names left or right to explore projects
							</p>
						</div>
					) : (
						/* Desktop Vertical Scrollable Arc List */
						<div class="w-full flex flex-col items-start">
							<div
								ref={arcContainerRef}
								class="relative w-full h-[350px] lg:h-[385px] flex items-center justify-start overflow-hidden pl-12 lg:pl-14 cursor-grab active:cursor-grabbing select-none"
								style={{ touchAction: "none" }}
							>
								<div
									class="relative w-full h-full flex items-center"
									role="listbox"
									aria-label="Projects"
								>
									{projects.map((project, index) => {
										const isActive = index === activeIndex;
										return (
											<button
												key={project.id}
												ref={(el) => {
													itemRefs.current[index] = el;
												}}
												type="button"
												role="option"
												aria-selected={isActive}
												onClick={() => handleItemClick(index)}
												class="group/arc absolute left-0 max-w-full flex items-center gap-3 text-left cursor-pointer focus:outline-none origin-left will-change-transform py-1 pr-2"
											>
												<ChevronRight
													size={18}
													class={`shrink-0 transition-all duration-300 ${
														isActive
															? "opacity-100 translate-x-0"
															: "opacity-0 -translate-x-2"
													}`}
													style={{ color: project.theme }}
												/>
												<div class="flex flex-col min-w-0">
													<span
														class={`font-ubuntu text-xl lg:text-[1.65rem] font-bold leading-tight transition-colors duration-300 ${
															isActive
																? "text-transparent bg-clip-text"
																: "text-foreground/40 group-hover/arc:text-foreground/75"
														}`}
														style={
															isActive
																? {
																		backgroundImage: `linear-gradient(90deg, ${project.theme}, var(--text) 145%)`,
																	}
																: undefined
														}
													>
														{project.name}
													</span>
													<span
														class={`text-xs text-foreground/60 transition-all duration-300 ${
															isActive
																? "opacity-100 max-h-6 mt-0.5"
																: "opacity-0 max-h-0 overflow-hidden"
														}`}
													>
														{project.domain}
													</span>
												</div>
											</button>
										);
									})}
								</div>
							</div>
							<p class="text-[11px] text-foreground/45 tracking-wide pl-12 lg:pl-14 mt-1">
								Scroll or drag the names to explore projects
							</p>
						</div>
					)}
				</div>
			</div>
		</div>
	);
};

export default ArcProjects;
