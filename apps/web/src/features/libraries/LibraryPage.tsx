// ==============================
// IMPORTS
// ==============================

// External:
import { useTranslation } from "react-i18next";
import { useLoaderData, useNavigate, useRevalidator } from "react-router";

// Internal:
import { DeleteButton } from "../../shared/components/DeleteButton.tsx";
import { DetailPage, PageSection } from "../../shared/components/DetailPage.tsx";
import type { Library, LibraryRequest } from "./libraries.ts";
import { submitLibrary, submitLibraryDeletion } from "./librariesApi.ts";
import { LibraryForm } from "./LibraryForm.tsx";
import { LIBRARIES_PATH } from "./paths.ts";

// ==============================
// PAGE
// ==============================

/** Page where an administrator changes or deletes a library. */
export function LibraryPage() {
    const { t } = useTranslation();
    const navigate = useNavigate();
    const { revalidate } = useRevalidator();
    const library = useLoaderData<Library>();

    async function handleSubmit(request: LibraryRequest) {
        const error = await submitLibrary(library.id, request);

        if (!error) {
            // The title also shows the name.
            await revalidate();
        }

        return error;
    }

    async function handleDelete() {
        const error = await submitLibraryDeletion(library.id);

        if (!error) {
            // The page of a deleted library must not stay in the history.
            await navigate(LIBRARIES_PATH, { replace: true });
        }

        return error && t(`libraries.errors.${error}`);
    }

    return (
        // With a key, because the form keeps what was typed for a single library.
        <DetailPage
            key={library.id}
            title={library.name}
            listPath={LIBRARIES_PATH}
            listTitle={t("sections.libraries.title")}
        >
            <LibraryForm library={library} onSubmit={handleSubmit} />

            <PageSection title={t("libraries.delete")} description={t("libraries.deleteHint")}>
                <DeleteButton
                    label={t("libraries.delete")}
                    title={t("libraries.deleteTitle", { name: library.name })}
                    description={t("libraries.deleteWarning")}
                    onDelete={handleDelete}
                />
            </PageSection>
        </DetailPage>
    );
}
