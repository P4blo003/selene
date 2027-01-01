// ==============================
// IMPORTS
// ==============================

// External:
import type { RefObject } from "react";

// Internal:
import styles from "./WhipMarker.module.css";

// ==============================
// TYPES
// ==============================

interface WhipMarkerProps {
    /** Path that "useWhipMarker" draws. */
    pathRef: RefObject<SVGPathElement | null>;
}

// ==============================
// MARKER
// ==============================

/** Panel of the active item of a list. It goes before the list, in a parent with a position. */
export function WhipMarker({ pathRef }: WhipMarkerProps) {
    return (
        <svg className={styles.marker} aria-hidden="true">
            <path ref={pathRef} />
        </svg>
    );
}
