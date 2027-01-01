// ==============================
// IMPORTS
// ==============================

// External:
import * as Select from "@radix-ui/react-select";
import { useId } from "react";

// Internal:
import styles from "./SelectField.module.css";

// ==============================
// TYPES
// ==============================

export interface SelectOption {
    value: string;
    label: string;
}

interface SelectFieldProps {
    label: string;
    hint?: string;
    options: SelectOption[];
    value: string;
    onChange: (value: string) => void;
}

// ==============================
// FIELD
// ==============================

/** List to choose one option, with its label and help. */
export function SelectField({ label, hint, options, value, onChange }: SelectFieldProps) {
    const id = useId();
    const hintId = `${id}-hint`;

    return (
        <div className={styles.field}>
            <label className={styles.label} htmlFor={id}>
                {label}
            </label>

            <Select.Root value={value} onValueChange={onChange}>
                <Select.Trigger
                    id={id}
                    className={styles.trigger}
                    aria-describedby={hint ? hintId : undefined}
                >
                    <span className={styles.value}>
                        <Select.Value />
                    </span>
                    <Select.Icon asChild>
                        <svg className={styles.icon} viewBox="0 0 24 24" aria-hidden="true">
                            <path d="M6 9l6 6 6-6" />
                        </svg>
                    </Select.Icon>
                </Select.Trigger>

                <Select.Portal>
                    <Select.Content className={styles.content} position="popper" sideOffset={6}>
                        <Select.Viewport>
                            {options.map((option) => (
                                <Select.Item
                                    key={option.value}
                                    className={styles.item}
                                    value={option.value}
                                >
                                    <Select.ItemText>{option.label}</Select.ItemText>
                                </Select.Item>
                            ))}
                        </Select.Viewport>
                    </Select.Content>
                </Select.Portal>
            </Select.Root>

            {hint && (
                <p id={hintId} className={styles.hint}>
                    {hint}
                </p>
            )}
        </div>
    );
}
