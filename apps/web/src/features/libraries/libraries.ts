// ==============================
// TYPES
// ==============================

// Temporary: these types will come from the contract of the API.

export type ContentType = "movie" | "series";

export interface LibraryFolder {
    path: string;
    /** False if the server cannot read it now, such as a disk that is not connected. */
    isAccessible: boolean;
}

export interface Library {
    id: string;
    name: string;
    contentType: ContentType;
    folders: LibraryFolder[];
    /** BCP 47. */
    metadataLanguage: string;
    /** ISO 3166-1, with two letters. */
    metadataCountry: string;
}

/** Data that the administrator writes. */
export interface LibraryRequest {
    name: string;
    contentType: ContentType;
    folderPaths: string[];
    metadataLanguage: string;
    metadataCountry: string;
}

/** Folder of the server, with the ones inside. */
export interface ServerFolder {
    path: string;
    /** Null in the first one. */
    parentPath: string | null;
    folders: { name: string; path: string }[];
}

/** Each code is a key of "libraries.errors" in the translations. */
export type LibrarySubmitError = "nameTaken" | "folderOverlaps" | "notFound" | "unavailable";

// ==============================
// CONSTANTS
// ==============================

export const LIBRARY_NAME_MAX_LENGTH = 100;
