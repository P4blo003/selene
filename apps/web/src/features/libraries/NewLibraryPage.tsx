// ==============================
// IMPORTS
// ==============================

// External:
import { useTranslation } from "react-i18next";
import { useNavigate } from "react-router";

// Internal:
import { DetailPage } from "../../shared/components/DetailPage.tsx";
import type { LibraryRequest } from "./libraries.ts";
import { submitNewLibrary } from "./librariesApi.ts";
import { LibraryForm } from "./LibraryForm.tsx";
import { LIBRARIES_PATH } from "./paths.ts";

// ==============================
// PAGE
// ==============================

/** Page where an administrator creates a library. */
export function NewLibraryPage() {
    const { t } = useTranslation();
    const navigate = useNavigate();

    async function handleSubmit(request: LibraryRequest) {
        const error = await submitNewLibrary(request);

        if (!error) {
            await navigate(LIBRARIES_PATH);
        }

        return error;
    }

    return (
        <DetailPage
            title={t("libraries.newTitle")}
            listPath={LIBRARIES_PATH}
            listTitle={t("sections.libraries.title")}
        >
            <LibraryForm onSubmit={handleSubmit} />
        </DetailPage>
    );
}
