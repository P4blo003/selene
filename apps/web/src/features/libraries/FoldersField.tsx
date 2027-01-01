// ==============================
// IMPORTS
// ==============================

// External:
import { useId, type Ref } from "react";
import { useTranslation } from "react-i18next";

// Internal:
import { DialogButton } from "../../shared/components/DialogButton.tsx";
import { FolderPicker } from "./FolderPicker.tsx";
import styles from "./FoldersField.module.css";

// ==============================
// TYPES
// ==============================

interface FoldersFieldProps {
    ref?: Ref<HTMLDivElement>;
    paths: string[];
    /** Folders that the server cannot read now. */
    inaccessiblePaths: string[];
    error?: string;
    onChange: (paths: string[]) => void;
}

// ==============================
// FIELD
// ==============================

/** Folders of a library, with a dialog to add more. */
export function FoldersField({
    ref,
    paths,
    inaccessiblePaths,
    error,
    onChange,
}: FoldersFieldProps) {
    const { t } = useTranslation();
    const id = useId();

    function handleRemove(path: string, button: HTMLElement) {
        // The pressed button disappears, so the focus would be lost.
        button.closest<HTMLElement>("[role=group]")?.focus();
        onChange(paths.filter((other) => other !== path));
    }

    return (
        <div
            ref={ref}
            className={styles.field}
            role="group"
            tabIndex={-1}
            aria-labelledby={`${id}-label`}
            aria-describedby={`${id}-message`}
        >
            <p id={`${id}-label`} className={styles.label}>
                {t("libraries.folders")}
            </p>

            {paths.length > 0 && (
                <ul className={styles.list} data-invalid={error ? true : undefined}>
                    {paths.map((path) => (
                        <li key={path} className={styles.folder}>
                            <div className={styles.texts}>
                                <p className={styles.path}>{path}</p>
                                {inaccessiblePaths.includes(path) && (
                                    <p className={styles.warning}>
                                        {t("libraries.inaccessibleHint")}
                                    </p>
                                )}
                            </div>
                            <button
                                type="button"
                                className={styles.remove}
                                aria-label={t("libraries.removeFolder", { path })}
                                onClick={(event) => handleRemove(path, event.currentTarget)}
                            >
                                <svg className={styles.icon} viewBox="0 0 24 24" aria-hidden="true">
                                    <path d="M6 6l12 12M18 6 6 18" />
                                </svg>
                            </button>
                        </li>
                    ))}
                </ul>
            )}

            <DialogButton
                label={t("libraries.addFolder")}
                variant="secondary"
                title={t("libraries.pickerTitle")}
                description={t("libraries.pickerDescription")}
            >
                <FolderPicker chosenPaths={paths} onChoose={(path) => onChange([...paths, path])} />
            </DialogButton>

            <p id={`${id}-message`} className={error ? styles.error : styles.hint}>
                {error ?? t("libraries.foldersHint")}
            </p>
        </div>
    );
}
