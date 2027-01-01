// ==============================
// IMPORTS
// ==============================

// External:
import { useContext } from "react";
import { useTranslation } from "react-i18next";
import { useNavigate } from "react-router";

// Internal:
import { FormPage } from "../../shared/components/FormPage.tsx";
import { LogoIntroContext } from "../../shared/components/logoIntroContext.ts";
import { LoginForm } from "./LoginForm.tsx";
import { submitLogin, type Credentials } from "./sessionApi.ts";

// ==============================
// PAGE
// ==============================

/** Page where a user signs in. */
export function LoginPage() {
    const { t } = useTranslation();
    const navigate = useNavigate();
    const playIntro = useContext(LogoIntroContext);

    async function handleSubmit(credentials: Credentials) {
        const error = await submitLogin(credentials);

        if (!error) {
            // Navigating ends when the next page has loaded its data.
            playIntro(Promise.resolve(navigate("/", { replace: true })));
        }

        return error;
    }

    return (
        <FormPage title={t("login.title")} description={t("login.description")}>
            <LoginForm onSubmit={handleSubmit} />
        </FormPage>
    );
}
