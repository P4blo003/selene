// ==============================
// IMPORTS
// ==============================

// External:
import { useTranslation } from "react-i18next";
import { useLoaderData } from "react-router";

// Internal:
import { Alert } from "../../shared/components/Alert.tsx";
import { List, ListItem, ListPage } from "../../shared/components/ListPage.tsx";
import { ContentTypeIcon } from "./ContentTypeIcon.tsx";
import type { loadLibraries } from "./librariesApi.ts";
import { LIBRARIES_PATH, NEW_LIBRARY_PATH } from "./paths.ts";
import styles from "./LibrariesPage.module.css";

// ==============================
// PAGE
// ==============================

/** List of the libraries of the server. Each one opens its own page. */
export function LibrariesPage() {
    const { t } = useTranslation();
    const libraries = useLoaderData<typeof loadLibraries>();

    return (
        <ListPage
            title={t("sections.libraries.title")}
            createPath={NEW_LIBRARY_PATH}
            createLabel={t("libraries.create")}
        >
            {!libraries && <Alert variant="danger">{t("libraries.errors.unavailable")}</Alert>}

            {libraries?.length === 0 && <p className={styles.empty}>{t("libraries.empty")}</p>}

            {libraries && libraries.length > 0 && (
                <List>
                    {libraries.map(({ id, name, contentType, folders }) => (
                        <ListItem
                            key={id}
                            path={`${LIBRARIES_PATH}/${id}`}
                            image={
                                <span className={styles.image}>
                                    <ContentTypeIcon contentType={contentType} />
                                </span>
                            }
                            name={name}
                            details={`${t(`libraries.types.${contentType}`)} · ${t("libraries.folderCount", { count: folders.length })}`}
                            tags={
                                folders.some(({ isAccessible }) => !isAccessible)
                                    ? [t("libraries.inaccessible")]
                                    : []
                            }
                        />
                    ))}
                </List>
            )}
        </ListPage>
    );
}
