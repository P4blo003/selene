// ==============================
// IMPORTS
// ==============================

// External:
import { defineConfig } from "orval";

// ==============================
// CONFIGURATION
// ==============================

// Generates the API client from the contract. Run it with "pnpm run generate:api".
export default defineConfig({
    selene: {
        input: "../../api/openapi.yml",
        output: {
            target: "src/api/generated/selene.ts",
            client: "fetch",
            mode: "single",
            clean: true,
        },
    },
});
