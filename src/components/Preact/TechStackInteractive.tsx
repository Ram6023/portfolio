import { useEffect, useMemo, useRef, useState } from "preact/hooks";
import type { SkillCategory } from "../../utils/SkillStack";
import { LiquidGlassButton } from "../UI/apple-tahoe-liquid-glass-button";

export type SerializedSkill = {
    id: string;
    name: string;
    iconSrc: string;
    link: string;
    category: SkillCategory;
    role: string;
    description: string;
    accent: string;
};

type Props = {
    skills: SerializedSkill[];
};

type Quat = { w: number; x: number; y: number; z: number };

const mulQuat = (a: Quat, b: Quat): Quat => ({
    w: a.w * b.w - a.x * b.x - a.y * b.y - a.z * b.z,
    x: a.w * b.x + a.x * b.w + a.y * b.z - a.z * b.y,
    y: a.w * b.y - a.x * b.z + a.y * b.w + a.z * b.x,
    z: a.w * b.z + a.x * b.y - a.y * b.x + a.z * b.w,
});

const normQuat = (q: Quat): Quat => {
    const len = Math.hypot(q.w, q.x, q.y, q.z) || 1;
    return { w: q.w / len, x: q.x / len, y: q.y / len, z: q.z / len };
};

const TechStackInteractive = ({ skills }: Props) => {
    const [centeredId, setCenteredId] = useState<string>(
        skills.find((s) => s.name === "React.js")?.id ?? skills[0]?.id ?? "",
    );
    const [hoveredId, setHoveredId] = useState<string | null>(null);
    const [pinnedId, setPinnedId] = useState<string | null>(null);

    const orbitStageRef = useRef<HTMLDivElement | null>(null);
    const nodeRefs = useRef<(HTMLButtonElement | null)[]>([]);

    const animRef = useRef({
        quat: { w: 0.98, x: 0.1, y: 0.17, z: 0 } as Quat,
        velYaw: 0.0032,
        velPitch: 0.0008,
        targetYaw: 0.0032,
        targetPitch: 0.0008,
        isDragging: false,
        dragMoved: false,
        lastX: 0,
        lastY: 0,
        pointerInside: false,
        radius: 250,
        reducedMotion: false,
        currentCenteredId: skills[0]?.id ?? "",
    });

    // Fibonacci sphere unit vectors across all 43 technologies
    const spherePoints = useMemo(() => {
        const total = skills.length || 1;
        const goldenAngle = Math.PI * (1 + Math.sqrt(5));
        return skills.map((_, i) => {
            const phi = Math.acos(1 - (2 * (i + 0.5)) / total);
            const theta = goldenAngle * i;
            return {
                x: Math.cos(theta) * Math.sin(phi),
                y: Math.sin(theta) * Math.sin(phi),
                z: Math.cos(phi),
            };
        });
    }, [skills]);

    const activeId = hoveredId ?? pinnedId ?? centeredId;

    const activeSkill = useMemo(
        () => skills.find((s) => s.id === activeId) ?? skills[0],
        [skills, activeId],
    );

    const relatedSkills = useMemo(() => {
        if (!activeSkill) return [];
        return skills
            .filter(
                (s) =>
                    s.category === activeSkill.category &&
                    s.id !== activeSkill.id,
            )
            .slice(0, 3);
    }, [skills, activeSkill]);

    // Detect prefers-reduced-motion
    useEffect(() => {
        const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
        animRef.current.reducedMotion = mq.matches;
        const onChange = (e: MediaQueryListEvent) => {
            animRef.current.reducedMotion = e.matches;
        };
        mq.addEventListener("change", onChange);
        return () => mq.removeEventListener("change", onChange);
    }, []);

    // Scale sphere radius generously to stage dimensions
    useEffect(() => {
        const el = orbitStageRef.current;
        if (!el) return;

        const updateRadius = () => {
            const rect = el.getBoundingClientRect();
            const minDim = Math.min(rect.width, rect.height);
            const scaleFactor = rect.width < 500 ? 0.38 : 0.41;
            animRef.current.radius = Math.max(118, Math.min(275, minDim * scaleFactor));
        };
        updateRadius();

        const observer = new ResizeObserver(updateRadius);
        observer.observe(el);
        return () => observer.disconnect();
    }, []);

    // Gimbal-lock-free 360-degree quaternion projection + auto-center focus
    useEffect(() => {
        let rafId = 0;

        const renderFrame = () => {
            const state = animRef.current;

            if (!state.isDragging && !state.reducedMotion && !pinnedId) {
                if (!state.pointerInside) {
                    state.targetYaw = 0.0032;
                    state.targetPitch = 0.0008;
                }
                state.velYaw += (state.targetYaw - state.velYaw) * 0.08;
                state.velPitch += (state.targetPitch - state.velPitch) * 0.08;

                if (
                    Math.abs(state.velYaw) > 0.00001 ||
                    Math.abs(state.velPitch) > 0.00001
                ) {
                    const hy = state.velYaw * 0.5;
                    const hp = state.velPitch * 0.5;
                    const dqY: Quat = {
                        w: Math.cos(hy),
                        x: 0,
                        y: Math.sin(hy),
                        z: 0,
                    };
                    const dqX: Quat = {
                        w: Math.cos(hp),
                        x: Math.sin(hp),
                        y: 0,
                        z: 0,
                    };
                    state.quat = normQuat(
                        mulQuat(dqX, mulQuat(dqY, state.quat)),
                    );
                }
            }

            const { w, x, y, z } = state.quat;
            const xx = x * x;
            const yy = y * y;
            const zz = z * z;
            const xy = x * y;
            const xz = x * z;
            const yz = y * z;
            const wx = w * x;
            const wy = w * y;
            const wz = w * z;

            const m00 = 1 - 2 * (yy + zz);
            const m01 = 2 * (xy - wz);
            const m02 = 2 * (xz + wy);
            const m10 = 2 * (xy + wz);
            const m11 = 1 - 2 * (xx + zz);
            const m12 = 2 * (yz - wx);
            const m20 = 2 * (xz - wy);
            const m21 = 2 * (yz + wx);
            const m22 = 1 - 2 * (xx + yy);

            const radius = state.radius;
            const perspective = radius * 2.85;

            let bestId = state.currentCenteredId;
            let bestZ = -Infinity;
            let currentZ = -Infinity;

            for (let i = 0; i < spherePoints.length; i++) {
                const node = nodeRefs.current[i];
                if (!node) continue;

                const pt = spherePoints[i];
                const skill = skills[i];

                const rx = m00 * pt.x + m01 * pt.y + m02 * pt.z;
                const ry = m10 * pt.x + m11 * pt.y + m12 * pt.z;
                const rz = m20 * pt.x + m21 * pt.y + m22 * pt.z;

                if (rz > bestZ) {
                    bestZ = rz;
                    bestId = skill.id;
                }
                if (skill.id === state.currentCenteredId) {
                    currentZ = rz;
                }

                const scale = perspective / (perspective - rz * radius);
                const tx = rx * radius * scale;
                const ty = ry * radius * scale;

                const depthFactor = (rz + 1) / 2;
                const isFocused =
                    skill.id ===
                    (hoveredId ?? pinnedId ?? state.currentCenteredId);

                let opacity = 0.22 + depthFactor * 0.78;
                let finalScale = scale * (0.7 + depthFactor * 0.36);

                if (isFocused) {
                    opacity = 1;
                    finalScale *= 1.18;
                }

                const zIndex = isFocused
                    ? 150
                    : Math.round(depthFactor * 100) + 10;

                node.style.transform = `translate3d(${tx.toFixed(1)}px, ${ty.toFixed(1)}px, 0) scale(${finalScale.toFixed(3)})`;
                node.style.opacity = opacity.toFixed(3);
                node.style.zIndex = String(zIndex);
            }

            if (
                bestId &&
                bestId !== state.currentCenteredId &&
                bestZ > currentZ + 0.035
            ) {
                state.currentCenteredId = bestId;
                setCenteredId(bestId);
            }

            rafId = requestAnimationFrame(renderFrame);
        };

        rafId = requestAnimationFrame(renderFrame);
        return () => cancelAnimationFrame(rafId);
    }, [hoveredId, pinnedId, spherePoints, skills]);

    const handleOrbitPointerDown = (e: PointerEvent) => {
        animRef.current.isDragging = true;
        animRef.current.dragMoved = false;
        animRef.current.lastX = e.clientX;
        animRef.current.lastY = e.clientY;
    };

    const handleOrbitPointerMove = (e: PointerEvent) => {
        const stage = orbitStageRef.current;
        if (!stage) return;

        const state = animRef.current;
        state.pointerInside = true;

        if (state.isDragging) {
            const dx = e.clientX - state.lastX;
            const dy = e.clientY - state.lastY;
            if (Math.abs(dx) > 3 || Math.abs(dy) > 3) {
                state.dragMoved = true;
                if (pinnedId) setPinnedId(null);
            }

            const dYaw = dx * 0.0085;
            const dPitch = -dy * 0.0085;
            const hy = dYaw * 0.5;
            const hp = dPitch * 0.5;

            const dqY: Quat = {
                w: Math.cos(hy),
                x: 0,
                y: Math.sin(hy),
                z: 0,
            };
            const dqX: Quat = {
                w: Math.cos(hp),
                x: Math.sin(hp),
                y: 0,
                z: 0,
            };
            state.quat = normQuat(mulQuat(dqX, mulQuat(dqY, state.quat)));

            // Carry drag momentum into release inertia
            state.velYaw = dYaw;
            state.velPitch = dPitch;
            state.lastX = e.clientX;
            state.lastY = e.clientY;
            return;
        }

        if (!state.reducedMotion) {
            const rect = stage.getBoundingClientRect();
            const nx = ((e.clientX - rect.left) / (rect.width || 1) - 0.5) * 2; // -1 .. 1
            const ny = ((e.clientY - rect.top) / (rect.height || 1) - 0.5) * 2; // -1 .. 1

            // Keep tiny deadzone right at center; outside it, spin 360 smoothly with cursor
            const dist = Math.hypot(nx, ny);
            if (dist < 0.08) {
                state.targetYaw = 0.002;
                state.targetPitch = 0;
            } else {
                state.targetYaw = nx * 0.036;
                state.targetPitch = -ny * 0.032;
            }
        }
    };

    const handleOrbitPointerUp = () => {
        animRef.current.isDragging = false;
    };

    const handleOrbitPointerLeave = () => {
        animRef.current.isDragging = false;
        animRef.current.pointerInside = false;
    };

    return (
        <div class="Fade_Up w-full max-w-[1320px] mx-auto mt-2 grid grid-cols-1 lg:grid-cols-12 gap-6 items-center">
            {/* Line-Free 360-Degree Sphere */}
            <div class="lg:col-span-8 relative flex items-center justify-center">
                <div
                    ref={orbitStageRef}
                    onPointerDown={handleOrbitPointerDown}
                    onPointerMove={handleOrbitPointerMove}
                    onPointerUp={handleOrbitPointerUp}
                    onPointerLeave={handleOrbitPointerLeave}
                    class="relative w-full h-[360px] xs:h-[400px] sm:h-[500px] lg:h-[600px] xl:h-[640px] flex items-center justify-center select-none touch-pan-y lg:touch-none cursor-grab active:cursor-grabbing"
                >
                    {/* Soft ambient glow matching active tech */}
                    <div
                        aria-hidden="true"
                        class="pointer-events-none absolute w-64 h-64 sm:w-80 sm:h-80 rounded-full blur-[115px] opacity-20 transition-colors duration-500"
                        style={{
                            background: activeSkill?.accent ?? "#A855F7",
                        }}
                    />

                    {/* All 43 Tech Stack Nodes */}
                    {skills.map((skill, idx) => {
                        const isFocused = skill.id === activeId;
                        return (
                            <button
                                key={skill.id}
                                ref={(el) => {
                                    nodeRefs.current[idx] = el;
                                }}
                                type="button"
                                aria-label={`${skill.name} (${skill.category})`}
                                aria-pressed={isFocused}
                                onPointerEnter={() => setHoveredId(skill.id)}
                                onPointerLeave={() =>
                                    setHoveredId((prev) =>
                                        prev === skill.id ? null : prev,
                                    )
                                }
                                onFocus={() => setPinnedId(skill.id)}
                                onClick={() => {
                                    if (!animRef.current.dragMoved) {
                                        setPinnedId((prev) =>
                                            prev === skill.id ? null : skill.id,
                                        );
                                    }
                                }}
                                class={`group absolute left-1/2 top-1/2 -ml-6 -mt-6 sm:-ml-7 sm:-mt-7 lg:-ml-8 lg:-mt-8 w-12 h-12 sm:w-14 sm:h-14 lg:w-16 lg:h-16 rounded-2xl flex items-center justify-center transition-colors duration-200 backdrop-blur-md ${
                                    isFocused
                                        ? "bg-black/85 shadow-2xl"
                                        : "bg-black/50 hover:bg-black/75"
                                }`}
                                style={
                                    isFocused
                                        ? {
                                              boxShadow: `0 0 26px ${skill.accent}66, inset 0 0 0 1.5px ${skill.accent}`,
                                          }
                                        : {
                                              boxShadow:
                                                  "inset 0 0 0 1px rgba(255,255,255,0.12)",
                                          }
                                }
                            >
                                <img
                                    src={skill.iconSrc}
                                    alt=""
                                    width={32}
                                    height={32}
                                    loading="lazy"
                                    class="w-6 h-6 sm:w-7 sm:h-7 lg:w-8 lg:h-8 object-contain pointer-events-none select-none"
                                />
                                <span
                                    class={`pointer-events-none absolute -bottom-7 px-2.5 py-0.5 rounded-md text-[11px] font-medium whitespace-nowrap bg-black/90 text-white transition-opacity duration-200 ${
                                        isFocused
                                            ? "opacity-100"
                                            : "opacity-0 group-hover:opacity-100"
                                    }`}
                                >
                                    {skill.name}
                                </span>
                            </button>
                        );
                    })}
                </div>
            </div>

            {/* Compact Live Overview Beside the Sphere (Desktop only) */}
            {activeSkill && (
                <aside
                    aria-live="polite"
                    class="hidden lg:block lg:col-span-4 w-full lg:max-w-[360px] lg:ml-auto relative p-5 rounded-2xl bg-gradient-to-br from-white/[0.08] to-white/[0.02] backdrop-blur-md shadow-2xl overflow-hidden"
                    style={{
                        boxShadow: `0 0 36px ${activeSkill.accent}1A, inset 0 0 0 1px rgba(255,255,255,0.12)`,
                    }}
                >
                    <div
                        aria-hidden="true"
                        class="pointer-events-none absolute -top-20 -right-20 w-44 h-44 rounded-full blur-3xl opacity-25 transition-colors duration-500"
                        style={{ background: activeSkill.accent }}
                    />

                    <div class="relative z-10 flex flex-col gap-3.5">
                        <div class="flex items-center justify-between gap-2">
                            <span
                                class="px-2.5 py-0.5 rounded-full text-[11px] font-medium"
                                style={{
                                    color: activeSkill.accent,
                                    background: `${activeSkill.accent}1F`,
                                }}
                            >
                                {activeSkill.category}
                            </span>

                            <span class="text-[11px] text-white/50">
                                {hoveredId || pinnedId
                                    ? "Focused"
                                    : "Centered in Sphere"}
                            </span>
                        </div>

                        <div class="flex items-center gap-3.5">
                            <div
                                class="w-12 h-12 rounded-xl flex items-center justify-center bg-black/55 shrink-0 transition-shadow duration-300"
                                style={{
                                    boxShadow: `0 0 22px ${activeSkill.accent}3D, inset 0 0 0 1px rgba(255,255,255,0.14)`,
                                }}
                            >
                                <img
                                    src={activeSkill.iconSrc}
                                    alt={`${activeSkill.name} logo`}
                                    width={30}
                                    height={30}
                                    class="w-7 h-7 object-contain"
                                />
                            </div>

                            <div class="min-w-0">
                                <h3 class="font-ubuntu text-xl font-bold text-white truncate">
                                    {activeSkill.name}
                                </h3>
                                <p class="text-xs sm:text-sm text-white/65">
                                    {activeSkill.role}
                                </p>
                            </div>
                        </div>

                        <p class="text-xs sm:text-sm leading-relaxed text-white/80">
                            {activeSkill.description}
                        </p>

                        {relatedSkills.length > 0 && (
                            <div class="flex flex-col gap-1.5 pt-1">
                                <span class="text-[10px] uppercase tracking-wider text-white/45">
                                    Related {activeSkill.category}
                                </span>
                                <div class="flex flex-wrap gap-1.5">
                                    {relatedSkills.map((rel) => (
                                        <LiquidGlassButton
                                            key={rel.id}
                                            type="button"
                                            onClick={() => setPinnedId(rel.id)}
                                            interactive
                                            appearance="dark"
                                            material="clear"
                                            size="sm"
                                            refraction={6}
                                            className="px-2.5 py-1 rounded-lg text-[11px] font-normal text-white/85"
                                        >
                                            <img
                                                src={rel.iconSrc}
                                                alt=""
                                                width={12}
                                                height={12}
                                                class="w-3 h-3 object-contain"
                                            />
                                            <span>{rel.name}</span>
                                        </LiquidGlassButton>
                                    ))}
                                </div>
                            </div>
                        )}

                        <div class="pt-2 flex items-center justify-between gap-2">
                            {pinnedId ? (
                                <LiquidGlassButton
                                    type="button"
                                    onClick={() => setPinnedId(null)}
                                    interactive
                                    appearance="dark"
                                    material="clear"
                                    size="sm"
                                    refraction={8}
                                    className="px-3 py-1.5 text-[11px] text-white/75"
                                >
                                    Resume Auto-Focus ↻
                                </LiquidGlassButton>
                            ) : (
                                <span class="text-[11px] text-white/45">
                                    Move cursor or drag 360°
                                </span>
                            )}

                            <LiquidGlassButton
                                href={activeSkill.link}
                                target="_blank"
                                rel="noreferrer"
                                interactive
                                appearance="dark"
                                material="regular"
                                tint={/^#[\da-f]{6}$/i.test(activeSkill.accent) ? activeSkill.accent : undefined}
                                size="sm"
                                className="px-4 py-1.5 text-xs sm:text-sm font-medium text-white"
                            >
                                <span>Official Docs</span>
                                <span aria-hidden="true">↗</span>
                            </LiquidGlassButton>
                        </div>
                    </div>
                </aside>
            )}
        </div>
    );
};

export default TechStackInteractive;
