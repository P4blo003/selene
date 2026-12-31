// ==============================
// IMPORTS
// ==============================

// External:
import * as Select from "@radix-ui/react-select";
import { useTranslation } from "react-i18next";

// Internal:
import { changeLanguage, LANGUAGES } from "../../i18n/i18n.ts";
import styles from "./LanguageSelector.module.css";

// ==============================
// SELECTOR
// ==============================

/** Lets the visitor choose the language of the interface. */
export function LanguageSelector() {
    const { t, i18n } = useTranslation();

    return (
        <Select.Root
            value={i18n.resolvedLanguage}
            onValueChange={(code) => void changeLanguage(code)}
        >
            <Select.Trigger className={styles.trigger} aria-label={t("language.label")}>
                <Select.Value />
                <Select.Icon asChild>
                    <svg className={styles.icon} viewBox="0 0 24 24" aria-hidden="true">
                        <path d="M6 9l6 6 6-6" />
                    </svg>
                </Select.Icon>
            </Select.Trigger>

            <Select.Portal>
                <Select.Content
                    className={styles.content}
                    position="popper"
                    align="end"
                    sideOffset={4}
                >
                    <Select.Viewport>
                        {LANGUAGES.map((language) => (
                            <Select.Item
                                key={language.code}
                                className={styles.item}
                                value={language.code}
                                lang={language.code}
                            >
                                <Select.ItemText>
                                    <span className={styles.language}>
                                        {/* Decorative: the name is next to it. */}
                                        <img className={styles.flag} src={language.flag} alt="" />
                                        {language.name}
                                    </span>
                                </Select.ItemText>
                            </Select.Item>
                        ))}
                    </Select.Viewport>
                </Select.Content>
            </Select.Portal>
        </Select.Root>
    );
}
