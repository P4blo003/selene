// ==============================
// IMPORTS
// ==============================

// External:
import { useCallback, useId, useRef, useState, type ReactNode } from "react";
import { flushSync } from "react-dom";

// Internal:
import { Button, type ButtonVariant } from "./Button.tsx";
import { DialogCloseContext } from "./dialogContext.ts";
import styles from "./DialogButton.module.css";

// ==============================
// TYPES
// ==============================

interface DialogButtonProps {
    /** Text of the button that opens the dialog. */
    label: string;
    variant: ButtonVariant;
    title: string;
    description: string;
    /** Content below the description. It is new every time the dialog opens. */
    children: ReactNode;
}

interface DialogActionsProps {
    children: ReactNode;
}

// ==============================
// DIALOG
// ==============================

/** Button that opens a dialog above the page. */
export function DialogButton({ label, variant, title, description, children }: DialogButtonProps) {
    const id = useId();
    const dialogRef = useRef<HTMLDialogElement>(null);
    const [isOpen, setIsOpen] = useState(false);

    function open() {
        // The content has to be there before, because the browser gives it the focus.
        flushSync(() => setIsOpen(true));
        // The browser keeps the focus inside and closes it with Escape.
        dialogRef.current!.showModal();
    }

    const close = useCallback(() => dialogRef.current!.close(), []);

    return (
        <>
            <Button type="button" variant={variant} onClick={open}>
                {label}
            </Button>

            <dialog
                ref={dialogRef}
                className={styles.dialog}
                aria-labelledby={`${id}-title`}
                aria-describedby={`${id}-description`}
                onClose={() => setIsOpen(false)}
            >
                {isOpen && (
                    <div className={styles.content}>
                        <h2 id={`${id}-title`} className={styles.title}>
                            {title}
                        </h2>
                        <p id={`${id}-description`} className={styles.description}>
                            {description}
                        </p>

                        <DialogCloseContext value={close}>{children}</DialogCloseContext>
                    </div>
                )}
            </dialog>
        </>
    );
}

/** Buttons at the end of a dialog. */
export function DialogActions({ children }: DialogActionsProps) {
    return <div className={styles.actions}>{children}</div>;
}
