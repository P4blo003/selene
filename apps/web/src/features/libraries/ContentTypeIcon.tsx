// ==============================
// IMPORTS
// ==============================

// External:
import type { ReactNode } from "react";

// Internal:
import type { ContentType } from "./libraries.ts";
import styles from "./ContentTypeIcon.module.css";

// ==============================
// CONSTANTS
// ==============================

const ICONS: Record<ContentType, ReactNode> = {
    movie: (
        <>
            <rect x="3" y="4.5" width="18" height="15" rx="2" />
            <path d="M7.5 4.5v15M16.5 4.5v15M3 9.5h4.5M3 14.5h4.5M16.5 9.5H21M16.5 14.5H21" />
        </>
    ),
    series: (
        <>
            <rect x="3" y="7.5" width="18" height="12.5" rx="2" />
            <path d="M8 3l4 4.5L16 3" />
        </>
    ),
};

// ==============================
// ICON
// ==============================

export function ContentTypeIcon({ contentType }: { contentType: ContentType }) {
    return (
        <svg className={styles.icon} viewBox="0 0 24 24" aria-hidden="true">
            {ICONS[contentType]}
        </svg>
    );
}
