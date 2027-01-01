// ==============================
// IMPORTS
// ==============================

// External:
import { useId, useRef, type ReactNode } from "react";

// Internal:
import { useWhipMarker } from "../whip/useWhipMarker.ts";
import { WhipMarker } from "../whip/WhipMarker.tsx";
import styles from "./ChoiceField.module.css";

// ==============================
// TYPES
// ==============================

interface Choice<Value extends string> {
    value: Value;
    label: string;
    icon: ReactNode;
}

interface ChoiceFieldProps<Value extends string> {
    label: string;
    hint?: string;
    choices: Choice<Value>[];
    value: Value;
    onChange: (value: Value) => void;
}

// ==============================
// FIELD
// ==============================

/** A few options that are always in sight. A panel marks the chosen one, as in the main menu. */
export function ChoiceField<Value extends string>({
    label,
    hint,
    choices,
    value,
    onChange,
}: ChoiceFieldProps<Value>) {
    const id = useId();
    const optionsRef = useRef<HTMLDivElement>(null);
    const markerRef = useRef<SVGPathElement>(null);

    useWhipMarker(
        optionsRef,
        markerRef,
        choices.findIndex((choice) => choice.value === value),
    );

    return (
        <fieldset className={styles.field} aria-describedby={hint ? `${id}-hint` : undefined}>
            <legend className={styles.label}>{label}</legend>

            <div className={styles.selector}>
                <WhipMarker pathRef={markerRef} />
                <div ref={optionsRef} className={styles.options}>
                    {choices.map((choice) => (
                        <label key={choice.value} className={styles.option} data-whip-item>
                            <input
                                className={styles.input}
                                type="radio"
                                name={id}
                                value={choice.value}
                                checked={choice.value === value}
                                onChange={() => onChange(choice.value)}
                            />
                            {choice.icon}
                            {choice.label}
                        </label>
                    ))}
                </div>
            </div>

            {hint && (
                <p id={`${id}-hint`} className={styles.hint}>
                    {hint}
                </p>
            )}
        </fieldset>
    );
}
