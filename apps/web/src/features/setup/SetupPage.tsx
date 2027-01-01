// ==============================
// IMPORTS
// ==============================

// External:
import { useContext } from "react";
import { useTranslation } from "react-i18next";
import { useNavigate } from "react-router";

// Internal:
import type { CreateAdministratorRequest } from "../../api/generated/selene.ts";
import { FormPage } from "../../shared/components/FormPage.tsx";
import { LogoIntroContext } from "../../shared/components/logoIntroContext.ts";
import { submitLogin } from "../session/sessionApi.ts";
import { SetupForm } from "./SetupForm.tsx";
import { submitSetup } from "./setupApi.ts";

// ==============================
// PAGE
// ==============================

/** Initial setup, where the first administrator is created (UC-01). */
export function SetupPage() {
    const { t } = useTranslation();
    const navigate = useNavigate();
    const playIntro = useContext(LogoIntroContext);

    async function enter(administrator: CreateAdministratorRequest) {
        // If this fails, the home page asks to sign in, because the account already exists.
        await submitLogin(administrator);

        // Navigating ends when the next page has loaded its data.
        await navigate("/", { replace: true });
    }

    async function handleSubmit(administrator: CreateAdministratorRequest) {
        const error = await submitSetup(administrator);

        if (!error) {
            playIntro(enter(administrator));
        }

        return error;
    }

    return (
        <FormPage title={t("setup.title")} description={t("setup.description")}>
            <SetupForm onSubmit={handleSubmit} />
        </FormPage>
    );
}
