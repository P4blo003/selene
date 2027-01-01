import react from "@vitejs/plugin-react";
import { defineConfig } from "vite";

// https://vite.dev/config/
export default defineConfig({
    plugins: [react()],
    server: {
        // In production the server also serves the web client, so the address is the same.
        proxy: { "/api": "http://localhost:5078" },
    },
});
