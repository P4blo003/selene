// ==============================
// IMPORTS
// ==============================

// External:
import type { ComponentProps } from "react";

// Internal:
import styles from "./Button.module.css";

// ==============================
// BUTTON
// ==============================

/** Main action of a page or form. */
export function Button(props: Omit<ComponentProps<"button">, "className">) {
    return <button {...props} className={styles.button} />;
}
