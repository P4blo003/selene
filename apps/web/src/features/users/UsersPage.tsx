// ==============================
// IMPORTS
// ==============================

// External:
import { useTranslation } from "react-i18next";
import { useLoaderData } from "react-router";

// Internal:
import { Alert } from "../../shared/components/Alert.tsx";
import { Avatar } from "../../shared/components/Avatar.tsx";
import { List, ListItem, ListPage } from "../../shared/components/ListPage.tsx";
import { useCurrentUser } from "../session/useCurrentUser.ts";
import { NEW_USER_PATH, USERS_PATH } from "./paths.ts";
import type { loadUsers } from "./usersApi.ts";

// ==============================
// PAGE
// ==============================

/** List of the users of the server. Each one opens its own page. */
export function UsersPage() {
    const { t } = useTranslation();
    const users = useLoaderData<typeof loadUsers>();
    const currentUser = useCurrentUser();

    return (
        <ListPage
            title={t("sections.users.title")}
            createPath={NEW_USER_PATH}
            createLabel={t("users.create")}
        >
            {users ? (
                <List>
                    {users.map(({ id, username, isAdministrator, isDisabled }) => (
                        <ListItem
                            key={id}
                            path={`${USERS_PATH}/${id}`}
                            image={<Avatar userId={id} username={username} />}
                            name={username}
                            details={
                                isAdministrator ? t("userMenu.administrator") : t("users.standard")
                            }
                            tags={[
                                ...(id === currentUser?.id ? [t("users.you")] : []),
                                ...(isDisabled ? [t("users.disabled")] : []),
                            ]}
                            isMuted={isDisabled}
                        />
                    ))}
                </List>
            ) : (
                <Alert variant="danger">{t("users.errors.unavailable")}</Alert>
            )}
        </ListPage>
    );
}
