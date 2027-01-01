// ==============================
// IMPORTS
// ==============================

// External:
import { useRef, type KeyboardEvent, type SubmitEvent } from "react";
import { useTranslation } from "react-i18next";

// Internal:
import styles from "./SearchField.module.css";

// ==============================
// TYPES
// ==============================

interface SearchFieldProps {
    value: string;
    onChange: (value: string) => void;
}

// ==============================
// FIELD
// ==============================

/** Input to search, with a button to empty it. */
export function SearchField({ value, onChange }: SearchFieldProps) {
    const { t } = useTranslation();
    const inputRef = useRef<HTMLInputElement>(null);

    function clear() {
        onChange("");
        // The button disappears, so the focus would be lost.
        inputRef.current!.focus();
    }

    function handleKeyDown(event: KeyboardEvent) {
        if (event.key === "Escape" && value) {
            event.preventDefault();
            clear();
        }
    }

    function handleSubmit(event: SubmitEvent) {
        event.preventDefault();
        // It searches while typing, so this only hides the keyboard of the phones.
        inputRef.current!.blur();
    }

    return (
        <form className={styles.field} role="search" onSubmit={handleSubmit}>
            <svg className={styles.icon} viewBox="0 0 24 24" aria-hidden="true">
                <circle cx="10.5" cy="10.5" r="6.5" />
                <path d="M15.5 15.5 21 21" />
            </svg>

            <input
                ref={inputRef}
                className={styles.input}
                type="search"
                aria-label={t("sections.search.title")}
                placeholder={t("search.placeholder")}
                enterKeyHint="search"
                autoComplete="off"
                autoCapitalize="none"
                spellCheck={false}
                // Who opens this page wants to type.
                autoFocus
                value={value}
                onChange={(event) => onChange(event.target.value)}
                onKeyDown={handleKeyDown}
            />

            {value && (
                <button
                    type="button"
                    className={styles.clear}
                    aria-label={t("search.clear")}
                    onClick={clear}
                >
                    <svg className={styles.icon} viewBox="0 0 24 24" aria-hidden="true">
                        <path d="M6 6l12 12M18 6 6 18" />
                    </svg>
                </button>
            )}
        </form>
    );
}
