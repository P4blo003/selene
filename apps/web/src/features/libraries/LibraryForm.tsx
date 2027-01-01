// ==============================
// IMPORTS
// ==============================

// External:
import { useMemo, useRef, useState, type SubmitEvent } from "react";
import { useTranslation } from "react-i18next";

// Internal:
import { Alert } from "../../shared/components/Alert.tsx";
import { Button } from "../../shared/components/Button.tsx";
import { ChoiceField } from "../../shared/components/ChoiceField.tsx";
import { SelectField } from "../../shared/components/SelectField.tsx";
import { TextField } from "../../shared/components/TextField.tsx";
import { ContentTypeIcon } from "./ContentTypeIcon.tsx";
import { FoldersField } from "./FoldersField.tsx";
import {
    LIBRARY_NAME_MAX_LENGTH,
    type ContentType,
    type Library,
    type LibraryRequest,
    type LibrarySubmitError,
} from "./libraries.ts";
import { getCountryOptions, getDefaultCountry, getLanguageOptions } from "./metadataOptions.ts";
import styles from "./LibraryForm.module.css";

// ==============================
// TYPES
// ==============================

interface LibraryFormProps {
    /** Library to change. Without it, the form is for a new one. */
    library?: Library;
    /** Saves the library. Returns the error, or null if it was saved. */
    onSubmit: (request: LibraryRequest) => Promise<LibrarySubmitError | null>;
}

// ==============================
// CONSTANTS
// ==============================

// Webtoons will be here when the server can scan them.
const CONTENT_TYPES: ContentType[] = ["movie", "series"];

// ==============================
// FORM
// ==============================

/** Name, folders and metadata of a library. */
export function LibraryForm({ library, onSubmit }: LibraryFormProps) {
    const { t, i18n } = useTranslation();
    const interfaceLanguage = i18n.resolvedLanguage!;

    const [values, setValues] = useState<LibraryRequest>(() => ({
        name: library?.name ?? "",
        contentType: library?.contentType ?? "movie",
        folderPaths: library?.folders.map(({ path }) => path) ?? [],
        metadataLanguage: library?.metadataLanguage ?? interfaceLanguage,
        metadataCountry: library?.metadataCountry ?? getDefaultCountry(interfaceLanguage),
    }));
    const [wasSubmitted, setWasSubmitted] = useState(false);
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [wasSaved, setWasSaved] = useState(false);
    const [submitError, setSubmitError] = useState<LibrarySubmitError | null>(null);

    const nameRef = useRef<HTMLInputElement>(null);
    const foldersRef = useRef<HTMLDivElement>(null);

    const languages = useMemo(() => getLanguageOptions(interfaceLanguage), [interfaceLanguage]);
    const countries = useMemo(() => getCountryOptions(interfaceLanguage), [interfaceLanguage]);

    const nameLength = values.name.trim().length;
    const isNameValid = nameLength > 0 && nameLength <= LIBRARY_NAME_MAX_LENGTH;
    const hasFolders = values.folderPaths.length > 0;

    function setValue<Field extends keyof LibraryRequest>(
        field: Field,
        value: LibraryRequest[Field],
    ) {
        setValues((current) => ({ ...current, [field]: value }));
        setSubmitError(null);
        setWasSaved(false);
    }

    function getNameMessage() {
        if (submitError === "nameTaken") {
            return t("libraries.errors.nameTaken");
        }

        if (!wasSubmitted || isNameValid) {
            return undefined;
        }

        return nameLength === 0
            ? t("libraries.errors.nameRequired")
            : t("libraries.errors.nameTooLong", { max: LIBRARY_NAME_MAX_LENGTH });
    }

    function getFoldersMessage() {
        if (submitError === "folderOverlaps") {
            return t("libraries.errors.folderOverlaps");
        }

        return wasSubmitted && !hasFolders ? t("libraries.errors.folderRequired") : undefined;
    }

    function focusFolders() {
        foldersRef.current?.querySelector("button")?.focus();
    }

    async function handleSubmit(event: SubmitEvent<HTMLFormElement>) {
        event.preventDefault();

        if (isSubmitting) {
            return;
        }

        setWasSubmitted(true);
        setWasSaved(false);
        setSubmitError(null);

        // The focus goes to the first invalid field, in visual order.
        if (!isNameValid) {
            nameRef.current?.focus();
            return;
        }

        if (!hasFolders) {
            focusFolders();
            return;
        }

        setIsSubmitting(true);

        const error = await onSubmit({ ...values, name: values.name.trim() });

        setSubmitError(error);
        setWasSaved(!error);
        setIsSubmitting(false);

        if (error === "nameTaken") {
            nameRef.current?.focus();
        } else if (error === "folderOverlaps") {
            focusFolders();
        }
    }

    return (
        // noValidate: the messages are ours, translated and accessible.
        <form className={styles.form} noValidate onSubmit={(event) => void handleSubmit(event)}>
            <TextField
                ref={nameRef}
                label={t("libraries.name")}
                error={getNameMessage()}
                name="name"
                autoComplete="off"
                required
                value={values.name}
                onChange={(event) => setValue("name", event.target.value)}
            />

            {library ? (
                <div className={styles.fixed}>
                    <p className={styles.label}>{t("libraries.contentType")}</p>
                    <p className={styles.type}>
                        <ContentTypeIcon contentType={library.contentType} />
                        {t(`libraries.types.${library.contentType}`)}
                    </p>
                </div>
            ) : (
                <ChoiceField
                    label={t("libraries.contentType")}
                    hint={t("libraries.contentTypeHint")}
                    choices={CONTENT_TYPES.map((contentType) => ({
                        value: contentType,
                        label: t(`libraries.types.${contentType}`),
                        icon: <ContentTypeIcon contentType={contentType} />,
                    }))}
                    value={values.contentType}
                    onChange={(contentType) => setValue("contentType", contentType)}
                />
            )}

            <FoldersField
                ref={foldersRef}
                paths={values.folderPaths}
                inaccessiblePaths={
                    library?.folders
                        .filter(({ isAccessible }) => !isAccessible)
                        .map(({ path }) => path) ?? []
                }
                error={getFoldersMessage()}
                onChange={(folderPaths) => setValue("folderPaths", folderPaths)}
            />

            <div className={styles.metadata}>
                <SelectField
                    label={t("libraries.language")}
                    hint={t("libraries.languageHint")}
                    options={languages}
                    value={values.metadataLanguage}
                    onChange={(language) => setValue("metadataLanguage", language)}
                />
                <SelectField
                    label={t("libraries.country")}
                    hint={t("libraries.countryHint")}
                    options={countries}
                    value={values.metadataCountry}
                    onChange={(country) => setValue("metadataCountry", country)}
                />
            </div>

            {submitError && submitError !== "nameTaken" && submitError !== "folderOverlaps" && (
                <Alert variant="danger">{t(`libraries.errors.${submitError}`)}</Alert>
            )}
            {library && wasSaved && <Alert variant="success">{t("actions.saved")}</Alert>}

            <Button type="submit" aria-disabled={isSubmitting}>
                {isSubmitting
                    ? t("actions.saving")
                    : t(library ? "actions.save" : "libraries.create")}
            </Button>
        </form>
    );
}
