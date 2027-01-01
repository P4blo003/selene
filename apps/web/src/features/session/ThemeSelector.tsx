// ==============================
// IMPORTS
// ==============================

// External:
import * as DropdownMenu from "@radix-ui/react-dropdown-menu";
import { useRef, useState, type ReactNode } from "react";
import { useTranslation } from "react-i18next";

// Internal:
import { changeThemeMode, getThemeMode, THEME_MODES, type ThemeMode } from "../../shared/theme.ts";
import { useWhipMarker } from "../../shared/whip/useWhipMarker.ts";
import styles from "./ThemeSelector.module.css";

// ==============================
// CONSTANTS
// ==============================

const ICONS: Record<ThemeMode, ReactNode> = {
    light: (
        <>
            <circle cx="12" cy="12" r="4" />
            <path d="M12 2v2M12 20v2M2 12h2M20 12h2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4" />
        </>
    ),
    dark: <path d="M20 14.5A8.5 8.5 0 0 1 9.5 4a8.5 8.5 0 1 0 10.5 10.5z" />,
    system: (
        <>
            <rect x="3" y="4" width="18" height="12" rx="2" />
            <path d="M8 20h8M12 16v4" />
        </>
    ),
};

// ==============================
// SELECTOR
// ==============================

/** Options of the user menu to choose between the light and dark modes. */
export function ThemeSelector() {
    const { t } = useTranslation();
    const [mode, setMode] = useState(getThemeMode);

    const optionsRef = useRef<HTMLDivElement>(null);
    const strokeRef = useRef<SVGPathElement>(null);

    useWhipMarker(optionsRef, strokeRef, THEME_MODES.indexOf(mode));

    function handleChange(value: string) {
        const newMode = value as ThemeMode;

        setMode(newMode);
        changeThemeMode(newMode);
    }

    return (
        <div className={styles.selector}>
            <svg className={styles.marker} aria-hidden="true">
                <path ref={strokeRef} className={styles.stroke} />
            </svg>
            <DropdownMenu.RadioGroup
                ref={optionsRef}
                className={styles.options}
                aria-label={t("theme.label")}
                value={mode}
                onValueChange={handleChange}
            >
                {THEME_MODES.map((option) => (
                    <DropdownMenu.RadioItem
                        key={option}
                        className={styles.option}
                        value={option}
                        aria-label={t(`theme.${option}`)}
                        title={t(`theme.${option}`)}
                        data-whip-item
                        // The menu stays open, to see the result.
                        onSelect={(event) => event.preventDefault()}
                    >
                        <svg className={styles.icon} viewBox="0 0 24 24" aria-hidden="true">
                            {ICONS[option]}
                        </svg>
                    </DropdownMenu.RadioItem>
                ))}
            </DropdownMenu.RadioGroup>
        </div>
    );
}
