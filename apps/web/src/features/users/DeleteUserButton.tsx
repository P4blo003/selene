// ==============================
// IMPORTS
// ==============================

// External:
import { useId, useRef, useState } from "react";
import { useTranslation } from "react-i18next";

// Internal:
import { Alert } from "../../shared/components/Alert.tsx";
import { Button } from "../../shared/components/Button.tsx";
import type { UserSubmitError } from "./usersApi.ts";
import styles from "./DeleteUserButton.module.css";

// ==============================
// TYPES
// ==============================

interface DeleteUserButtonProps {
    username: string;
    /** Deletes the user. Returns the error, or null if it was deleted. */
    onDelete: () => Promise<UserSubmitError | null>;
}

// ==============================
// BUTTON
// ==============================

/** Deletes a user after asking for confirmation. */
export function DeleteUserButton({ username, onDelete }: DeleteUserButtonProps) {
    const { t } = useTranslation();
    const id = useId();
    const dialogRef = useRef<HTMLDialogElement>(null);

    const [isDeleting, setIsDeleting] = useState(false);
    const [error, setError] = useState<UserSubmitError | null>(null);

    function open() {
        setError(null);
        // The browser keeps the focus inside and closes it with Escape.
        dialogRef.current!.showModal();
    }

    async function handleDelete() {
        if (isDeleting) {
            return;
        }

        setIsDeleting(true);
        setError(await onDelete());
        setIsDeleting(false);
    }

    return (
        <>
            <Button type="button" variant="danger" onClick={open}>
                {t("users.delete")}
            </Button>

            <dialog
                ref={dialogRef}
                className={styles.dialog}
                role="alertdialog"
                aria-labelledby={`${id}-title`}
                aria-describedby={`${id}-description`}
            >
                <div className={styles.content}>
                    <h2 id={`${id}-title`} className={styles.title}>
                        {t("users.deleteTitle", { username })}
                    </h2>
                    <p id={`${id}-description`} className={styles.description}>
                        {t("users.deleteWarning")}
                    </p>

                    {error && <Alert variant="danger">{t(`users.errors.${error}`)}</Alert>}

                    <div className={styles.actions}>
                        {/* The first one, so it has the focus when the dialog opens. */}
                        <Button
                            type="button"
                            variant="secondary"
                            onClick={() => dialogRef.current!.close()}
                        >
                            {t("users.cancel")}
                        </Button>
                        <Button
                            type="button"
                            variant="danger"
                            aria-disabled={isDeleting}
                            onClick={() => void handleDelete()}
                        >
                            {isDeleting ? t("users.deleting") : t("users.delete")}
                        </Button>
                    </div>
                </div>
            </dialog>
        </>
    );
}
