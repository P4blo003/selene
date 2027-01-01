// ==============================
// IMPORTS
// ==============================

// External:
import { useTranslation } from "react-i18next";
import { Link, useLoaderData } from "react-router";

// Internal:
import { Alert } from "../../shared/components/Alert.tsx";
import { Avatar } from "../../shared/components/Avatar.tsx";
import { ButtonLink } from "../../shared/components/Button.tsx";
import { useCurrentUser } from "../session/useCurrentUser.ts";
import { NEW_USER_PATH, USERS_PATH } from "./paths.ts";
import type { loadUsers } from "./usersApi.ts";
import styles from "./UsersPage.module.css";

// ==============================
// PAGE
// ==============================

/** List of the users of the server. Each one opens its own page. */
export function UsersPage() {
    const { t } = useTranslation();
    const users = useLoaderData<typeof loadUsers>();
    const currentUser = useCurrentUser();

    return (
        <div className={styles.page}>
            <div className={styles.header}>
                <h1 className={styles.title}>{t("sections.users.title")}</h1>
                <ButtonLink to={NEW_USER_PATH}>{t("users.create")}</ButtonLink>
            </div>

            {users ? (
                <ul className={styles.list}>
                    {users.map(({ id, username, isAdministrator, isDisabled }) => (
                        <li key={id}>
                            <Link
                                to={`${USERS_PATH}/${id}`}
                                className={styles.user}
                                data-disabled={isDisabled || undefined}
                            >
                                <Avatar userId={id} username={username} />
                                <span className={styles.texts}>
                                    <span className={styles.username}>{username}</span>
                                    <span className={styles.role}>
                                        {isAdministrator
                                            ? t("userMenu.administrator")
                                            : t("users.standard")}
                                    </span>
                                </span>
                                {id === currentUser?.id && (
                                    <span className={styles.tag}>{t("users.you")}</span>
                                )}
                                {isDisabled && (
                                    <span className={styles.tag}>{t("users.disabled")}</span>
                                )}
                                <svg className={styles.icon} viewBox="0 0 24 24" aria-hidden="true">
                                    <path d="M9 6l6 6-6 6" />
                                </svg>
                            </Link>
                        </li>
                    ))}
                </ul>
            ) : (
                <Alert variant="danger">{t("users.errors.unavailable")}</Alert>
            )}
        </div>
    );
}
