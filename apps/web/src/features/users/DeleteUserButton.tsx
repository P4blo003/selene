// ==============================
// IMPORTS
// ==============================

// External:
import { useContext, useState } from "react";
import { useTranslation } from "react-i18next";

// Internal:
import { Alert } from "../../shared/components/Alert.tsx";
import { Button } from "../../shared/components/Button.tsx";
import { DialogActions, DialogButton } from "../../shared/components/DialogButton.tsx";
import { DialogCloseContext } from "../../shared/components/dialogContext.ts";
import type { UserSubmitError } from "./usersApi.ts";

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

    return (
        <DialogButton
            label={t("users.delete")}
            variant="danger"
            title={t("users.deleteTitle", { username })}
            description={t("users.deleteWarning")}
        >
            <Confirmation onDelete={onDelete} />
        </DialogButton>
    );
}

function Confirmation({ onDelete }: Pick<DeleteUserButtonProps, "onDelete">) {
    const { t } = useTranslation();
    const close = useContext(DialogCloseContext);
    const [isDeleting, setIsDeleting] = useState(false);
    const [error, setError] = useState<UserSubmitError | null>(null);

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
            {error && <Alert variant="danger">{t(`users.errors.${error}`)}</Alert>}

            <DialogActions>
                {/* The first one, so it has the focus when the dialog opens. */}
                <Button type="button" variant="secondary" onClick={close}>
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
            </DialogActions>
        </>
    );
}
