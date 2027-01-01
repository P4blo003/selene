// ==============================
// IMPORTS
// ==============================

// External:
import { useTranslation } from "react-i18next";
import { useNavigate } from "react-router";

// Internal:
import { DetailPage } from "../../shared/components/DetailPage.tsx";
import { USERS_PATH } from "./paths.ts";
import { UserForm, type UserValues } from "./UserForm.tsx";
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
        <DetailPage
            title={t("users.newTitle")}
            listPath={USERS_PATH}
            listTitle={t("sections.users.title")}
        >
            <UserForm onSubmit={handleSubmit} />
        </DetailPage>
    );
}
