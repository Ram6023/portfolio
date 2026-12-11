import * as THREE from 'three';

const VERTEX_SHADER = `
void main() {
    gl_Position = vec4(position, 1.0);
}
`;

const FRAGMENT_SHADER = `
precision highp float;

uniform float uTime;
uniform vec2 uResolution;
uniform vec2 uMouse;
uniform float uScroll;

float hash21(vec2 p) {
    p = fract(p * vec2(123.34, 456.21));
    p += dot(p, p + 45.32);
    return fract(p.x * p.y);
}

float noise(vec2 p) {
    vec2 i = floor(p);
    vec2 f = fract(p);
    vec2 u = f * f * (3.0 - 2.0 * f);

    float a = hash21(i);
    float b = hash21(i + vec2(1.0, 0.0));
    float c = hash21(i + vec2(0.0, 1.0));
    float d = hash21(i + vec2(1.0, 1.0));

    return mix(mix(a, b, u.x), mix(c, d, u.x), u.y);
}

float fbm(vec2 p) {
    float val = 0.0;
    float amp = 0.5;
    mat2 rot = mat2(0.80, -0.60, 0.60, 0.80);
    for (int i = 0; i < 4; i++) {
        val += amp * noise(p);
        p = rot * p * 2.02 + vec2(13.7, 9.2);
        amp *= 0.5;
    }
    return val;
}

// Organic elliptical leaf-gap field simulating light filtering through foliage
float canopyOpenings(vec2 p, float t, float scale) {
    vec2 q = p * scale;
    // Domain warp for swaying branches & organic leaf edges
    vec2 warp = vec2(
        fbm(q * 0.75 + vec2(t * 0.14, -t * 0.09)),
        fbm(q * 0.75 + vec2(-t * 0.11, t * 0.16) + vec2(5.2, 1.3))
    );
    q += (warp - 0.5) * 1.45;

    // Skew along sun-ray angle (top-left to bottom-right)
    vec2 rayCoord = vec2(q.x * 0.85 + q.y * 0.45, q.y * 1.15 - q.x * 0.30);

    float n1 = fbm(rayCoord + vec2(t * 0.08, -t * 0.05));
    float n2 = fbm(rayCoord * 1.85 - vec2(t * 0.06, t * 0.07) + 4.1);

    float openings = n1 * 0.65 + n2 * 0.35;
    return smoothstep(0.44, 0.74, openings);
}

void main() {
    vec2 uv = (gl_FragCoord.xy - 0.5 * uResolution.xy) / min(uResolution.x, uResolution.y);
    vec2 screenUv = gl_FragCoord.xy / uResolution.xy;

    // Gentle breeze sway + subtle cursor & scroll parallax
    vec2 breeze = vec2(
        sin(uTime * 0.32) * 0.09 + sin(uTime * 0.71) * 0.03,
        cos(uTime * 0.27) * 0.07
    );
    vec2 parallax = uMouse * 0.18 + vec2(uScroll * 0.12, -uScroll * 0.38);

    // Two foliage depths for natural layered dappled shadows
    float nearLight = canopyOpenings(uv + breeze + parallax, uTime, 2.1);
    float farLight = canopyOpenings(uv * 1.15 + breeze * 0.65 + parallax * 0.6 + vec2(3.7, -2.1), uTime * 0.85, 3.25);

    // Soft caustic shimmer inside sunlit patches
    float shimmer = fbm(uv * 4.5 + breeze * 2.0 + vec2(uTime * 0.12, -uTime * 0.08));
    float dapple = mix(farLight, nearLight, 0.62) * (0.82 + 0.36 * shimmer);

    // Diagonal sunlight falloff across the surface (brighter upper-left / center-top)
    float sunBeam = smoothstep(1.45, -0.55, (uv.x * 0.55 + uv.y * 0.75) - 0.15);
    float vignette = 1.0 - smoothstep(0.35, 1.35, length((screenUv - 0.5) * vec2(1.15, 1.0)));

    float lightIntensity = dapple * (0.45 + 0.55 * sunBeam) * (0.55 + 0.45 * vignette);

    // Architectural dark wall + warm dappled sunlight + subtle violet penumbra tint
    vec3 wallBase = vec3(0.016, 0.015, 0.024);
    vec3 penumbraColor = vec3(0.085, 0.055, 0.145);
    vec3 warmSunColor = vec3(0.95, 0.81, 0.62);
    vec3 softEdgeTint = vec3(0.56, 0.34, 0.88);

    // Warm sunlit core with subtle cool-violet chromatic edge falloff
    float coreLight = smoothstep(0.28, 0.92, lightIntensity);
    float edgeLight = smoothstep(0.08, 0.55, lightIntensity) * (1.0 - coreLight);

    vec3 color = wallBase;
    color = mix(color, penumbraColor, smoothstep(0.02, 0.45, lightIntensity) * 0.65);
    color += softEdgeTint * edgeLight * 0.16;
    color += warmSunColor * coreLight * 0.24;

    // Subtle matte wall texture grain to prevent dark-mode banding
    float grain = (hash21(gl_FragCoord.xy + fract(uTime) * 17.0) - 0.5) * 0.014;
    color = max(color + grain, vec3(0.0));

    gl_FragColor = vec4(color, 1.0);
}
`;

export class Experience3D {
    private container: HTMLElement;
    private scene: THREE.Scene;
    private camera: THREE.OrthographicCamera;
    private renderer: THREE.WebGLRenderer;
    private material: THREE.ShaderMaterial;
    private startTime: number;
    private targetMouseX: number = 0;
    private targetMouseY: number = 0;
    private currentMouseX: number = 0;
    private currentMouseY: number = 0;
    private targetScroll: number = 0;
    private currentScroll: number = 0;
    private reducedMotion: boolean = false;
    private rafId: number = 0;

    constructor(container: HTMLElement) {
        this.container = container;
        this.scene = new THREE.Scene();
        this.camera = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1);

        this.renderer = new THREE.WebGLRenderer({
            alpha: false,
            antialias: false,
            powerPreference: 'high-performance',
        });

        this.startTime = performance.now();
        this.reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

        this.material = new THREE.ShaderMaterial({
            vertexShader: VERTEX_SHADER,
            fragmentShader: FRAGMENT_SHADER,
            uniforms: {
                uTime: { value: 0 },
                uResolution: {
                    value: new THREE.Vector2(window.innerWidth, window.innerHeight),
                },
                uMouse: { value: new THREE.Vector2(0, 0) },
                uScroll: { value: 0 },
            },
            depthWrite: false,
            depthTest: false,
        });

        this.init();
        this.handleResize();
        this.animate();
    }

    private init() {
        const dpr = Math.min(window.devicePixelRatio, 2);
        this.renderer.setPixelRatio(dpr);
        this.renderer.setSize(window.innerWidth, window.innerHeight);
        this.material.uniforms.uResolution.value.set(
            window.innerWidth * dpr,
            window.innerHeight * dpr,
        );
        this.container.appendChild(this.renderer.domElement);

        const quad = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), this.material);
        this.scene.add(quad);
    }

    public updateCamera(progress: number, section: string) {
        const scrollable =
            document.documentElement.scrollHeight - window.innerHeight;
        this.targetScroll = scrollable > 0 ? window.scrollY / scrollable : 0;
        progress;
        section;
    }

    public handleMouseMove(x: number, y: number) {
        this.targetMouseX = x;
        this.targetMouseY = -y;
    }

    private handleResize() {
        window.addEventListener('resize', () => {
            const dpr = Math.min(window.devicePixelRatio, 2);
            this.renderer.setPixelRatio(dpr);
            this.renderer.setSize(window.innerWidth, window.innerHeight);
            this.material.uniforms.uResolution.value.set(
                window.innerWidth * dpr,
                window.innerHeight * dpr,
            );
        });
    }

    private animate() {
        const elapsed = (performance.now() - this.startTime) * 0.001;
        this.material.uniforms.uTime.value = this.reducedMotion
            ? elapsed * 0.1
            : elapsed;

        this.currentMouseX += (this.targetMouseX - this.currentMouseX) * 0.04;
        this.currentMouseY += (this.targetMouseY - this.currentMouseY) * 0.04;
        this.material.uniforms.uMouse.value.set(
            this.currentMouseX,
            this.currentMouseY,
        );

        this.currentScroll += (this.targetScroll - this.currentScroll) * 0.06;
        this.material.uniforms.uScroll.value = this.currentScroll;

        this.renderer.render(this.scene, this.camera);
        this.rafId = requestAnimationFrame(() => this.animate());
    }

    public destroy() {
        cancelAnimationFrame(this.rafId);
        this.renderer.dispose();
    }
}
