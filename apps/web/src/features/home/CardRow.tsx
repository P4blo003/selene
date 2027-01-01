// ==============================
// IMPORTS
// ==============================

// External:
import { useEffect, useId, useRef, useState, type ReactNode } from "react";
import { useTranslation } from "react-i18next";

// Internal:
import { prefersReducedMotion } from "../../shared/whip/whipMotion.ts";
import styles from "./CardRow.module.css";

// ==============================
// TYPES
// ==============================

interface CardRowProps {
    title: string;
    /** List items, each one with a card. */
    children: ReactNode;
}

// ==============================
// CONSTANTS
// ==============================

/** Part of the visible width that the buttons move, so the last card seen is still there. */
const SCROLL_PART = 0.85;

// ==============================
// ROW
// ==============================

/** Cards in one line that moves sideways, with its title. */
export function CardRow({ title, children }: CardRowProps) {
    const { t } = useTranslation();
    const titleId = useId();
    const listRef = useRef<HTMLUListElement>(null);

    const [hasPrevious, setHasPrevious] = useState(false);
    const [hasNext, setHasNext] = useState(false);

    useEffect(() => {
        const list = listRef.current!;

        function update() {
            const end = list.scrollWidth - list.clientWidth;

            // The position can have decimals.
            setHasPrevious(list.scrollLeft > 1);
            setHasNext(list.scrollLeft < end - 1);
        }

        // Also called when it starts to observe.
        const observer = new ResizeObserver(update);

        observer.observe(list);
        list.addEventListener("scroll", update, { passive: true });

        return () => {
            observer.disconnect();
            list.removeEventListener("scroll", update);
        };
    }, [children]);

    function move(direction: 1 | -1) {
        const list = listRef.current!;

        list.scrollBy({
            left: direction * list.clientWidth * SCROLL_PART,
            behavior: prefersReducedMotion() ? "auto" : "smooth",
        });
    }

    return (
        <section aria-labelledby={titleId}>
            <div className={styles.header}>
                <h2 id={titleId} className={styles.title}>
                    {title}
                </h2>

                {(hasPrevious || hasNext) && (
                    <div className={styles.buttons}>
                        {/* Not "disabled", because it would lose the focus at the end of the row. */}
                        <button
                            type="button"
                            className={styles.button}
                            aria-label={t("home.previous", { title })}
                            aria-disabled={!hasPrevious}
                            onClick={() => move(-1)}
                        >
                            <svg viewBox="0 0 24 24" aria-hidden="true">
                                <path d="m15 5-7 7 7 7" />
                            </svg>
                        </button>
                        <button
                            type="button"
                            className={styles.button}
                            aria-label={t("home.next", { title })}
                            aria-disabled={!hasNext}
                            onClick={() => move(1)}
                        >
                            <svg viewBox="0 0 24 24" aria-hidden="true">
                                <path d="m9 5 7 7-7 7" />
                            </svg>
                        </button>
                    </div>
                )}
            </div>

            <ul ref={listRef} className={styles.list}>
                {children}
            </ul>
        </section>
    );
}
