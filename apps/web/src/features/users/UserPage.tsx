// ==============================
// IMPORTS
// ==============================

// External:
import { useTranslation } from "react-i18next";
import { useLoaderData, useNavigate, useRevalidator } from "react-router";

// Internal:
import type { User } from "../../api/generated/selene.ts";
import { ButtonLink } from "../../shared/components/Button.tsx";
import { DeleteButton } from "../../shared/components/DeleteButton.tsx";
import { DetailPage, PageSection } from "../../shared/components/DetailPage.tsx";
import { ACCOUNT_PATH } from "../account/paths.ts";
import { useCurrentUser } from "../session/useCurrentUser.ts";
import { USERS_PATH } from "./paths.ts";
import { ResetPasswordButton } from "./ResetPasswordButton.tsx";
import { UserForm, type UserValues } from "./UserForm.tsx";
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

        return error && t(`users.errors.${error}`);
    }

    return (
        // With a key, because the forms keep what was typed for a single user.
        <DetailPage
            key={user.id}
            title={user.username}
            listPath={USERS_PATH}
            listTitle={t("sections.users.title")}
        >
            <UserForm user={user} isOwnAccount={isOwnAccount} onSubmit={handleSubmit} />

            {isOwnAccount ? (
                <PageSection title={t("account.password")} description={t("users.ownPasswordHint")}>
                    <ButtonLink to={ACCOUNT_PATH} variant="secondary">
                        {t("users.ownPasswordLink")}
                    </ButtonLink>
                </PageSection>
            ) : (
                <>
                    <PageSection
                        title={t("account.password")}
                        description={t("users.resetPasswordHint")}
                    >
                        <ResetPasswordButton
                            username={user.username}
                            onReset={(password) => submitPasswordReset(user.id, password)}
                        />
                    </PageSection>

                    <PageSection title={t("users.delete")} description={t("users.deleteHint")}>
                        <DeleteButton
                            label={t("users.delete")}
                            title={t("users.deleteTitle", { username: user.username })}
                            description={t("users.deleteWarning")}
                            onDelete={handleDelete}
                        />
                    </PageSection>
                </>
            )}
        </DetailPage>
    );
}
