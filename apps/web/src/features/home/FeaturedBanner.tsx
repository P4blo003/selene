// ==============================
// IMPORTS
// ==============================

// External:
import { useTranslation } from "react-i18next";

// Internal:
import { ButtonLink } from "../../shared/components/Button.tsx";
import type { FeaturedItem } from "./homeContent.ts";
import { getItemPath } from "./itemPath.ts";
import styles from "./FeaturedBanner.module.css";

// ==============================
// TYPES
// ==============================

interface FeaturedBannerProps {
    featured: FeaturedItem;
    /** Short text below the title. */
    details: string;
}

// ==============================
// BANNER
// ==============================

/** One title with a big image that reaches the top of the window, behind the menu. */
export function FeaturedBanner({ featured, details }: FeaturedBannerProps) {
    const { t } = useTranslation();
    const { item, backdropUrl, overview } = featured;
    const progress = "progress" in item ? item.progress : undefined;

    return (
        <section className={styles.banner} aria-label={item.title}>
            <div className={styles.backdrop}>
                {/* Decorative: the title is above. */}
                <img src={backdropUrl} alt="" fetchPriority="high" draggable={false} />
            </div>

            <div className={styles.content}>
                <h2 className={styles.title}>{item.title}</h2>
                <p className={styles.details}>{details}</p>
                {progress !== undefined && (
                    <span className={styles.track}>
                        <span className={styles.progress} style={{ width: `${progress * 100}%` }} />
                    </span>
                )}
                <p className={styles.overview}>{overview}</p>
                <div className={styles.actions}>
                    <ButtonLink to={getItemPath(item)}>
                        <svg className={styles.icon} viewBox="0 0 24 24" aria-hidden="true">
                            <path d="M7 4.5v15l12-7.5z" />
                        </svg>
                        {progress === undefined ? t("home.watch") : t("home.continue")}
                    </ButtonLink>
                </div>
            </div>
        </section>
    );
}
