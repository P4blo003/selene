// ==============================
// IMPORTS
// ==============================

// External:
import i18n from "i18next";
import { initReactI18next } from "react-i18next";
import englishFlag from "circle-flags/flags/gb.svg";
import spanishFlag from "circle-flags/flags/es.svg";
import frenchFlag from "circle-flags/flags/fr.svg";
import germanFlag from "circle-flags/flags/de.svg";
import portugueseFlag from "circle-flags/flags/pt.svg";
import japaneseFlag from "circle-flags/flags/jp.svg";
import chineseFlag from "circle-flags/flags/cn.svg";

// Internal:
import en from "./locales/en.json";
import es from "./locales/es.json";
import fr from "./locales/fr.json";
import de from "./locales/de.json";
import pt from "./locales/pt.json";
import ja from "./locales/ja.json";
import zh from "./locales/zh.json";

// ==============================
// CONSTANTS
// ==============================

const STORAGE_KEY = "selene.language";
const DEFAULT_LANGUAGE = "en";

export const LANGUAGES = [
    { code: "en", name: "English", flag: englishFlag },
    { code: "es", name: "Español", flag: spanishFlag },
    { code: "fr", name: "Français", flag: frenchFlag },
    { code: "de", name: "Deutsch", flag: germanFlag },
    { code: "pt", name: "Português", flag: portugueseFlag },
    { code: "ja", name: "日本語", flag: japaneseFlag },
    { code: "zh", name: "中文", flag: chineseFlag },
];

// ==============================
// FUNCTIONS
// ==============================

// Returns the saved language, else the browser's one, else the
// default.
function getInitialLanguage(): string {
    const candidates = [localStorage.getItem(STORAGE_KEY), ...navigator.languages];

    for (const candidate of candidates) {
        // "es-ES" and "es-MX" both use "es".
        const code = candidate?.split("-")[0];

        if (LANGUAGES.some((language) => language.code === code)) {
            return code!;
        }
    }

    return DEFAULT_LANGUAGE;
}

// Changes the language and remembers it in this browser.
export async function changeLanguage(code: string): Promise<void> {
    localStorage.setItem(STORAGE_KEY, code);
    await i18n.changeLanguage(code);
}

// Screen readers and the browser need the language of the page.
i18n.on("languageChanged", (code) => {
    document.documentElement.lang = code;
});

void i18n.use(initReactI18next).init({
    resources: {
        en: { translation: en },
        es: { translation: es },
        fr: { translation: fr },
        de: { translation: de },
        pt: { translation: pt },
        ja: { translation: ja },
        zh: { translation: zh },
    },
    lng: getInitialLanguage(),
    fallbackLng: DEFAULT_LANGUAGE,
    interpolation: { escapeValue: false },
});
