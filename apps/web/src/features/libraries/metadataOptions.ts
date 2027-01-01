// ==============================
// IMPORTS
// ==============================

// Internal:
import type { SelectOption } from "../../shared/components/SelectField.tsx";

// ==============================
// CONSTANTS
// ==============================

const LANGUAGES =
    "ar bg ca cs da de el en es et eu fi fr gl he hi hr hu id it ja ko lt lv ms nb nl pl pt pt-BR ro ru sk sl sr sv th tr uk vi zh zh-TW".split(
        " ",
    );

const COUNTRIES =
    "AR AT AU BE BG BR CA CH CL CN CO CZ DE DK EE ES FI FR GB GR HK HR HU ID IE IL IN IT JP KR LT LV MX MY NL NO NZ PE PH PL PT RO RS RU SE SG SI SK TH TR TW UA US UY VE VN ZA".split(
        " ",
    );

/** Country of each language of the interface, if the browser does not tell another one. */
const DEFAULT_COUNTRIES: Record<string, string> = {
    de: "DE",
    en: "US",
    es: "ES",
    fr: "FR",
    ja: "JP",
    pt: "PT",
    zh: "CN",
};

// ==============================
// FUNCTIONS
// ==============================

/** Gets the codes with their names in the language of the interface, in alphabetical order. */
function getOptions(
    codes: string[],
    type: "language" | "region",
    interfaceLanguage: string,
): SelectOption[] {
    const names = new Intl.DisplayNames(interfaceLanguage, { type });

    return codes
        .map((code) => {
            const name = names.of(code) ?? code;

            // Some languages write these names in lower case.
            return {
                value: code,
                label: name.charAt(0).toLocaleUpperCase(interfaceLanguage) + name.slice(1),
            };
        })
        .sort((first, second) => first.label.localeCompare(second.label, interfaceLanguage));
}

export function getLanguageOptions(interfaceLanguage: string): SelectOption[] {
    return getOptions(LANGUAGES, "language", interfaceLanguage);
}

export function getCountryOptions(interfaceLanguage: string): SelectOption[] {
    return getOptions(COUNTRIES, "region", interfaceLanguage);
}

/** Gets the country of the browser, or the most common one of the language. */
export function getDefaultCountry(interfaceLanguage: string): string {
    const browserCountry = navigator.languages
        .filter((language) => language.startsWith(interfaceLanguage))
        .map((language) => new Intl.Locale(language).region)
        .find((region) => region && COUNTRIES.includes(region));

    return browserCountry ?? DEFAULT_COUNTRIES[interfaceLanguage] ?? "US";
}
