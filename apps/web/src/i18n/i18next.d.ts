// ==============================
// IMPORTS
// ==============================

// External:
import "i18next";

// Internal:
import type en from "./locales/en.json";

// ==============================
// MODULES
// ==============================

declare module "i18next" {
    interface CustomTypeOptions {
        resources: { translation: typeof en };
    }
}
