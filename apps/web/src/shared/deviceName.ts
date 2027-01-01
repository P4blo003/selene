// ==============================
// CONSTANTS
// ==============================

// The order matters: Edge and Opera also say "Chrome", and Chrome also says "Safari".
const BROWSERS = [
    { name: "Edge", pattern: /Edg/ },
    { name: "Opera", pattern: /OPR/ },
    { name: "Firefox", pattern: /Firefox|FxiOS/ },
    { name: "Chrome", pattern: /Chrome|CriOS/ },
    { name: "Safari", pattern: /Safari/ },
];

// The order matters: Android also says "Linux", and iPhone also says "Mac OS".
const SYSTEMS = [
    { name: "Android", pattern: /Android/ },
    { name: "iOS", pattern: /iPhone|iPad/ },
    { name: "Windows", pattern: /Windows/ },
    { name: "macOS", pattern: /Mac OS/ },
    { name: "Linux", pattern: /Linux/ },
];

// ==============================
// FUNCTIONS
// ==============================

/** Gets a readable name of this browser, such as "Firefox on macOS". */
export function getDeviceName(userAgent: string = navigator.userAgent): string {
    const browser = BROWSERS.find(({ pattern }) => pattern.test(userAgent))?.name ?? "Browser";
    const system = SYSTEMS.find(({ pattern }) => pattern.test(userAgent))?.name;

    return system ? `${browser} on ${system}` : browser;
}
