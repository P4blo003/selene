// ==============================
// IMPORTS
// ==============================

// External:
import { useTranslation } from "react-i18next";

// Internal:
import { SectionPage } from "../navigation/SectionPage.tsx";
import { CardRow } from "./CardRow.tsx";
import { EXAMPLE_CONTENT } from "./exampleContent.ts";
import type { HomeContent, UnfinishedItem } from "./homeContent.ts";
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

    // Temporary: it will come from the server.
    const { continueWatching, recommendations, genres }: HomeContent = EXAMPLE_CONTENT;

    function getUnfinishedDetails({ episode, minutesLeft }: UnfinishedItem): string {
        const timeLeft = t("home.timeLeft", { minutes: minutesLeft });

        return episode ? `${t("home.episode", episode)} · ${timeLeft}` : timeLeft;
    }

    const rows = [
        {
            id: "continue-watching",
            title: t("home.continueWatching"),
            cards: continueWatching.map((item) => ({
                item,
                details: getUnfinishedDetails(item),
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
                details: `${t(`home.kinds.${item.kind}`)} · ${item.year}`,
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
