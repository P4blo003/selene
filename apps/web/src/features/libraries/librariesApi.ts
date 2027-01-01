// ==============================
// IMPORTS
// ==============================

// External:
import { redirect, type LoaderFunctionArgs } from "react-router";

// Internal:
import { findOverlap } from "./folderPaths.ts";
import type { Library, LibraryRequest, LibrarySubmitError, ServerFolder } from "./libraries.ts";
import { LIBRARIES_PATH } from "./paths.ts";

// ==============================
// EXAMPLE SERVER
// ==============================

// Temporary: it imitates the server to try the pages, and forgets everything when they are
// reloaded. The functions below will call the API and the rest will be deleted.

const DELAY = 250;

const FOLDERS = [
    "/media/anime",
    "/media/movies/4k",
    "/media/movies/classics",
    "/media/series",
    "/media/webtoons",
    "/mnt/backup/movies",
    "/mnt/usb",
    "/srv",
    "/home/selene/downloads",
];

let libraries: Library[] = [
    {
        id: "example-movies",
        name: "Movies",
        contentType: "movie",
        folders: [{ path: "/media/movies", isAccessible: true }],
        metadataLanguage: "es",
        metadataCountry: "ES",
    },
    {
        id: "example-series",
        name: "Series",
        contentType: "series",
        folders: [
            { path: "/media/series", isAccessible: true },
            { path: "/mnt/old-disk/series", isAccessible: false },
        ],
        metadataLanguage: "es",
        metadataCountry: "ES",
    },
];

function wait(): Promise<void> {
    return new Promise((resolve) => setTimeout(resolve, DELAY));
}

/** Checks the rules that the server will have. */
function findError({ name, folderPaths }: LibraryRequest, id?: string): LibrarySubmitError | null {
    const others = libraries.filter((library) => library.id !== id);
    const otherPaths = others.flatMap(({ folders }) => folders.map(({ path }) => path));

    if (others.some((library) => library.name.toLowerCase() === name.toLowerCase())) {
        return "nameTaken";
    }

    return folderPaths.some((path) => findOverlap(path, otherPaths)) ? "folderOverlaps" : null;
}

function toLibrary(id: string, { folderPaths, ...request }: LibraryRequest): Library {
    const folders = folderPaths.map((path) => ({
        path,
        isAccessible: !path.startsWith("/mnt/old-disk"),
    }));

    return { id, ...request, folders };
}

// ==============================
// LOADERS
// ==============================

/** Gets every library, or null if the server does not answer. */
export async function loadLibraries(): Promise<Library[] | null> {
    await wait();

    return libraries;
}

/** Gets the library of the address. Without it, goes to the list. */
export async function loadLibrary({ params }: LoaderFunctionArgs) {
    await wait();

    return libraries.find(({ id }) => id === params.libraryId) ?? redirect(LIBRARIES_PATH);
}

// ==============================
// FUNCTIONS
// ==============================

/** Creates a library. Returns the error, or null if it was created. */
export async function submitNewLibrary(
    request: LibraryRequest,
): Promise<LibrarySubmitError | null> {
    await wait();

    const error = findError(request);

    if (!error) {
        libraries = [...libraries, toLibrary(`example-${Date.now()}`, request)];
    }

    return error;
}

/** Changes a library. Returns the error, or null if it was changed. */
export async function submitLibrary(
    id: string,
    request: LibraryRequest,
): Promise<LibrarySubmitError | null> {
    await wait();

    const error = findError(request, id);

    if (!error) {
        libraries = libraries.map((library) =>
            library.id === id ? toLibrary(id, request) : library,
        );
    }

    return error;
}

/** Deletes a library but not its files. Returns the error, or null if it was deleted. */
export async function submitLibraryDeletion(id: string): Promise<LibrarySubmitError | null> {
    await wait();
    libraries = libraries.filter((library) => library.id !== id);

    return null;
}

/**
 * Gets a folder of the server with the ones inside, or null if the server cannot read it.
 * @param path Path of the folder, or null for the first one.
 */
export async function fetchFolder(path: string | null): Promise<ServerFolder | null> {
    await wait();

    const current = path ?? "/";
    const prefix = current === "/" ? "/" : `${current}/`;
    const names = FOLDERS.filter((folder) => folder.startsWith(prefix)).map(
        (folder) => folder.slice(prefix.length).split("/")[0],
    );

    return {
        path: current,
        parentPath: current === "/" ? null : current.slice(0, current.lastIndexOf("/")) || "/",
        folders: [...new Set(names)].map((name) => ({ name, path: prefix + name })),
    };
}
