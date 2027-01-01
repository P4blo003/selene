// ==============================
// IMPORTS
// ==============================

// External:
import { useTranslation } from "react-i18next";
import { useLoaderData, useNavigate, useRevalidator } from "react-router";

// Internal:
import type { User } from "../../api/generated/selene.ts";
import { ButtonLink } from "../../shared/components/Button.tsx";
import { ACCOUNT_PATH } from "../account/paths.ts";
import { useCurrentUser } from "../session/useCurrentUser.ts";
import { DeleteUserButton } from "./DeleteUserButton.tsx";
import { USERS_PATH } from "./paths.ts";
import { ResetPasswordButton } from "./ResetPasswordButton.tsx";
import { UserForm, type UserValues } from "./UserForm.tsx";
import { UserPageLayout, UserPageSection } from "./UserPageLayout.tsx";
import { submitPasswordReset, submitUser, submitUserDeletion } from "./usersApi.ts";

// ==============================
// PAGE
// ==============================

/** Page where an administrator changes or deletes a user. */
export function UserPage() {
    const { t } = useTranslation();
    const navigate = useNavigate();
    const { revalidate } = useRevalidator();

    const user = useLoaderData<User>();
    const isOwnAccount = useCurrentUser()?.id === user.id;

    async function handleSubmit({
        username,
        isAdministrator,
        isDisabled,
        canViewAdult,
    }: UserValues) {
        const error = await submitUser(user.id, {
            username,
            isAdministrator,
            isDisabled,
            canViewAdult,
        });

        if (!error) {
            // The title and the user menu also show the name.
            await revalidate();
        }

        return error;
    }

    async function handleDelete() {
        const error = await submitUserDeletion(user.id);

        if (!error) {
            // The page of a deleted user must not stay in the history.
            await navigate(USERS_PATH, { replace: true });
        }

        return error;
    }

    return (
        // With a key, because the forms keep what was typed for a single user.
        <UserPageLayout key={user.id} title={user.username}>
            <UserForm user={user} isOwnAccount={isOwnAccount} onSubmit={handleSubmit} />

            {isOwnAccount ? (
                <UserPageSection
                    title={t("account.password")}
                    description={t("users.ownPasswordHint")}
                >
                    <ButtonLink to={ACCOUNT_PATH} variant="secondary">
                        {t("users.ownPasswordLink")}
                    </ButtonLink>
                </UserPageSection>
            ) : (
                <>
                    <UserPageSection
                        title={t("account.password")}
                        description={t("users.resetPasswordHint")}
                    >
                        <ResetPasswordButton
                            username={user.username}
                            onReset={(password) => submitPasswordReset(user.id, password)}
                        />
                    </UserPageSection>

                    <UserPageSection title={t("users.delete")} description={t("users.deleteHint")}>
                        <DeleteUserButton username={user.username} onDelete={handleDelete} />
                    </UserPageSection>
                </>
            )}
        </UserPageLayout>
    );
}
