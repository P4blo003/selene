// ==============================
// IMPORTS
// ==============================

// External:
import { useTranslation } from "react-i18next";
import { useNavigate } from "react-router";

// Internal:
import type { CurrentUser } from "../../api/generated/selene.ts";
import { submitLogout } from "./sessionApi.ts";
import styles from "./UserMenu.module.css";

// ==============================
// TYPES
// ==============================

interface UserMenuProps {
    user: CurrentUser;
}

// ==============================
// MENU
// ==============================

/** Name of the user who is signed in and the button to sign out. */
export function UserMenu({ user }: UserMenuProps) {
    const { t } = useTranslation();
    const navigate = useNavigate();

    async function handleSignOut() {
        // If it fails, the user stays on the page, because the session is still open.
        if (await submitLogout()) {
            await navigate("/login", { replace: true });
        }
    }

    return (
        <div className={styles.menu}>
            <span className={styles.username}>{user.username}</span>
            <button type="button" className={styles.signOut} onClick={() => void handleSignOut()}>
                {t("session.signOut")}
            </button>
        </div>
    );
}
