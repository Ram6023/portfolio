import {
    HtmlIcon,
    CssIcon,
    JsIcon,
    TsIcon,
    ReactIcon,
    NextIcon,
    AstroIcon,
    TailwindIcon,
    ReactQueryIcon,
    ReduxIcon,
    ZustandIcon,
    D3JsIcon,
    NanostoresIcon,
    NodeIcon,
    ExpressIcon,
    MongoIcon,
    FirebaseIcon,
    EdgeStoreIcon,
    MysqlIcon,
    PhpIcon,
    RestApiIcon,
    GdriveIcon,
    NextAuthIcon,
    PythonIcon,
    CppIcon,
    JavaIcon,
    ViteIcon,
    SocketIoIcon,
    NpmIcon,
    GitIcon,
    NetlifyIcon,
    VercelIcon,
    VsCodeIcon,
    FigmaIcon,
    PreactIcon,
    GSAPIcon,
    FramerMotionIcon,
    BunIcon,
    RIcon,
    VueIcon,
} from "../assets/Icons";
import { GithubIcon } from "../assets/SVGs";

export type SkillCategory =
    | "Front-End"
    | "Back-End"
    | "Programming"
    | "Tech & Tools";

export type SkillItem = {
    id: string;
    name: string;
    icon: ImageMetadata;
    link: string;
    category: SkillCategory;
    role: string;
    description: string;
    accent: string;
};

export const FrontendStack: SkillItem[] = [
    {
        id: "frontend-html",
        name: "HTML",
        icon: HtmlIcon,
        link: "https://developer.mozilla.org/en-US/docs/Web/HTML",
        category: "Front-End",
        role: "Semantic Markup",
        description:
            "Accessible, SEO-friendly document structure using modern HTML5 landmarks and native elements.",
        accent: "#E34F26",
    },
    {
        id: "frontend-css",
        name: "CSS",
        icon: CssIcon,
        link: "https://developer.mozilla.org/en-US/docs/Web/CSS",
        category: "Front-End",
        role: "Layout & Styling",
        description:
            "Responsive Grid, Flexbox, custom properties, glassmorphism, and fluid keyframe animations.",
        accent: "#1572B6",
    },
    {
        id: "frontend-javascript",
        name: "JavaScript",
        icon: JsIcon,
        link: "https://developer.mozilla.org/en-US/docs/Web/JavaScript",
        category: "Front-End",
        role: "Interactive Web Logic",
        description:
            "DOM orchestration, async data fetching, browser APIs, and smooth client-side interactions.",
        accent: "#F7DF1E",
    },
    {
        id: "frontend-typescript",
        name: "TypeScript",
        icon: TsIcon,
        link: "https://www.typescriptlang.org/",
        category: "Front-End",
        role: "Type-Safe UI",
        description:
            "Strict static typing across components, API contracts, and state models for fewer runtime bugs.",
        accent: "#3178C6",
    },
    {
        id: "frontend-reactjs",
        name: "React.js",
        icon: ReactIcon,
        link: "https://react.dev/",
        category: "Front-End",
        role: "UI Component Library",
        description:
            "Declarative, component-driven interfaces with hooks, reusable design systems, and rich client state.",
        accent: "#61DAFB",
    },
    {
        id: "frontend-nextjs",
        name: "Next.js",
        icon: NextIcon,
        link: "https://nextjs.org/",
        category: "Front-End",
        role: "Full-Stack React Framework",
        description:
            "Server-side rendering, static generation, App Router workflows, and optimized production web apps.",
        accent: "#FFFFFF",
    },
    {
        id: "frontend-astro",
        name: "Astro",
        icon: AstroIcon,
        link: "https://astro.build/",
        category: "Front-End",
        role: "Islands Architecture",
        description:
            "Zero-JS-by-default static and hybrid sites with selective interactive islands and asset optimization.",
        accent: "#FF5D01",
    },
    {
        id: "frontend-tailwind",
        name: "Tailwind",
        icon: TailwindIcon,
        link: "https://tailwindcss.com/",
        category: "Front-End",
        role: "Utility-First CSS",
        description:
            "Rapid, consistent responsive styling with custom design tokens and theme variables.",
        accent: "#38BDF8",
    },
    {
        id: "frontend-ts-query",
        name: "TS Query",
        icon: ReactQueryIcon,
        link: "https://tanstack.com/query/latest/",
        category: "Front-End",
        role: "Async Server State",
        description:
            "Declarative data caching, background synchronization, optimistic updates, and query invalidation.",
        accent: "#FF4154",
    },
    {
        id: "frontend-gsap",
        name: "GSAP",
        icon: GSAPIcon,
        link: "https://gsap.com/",
        category: "Front-End",
        role: "Timeline & Scroll Motion",
        description:
            "High-precision ScrollTrigger choreography, staggered reveals, and 60fps timeline animations.",
        accent: "#88CE02",
    },
    {
        id: "frontend-motion",
        name: "Motion",
        icon: FramerMotionIcon,
        link: "https://www.framer.com/motion/",
        category: "Front-End",
        role: "Spring & Gesture UI",
        description:
            "Fluid spring physics, layout transitions, and micro-interactions for React interfaces.",
        accent: "#BB4B96",
    },
    {
        id: "frontend-redux",
        name: "Redux",
        icon: ReduxIcon,
        link: "https://redux.js.org/",
        category: "Front-End",
        role: "Predictable State Store",
        description:
            "Centralized application state architecture with Redux Toolkit slices and deterministic data flow.",
        accent: "#764ABC",
    },
    {
        id: "frontend-zustand",
        name: "Zustand",
        icon: ZustandIcon,
        link: "https://zustand-demo.pmnd.rs/",
        category: "Front-End",
        role: "Lightweight State",
        description:
            "Minimal, hook-based store management without boilerplate for fast React applications.",
        accent: "#D97706",
    },
    {
        id: "frontend-d3js",
        name: "D3.js",
        icon: D3JsIcon,
        link: "https://d3js.org/",
        category: "Front-End",
        role: "Data Visualization",
        description:
            "Custom SVG charts, interactive graphs, and data-driven visual storytelling in the browser.",
        accent: "#F9A03C",
    },
    {
        id: "frontend-vuejs",
        name: "Vue.js",
        icon: VueIcon,
        link: "https://vuejs.org/",
        category: "Front-End",
        role: "Progressive Framework",
        description:
            "Reactive Composition API interfaces with clean single-file components and smooth transitions.",
        accent: "#42B883",
    },
    {
        id: "frontend-preactjs",
        name: "Preact.js",
        icon: PreactIcon,
        link: "https://preactjs.com/",
        category: "Front-End",
        role: "Fast 3kB UI Islands",
        description:
            "Ultra-lightweight React-compatible runtime powering interactive Astro islands with tiny bundles.",
        accent: "#673AB8",
    },
    {
        id: "frontend-nanostores",
        name: "Nanostores",
        icon: NanostoresIcon,
        link: "https://github.com/nanostores/nanostores",
        category: "Front-End",
        role: "Cross-Island State",
        description:
            "Tiny atomic state manager for sharing reactive data across independent Astro UI islands.",
        accent: "#EC4899",
    },
];

export const BackendStack: SkillItem[] = [
    {
        id: "backend-nodejs",
        name: "Node.js",
        icon: NodeIcon,
        link: "https://nodejs.org/",
        category: "Back-End",
        role: "Server Runtime",
        description:
            "Event-driven JavaScript runtime for scalable REST APIs, real-time servers, and build tooling.",
        accent: "#5FA04E",
    },
    {
        id: "backend-expressjs",
        name: "Express.js",
        icon: ExpressIcon,
        link: "https://expressjs.com/",
        category: "Back-End",
        role: "API & Middleware Framework",
        description:
            "Fast, modular routing, middleware pipelines, and backend service orchestration on Node.js.",
        accent: "#A1A1AA",
    },
    {
        id: "backend-mongodb",
        name: "MongoDB",
        icon: MongoIcon,
        link: "https://www.mongodb.com/",
        category: "Back-End",
        role: "NoSQL Document Store",
        description:
            "Flexible document modeling, aggregation pipelines, and cloud-hosted application persistence.",
        accent: "#47A248",
    },
    {
        id: "backend-firebase",
        name: "Firebase",
        icon: FirebaseIcon,
        link: "https://firebase.google.com/",
        category: "Back-End",
        role: "BaaS & Realtime Sync",
        description:
            "Authentication, Firestore real-time databases, cloud storage, and rapid serverless backends.",
        accent: "#FFCA28",
    },
    {
        id: "backend-edgestore",
        name: "Edge Store",
        icon: EdgeStoreIcon,
        link: "https://edgestore.dev/",
        category: "Back-End",
        role: "Type-Safe File Storage",
        description:
            "Streamlined media uploads, access-controlled buckets, and edge-cached file delivery.",
        accent: "#8B5CF6",
    },
    {
        id: "backend-mysql",
        name: "MySQL",
        icon: MysqlIcon,
        link: "https://www.mysql.com/",
        category: "Back-End",
        role: "Relational Database",
        description:
            "Normalized schemas, indexed queries, and ACID-compliant transactional SQL storage.",
        accent: "#4479A1",
    },
    {
        id: "backend-php",
        name: "PHP",
        icon: PhpIcon,
        link: "https://www.php.net/",
        category: "Back-End",
        role: "Server Scripting",
        description:
            "Server-rendered dynamic web applications, form handlers, and database-backed CMS portals.",
        accent: "#777BB4",
    },
    {
        id: "backend-rest-api",
        name: "REST API",
        icon: RestApiIcon,
        link: "https://developer.mozilla.org/en-US/docs/Glossary/REST",
        category: "Back-End",
        role: "API Architecture",
        description:
            "Clean resource endpoints, status codes, validation, and predictable JSON contracts.",
        accent: "#06B6D4",
    },
    {
        id: "backend-drive-api",
        name: "Drive API",
        icon: GdriveIcon,
        link: "https://developers.google.com/drive",
        category: "Back-End",
        role: "Cloud File Integration",
        description:
            "Programmatic file indexing, document previews, and Google Workspace asset automation.",
        accent: "#34A853",
    },
    {
        id: "backend-authjs",
        name: "Auth.js",
        icon: NextAuthIcon,
        link: "https://authjs.dev/",
        category: "Back-End",
        role: "Authentication & Sessions",
        description:
            "OAuth providers, JWT/database sessions, and secure role-based route protection.",
        accent: "#A855F7",
    },
];

export const ProgrammingStack: SkillItem[] = [
    {
        id: "prog-javascript",
        name: "JavaScript",
        icon: JsIcon,
        link: "https://developer.mozilla.org/en-US/docs/Web/JavaScript",
        category: "Programming",
        role: "Core Web Language",
        description:
            "ESNext syntax, closures, promises, event loops, and full-stack problem solving.",
        accent: "#F7DF1E",
    },
    {
        id: "prog-typescript",
        name: "TypeScript",
        icon: TsIcon,
        link: "https://www.typescriptlang.org/",
        category: "Programming",
        role: "Typed Application Language",
        description:
            "Generics, discriminated unions, and end-to-end static type safety across projects.",
        accent: "#3178C6",
    },
    {
        id: "prog-python",
        name: "Python",
        icon: PythonIcon,
        link: "https://www.python.org/",
        category: "Programming",
        role: "Scripting & Data/AI",
        description:
            "Automation scripts, algorithmic problem solving, data processing, and AI tooling.",
        accent: "#3776AB",
    },
    {
        id: "prog-cpp",
        name: "C++",
        icon: CppIcon,
        link: "https://isocpp.org/",
        category: "Programming",
        role: "DSA & Systems",
        description:
            "Data structures, competitive programming algorithms, and memory-conscious logic.",
        accent: "#00599C",
    },
    {
        id: "prog-java",
        name: "Java",
        icon: JavaIcon,
        link: "https://www.oracle.com/java/",
        category: "Programming",
        role: "Object-Oriented Engineering",
        description:
            "Strong OOP fundamentals, collections, and structured application architecture.",
        accent: "#F89820",
    },
    {
        id: "prog-r",
        name: "R",
        icon: RIcon,
        link: "https://www.r-project.org/",
        category: "Programming",
        role: "Statistical Computing",
        description:
            "Exploratory data analysis, statistical modeling, and analytical plotting workflows.",
        accent: "#276DC3",
    },
];

export const ToolsStack: SkillItem[] = [
    {
        id: "tools-npm",
        name: "NPM",
        icon: NpmIcon,
        link: "https://www.npmjs.com/",
        category: "Tech & Tools",
        role: "Package Registry",
        description:
            "Dependency management, script automation, and workspace package publishing.",
        accent: "#CB3837",
    },
    {
        id: "tools-bun",
        name: "Bun",
        icon: BunIcon,
        link: "https://bun.sh/",
        category: "Tech & Tools",
        role: "Fast JS Runtime & Bundler",
        description:
            "Blazing-fast package installs, script execution, and modern TypeScript tooling.",
        accent: "#FBF0DF",
    },
    {
        id: "tools-git",
        name: "Git",
        icon: GitIcon,
        link: "https://git-scm.com/",
        category: "Tech & Tools",
        role: "Version Control",
        description:
            "Clean branching workflows, rebasing, commit conventions, and release history.",
        accent: "#F05032",
    },
    {
        id: "tools-github",
        name: "GitHub",
        icon: GithubIcon,
        link: "https://github.com/",
        category: "Tech & Tools",
        role: "Collaboration & CI/CD",
        description:
            "Pull requests, GitHub Actions automation, Pages hosting, and open-source workflows.",
        accent: "#FFFFFF",
    },
    {
        id: "tools-vitejs",
        name: "Vite.js",
        icon: ViteIcon,
        link: "https://vitejs.dev/",
        category: "Tech & Tools",
        role: "Next-Gen Bundler",
        description:
            "Instant HMR dev server and lean Rollup-powered production asset bundling.",
        accent: "#646CFF",
    },
    {
        id: "tools-socketio",
        name: "Socket.io",
        icon: SocketIoIcon,
        link: "https://socket.io/",
        category: "Tech & Tools",
        role: "Real-Time WebSockets",
        description:
            "Bidirectional event streaming, live rooms, and instant state updates across clients.",
        accent: "#E4E4E7",
    },
    {
        id: "tools-netlify",
        name: "Netlify",
        icon: NetlifyIcon,
        link: "https://www.netlify.com/",
        category: "Tech & Tools",
        role: "Edge Deployment",
        description:
            "Continuous deploys, edge redirects, preview URLs, and serverless web hosting.",
        accent: "#00C7B7",
    },
    {
        id: "tools-vercel",
        name: "Vercel",
        icon: VercelIcon,
        link: "https://vercel.com/",
        category: "Tech & Tools",
        role: "Frontend Cloud",
        description:
            "Zero-config deployments, edge caching, and instant preview environments.",
        accent: "#FFFFFF",
    },
    {
        id: "tools-vscode",
        name: "VS Code",
        icon: VsCodeIcon,
        link: "https://code.visualstudio.com/",
        category: "Tech & Tools",
        role: "Primary IDE",
        description:
            "TypeScript IntelliSense, integrated debugging, and tailored developer workflows.",
        accent: "#007ACC",
    },
    {
        id: "tools-figma",
        name: "Figma",
        icon: FigmaIcon,
        link: "https://www.figma.com/",
        category: "Tech & Tools",
        role: "UI/UX Prototyping",
        description:
            "Design systems, wireframing, component tokens, and pixel-accurate developer handoff.",
        accent: "#A259FF",
    },
];

export const AllSkills: SkillItem[] = [
    ...FrontendStack,
    ...BackendStack,
    ...ProgrammingStack,
    ...ToolsStack,
];
