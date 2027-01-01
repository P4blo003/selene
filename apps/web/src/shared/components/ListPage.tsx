// ==============================
// IMPORTS
// ==============================

// External:
import type { ReactNode } from "react";
import { Link } from "react-router";

// Internal:
import { ButtonLink } from "./Button.tsx";
import styles from "./ListPage.module.css";

// ==============================
// TYPES
// ==============================

interface ListPageProps {
    title: string;
    /** Page to create an item. */
    createPath: string;
    createLabel: string;
    children: ReactNode;
}

interface ListItemProps {
    path: string;
    /** Avatar or icon. */
    image: ReactNode;
    name: string;
    details: string;
    /** Short notes at the end. */
    tags?: string[];
    /** Whether the item is not in use. */
    isMuted?: boolean;
}

// ==============================
// PAGE
// ==============================

/** Page with a list and a button to create an item. */
export function ListPage({ title, createPath, createLabel, children }: ListPageProps) {
    return (
        <div className={styles.page}>
            <div className={styles.header}>
                <h1 className={styles.title}>{title}</h1>
                <ButtonLink to={createPath}>{createLabel}</ButtonLink>
            </div>

            {children}
        </div>
    );
}

export function List({ children }: { children: ReactNode }) {
    return <ul className={styles.list}>{children}</ul>;
}

/** Item that opens its own page. */
export function ListItem({ path, image, name, details, tags = [], isMuted }: ListItemProps) {
    return (
        <li>
            <Link to={path} className={styles.item} data-muted={isMuted || undefined}>
                {image}
                <span className={styles.texts}>
                    <span className={styles.name}>{name}</span>
                    <span className={styles.details}>{details}</span>
                </span>
                {tags.map((tag) => (
                    <span key={tag} className={styles.tag}>
                        {tag}
                    </span>
                ))}
                <svg className={styles.icon} viewBox="0 0 24 24" aria-hidden="true">
                    <path d="M9 6l6 6-6 6" />
                </svg>
            </Link>
        </li>
    );
}
