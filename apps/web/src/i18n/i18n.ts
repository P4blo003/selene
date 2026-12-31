// ==============================
// IMPORTS
// ==============================

// External:
import spanishFlag from "circle-flags/flags/es.svg";
import englishFlag from "circle-flags/flags/gb.svg";
import i18n from "i18next";
import { initReactI18next } from "react-i18next";

// Internal:
import en from "./locales/en.json";
import es from "./locales/es.json";

// ==============================
// CONSTANTS
// ==============================

const STORAGE_KEY = "selene.language";
const DEFAULT_LANGUAGE = "en";

export const LANGUAGES = [
    { code: "en", name: "English", flag: englishFlag },
    { code: "es", name: "Español", flag: spanishFlag },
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
    },
    lng: getInitialLanguage(),
    fallbackLng: DEFAULT_LANGUAGE,
    interpolation: { escapeValue: false },
});
