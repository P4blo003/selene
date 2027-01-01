// ==============================
// IMPORTS
// ==============================

// External:
import { useState } from "react";
import { useTranslation } from "react-i18next";

// Internal:
import { SearchField } from "./SearchField.tsx";
import styles from "./SearchPage.module.css";

// ==============================
// PAGE
// ==============================

/** Page to find a title. Temporary: the matches will appear below when there are libraries. */
export function SearchPage() {
    const { t } = useTranslation();
    const [query, setQuery] = useState("");

    return (
        <div className={styles.page}>
            <h1 className={styles.title}>{t("sections.search.title")}</h1>
            <SearchField value={query} onChange={setQuery} />
            <p className={styles.empty}>{t("sections.search.empty")}</p>
        </div>
    );
}
