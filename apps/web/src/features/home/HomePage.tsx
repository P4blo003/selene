// ==============================
// IMPORTS
// ==============================

// External:
import { useTranslation } from "react-i18next";

// Internal:
import { SectionPage } from "../navigation/SectionPage.tsx";
import { CardRow } from "./CardRow.tsx";
import { FeaturedBanner } from "./FeaturedBanner.tsx";
import {
    EMPTY_CONTENT,
    type HomeContent,
    type HomeItem,
    type UnfinishedItem,
} from "./homeContent.ts";
import { MediaCard } from "./MediaCard.tsx";
import styles from "./HomePage.module.css";

// ==============================
// CONSTANTS
// ==============================

const MAX_GENRES = 5;

// ==============================
// PAGE
// ==============================

/** What the user can watch, in rows. The libraries are not shown as places to enter. */
export function HomePage() {
    const { t } = useTranslation();

    // Temporary: it will come from the server when there are libraries.
    const { featured, continueWatching, recommendations, genres }: HomeContent = EMPTY_CONTENT;

    function getDetails(item: HomeItem | UnfinishedItem): string {
        if (!("progress" in item)) {
            return `${t(`home.kinds.${item.kind}`)} · ${item.year}`;
        }

        const { episode, minutesLeft } = item;
        const timeLeft = t("home.timeLeft", { minutes: minutesLeft });

        return episode ? `${t("home.episode", episode)} · ${timeLeft}` : timeLeft;
    }

    const rows = [
        {
            id: "continue-watching",
            title: t("home.continueWatching"),
            cards: continueWatching.map((item) => ({
                item,
                details: getDetails(item),
                progress: item.progress,
            })),
        },
        ...[
            { id: "recommendations", name: t("home.recommendations"), items: recommendations },
            ...genres.slice(0, MAX_GENRES),
        ].map(({ id, name, items }) => ({
            id,
            title: name,
            cards: items.map((item) => ({
                item,
                details: getDetails(item),
                progress: undefined,
            })),
        })),
    ].filter(({ cards }) => cards.length > 0);

    if (rows.length === 0) {
        return <SectionPage section="home" />;
    }

    return (
        <div className={styles.page}>
            <h1 className={styles.title}>{t("menu.home")}</h1>

            {featured && <FeaturedBanner featured={featured} details={getDetails(featured.item)} />}

            {rows.map(({ id, title, cards }) => (
                <CardRow key={id} title={title}>
                    {cards.map(({ item, details, progress }) => (
                        <li key={item.id}>
                            <MediaCard item={item} details={details} progress={progress} />
                        </li>
                    ))}
                </CardRow>
            ))}
        </div>
    );
}
