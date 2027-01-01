// ==============================
// IMPORTS
// ==============================

// External:
import { useState } from "react";
import { Link } from "react-router";

// Internal:
import type { HomeItem } from "./homeContent.ts";
import styles from "./MediaCard.module.css";

// ==============================
// TYPES
// ==============================

interface MediaCardProps {
    item: HomeItem;
    /** Short text below the title. */
    details: string;
    /** Part already watched, from 0 to 1. Without it, there is no bar. */
    progress?: number;
}

// ==============================
// CARD
// ==============================

/** Poster of a movie or series. It rocks from one side to the other when the user reaches it. */
export function MediaCard({ item, details, progress }: MediaCardProps) {
    // Not with :hover, so it always lands, even if the pointer is already in another card.
    const [isRocking, setIsRocking] = useState(false);

    return (
        <Link
            // Temporary: each movie and series will have its own page.
            to={item.kind === "movie" ? "/movies" : "/series"}
            className={styles.card}
            onPointerEnter={() => setIsRocking(true)}
            onFocus={(event) => {
                // A click also gives the focus, but the pointer was already there.
                if (event.currentTarget.matches(":focus-visible")) {
                    setIsRocking(true);
                }
            }}
        >
            <span
                className={styles.poster}
                data-rocking={isRocking || undefined}
                onAnimationEnd={() => setIsRocking(false)}
            >
                {/* Without alternative text, because the title is below. */}
                <img src={item.posterUrl} alt="" loading="lazy" draggable={false} />
                {progress !== undefined && (
                    <span className={styles.track}>
                        <span className={styles.progress} style={{ width: `${progress * 100}%` }} />
                    </span>
                )}
            </span>
            <span className={styles.title}>{item.title}</span>
            <span className={styles.details}>{details}</span>
        </Link>
    );
}
