// ==============================
// IMPORTS
// ==============================

// External:
import { useTranslation } from "react-i18next";

// Internal:
import { Avatar } from "../../shared/components/Avatar.tsx";
import { useCurrentUser } from "../session/useCurrentUser.ts";
import { UserPageSection } from "../users/UserPageLayout.tsx";
import { submitOwnPassword } from "../users/usersApi.ts";
import { PasswordForm } from "./PasswordForm.tsx";
import styles from "./AccountPage.module.css";

// ==============================
// PAGE
// ==============================

/** Account of the current user, whether or not they are an administrator. */
export function AccountPage() {
    const { t } = useTranslation();
    // This page always has a session.
    const user = useCurrentUser()!;

    return (
        <div className={styles.page}>
            <h1 className={styles.title}>{t("account.title")}</h1>

            <div className={styles.user}>
                <Avatar userId={user.id} username={user.username} />
                <div className={styles.texts}>
                    <p className={styles.username}>{user.username}</p>
                    <p className={styles.role}>
                        {user.isAdministrator ? t("userMenu.administrator") : t("users.standard")}
                    </p>
                </div>
            </div>

            <UserPageSection title={t("account.password")} description={t("users.ownPasswordHint")}>
                <PasswordForm onSubmit={submitOwnPassword} />
            </UserPageSection>
        </div>
    );
}
