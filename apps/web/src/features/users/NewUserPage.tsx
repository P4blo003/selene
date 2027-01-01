// ==============================
// IMPORTS
// ==============================

// External:
import { useTranslation } from "react-i18next";
import { useNavigate } from "react-router";

// Internal:
import { USERS_PATH } from "./paths.ts";
import { UserForm, type UserValues } from "./UserForm.tsx";
import { UserPageLayout } from "./UserPageLayout.tsx";
import { submitNewUser } from "./usersApi.ts";

// ==============================
// PAGE
// ==============================

/** Page where an administrator creates a user. */
export function NewUserPage() {
    const { t } = useTranslation();
    const navigate = useNavigate();

    async function handleSubmit({ username, password, isAdministrator, canViewAdult }: UserValues) {
        const error = await submitNewUser({ username, password, isAdministrator, canViewAdult });

        if (!error) {
            await navigate(USERS_PATH);
        }

        return error;
    }

    return (
        <UserPageLayout title={t("users.newTitle")}>
            <UserForm onSubmit={handleSubmit} />
        </UserPageLayout>
    );
}
