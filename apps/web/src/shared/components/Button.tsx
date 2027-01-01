// ==============================
// IMPORTS
// ==============================

// External:
import type { ComponentProps } from "react";
import { Link } from "react-router";

// Internal:
import styles from "./Button.module.css";

// ==============================
// TYPES
// ==============================

/** Main action by default. "danger" is only for actions that cannot be undone. */
export type ButtonVariant = "primary" | "secondary" | "danger";

interface ButtonProps extends Omit<ComponentProps<"button">, "className"> {
    variant?: ButtonVariant;
}

interface ButtonLinkProps extends Omit<ComponentProps<typeof Link>, "className"> {
    variant?: ButtonVariant;
}

// ==============================
// BUTTON
// ==============================

/** Action of a page or form. */
export function Button({ variant = "primary", ...props }: ButtonProps) {
    return <button {...props} className={`${styles.button} ${styles[variant]}`} />;
}

/** Link to another page that looks like an action of this one. */
export function ButtonLink({ variant = "primary", ...props }: ButtonLinkProps) {
    return <Link {...props} className={`${styles.button} ${styles[variant]}`} />;
}
