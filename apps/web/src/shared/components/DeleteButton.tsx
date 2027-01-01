// ==============================
// IMPORTS
// ==============================

// External:
import { useContext, useState } from "react";
import { useTranslation } from "react-i18next";

// Internal:
import { Alert } from "./Alert.tsx";
import { Button } from "./Button.tsx";
import { DialogActions, DialogButton } from "./DialogButton.tsx";
import { DialogCloseContext } from "./dialogContext.ts";

// ==============================
// TYPES
// ==============================

interface DeleteButtonProps {
    label: string;
    /** Question of the confirmation. */
    title: string;
    description: string;
    /** Deletes the item. Returns the message of the error, or null if it was deleted. */
    onDelete: () => Promise<string | null>;
}

// ==============================
// BUTTON
// ==============================

/** Deletes something after asking for confirmation. */
export function DeleteButton({ label, title, description, onDelete }: DeleteButtonProps) {
    return (
        <DialogButton label={label} variant="danger" title={title} description={description}>
            <Confirmation label={label} onDelete={onDelete} />
        </DialogButton>
    );
}

function Confirmation({ label, onDelete }: Pick<DeleteButtonProps, "label" | "onDelete">) {
    const { t } = useTranslation();
    const close = useContext(DialogCloseContext);
    const [isDeleting, setIsDeleting] = useState(false);
    const [error, setError] = useState<string | null>(null);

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
            {error && <Alert variant="danger">{error}</Alert>}

            <DialogActions>
                {/* The first one, so it has the focus when the dialog opens. */}
                <Button type="button" variant="secondary" onClick={close}>
                    {t("actions.cancel")}
                </Button>
                <Button
                    type="button"
                    variant="danger"
                    aria-disabled={isDeleting}
                    onClick={() => void handleDelete()}
                >
                    {isDeleting ? t("actions.deleting") : label}
                </Button>
            </DialogActions>
        </>
    );
}
