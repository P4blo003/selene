// ==============================
// IMPORTS
// ==============================

// External:
import type { CSSProperties } from "react";

// Internal:
import styles from "./Avatar.module.css";

// ==============================
// TYPES
// ==============================

interface AvatarProps {
    /** Public identifier of the user, which decides the colours. */
    userId: string;
    username: string;
}

// ==============================
// FUNCTIONS
// ==============================

/** Gets a number that looks random but is always the same for a text (FNV-1a). */
function getHash(text: string): number {
    let hash = 0x811c9dc5;

    for (let index = 0; index < text.length; index++) {
        hash = Math.imul(hash ^ text.charCodeAt(index), 0x01000193);
    }

    // The last characters need to change the whole number.
    hash = Math.imul(hash ^ (hash >>> 16), 0x45d9f3b);

    return (hash ^ (hash >>> 16)) >>> 0;
}

function getInitial(username: string): string {
    // Some characters take more than one position of the text.
    return ([...username][0] ?? "").toLocaleUpperCase();
}

// ==============================
// AVATAR
// ==============================

/** First letter of a user over a gradient of their own. Decorative: the name goes next to it. */
export function Avatar({ userId, username }: AvatarProps) {
    const hash = getHash(userId);
    const startHue = hash % 360;
    // Between 45 and 135 degrees away, so both colours are different but go well together.
    const endHue = startHue + 45 + ((hash >>> 12) % 91);

    return (
        <span
            className={styles.avatar}
            style={
                {
                    "--avatar-hue-start": startHue,
                    "--avatar-hue-end": endHue,
                } as CSSProperties
            }
            aria-hidden="true"
        >
            {getInitial(username)}
        </span>
    );
}
