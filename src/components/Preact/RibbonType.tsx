import { useEffect, useRef } from "preact/hooks";
import * as THREE from "three";

export interface RibbonTypeProps {
	taglines?: string[];
	separator?: string;
	colors?: [string, string];
	ribbonWidth?: number;
	textScale?: number;
	amplitude?: number;
	frequency?: number;
	depth?: number;
	twist?: number;
	twistSpeed?: number;
	speed?: number;
	flow?: number;
	tilt?: number;
	direction?: "left" | "right";
	fontFamily?: string;
	fontWeight?: number | string;
	letterSpacing?: number;
	className?: string;
}

const DEFAULT_TAGLINES = [
	"BUILDING DIGITAL EXPERIENCES",
	"CODE WITH PURPOSE",
	"FROM CONCEPT TO CREATION",
	"TURN VISION INTO REALITY",
];

const VERTEX_SHADER = /* glsl */ `
varying vec2 vUv;
varying vec3 vNormal;
varying vec3 vViewDir;

void main() {
	vUv = uv;
	vec4 mvPosition = modelViewMatrix * vec4(position, 1.0);
	vNormal = normalize(normalMatrix * normal);
	vViewDir = normalize(-mvPosition.xyz);
	gl_Position = projectionMatrix * mvPosition;
}
`;

const FRAGMENT_SHADER = /* glsl */ `
precision highp float;

uniform sampler2D uMap;
uniform vec3 uRibbonColor;
uniform vec3 uTextColor;
uniform float uRepeatX;
uniform float uOffset;

varying vec2 vUv;
varying vec3 vNormal;
varying vec3 vViewDir;

void main() {
	float edgeAlpha = smoothstep(0.0, 0.025, vUv.y) * smoothstep(1.0, 0.975, vUv.y);
	if (edgeAlpha < 0.02) discard;

	vec3 N = normalize(vNormal);
	if (!gl_FrontFacing) N = -N;
	vec3 V = normalize(vViewDir);

	// Studio key + fill lighting for silky satin sheen
	vec3 L1 = normalize(vec3(-0.32, 0.68, 0.72));
	vec3 L2 = normalize(vec3(0.55, -0.30, 0.65));

	float wrapDiff1 = clamp(dot(N, L1) * 0.52 + 0.54, 0.0, 1.0);
	float wrapDiff2 = clamp(dot(N, L2) * 0.35 + 0.35, 0.0, 1.0);

	vec3 H1 = normalize(L1 + V);
	float broadSheen = pow(max(dot(N, H1), 0.0), 8.0);
	float crispSheen = pow(max(dot(N, H1), 0.0), 28.0);
	float fresnelSheen = pow(1.0 - max(dot(N, V), 0.0), 2.4);

	vec3 shadowTone = uRibbonColor * vec3(0.30, 0.22, 0.24);
	vec3 midTone = uRibbonColor;
	vec3 highlightTone = mix(uRibbonColor, vec3(1.0, 0.58, 0.58), 0.68);

	vec3 satin = mix(shadowTone, midTone, wrapDiff1 * 0.85 + wrapDiff2 * 0.15);
	satin = mix(satin, highlightTone, clamp(broadSheen * 0.55 + crispSheen * 0.32 + fresnelSheen * 0.18, 0.0, 1.0));

	if (!gl_FrontFacing) {
		satin *= 0.80;
	}

	vec2 textUv = vec2(vUv.x * uRepeatX + uOffset, vUv.y);
	vec4 tex = texture2D(uMap, textUv);

	// Printed ink picks up gentle 3D lighting while staying crisp and legible
	vec3 printedText = uTextColor * (0.86 + 0.14 * wrapDiff1);
	vec3 finalColor = mix(satin, printedText, tex.a);

	gl_FragColor = vec4(finalColor, edgeAlpha);
}
`;

function applyLetterSpacing(ctx: CanvasRenderingContext2D, letterSpacingPx: number): boolean {
	if (typeof ctx.letterSpacing === "string") {
		ctx.letterSpacing = `${letterSpacingPx}px`;
		return true;
	}
	return false;
}

function measureTextWidth(
	ctx: CanvasRenderingContext2D,
	text: string,
	letterSpacingPx: number,
): number {
	if (applyLetterSpacing(ctx, letterSpacingPx)) {
		return ctx.measureText(text).width;
	}
	return ctx.measureText(text).width + Math.max(0, text.length - 1) * letterSpacingPx;
}

function buildTextTexture(
	phrase: string,
	textColor: string,
	fontFamily: string,
	fontWeight: number | string,
	textScale: number,
	letterSpacingEm: number,
	maxAnisotropy: number,
	maxTextureSize: number,
): { texture: THREE.CanvasTexture; aspect: number } {
	const targetHeight = 200;
	const maxCanvasWidth = Math.min(4096, maxTextureSize);

	const measureCanvas = document.createElement("canvas");
	const mCtx = measureCanvas.getContext("2d");

	let canvasHeight = targetHeight;
	let fontSize = Math.round(canvasHeight * textScale);
	let phraseWidth = 2048;

	if (mCtx) {
		mCtx.font = `${fontWeight} ${fontSize}px ${fontFamily}`;
		phraseWidth = Math.ceil(measureTextWidth(mCtx, phrase, fontSize * letterSpacingEm));

		// Scale height proportionally instead of squishing characters if phrase exceeds max texture width
		if (phraseWidth > maxCanvasWidth) {
			const fitRatio = maxCanvasWidth / phraseWidth;
			canvasHeight = Math.max(64, Math.floor(targetHeight * fitRatio));
			fontSize = Math.max(24, Math.round(canvasHeight * textScale));
			mCtx.font = `${fontWeight} ${fontSize}px ${fontFamily}`;
			phraseWidth = Math.min(
				maxCanvasWidth,
				Math.ceil(measureTextWidth(mCtx, phrase, fontSize * letterSpacingEm)),
			);
		}
	}

	const canvasWidth = Math.max(256, Math.min(maxCanvasWidth, phraseWidth));
	const canvas = document.createElement("canvas");
	canvas.width = canvasWidth;
	canvas.height = canvasHeight;

	const ctx = canvas.getContext("2d");
	if (ctx) {
		ctx.clearRect(0, 0, canvasWidth, canvasHeight);
		ctx.font = `${fontWeight} ${fontSize}px ${fontFamily}`;
		ctx.fillStyle = textColor;
		ctx.textBaseline = "middle";
		ctx.textAlign = "left";

		const letterSpacingPx = fontSize * letterSpacingEm;
		const centerY = canvasHeight * 0.52;

		if (applyLetterSpacing(ctx, letterSpacingPx)) {
			ctx.fillText(phrase, 0, centerY);
		} else {
			let x = 0;
			for (const ch of phrase) {
				ctx.fillText(ch, x, centerY);
				x += ctx.measureText(ch).width + letterSpacingPx;
			}
		}
	}

	const texture = new THREE.CanvasTexture(canvas);
	texture.wrapS = THREE.RepeatWrapping;
	texture.wrapT = THREE.ClampToEdgeWrapping;
	texture.colorSpace = THREE.SRGBColorSpace;
	texture.anisotropy = Math.min(8, maxAnisotropy);
	texture.minFilter = THREE.LinearMipmapLinearFilter;
	texture.magFilter = THREE.LinearFilter;
	texture.needsUpdate = true;

	return {
		texture,
		aspect: canvasWidth / canvasHeight,
	};
}

const RibbonType = ({
	taglines = DEFAULT_TAGLINES,
	separator = "  •  ",
	colors = ["#dc2626", "#ffffff"],
	ribbonWidth = 74,
	textScale = 0.52,
	amplitude = 56,
	frequency = 1.1,
	depth = 95,
	twist = 0.13,
	twistSpeed = 0.12,
	speed = 88,
	flow = 0.36,
	tilt = -6,
	direction = "left",
	fontFamily = '"Ubuntu", "Poppins", system-ui, sans-serif',
	fontWeight = 700,
	letterSpacing = 0.06,
	className = "",
}: RibbonTypeProps) => {
	const containerRef = useRef<HTMLDivElement | null>(null);
	const taglinesKey = taglines.join("\u0000");
	const [ribbonHex, textHex] = colors;

	useEffect(() => {
		const container = containerRef.current;
		if (!container) return;

		const phrase = `${taglines.map((t) => t.trim()).filter(Boolean).join(separator)}${separator}`;

		const scene = new THREE.Scene();
		const fov = 34;
		const camera = new THREE.PerspectiveCamera(fov, 1, 1, 4000);

		let renderer: THREE.WebGLRenderer;
		try {
			renderer = new THREE.WebGLRenderer({
				alpha: true,
				antialias: true,
				powerPreference: "high-performance",
			});
		} catch {
			return;
		}

		renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
		renderer.outputColorSpace = THREE.SRGBColorSpace;
		renderer.domElement.style.display = "block";
		renderer.domElement.style.width = "100%";
		renderer.domElement.style.height = "100%";
		renderer.domElement.style.pointerEvents = "none";
		container.appendChild(renderer.domElement);

		const maxAnisotropy = renderer.capabilities.getMaxAnisotropy();
		const maxTextureSize = renderer.capabilities.maxTextureSize || 4096;
		let { texture, aspect: texAspect } = buildTextTexture(
			phrase,
			textHex,
			fontFamily,
			fontWeight,
			textScale,
			letterSpacing,
			maxAnisotropy,
			maxTextureSize,
		);

		const SEGMENTS_X = 180;
		const SEGMENTS_Y = 8;
		const vertexCount = (SEGMENTS_X + 1) * (SEGMENTS_Y + 1);
		const positions = new Float32Array(vertexCount * 3);
		const uvs = new Float32Array(vertexCount * 2);
		const indices: number[] = [];

		for (let i = 0; i <= SEGMENTS_X; i++) {
			const u = i / SEGMENTS_X;
			for (let j = 0; j <= SEGMENTS_Y; j++) {
				const v = j / SEGMENTS_Y;
				const idx = i * (SEGMENTS_Y + 1) + j;
				uvs[idx * 2] = u;
				uvs[idx * 2 + 1] = v;
			}
		}

		for (let i = 0; i < SEGMENTS_X; i++) {
			for (let j = 0; j < SEGMENTS_Y; j++) {
				const a = i * (SEGMENTS_Y + 1) + j;
				const b = (i + 1) * (SEGMENTS_Y + 1) + j;
				const c = (i + 1) * (SEGMENTS_Y + 1) + (j + 1);
				const d = i * (SEGMENTS_Y + 1) + (j + 1);
				indices.push(a, b, d);
				indices.push(b, c, d);
			}
		}

		const geometry = new THREE.BufferGeometry();
		geometry.setAttribute("position", new THREE.BufferAttribute(positions, 3));
		geometry.setAttribute("uv", new THREE.BufferAttribute(uvs, 2));
		geometry.setIndex(indices);

		const material = new THREE.ShaderMaterial({
			vertexShader: VERTEX_SHADER,
			fragmentShader: FRAGMENT_SHADER,
			side: THREE.DoubleSide,
			transparent: true,
			depthTest: true,
			depthWrite: true,
			uniforms: {
				uMap: { value: texture },
				uRibbonColor: { value: new THREE.Color(ribbonHex) },
				uTextColor: { value: new THREE.Color(textHex) },
				uRepeatX: { value: 4.0 },
				uOffset: { value: 0.0 },
			},
		});

		const mesh = new THREE.Mesh(geometry, material);
		mesh.rotation.x = THREE.MathUtils.degToRad(tilt);
		scene.add(mesh);

		const refUp = new THREE.Vector3(0, 1, 0);
		const pCurr = new THREE.Vector3();
		const pNext = new THREE.Vector3();
		const pPrev = new THREE.Vector3();
		const tangent = new THREE.Vector3();
		const faceNormal = new THREE.Vector3();
		const widthDir = new THREE.Vector3();

		let viewWidth = container.clientWidth || window.innerWidth;
		let viewHeight = container.clientHeight || 280;
		let scale = 1;
		let spanX = viewWidth * 1.3;
		let tileWorldWidth = 500;

		const evalCenterline = (t: number, time: number, target: THREE.Vector3) => {
			const wAmp = amplitude * scale;
			const wDepth = depth * scale;
			const phase = t * frequency * Math.PI * 2 - time * flow;
			const x = (t - 0.5) * spanX;
			const y =
				Math.sin(phase) * wAmp +
				Math.sin(phase * 0.5 + time * flow * 0.45) * (wAmp * 0.16);
			const z = Math.cos(phase * 0.85 + 0.55) * wDepth;
			target.set(x, y, z);
		};

		const updateRibbonGeometry = (time: number) => {
			const wWidth = ribbonWidth * scale;
			const posAttr = geometry.getAttribute("position") as THREE.BufferAttribute;
			const arr = posAttr.array as Float32Array;
			const eps = 1 / SEGMENTS_X;

			for (let i = 0; i <= SEGMENTS_X; i++) {
				const t = i / SEGMENTS_X;
				evalCenterline(t, time, pCurr);
				evalCenterline(Math.min(1, t + eps), time, pNext);
				evalCenterline(Math.max(0, t - eps), time, pPrev);

				tangent.subVectors(pNext, pPrev).normalize();
				faceNormal.crossVectors(tangent, refUp).normalize();
				widthDir.crossVectors(faceNormal, tangent).normalize();

				const twistAngle =
					Math.sin(t * Math.PI * 2 * 1.1 - time * twistSpeed * Math.PI * 2) *
					(twist * Math.PI * 2);
				widthDir.applyAxisAngle(tangent, twistAngle);

				for (let j = 0; j <= SEGMENTS_Y; j++) {
					const v = j / SEGMENTS_Y - 0.5;
					const idx = (i * (SEGMENTS_Y + 1) + j) * 3;
					arr[idx] = pCurr.x + widthDir.x * (v * wWidth);
					arr[idx + 1] = pCurr.y + widthDir.y * (v * wWidth);
					arr[idx + 2] = pCurr.z + widthDir.z * (v * wWidth);
				}
			}

			posAttr.needsUpdate = true;
			geometry.computeVertexNormals();
		};

		const handleResize = () => {
			if (!container) return;
			viewWidth = Math.max(1, container.clientWidth);
			viewHeight = Math.max(1, container.clientHeight);

			camera.aspect = viewWidth / viewHeight;
			const camDist = viewHeight / (2 * Math.tan(THREE.MathUtils.degToRad(fov / 2)));
			camera.position.set(0, 0, camDist);
			camera.lookAt(0, 0, 0);
			camera.updateProjectionMatrix();

			renderer.setSize(viewWidth, viewHeight, false);

			scale = Math.max(0.56, Math.min(1.12, viewHeight / 300));
			const farScale = (camDist + depth * scale) / camDist;
			spanX = viewWidth * farScale * 1.28;

			// Compute baseline arc length so text remains 1:1 unstretched
			let arcLen = 0;
			evalCenterline(0, 0, pPrev);
			for (let i = 1; i <= 120; i++) {
				evalCenterline(i / 120, 0, pCurr);
				arcLen += pCurr.distanceTo(pPrev);
				pPrev.copy(pCurr);
			}

			const wWidth = ribbonWidth * scale;
			tileWorldWidth = wWidth * texAspect;
			material.uniforms.uRepeatX.value = arcLen / Math.max(1, tileWorldWidth);
		};

		let elapsed = 0;
		handleResize();
		updateRibbonGeometry(elapsed);
		renderer.render(scene, camera);

		// Redraw texture once web fonts (Ubuntu) have finished loading
		let disposed = false;
		document.fonts?.ready.then(() => {
			if (disposed) return;
			const rebuilt = buildTextTexture(
				phrase,
				textHex,
				fontFamily,
				fontWeight,
				textScale,
				letterSpacing,
				maxAnisotropy,
				maxTextureSize,
			);
			texture.dispose();
			texture = rebuilt.texture;
			texAspect = rebuilt.aspect;
			material.uniforms.uMap.value = texture;
			handleResize();
			updateRibbonGeometry(elapsed);
			renderer.render(scene, camera);
		});

		const resizeObserver = new ResizeObserver(() => {
			handleResize();
			updateRibbonGeometry(elapsed);
			renderer.render(scene, camera);
		});
		resizeObserver.observe(container);

		const motionQuery = window.matchMedia("(prefers-reduced-motion: reduce)");
		let reducedMotion = motionQuery.matches;

		let isVisible = true;
		const intersectionObserver = new IntersectionObserver(
			(entries) => {
				isVisible = entries[0]?.isIntersecting ?? true;
			},
			{ threshold: 0.01 },
		);
		intersectionObserver.observe(container);

		let rafId = 0;
		let lastTs = performance.now();
		const dirSign = direction === "left" ? 1 : -1;

		const animate = (now: number) => {
			rafId = requestAnimationFrame(animate);
			const dt = Math.min((now - lastTs) / 1000, 0.05);
			lastTs = now;

			if (!isVisible || reducedMotion) return;

			elapsed += dt;
			const scrollDelta = (speed * scale * dt) / Math.max(1, tileWorldWidth);
			material.uniforms.uOffset.value =
				(material.uniforms.uOffset.value + dirSign * scrollDelta) % 1;
			updateRibbonGeometry(elapsed);
			renderer.render(scene, camera);
		};

		const onMotionChange = (e: MediaQueryListEvent) => {
			reducedMotion = e.matches;
			lastTs = performance.now();
		};
		motionQuery.addEventListener("change", onMotionChange);

		rafId = requestAnimationFrame(animate);

		return () => {
			disposed = true;
			cancelAnimationFrame(rafId);
			resizeObserver.disconnect();
			intersectionObserver.disconnect();
			motionQuery.removeEventListener("change", onMotionChange);
			geometry.dispose();
			material.dispose();
			texture.dispose();
			renderer.dispose();
			if (renderer.domElement.parentNode === container) {
				container.removeChild(renderer.domElement);
			}
		};
	}, [
		taglinesKey,
		separator,
		ribbonHex,
		textHex,
		ribbonWidth,
		textScale,
		amplitude,
		frequency,
		depth,
		twist,
		twistSpeed,
		speed,
		flow,
		tilt,
		direction,
		fontFamily,
		fontWeight,
		letterSpacing,
	]);

	return (
		<div
			ref={containerRef}
			class={`relative w-full h-[210px] sm:h-[260px] lg:h-[300px] overflow-hidden select-none pointer-events-none ${className}`}
			aria-hidden="true"
		/>
	);
};

export default RibbonType;
